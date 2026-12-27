import { Box3, Vector3 } from 'three';
import {
  dht_twin_lymph_advance, dht_twin_lymph_organ, dht_twin_lymph_spleen_weight, dht_twin_lymph_wave,
} from './twin-math.js';

export function lymphDisplay(layer, figure, panel) {
  const female = figure === 'w';
  const control = panel.querySelector('input');
  const targets = [];
  const bounds = new Box3();
  let seconds = 0;
  let previous = 0;
  control.checked = false;
  layer.updateWorldMatrix(true, true);
  layer.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    const id = mesh.userData.id;
    const spleen = /^female:node:94[5-9]$/.test(id);
    const adapted = id?.startsWith('female-adapted:');
    if (female && !adapted && !spleen && !/^female:node:95[1-2]$/.test(id)) return;
    bounds.setFromObject(mesh);
    const height = layer.worldToLocal(bounds.getCenter(new Vector3())).y;
    const original = mesh.material;
    mesh.material = original.clone();
    mesh.material.emissive.set(female ? 0x489c63 : 0x338a52);
    targets.push({ mesh, original, spleen, height, adapted });
  });
  return {
    targets: targets.length,
    usesVitalControls: false,
    caption: female ? 'Weibliche Referenz · Lymphnetze, Milz und Thymus'
      : 'Männliche Referenz · vorhandene Lymphknoten',
    update(frame, _meal, paused) {
      const step = frame.seconds - previous;
      previous = frame.seconds;
      seconds = dht_twin_lymph_advance(seconds, paused ? 0 : step, Number(control.checked));
      const weight = dht_twin_lymph_spleen_weight(seconds);
      for (const { mesh, spleen, height, adapted } of targets) {
        mesh.material.emissiveIntensity = female && !adapted
          ? dht_twin_lymph_organ(weight, Number(spleen))
          : dht_twin_lymph_wave(seconds, height);
      }
      return control.checked
        ? 'Muskelarbeit unterstützt den Transport · schnellerer Modelltakt'
        : 'Ruhe · eigener Takt der Lymphgefäße';
    },
    close() {
      for (const { mesh, original } of targets) {
        mesh.material.dispose();
        mesh.material = original;
      }
    },
  };
}
