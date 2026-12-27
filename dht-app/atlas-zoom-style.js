import { DirectionalLight, HemisphereLight } from 'three';

// Beleuchtung der 3D-Zoomstufen im Browseratlas.
export function studio(_renderer, scene) {
  const ambient = new HemisphereLight(0xffffff, 0x77706a, 1.7);
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(1.5, 2, 2.5);
  const fill = new DirectionalLight(0xffffff, .7);
  fill.position.set(-2, 1, -2);
  scene.add(ambient, key, fill);
  return () => scene.remove(ambient, key, fill);
}
