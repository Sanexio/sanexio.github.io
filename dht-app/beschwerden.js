import * as THREE from 'three';

export function mountComplaints({ stage, figures, selectedFigure, showBody, onChange }) {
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

  const pointName = point => 'Punkt ' + point.id + ' · ' + names[point.figure];
  const summary = point => [
    pointName(point), point.side, point.intensity === '' ? '' : point.intensity + '/10',
    point.onset.trim() ? 'Seit ' + point.onset.trim() : '',
  ].filter(Boolean).join(' · ');
  function field(row, label, element, point, key) {
    const control = document.createElement('label');
    control.textContent = label;
    element.value = point[key];
    element.autocomplete = 'off';
    element.dataset.feld = key;
    element.addEventListener('input', () => {
      point[key] = element.value;
      onChange();
    });
    control.append(element);
    row.append(control);
  }

  function render() {
    list.replaceChildren();
    const empty = panel.querySelector('[data-empty]');
    empty.hidden = points.length > 0;
    for (const point of points) {
      const row = document.createElement('li');
      row.dataset.punkt = point.id;
      const label = pointName(point);
      const show = button(label + ' zeigen', () => showBody(point.figure, point));
      show.dataset.hilfe = 'beschwerde-zeigen';
      const remove = button('Entfernen', () => {
        point.mesh.removeFromParent();
        points.splice(points.indexOf(point), 1);
        render();
        onChange();
        (list.querySelector('button') || toggle).focus();
      });
      remove.dataset.hilfe = 'beschwerde-entfernen';
      remove.setAttribute('aria-label', label + ' entfernen');
      row.append(show, remove);
      const fields = document.createElement('details');
      const heading = document.createElement('summary');
      heading.dataset.hilfe = 'aufklappen';
      heading.textContent = 'Beschwerdeangaben';
      fields.append(heading);
      const inputs = document.createElement('div');
      inputs.className = 'beschwerde-angaben';
      fields.append(inputs);
      const side = document.createElement('select');
      side.dataset.hilfe = 'beschwerde-seite';
      for (const value of ['', 'Links', 'Rechts', 'Beidseits', 'Mittig']) side.append(new Option(value || 'Nicht angegeben', value));
      field(inputs, 'Seite', side, point, 'side');
      const intensity = document.createElement('select');
      intensity.dataset.hilfe = 'beschwerde-staerke';
      intensity.append(new Option('Nicht angegeben', ''));
      for (let n = 0; n <= 10; n++) intensity.append(new Option(String(n), String(n)));
      field(inputs, 'Stärke (0–10)', intensity, point, 'intensity');
      const onset = document.createElement('input');
      onset.dataset.hilfe = 'beschwerde-beginn';
      onset.type = 'text';
      onset.maxLength = 2000;
      onset.spellcheck = false;
      field(inputs, 'Seit wann?', onset, point, 'onset');
      row.append(fields);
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
    entries: () => points.map(point => ({ id: point.id, onset: point.onset, text: summary(point) })),
    show(id) {
      const point = points.find(entry => entry.id === id);
      if (point) showBody(point.figure, point);
    },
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
      points.push({ id: next++, figure, mesh, position, normal, side: '', intensity: '', onset: '' });
      render();
      onChange();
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
