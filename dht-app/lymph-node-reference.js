import * as THREE from 'three';
import { GLTFLoader } from '../dht-test/avatar/vendor/loaders/GLTFLoader.js';
import { OrbitControls } from '../dht-test/avatar/vendor/controls/OrbitControls.js';

const dialog = document.querySelector('#lymph-node-reference');
const open = document.querySelector('#lymph-node-open');
const mount = dialog.querySelector('[data-model]');
const status = dialog.querySelector('[role=status]');
const selection = dialog.querySelector('select');
let session;

async function checkedModel(signal) {
  const [info, asset] = await Promise.all(['source.json', 'lymph-node-male-v1.4.glb'].map(file =>
    fetch(new URL('./lymph-node/' + file, import.meta.url), { signal })));
  if (!info.ok || !asset.ok) throw Error('Präparatdatei fehlt');
  const [source, bytes] = await Promise.all([info.json(), asset.arrayBuffer()]);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const checksum = Array.from(hash, value => value.toString(16).padStart(2, '0')).join('');
  if (checksum !== source.sha256) throw Error('Prüfsumme des Präparats stimmt nicht');
  const { scene: specimen } = await new GLTFLoader().parseAsync(bytes, '');
  if (source.parts.some(part => !specimen.getObjectByName(part.node)?.isMesh)) {
    throw Error('Teilstrukturen im Originalpräparat fehlen');
  }
  return { source, specimen };
}

function showModel({ source, specimen }, signal) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0xeaf0f0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mount.replaceChildren(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.00005, 2);
  const scene = new THREE.Scene();
  scene.add(specimen, new THREE.HemisphereLight(0xffffff, 0x547470, 2.5));
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(1, 1.5, 2);
  scene.add(key);
  const controls = new OrbitControls(camera, renderer.domElement);
  const draw = () => renderer.render(scene, camera);
  const selectPart = () => {
    const part = selection.value ? specimen.getObjectByName(selection.value) : null;
    specimen.traverse(mesh => { if (mesh.isMesh) mesh.visible = !part || mesh === part; });
    const bounds = new THREE.Box3().setFromObject(part ?? specimen);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    camera.near = sphere.radius / 20;
    camera.far = sphere.radius * 16;
    camera.updateProjectionMatrix();
    controls.target.copy(sphere.center);
    controls.minDistance = sphere.radius * 1.2;
    controls.maxDistance = sphere.radius * 12;
    const distance = sphere.radius * 1.1 / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(1, 0.65, 1.8).normalize(), distance);
    controls.update();
    draw();
  };
  selection.replaceChildren(new Option('Ganzes Präparat', ''),
    ...source.parts.map(part => new Option(part.name, part.node)));
  selection.addEventListener('change', selectPart, { signal });
  selection.disabled = false;
  const fitCanvas = () => {
    camera.aspect = mount.clientWidth / mount.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mount.clientWidth, mount.clientHeight);
  };
  const resize = new ResizeObserver(() => { fitCanvas(); draw(); });
  resize.observe(mount);
  fitCanvas();
  selectPart();
  controls.addEventListener('change', draw);
  signal.addEventListener('abort', () => {
    resize.disconnect();
    controls.dispose();
    specimen.traverse(mesh => {
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const material of [mesh.material].flat()) material.dispose();
    });
    renderer.dispose();
    mount.replaceChildren();
  }, { once: true });
}

open.addEventListener('click', async () => {
  session?.abort();
  session = new AbortController();
  const { signal } = session;
  selection.disabled = true;
  status.textContent = 'Präparat wird geladen …';
  dialog.showModal();
  try {
    const model = await checkedModel(signal);
    if (signal.aborted) return;
    showModel(model, signal);
    status.textContent = '';
  } catch (error) {
    if (!signal.aborted) status.textContent = error.message || 'Präparat kann nicht geladen werden.';
  }
});
dialog.addEventListener('close', () => session?.abort());
