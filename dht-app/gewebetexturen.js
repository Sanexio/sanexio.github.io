import {MirroredRepeatWrapping, SRGBColorSpace, TextureLoader} from 'three';

const projectedMaterials = new WeakSet();

// Organansichten zeigen Kapsel, Serosa bzw. die natürliche Oberfläche.
// Histologische Präparate bleiben über die Gewebestufe zugänglich.
const grossOrganSurfaces = new Set([
  'leber', 'leberkapsel', 'milz', 'nierenkapsel', 'nierenrinde', 'nierenmark',
  'lung-ftu', 'lungenpleura', 'myokard', 'magenschleimhaut', 'pankreas', 'uteruswand',
]);

export function organSurfaceRepeat(name) {
  return name && !grossOrganSurfaces.has(name) ? 28 : 0;
}

export function cloneGewebematerial(material) {
  const copy = material.clone();
  if (projectedMaterials.has(material)) {
    copy.onBeforeCompile = material.onBeforeCompile;
    copy.customProgramCacheKey = material.customProgramCacheKey;
    projectedMaterials.add(copy);
  }
  return copy;
}

function projectMaterial(base, texture, repeat, quantized) {
  const material = base.clone();
  const previous = base.onBeforeCompile;
  const cacheKey = base.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    shader.uniforms.gewebeMap = {value: texture};
    shader.vertexShader = 'varying vec3 gewebeP;\nvarying vec3 gewebeN;\n'
      + (quantized ? shader.vertexShader.replace('#include <project_vertex>', `
        // Apply the node scale that decodes quantized positions. Keep the
        // projection fixed to the mesh as its position and orientation change.
        vec3 gewebeScale = max(vec3(
          length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)
        ), vec3(0.000001));
        gewebeP = transformed * gewebeScale * ${repeat.toFixed(1)};
        gewebeN = objectNormal / gewebeScale;
        #include <project_vertex>`) : shader.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>\ngewebeP = position * ${repeat.toFixed(1)};\ngewebeN = normal;`));
    shader.fragmentShader = 'varying vec3 gewebeP;\nvarying vec3 gewebeN;\nuniform sampler2D gewebeMap;\n'
      + shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + [
        'vec3 gewebeW = pow(abs(normalize(gewebeN)), vec3(4.0));',
        'gewebeW /= max(dot(gewebeW, vec3(1.0)), 0.0001);',
        'vec3 gewebe = texture2D(gewebeMap, gewebeP.yz).rgb * gewebeW.x',
        '            + texture2D(gewebeMap, gewebeP.xz).rgb * gewebeW.y',
        '            + texture2D(gewebeMap, gewebeP.xy).rgb * gewebeW.z;',
        'diffuseColor.rgb *= mix(vec3(1.0), gewebe, 0.42);',
      ].join('\n'));
  };
  material.customProgramCacheKey = () => cacheKey + ':gewebetextur/' + repeat + '/' + quantized;
  projectedMaterials.add(material);
  return material;
}

export function createGewebetexturen(catalog, register) {
  if (register.version !== 1 || !register.zuordnung || !register.gewebeklassen
      || !register.ta2_je_struktur || !register.zuordnung_nach_katalog_id) {
    throw new Error('Unbekanntes Format der Gewebetexturen.');
  }
  const index = {};
  for (const figure of ['male', 'female']) {
    const direct = new Map(), aliases = new Map();
    for (const entry of catalog[figure]) {
      const ta2 = register.ta2_je_struktur[entry.id];
      const record = ta2 ? register.zuordnung[ta2] : register.zuordnung_nach_katalog_id[entry.id];
      const texture = record && /^[a-z0-9][a-z0-9-]*$/.test(record.textur)
        && register.gewebeklassen[record.gewebe]?.textur === record.textur ? record.textur : null;
      direct.set(entry.id, texture);
      for (const id of entry.web) {
        if (!aliases.has(id)) aliases.set(id, new Set());
        aliases.get(id).add(texture);
      }
    }
    index[figure] = {direct, aliases};
  }
  const loader = new TextureLoader();
  const images = new Map();
  const variants = new WeakMap();
  const load = name => {
    if (!images.has(name)) {
      const url = new URL('./texturen/' + name + '.jpg', import.meta.url);
      const texture = loader.loadAsync(url.href);
      images.set(name, texture.then(texture => {
        texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
        texture.colorSpace = SRGBColorSpace;
        return texture;
      }).catch(() => {
        console.warn('Gewebetextur konnte nicht geladen werden:', name);
        return null;
      }));
    }
    return images.get(name);
  };
  return async (meshes, figure) => {
    const {direct, aliases} = index[figure];
    await Promise.all(meshes.map(async mesh => {
      const base = mesh.material;
      if (mesh.userData.garment || !base?.isMeshStandardMaterial || base.map
          || !mesh.geometry.attributes.normal || projectedMaterials.has(base)) return;
      const id = mesh.userData.id;
      const candidates = aliases.get(id);
      const name = direct.has(id) ? direct.get(id)
        : candidates?.size === 1 ? candidates.values().next().value : null;
      const repeat = organSurfaceRepeat(name);
      if (!repeat) return;
      const texture = await load(name);
      if (!texture) return;
      if (!variants.has(base)) variants.set(base, new Map());
      const byTexture = variants.get(base);
      const quantized = !(mesh.geometry.attributes.position.array instanceof Float32Array);
      const variant = name + ':' + quantized;
      if (!byTexture.has(variant)) byTexture.set(variant, projectMaterial(base, texture, repeat, quantized));
      mesh.material = byTexture.get(variant);
      mesh.userData.gewebetextur = name;
    }));
  };
}
