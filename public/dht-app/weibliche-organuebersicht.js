import { Group } from 'three';

export function supplementFemaleOrganOverview(overview, original, ids) {
  const present = new Set();
  overview.traverse(mesh => { if (mesh.isMesh) present.add(mesh.userData.id); });
  const requested = new Set(ids);
  const result = new Group();
  original.updateWorldMatrix(true, true);
  const toFigure = original.parent.matrixWorld.clone().invert();
  original.traverse(mesh => {
    const id = mesh.userData.id;
    if (!mesh.isMesh || !requested.has(id) || present.has(id)) return;
    const copy = mesh.clone(false);
    copy.matrix.copy(toFigure).multiply(mesh.matrixWorld);
    copy.matrixAutoUpdate = false;
    result.add(copy);
    present.add(id);
  });
  result.userData.additionalOrganIDs = result.children.length;
  return result.children.length ? result : null;
}
supplementFemaleOrganOverview.available = true;
