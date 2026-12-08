import * as THREE from 'three';
import {createCavityModel} from './cardiac-cavities.js';

export async function createCavityScene(json, body) {
  const model = await createCavityModel(json);
  const root = new THREE.Group();
  root.name = 'Geometrische Bluträume';
  root.visible = false;
  const transform = model.projectiveMatrix && {value: new THREE.Matrix4()};
  const projective = transform && {
    matrix: transform,
    normal: {value: new THREE.Matrix4()},
    origin: {value: new THREE.Vector3().fromArray(model.originM)},
    translation: {value: root.position},
    enabled: {value: 0},
  };
  function useProjectiveTransform(material) {
    if (!transform) return;
    material.onBeforeCompile = shader => {
      shader.uniforms.cavityTransform = transform;
      shader.vertexShader = 'uniform mat4 cavityTransform;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', `
          vec4 mvPosition = modelViewMatrix * (cavityTransform * vec4(transformed, 1.0));
          gl_Position = projectionMatrix * mvPosition;
          mvPosition /= mvPosition.w;
        `);
    };
  }
  const surfaces = model.chambers.map(chamber => {
    const geometry = new THREE.BufferGeometry();
    const positions = new THREE.BufferAttribute(chamber.positions, 3);
    if (!transform) positions.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', positions);
    geometry.setIndex(chamber.surfaceIndices);
    const material = new THREE.MeshBasicMaterial({color: chamber.color, side: THREE.DoubleSide,
      transparent: true, opacity: 0.66, depthWrite: false});
    useProjectiveTransform(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.fromArray(model.originM);
    mesh.name = chamber.id;
    mesh.userData.label = { LA: 'Linker Vorhof', RA: 'Rechter Vorhof',
      LV: 'Linke Kammer', RV: 'Rechte Kammer' }[chamber.id];
    mesh.frustumCulled = false;
    root.add(mesh);
    return positions;
  });
  const avMaterial = new THREE.LineBasicMaterial({color: '#ffe49a', transparent: true, depthWrite: false});
  useProjectiveTransform(avMaterial);
  for (const plane of model.avPlanes) {
    const points = plane.segments.flatMap(segment => segment.map(point => new THREE.Vector3(...point.map((coordinate, axis) => coordinate - model.originM[axis]))));
    const outline = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.LineSegments(outline, avMaterial);
    line.position.fromArray(model.originM);
    line.frustumCulled = false;
    line.name = 'AV-Messebene';
    line.renderOrder = 20;
    root.add(line);
  }
  return {
    projective,
    bounds: new THREE.Box3().setFromObject(root),
    showSurfaces(visible) { root.visible = visible; },
    synchronizeWorldTransform() { root.updateWorldMatrix(true, true); },
    get visible() { return root.visible; },
    update(cycle, visible) {
      if (projective) projective.enabled.value = Number(visible);
      if (!visible) {
        root.visible = false;
        root.removeFromParent();
        return null;
      }
      const volumes = model.update(cycle);
      if (projective) {
        transform.value.fromArray(model.projectiveMatrix);
        projective.normal.value.copy(transform.value).invert().transpose();
      }
      else for (const positions of surfaces) positions.needsUpdate = true;
      avMaterial.opacity = cycle.av ? 1 : 0.55;
      if (!root.parent) {
        body.add(root);
        root.updateWorldMatrix(true, true);
      }
      root.visible = true;
      return volumes;
    },
    dispose() {
      root.visible = false;
      root.removeFromParent();
      root.traverse(node => {
        node.geometry?.dispose();
        if (node.material !== avMaterial) node.material?.dispose();
      });
      avMaterial.dispose();
    },
  };
}
