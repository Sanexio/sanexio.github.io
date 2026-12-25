import * as THREE from 'three';
import {
  dht_twin_gallbladder_highlight, dht_twin_liver_fill, dht_twin_liver_phase, dht_twin_liver_refill_elapsed,
} from './twin-math.js';

const phaseLabels = ['Speichern / Füllen', 'Galle speichern', 'Mahlzeit · Entleeren', 'Nach der Mahlzeit · entleert'];

const maleFile = id => `modelle/viszera/TA2-${id}-M/lod0.glb`;
const femaleFile = id => `female:node:${id}`;
const targets = {
  m: new Map([[3023, 'liver'], [3081, 'bladder'], [3103, 'duct'], [3114, 'pancreas']]
    .map(([id, role]) => [maleFile(id), role])),
  w: new Map([[528, 'liver'], [530, 'liver'], [516, 'duct'], [519, 'duct'],
    [554, 'pancreas'], [555, 'pancreas'], [556, 'pancreas'], [557, 'pancreas'],
    [558, 'pancreas'], [560, 'bladder']].map(([id, role]) => [femaleFile(id), role])),
};

export function liverCycle() {
  let elapsed = 0, mealAge = -1, previousFill = 0, last;
  const fill = () => dht_twin_liver_fill(elapsed, mealAge, previousFill);
  return {
    meal() {
      previousFill = fill();
      mealAge = 0;
    },
    advance(seconds) {
      const dt = last === undefined ? 0 : Math.max(0, seconds - last);
      last = seconds;
      elapsed += dt;
      if (mealAge >= 0) {
        mealAge += dt;
        const refillElapsed = dht_twin_liver_refill_elapsed(mealAge);
        if (refillElapsed >= 0) {
          mealAge = -1;
          elapsed = refillElapsed;
        }
      }
      const currentFill = fill();
      const phase = dht_twin_liver_phase(mealAge, currentFill);
      return { fill: currentFill, elapsed, phase };
    },
  };
}

export function liverDisplay(layer, figure, panel) {
  const meter = panel.querySelector('#leber-fuellung');
  const mealButton = panel.querySelector('#leber-mahlzeit');
  const cycle = liverCycle(), bounds = new THREE.Box3();
  const original = [], roles = new Set(), gallbladders = [];
  let selected = 0;
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    const role = targets[figure].get(mesh.userData.id);
    original.push({ mesh, material: mesh.material, visible: mesh.visible });
    mesh.visible = Boolean(role);
    if (!role) return;
    roles.add(role);
    selected++;
    bounds.union(new THREE.Box3().setFromObject(mesh));
    const material = mesh.material.clone();
    if (role === 'liver' || role === 'pancreas') {
      material.transparent = true;
      material.opacity = role === 'liver' ? .34 : .65;
      material.depthWrite = false;
    } else {
      material.emissive.set(role === 'bladder' ? 0x5c912c : 0x3e6e32);
      material.emissiveIntensity = role === 'bladder' ? dht_twin_gallbladder_highlight(0) : .45;
      if (role === 'bladder') gallbladders.push(material);
    }
    mesh.material = material;
  });
  const ready = gallbladders.length === 1 && roles.has('liver') && roles.has('duct');
  function restore() {
    for (const { mesh, visible, material } of original) {
      if (mesh.material !== material) mesh.material.dispose();
      mesh.material = material;
      mesh.visible = visible;
    }
    original.length = 0;
  }
  if (!ready) {
    restore();
    bounds.makeEmpty();
  }
  mealButton.disabled = !ready;
  mealButton.addEventListener('click', cycle.meal);
  meter.value = 0;
  return {
    targets: ready ? selected : 0,
    bounds,
    caption: 'Leber, Gallenblase und Gallengänge · schematischer Ablauf',
    update(frame) {
      if (!ready) return '';
      const state = cycle.advance(frame.seconds);
      meter.value = state.fill;
      gallbladders[0].emissiveIntensity = dht_twin_gallbladder_highlight(state.fill);
      return `Gallenblase · ${Math.round(state.fill * 100)} % · ${phaseLabels[state.phase]}`;
    },
    close() {
      mealButton.removeEventListener('click', cycle.meal);
      restore();
    },
  };
}
