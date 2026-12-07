import * as THREE from 'three';

export function mountComplaints({ stage, figures, selectedFigure, showBody }) {
  const panel = document.getElementById('beschwerde-punkte');
  const list = panel.querySelector('ol');
  const toggle = document.getElementById('beschwerde-modus');
  const status = document.getElementById('beschwerde-status');
  const geometry = new THREE.SphereGeometry(.007, 12, 8);
  const material = new THREE.MeshBasicMaterial({ color: 0x982660, depthTest: false });
  const markers = { m: new THREE.Group(), w: new THREE.Group() };
  const names = { m: 'Männlich', w: 'Weiblich' };
  const points = [];
  let active = false;
  let next = 1;

  function setActive(value) {
    active = value;
    toggle.setAttribute('aria-pressed', String(active));
    stage.classList.toggle('markieren', active);
    status.textContent = active ? 'Tippen Sie auf die Figur. Ziehen dreht sie.' : '';
  }

  function button(text, activate) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = text;
    element.addEventListener('click', activate);
    return element;
  }

  function render() {
    list.replaceChildren();
    const empty = panel.querySelector('[data-empty]');
    empty.hidden = points.length > 0;
    for (const point of points) {
      const row = document.createElement('li');
      const label = 'Punkt ' + point.id + ' · ' + names[point.figure];
      const show = button(label + ' zeigen', () => showBody(point.figure, point));
      const remove = button('Entfernen', () => {
        point.mesh.removeFromParent();
        points.splice(points.indexOf(point), 1);
        render();
        (list.querySelector('button') || toggle).focus();
      });
      remove.setAttribute('aria-label', label + ' entfernen');
      row.append(show, remove);
      list.append(row);
    }
  }

  toggle.addEventListener('click', async () => {
    setActive(!active);
    if (!active) return;
    await showBody(selectedFigure());
    if (active) stage.scrollIntoView({ block: 'center' });
  });

  panel.querySelector('a').addEventListener('click', event => {
    event.preventDefault();
    if (!active) toggle.click();
    else stage.scrollIntoView({ block: 'center' });
    toggle.focus({ preventScroll: true });
  });

  return {
    active: () => active,
    cancel: () => setActive(false),
    entries: () => points.map(({ id, figure }) => 'Punkt ' + id + ' · ' + names[figure]),
    roots: markers,
    add(hit) {
      if (!active || !hit?.face) return;
      const figure = selectedFigure();
      const mesh = new THREE.Mesh(geometry, material);
      const normal = hit.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld));
      const position = hit.point.clone().addScaledVector(normal, .004);
      mesh.position.copy(figures[figure].worldToLocal(position.clone()));
      mesh.renderOrder = 20;
      markers[figure].add(mesh);
      points.push({ id: next++, figure, mesh, position, normal });
      render();
      status.textContent = 'Punkt ' + points.at(-1).id + ' gesetzt.';
    },
    update(camera, show) {
      const direction = new THREE.Vector3();
      for (const point of points) {
        direction.copy(camera.position).sub(point.position);
        point.mesh.visible = show && point.normal.dot(direction) > 0;
      }
    },
  };
}
