import { Box3 } from 'three';

const flowOrder = [
  { ids: [642, 662], text: 'Nierenbecken' },
  { ids: [643, 663], text: 'Harnleiter' },
  { ids: [665, 666, 667], text: 'Harnblase' },
];

export function femaleUrinaryDisplay(layer, data, {rate, empty}) {
  const renalSource = data.structures.find(item => item.id === 'ureter').topography[0].source;
  const stages = new Map(flowOrder.flatMap(({ids}, stage) => ids.map(id => ['female:node:' + id, stage])));
  const bounds = new Box3();
  const targets = [];
  layer.updateWorldMatrix(true, true);
  layer.traverse(mesh => {
    if (!mesh.isMesh) return;
    bounds.union(new Box3().setFromObject(mesh));
    const stage = stages.get(mesh.userData.id);
    if (stage === undefined) return;
    const original = mesh.material;
    mesh.material = original.clone();
    targets.push({mesh, original, stage});
  });
  let time = 0, previous, bladder = 0;
  const drain = () => { bladder = 0; time = 0; };
  empty.disabled = false;
  return {
    bounds,
    renal: {empty: drain},
    targets: targets.length,
    usesVitalControls: false,
    caption: 'Schematische Weganzeige · ' + data.sources[renalSource].title,
    update(frame) {
      const speed = Number(rate.value) / Number(rate.max);
      const elapsed = Math.max(0, frame.seconds - (previous ?? frame.seconds));
      previous = frame.seconds;
      time += elapsed * speed;
      bladder = Math.min(1, bladder + elapsed * speed / 12);
      const stage = Math.floor(time) % flowOrder.length;
      for (const {mesh, stage: part} of targets) {
        mesh.material.emissive.set(0x167878);
        mesh.material.emissiveIntensity = part === 2 ? .6 * bladder : part === stage && speed > 0 ? .8 : 0;
      }
      return speed > 0 ? 'Harnweg im Modell · ' + flowOrder[stage].text : 'Harnweg im Modell · pausiert';
    },
    close() {
      empty.disabled = true;
      for (const {mesh, original} of targets) {
        mesh.material.dispose();
        mesh.material = original;
      }
    },
  };
}
femaleUrinaryDisplay.available = true;
