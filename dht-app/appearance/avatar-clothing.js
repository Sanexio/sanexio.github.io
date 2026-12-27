import * as THREE from 'three';
import {featureCode, featureCut} from './avatar-features.js';
import {avatarArmBoundaryShader} from './avatar-body.js';

export const clothingBands = avatarArmBoundaryShader + `
  uniform float longSleeves, longTrousers, shoes;
  float sleeveEnd() { return longSleeves < 0. ? 1.37 : mix(1.195, .915, longSleeves); }
  float trouserEnd() { return mix(.661,.057,longTrousers); }
  float clothBand(vec3 p) {
    if(shoes > .5 && p.y < .057) return 3.;
    float x = abs(p.x);
    // The left atlas hand angles inwards below the sleeve. Its fingertips
    // can lie inside the trouser width, but sit well in front of the thigh.
    bool hand = femaleClothing && p.y < .945 && x > .145 && p.z > .150;
    if(hand) return 0.;
    bool arm = x > armBoundary(p.y) && p.y > (femaleClothing ? .80 : .68);
    float sleeve = sleeveEnd();
    float collar = 1.424 - .045 * (1.-smoothstep(.028,.095,x));
    if(p.y < collar && ((p.y > 1.015 && !arm) || (p.y > sleeve && arm))) return 1.;
    if(p.y < 1.035 && p.y > trouserEnd() && !arm && x < .221) return 2.;
    return 0.;
  }
`;

export function setClothingUniforms(shader, sleeves, trousers, shoes, female) {
  shader.uniforms.longSleeves = sleeves;
  shader.uniforms.longTrousers = trousers;
  shader.uniforms.shoes = shoes;
  shader.uniforms.femaleClothing = female;
}

export function sportClothing(skins, profile, female = false) {
  const group = new THREE.Group();
  const wear = profile.clothing ?? {};
  const feet = [new THREE.Box3(), new THREE.Box3()];
  const material = new THREE.MeshStandardMaterial({
    color: wear.stoff ?? '#777b80', roughness: 1, side: THREE.FrontSide,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  material.customProgramCacheKey = () => 'avatar-sport';
  material.onBeforeCompile = shader => {
    shader.uniforms.avatarFeature = {value: featureCode(profile)};
    setClothingUniforms(shader, {value: wear.oberteil === 'aermellos' ? -1 : Number(wear.oberteil === 'lang')},
      {value: Number(wear.hose !== 'kurz')}, {value: Number(Boolean(wear.schuhe))}, {value: female});
    shader.uniforms.trouserColor = {value: new THREE.Color(wear.unten ?? wear.stoff ?? '#777b80')};
    shader.vertexShader = 'attribute vec3 avatarBase; varying vec3 clothPoint;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nclothPoint=avatarBase;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float torso = smoothstep(.68, .75, avatarBase.y) *
          (1. - smoothstep(.17, .245, abs(avatarBase.x))) *
          smoothstep(.014, .042, abs(avatarBase.z));
        vec3 clothNormal = normalize(vec3(avatarBase.x * 5., .14, sign(avatarBase.z)));
        objectNormal = normalize(mix(objectNormal, clothNormal, torso));`);
    shader.fragmentShader = 'varying vec3 clothPoint; uniform vec3 trouserColor;\n'
      + featureCut + clothingBands + '\n' + shader.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float piece=clothBand(clothPoint);
          if(piece < .5 || piece > 2.5 || avatarCut(clothPoint)) discard;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if(piece>1.5) diffuseColor.rgb = trouserColor * .86;
          float hem = abs(clothPoint.y - (piece>1.5 ? trouserEnd() : sleeveEnd()));
          bool seam = piece>1.5 || abs(clothPoint.x)>armBoundary(clothPoint.y);
          if(seam) {
            diffuseColor.rgb *= 1.-.19*(1.-smoothstep(.002,.005,abs(hem-.009)));
          }`);
  };
  if (!female) {
    // Bridge the front of the joined thigh envelopes with a continuous panel.
    // The skin keeps its anatomical shape underneath the trousers.
    const panel = new THREE.PlaneGeometry(.136, .136, 28, 32);
    const positions = panel.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i) + .794 + .021 * Math.exp(-((x / .029) ** 2))
        * (1 - THREE.MathUtils.smoothstep(positions.getY(i), -.068, -.015));
      positions.setXYZ(i, x, y, .122 - 2.2 * x * x - .8 * (y - .86) ** 2);
    }
    panel.computeVertexNormals();
    panel.setAttribute('avatarBase', positions.clone());
    const mesh = new THREE.Mesh(panel, material);
    mesh.userData.garment = true;
    group.add(mesh);
  }
  for (const skin of skins) {
    const source = skin.geometry.attributes.avatarBase;
    if (!source) continue;
    const geometry = new THREE.BufferGeometry();
    const positions = source.clone();
    if (skin.geometry.index) geometry.setIndex(skin.geometry.index.clone());
    geometry.setAttribute('avatarBase', source);
    if (wear.schuhe) for (let i = 0; i < source.count; i++) {
      if (source.getY(i) < .059) {
        const point = new THREE.Vector3().fromBufferAttribute(source, i);
        feet[Number(point.x > 0)].expandByPoint(point);
      }
    }
    geometry.setAttribute('position', positions);
    geometry.computeVertexNormals();
    const normals = geometry.attributes.normal;
    for (let i = 0; i < positions.count; i++) {
      const x = source.getX(i), y = source.getY(i), z = source.getZ(i);
      const smooth = THREE.MathUtils.smoothstep;
      const hem = Math.min(Math.abs(y - (wear.hose === 'kurz' ? .661 : .057)),
        Math.abs(y - (wear.oberteil === 'lang' ? .915 : 1.195)));
      const thickness = .004
        + .003 * (1 - smooth(hem, .005, .020));
      const fly = female ? 0 : (1 - smooth(Math.abs(x), .052, .110))
        * smooth(y, .65, .71) * (1 - smooth(y, .930, 1.005)) * smooth(z, .008, .041);
      const draped = THREE.MathUtils.lerp(z, .116 - .48 * (y - .86) ** 2, fly);
      positions.setXYZ(i,
        source.getX(i) + thickness * normals.getX(i),
        source.getY(i) + thickness * normals.getY(i),
        draped + thickness * normals.getZ(i));
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData.garment = true;
    group.add(mesh);
  }
  if (wear.schuhe) {
    const shoeMaterial = new THREE.MeshStandardMaterial({color: wear.schuhfarbe ?? '#41464d', roughness: .88});
    for (const foot of feet) {
      if (foot.isEmpty() || (profile.feature === 'prosthesis' && foot === feet[0])) continue;
      const center = foot.getCenter(new THREE.Vector3());
      const size = foot.getSize(new THREE.Vector3());
      const shoe = new THREE.SphereGeometry(1, 36, 24);
      const points = shoe.attributes.position;
      for (let i = 0; i < points.count; i++) {
        const u = points.getX(i), v = points.getY(i), w = points.getZ(i);
        const boxy = value => Math.sign(value) * Math.abs(value) ** .64;
        points.setXYZ(i, center.x + boxy(u) * (size.x * .53 + .004),
          Math.max(foot.min.y - .008, .026 + boxy(v) * .047 * (1 - .33 * w)),
          center.z + boxy(w) * (size.z * .54 + .005));
      }
      shoe.computeVertexNormals();
      const mesh = new THREE.Mesh(shoe, shoeMaterial);
      mesh.userData.garment = true;
      mesh.userData.shoeAnchor = [center.x, .057, center.z];
      group.add(mesh);
    }
  }
  return group;
}

export function disposeSportClothing(group) {
  for (const material of new Set(group.children.map(mesh => mesh.material))) material.dispose();
  for (const mesh of group.children) mesh.geometry.dispose();
  group.removeFromParent();
}
