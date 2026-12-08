import * as THREE from 'three';
import { OrbitControls } from '../dht-test/avatar/vendor/controls/OrbitControls.js';

const assets = [
  ['./ellenbogen.json', 'c77eda6391e1b04b7178b8e4f9ee5b788a6caa4b094f6f17a03c4317a7876019'],
  ['./netze/ellenbogen-knochen.json', 'fbe28df5e66f23726e0c0a3dc0f27d5d98a7f1573a8897c6f1d0213fce7a50d1'],
];

async function loadAsset([file, expected]) {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw new Error('Das Ellenbogenmodell konnte nicht geladen werden.');
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') !== expected) {
    throw new Error('Die Prüfsumme des Ellenbogenmodells weicht ab.');
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function mountElbow(opener, dialog) {
  const view = dialog.querySelector('#ellenbogen-view');
  const message = dialog.querySelector('[role="status"]');
  const flex = dialog.querySelector('#ellenbogen-beugung');
  const twist = dialog.querySelector('#ellenbogen-drehung');
  const output = dialog.querySelector('output');
  const toggles = [...dialog.querySelectorAll('[data-knochen]')];
  let pending, rig;

  async function load() {
    const [model, bones] = await Promise.all(assets.map(loadAsset));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe4eeed);
    const hinge = new THREE.Group(), spindle = new THREE.Group();
    scene.add(hinge);
    hinge.add(spindle);
    const pivot = new THREE.Vector3().fromArray(model.landmarks.Radius.proximal);
    const axis = new THREE.Vector3().fromArray(model.landmarks.Ulna.distal).sub(pivot).normalize();
    spindle.position.copy(pivot);
    const parts = {};
    for (const [label, parent, color] of [
      ['Humerus', scene, 0xf18a32], ['Ulna', hinge, 0x22a6a4], ['Radius', spindle, 0x6256b1],
    ]) {
      const mesh = bones[label];
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(mesh.vertices.flat(), 3));
      geometry.setIndex(mesh.triangles.flat());
      geometry.computeVertexNormals();
      const part = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: .88, side: THREE.DoubleSide }));
      parent.add(part);
      if (label === 'Radius') part.position.copy(pivot).negate();
      parts[label] = part;
    }
    const camera = new THREE.OrthographicCamera(-.36, .36, .36, -.36, .01, 10);
    camera.up.set(0, 0, 1);
    camera.position.set(.92, -.45, .29);
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -.065, .04);
    controls.enableDamping = true;
    controls.update();
    controls.saveState();
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.copy(camera.position);
    scene.add(key, new THREE.HemisphereLight(0xffffff, 0x6a6b80, 1.6));
    view.append(renderer.domElement);
    return { camera, controls, renderer, scene, parts, axis, hinge, spindle };
  }

  function resize() {
    if (!rig || !dialog.open) return;
    const { clientWidth: width, clientHeight: height } = view;
    if (!width || !height) return;
    const aspect = width / height;
    const x = .36 * Math.max(aspect, 1), y = .36 * Math.max(1 / aspect, 1);
    Object.assign(rig.camera, { left: -x, right: x, top: y, bottom: -y });
    rig.camera.updateProjectionMatrix();
    rig.renderer.setSize(width, height, false);
  }
  new ResizeObserver(resize).observe(view);

  function update() {
    if (!rig) return;
    const bend = Number(flex.value), roll = Number(twist.value);
    rig.hinge.rotation.x = -THREE.MathUtils.degToRad(bend);
    rig.spindle.quaternion.setFromAxisAngle(rig.axis, THREE.MathUtils.degToRad(roll));
    for (const toggle of toggles) rig.parts[toggle.dataset.knochen].visible = toggle.checked;
    const direction = roll < 0 ? 'Auswärtsdrehung' : roll > 0 ? 'Einwärtsdrehung' : 'Drehung in Referenzpose';
    output.value = `Beugung ${bend}° · ${direction} ${Math.abs(roll)}°`;
  }

  opener.addEventListener('click', async () => {
    dialog.showModal();
    message.textContent = 'Ellenbogenmodell wird geladen …';
    try {
      pending ??= load().catch(error => { pending = undefined; throw error; });
      rig = await pending;
      if (!dialog.open) return;
      flex.value = flex.defaultValue;
      twist.value = twist.defaultValue;
      for (const toggle of toggles) toggle.checked = toggle.defaultChecked;
      rig.controls.reset();
      resize();
      update();
      message.textContent = '';
      rig.renderer.setAnimationLoop(() => {
        rig.controls.update();
        rig.renderer.render(rig.scene, rig.camera);
      });
    } catch (error) {
      message.textContent = error.message;
    }
  });
  for (const control of [flex, twist, ...toggles]) control.addEventListener('input', update);
  dialog.addEventListener('close', () => { if (!dialog.open) rig?.renderer.setAnimationLoop(null); });
}
