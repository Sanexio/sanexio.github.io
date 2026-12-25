import * as THREE from 'three';
import {avatarPack, packImage, shellPoint} from './avatar-profile.js';

const geometryBindings = new WeakMap();
const materialBindings = new WeakMap();
const artworkTextures = new Map();
const emptyTexture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
emptyTexture.needsUpdate = true;

function faceTexture(id) {
  if (!id) return Promise.resolve(null);
  if (!artworkTextures.has(id)) artworkTextures.set(id, avatarPack().then(async characters => {
    const blob = await packImage(characters.find(entry => entry.id === id)?.face);
    if (!blob) return null;
    const bitmap = await createImageBitmap(blob, {imageOrientation: 'flipY'});
    const texture = new THREE.Texture(bitmap);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }).catch(() => null));
  return artworkTextures.get(id);
}

export function prepareSkin(material) {
  if (materialBindings.has(material)) return;
  const style = {value: new THREE.Vector4(-1, 0, 0, 0)};
  const texture = {value: emptyTexture};
  const previous = material.onBeforeCompile;
  material.defaultAttributeValues = {...material.defaultAttributeValues, avatarBase:[0,0,0]};
  const oldCacheKey = material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    previous.call(material, shader);
    shader.uniforms.avatarStyle = style;
    shader.uniforms.avatarTexture = texture;
    shader.vertexShader = 'attribute vec3 avatarBase; varying vec3 avatarPoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\navatarPoint=avatarBase;');
    shader.fragmentShader = 'varying vec3 avatarPoint;uniform vec4 avatarStyle;uniform sampler2D avatarTexture;\n'
      + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (avatarStyle.x >= 0.0) {
          vec3 p = avatarPoint;
          float tone = avatarStyle.x;
          diffuseColor.rgb *= mix(vec3(1.40,1.56,1.66),vec3(.32,.28,.26),tone);
          float lines = .5+.5*cos(p.y*570.+p.x*p.x*1040.);
          float eye = exp(-pow((abs(p.x)-.036)/.029,2.)-pow((p.y-1.583)/.019,2.));
          diffuseColor.rgb *= 1.-eye*lines*lines*avatarStyle.y*.17;
          float beard = exp(-pow(p.x/.049,4.)-pow((p.y-1.507)/.025,4.))*smoothstep(.065,.105,p.z);
          diffuseColor.rgb *= 1.-beard*avatarStyle.z*(.44+.25*sin(p.x*2190.)*sin(p.y*2350.));
          if (avatarStyle.w > 0.0) {
            vec2 uv=vec2(.5+p.x/.18,(p.y-1.468)/.224);
            float mask=(1.-smoothstep(.047,.077,abs(p.x)))*smoothstep(1.47,1.51,p.y)*
              (1.-smoothstep(1.64,1.68,p.y))*smoothstep(.036,.105,p.z);
            diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(avatarTexture,uv).rgb*mix(1.2,.73,tone),mask*.78);
          }
        }`);
  };
  material.customProgramCacheKey = () => oldCacheKey + ':avatar-shell/1';
  materialBindings.set(material, {style, texture, version: 0});
}

export function applySkin(mesh, root, profile, female) {
  const geometry = mesh.geometry;
  const points = geometry.attributes.position;
  let binding = geometryBindings.get(geometry);
  if (!binding) {
    mesh.updateWorldMatrix(true, false);
    root.updateWorldMatrix(true, false);
    const toAtlas = root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    const base = points.clone().applyMatrix4(toAtlas);
    geometry.setAttribute('avatarBase', base);
    const linear = new THREE.Matrix3().setFromMatrix4(toAtlas);
    binding = {base, toLocal: toAtlas.clone().invert(), neutral: points.clone(), normal: geometry.attributes.normal?.clone(),
      linear, inverseLinear: linear.clone().invert()};
    geometryBindings.set(geometry, binding);
  }

  const identity = profile ? [profile.build,profile.shoulders,profile.hips,profile.face].join(',') : '';
  if (binding.id !== identity) {
    binding.id = identity;
    const point = new THREE.Vector3();
    if (profile) {
      const normals = geometry.attributes.normal;
      const jacobian = new THREE.Matrix3();
      const direction = new THREE.Vector3();
      const h = .00005;
      for (let i=0; i<points.count; i++) {
        const x=binding.base.getX(i), y=binding.base.getY(i), z=binding.base.getZ(i);
        const moved = shellPoint(x,y,z,profile,female);
        point.fromArray(moved).applyMatrix4(binding.toLocal);
        points.setXYZ(i, point.x, point.y, point.z);
        if (normals && y > .53) {
          const columns = [[x+h,y,z],[x,y+h,z],[x,y,z+h]].map(([a,b,c]) =>
            shellPoint(a,b,c,profile,female).map((value,k) => (value-moved[k])/h));
          jacobian.set(columns[0][0],columns[1][0],columns[2][0],columns[0][1],columns[1][1],columns[2][1],
            columns[0][2],columns[1][2],columns[2][2]).premultiply(binding.inverseLinear).multiply(binding.linear).invert().transpose();
          direction.fromBufferAttribute(binding.normal,i).applyMatrix3(jacobian).normalize();
          normals.setXYZ(i,direction.x,direction.y,direction.z);
        }
      }
      if (normals) normals.needsUpdate = true;
    } else {
      points.copy(binding.neutral);
      if (binding.normal) { geometry.attributes.normal.copy(binding.normal); geometry.attributes.normal.needsUpdate = true; }
    }
    points.needsUpdate = true;
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }

  const material = materialBindings.get(mesh.material);
  if (material && material.profile !== profile) {
    material.profile = profile;
    material.style.value.set(profile?.skin ?? -1, profile?.age ?? 0, profile?.beard ?? 0, 0);
    const version = ++material.version;
    if (profile?.artworkID) void faceTexture(profile.artworkID).then(texture => {
      if (texture && version === material.version) {
        material.texture.value = texture;
        material.style.value.w = 1;
      }
    });
  }
}
