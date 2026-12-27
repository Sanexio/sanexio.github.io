import { Box3, Vector3 } from 'three';

// Männliche IDs aus strukturkatalog.json, weibliche Teilnetze aus den Organ-GLBs.
const anchors = new Map([
  ['TA2:3023:M', ['modelle/viszera/TA2-3023-M/lod0.glb', [521,522,523,524,525,526,527,534,535,537,538,539,541,544,545]]],
  ['TA2:3114:M', ['modelle/viszera/TA2-3114-M/lod0.glb', [555,556,557,558]]],
  ['org1:organ:kidney-right', ['look1/kidney-right.glb', [597,600,603,604,605,606,607,608,609,610,611,612,614,615,616,617,618,619,620,621,622,623]]],
  ['TA2:3863:M', ['modelle/viszera/TA2-3863-M/lod0.glb', []]],
  ['org1:organ:lung-left', ['modelle/viszera/TA2-3300-L/lod0.glb', [854,855,856,857,858,860,861,862,863,864]]],
  ['org1:organ:heart', ['org1/heart.glb', [675,676,677,678,679,681,682,683,684,685,687,688,689,690]]],
]);

const markerRadius = 22;
const markerSpacing = 56; // 44 px Klickfläche plus 12 px Abstand.

function placeMarker(x, y, width, height, placed) {
  const clamp = (value, size) => Math.max(markerRadius, Math.min(size - markerRadius, value));
  const referenceX = clamp(x, width);
  const referenceY = clamp(y, height);
  const isFree = (cx, cy) => placed.every(([px, py]) =>
    Math.abs(cx - px) >= markerSpacing - 1e-8 || Math.abs(cy - py) >= markerSpacing - 1e-8);
  if (isFree(referenceX, referenceY)) return [referenceX, referenceY];

  // Der nächste freie Punkt liegt auf einem Rand der gesperrten Flächen.
  const columns = [referenceX];
  const rows = [referenceY];
  for (const [px, py] of placed) {
    columns.push(clamp(px - markerSpacing, width), clamp(px + markerSpacing, width));
    rows.push(clamp(py - markerSpacing, height), clamp(py + markerSpacing, height));
  }
  let best = [referenceX, referenceY];
  let nearest = Infinity;
  for (const cx of columns) {
    for (const cy of rows) {
      const distance = (cx - x) ** 2 + (cy - y) ** 2;
      if (distance >= nearest || !isFree(cx, cy)) continue;
      best = [cx, cy];
      nearest = distance;
    }
  }
  return best;
}

export function mountFindingMarkers(stage, open) {
  const overlay = document.createElement('div');
  overlay.className = 'befundmarker';
  stage.append(overlay);
  const markerByID = new Map();
  const fan = document.createElement('div');
  fan.className = 'befundmarker-faecher';
  fan.setAttribute('role', 'group');
  fan.hidden = true;
  overlay.append(fan);
  let expanded;
  let index;

  function closeFan(restoreFocus = false) {
    if (!expanded) return;
    expanded.control.setAttribute('aria-expanded', 'false');
    fan.hidden = true;
    if (restoreFocus) expanded.control.focus();
    expanded = undefined;
  }

  function activate(marker) {
    const { control, card } = marker;
    if (card.entries.length === 1) {
      open(card.id, card.entries[0], control);
      return;
    }
    if (expanded === marker) {
      closeFan();
      return;
    }
    closeFan();
    expanded = marker;
    fan.setAttribute('aria-label', card.label);
    fan.replaceChildren();
    for (const entry of card.entries) {
      const choice = document.createElement('button');
      choice.dataset.hilfe = 'befund-marker-eintrag';
      choice.type = 'button';
      choice.textContent = entry.symbol + ' ' + entry.title;
      choice.addEventListener('click', () => {
        closeFan();
        open(card.id, entry, control);
      });
      fan.append(choice);
    }
    control.setAttribute('aria-expanded', 'true');
    fan.hidden = false;
    fan.firstElementChild.focus({ preventScroll: true });
  }

  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      closeFan(true);
    }
  });

  function set(cards) {
    closeFan();
    const ids = new Set(cards.map(card => card.id));
    for (const [id, marker] of markerByID) {
      if (ids.has(id)) continue;
      marker.control.remove();
      marker.line.remove();
      markerByID.delete(id);
    }
    for (const card of cards) {
      if (!anchors.has(card.id)) continue;
      let marker = markerByID.get(card.id);
      if (!marker) {
        const control = document.createElement('button');
        control.dataset.hilfe = 'befund-marker';
        const line = document.createElement('span');
        control.type = 'button';
        control.dataset.befundmarker = card.id;
        control.hidden = true;
        line.hidden = true;
        line.className = 'befundmarker-linie';
        marker = { control, line };
        control.addEventListener('click', () => activate(marker));
        overlay.insertBefore(line, fan);
        overlay.insertBefore(control, fan);
        markerByID.set(card.id, marker);
      }
      marker.card = card;
      const { control } = marker;
      control.textContent = card.entries.length > 1 ? card.entries.length : card.entries[0].symbol;
      control.setAttribute('aria-label', card.label + ' · ' +
        (card.entries.length > 1 ? card.entries.length + ' Befunde' : card.entries[0].title + ' ' + card.entries[0].symbol));
      if (card.entries.length > 1) control.setAttribute('aria-expanded', 'false');
      else control.removeAttribute('aria-expanded');
      control.classList.toggle('abweichend', card.entries.some(entry => entry.symbol.startsWith('!')));
    }
  }

  function attach(figure, layer) {
    const meshesByID = new Map();
    layer.traverse(mesh => {
      if (!mesh.isMesh || !mesh.userData.id) return;
      const meshes = meshesByID.get(mesh.userData.id) ?? [];
      meshes.push(mesh);
      meshesByID.set(mesh.userData.id, meshes);
    });
    const meshesByAnchor = new Map([...anchors].map(([id, [male, female]]) => [
      id, (figure === 'm' ? [male] : female.map(node => 'female:node:' + node))
        .flatMap(meshID => meshesByID.get(meshID) ?? []),
    ]));
    index = { layer, meshesByAnchor };
  }

  const bounds = new Box3();
  const part = new Box3();
  const projected = new Vector3();
  function visible(mesh, layer) {
    for (let node = mesh; node; node = node.parent) {
      if (!node.visible) return false;
      if (node === layer) return true;
    }
    return false;
  }

  function update(camera, enabled) {
    overlay.hidden = !enabled;
    if (!enabled) {
      closeFan();
      return;
    }
    const width = overlay.clientWidth, height = overlay.clientHeight;
    camera.updateMatrixWorld();
    const positions = [];
    for (const [id, marker] of markerByID) {
      bounds.makeEmpty();
      for (const mesh of index?.meshesByAnchor.get(id) ?? []) {
        if (!visible(mesh, index.layer)) continue;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        mesh.updateWorldMatrix(true, false);
        bounds.union(part.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
      }
      if (!bounds.isEmpty()) {
        bounds.getCenter(projected).project(camera);
        if (Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1 && Math.abs(projected.z) <= 1) {
          positions.push({ id, marker, x: (1 + projected.x) * width / 2, y: (1 - projected.y) * height / 2 });
        }
      }
    }
    if (expanded && !positions.some(({ marker }) => marker === expanded)) closeFan();
    const drawable = positions.filter(({ marker }) => !expanded || marker === expanded);
    const shown = new Set(drawable.map(({ marker }) => marker));
    for (const marker of markerByID.values()) {
      marker.control.hidden = !shown.has(marker);
      marker.line.hidden = marker.control.hidden;
    }
    const placed = [];
    drawable.sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));
    for (const { marker, x, y } of drawable) {
      const [cx, cy] = placeMarker(x, y, width, height, placed);
      placed.push([cx, cy]);
      const { control, line } = marker;
      control.style.left = cx + 'px';
      control.style.top = cy + 'px';
      line.style.left = x + 'px';
      line.style.top = y + 'px';
      line.style.width = Math.hypot(cx - x, cy - y) + 'px';
      line.style.transform = 'rotate(' + Math.atan2(cy - y, cx - x) + 'rad)';
      if (marker === expanded) {
        fan.style.left = Math.max(6, Math.min(width - fan.offsetWidth - 6, cx - fan.offsetWidth / 2)) + 'px';
        fan.style.top = (cy + 28 + fan.offsetHeight < height ? cy + 28 : Math.max(6, cy - 28 - fan.offsetHeight)) + 'px';
      }
    }
  }

  return { set, attach, update };
}
