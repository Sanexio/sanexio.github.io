import * as THREE from 'three';
import {profileIsFemale} from './avatar-profile.js';
import {featureCode, featureCut} from './appearance/avatar-features.js';
import {clothingBands, setClothingUniforms} from './appearance/avatar-clothing.js';

const bindings = new WeakMap();

export function pigment(profile, kind, fallback) {
  const hex = profile?.pigments?.[kind];
  if (typeof hex !== 'string' || !/^#[a-f0-9]{6}$/i.test(hex)) return fallback;
  const key = {skin: 'skin', hair: 'hairColor', iris: 'eyes'}[kind];
  const baseline = profile.pigmentSliders?.[key];
  const delta = Number.isFinite(baseline) ? profile[key] - baseline : 0;
  const color = new THREE.Color(hex);
  const gain = profile.pigmentGain?.[kind];
  if (Array.isArray(gain) && gain.length === 3 && gain.every(v => Number.isFinite(v) && v >= .1 && v <= 8)) {
    color.multiply(new THREE.Color().setRGB(...gain));
  }
  if (kind === 'iris') {
    const iris = color.lerp(new THREE.Color(delta >= 0 ? '#6799b3' : '#39251b'), Math.abs(delta));
    if (['kind6-ostafrika-m.webp', 'leon-portrait.png'].includes(profile.referenceFile)) {
      iris.lerp(new THREE.Color('#633918'), .51 * (1 - Math.abs(delta)));
    }
    return iris;
  }
  color.multiplyScalar(2 ** ((kind === 'skin' ? -3 : 3) * delta));
  if (kind === 'hair') {
    const gray = profile.gray - (profile.pigmentSliders?.gray ?? profile.gray);
    color.lerp(new THREE.Color(gray >= 0 ? '#e6e1d8' : '#392c23'), Math.abs(gray));
  }
  return color;
}

const beardMask = `
  float beardCoverage(vec3 p) {
    float x = abs(p.x);
    float grain = sin(p.x*1450.+p.z*880.) * sin(p.y*1460.+p.z*440.);
    float upper = 1.526 + .018*smoothstep(.018,.056,x) + .043*(1.-smoothstep(.017,.069,p.z));
    float jaw = smoothstep(-.004,.003,upper-p.y+.0009*grain)
      * smoothstep(1.478,1.493,p.y) * smoothstep(.011,.034,p.z);
    float lip = (1.-smoothstep(.020,.030,x))
      * (1.-smoothstep(.007,.010,abs(p.y-1.530)));
    float moY = 1.544 - .19*x;
    float moustache = (1.-smoothstep(.002,.005,abs(p.y-moY)))
      * (1.-smoothstep(.025,.037,x)) * smoothstep(.072,.093,p.z);
    return avatarBeard.x > 1. ? moustache : max(jaw*(1.-lip),moustache);
  }
`;

export function prepareSkin(material, beardShell = false) {
  if (bindings.has(material)) return;
  const active = {value: false};
  const skin = {value: new THREE.Color()};
  const hair = {value: new THREE.Color()};
  const scalp = {value: new THREE.Vector4()};
  const beard = {value: new THREE.Vector2()};
  const stubble = {value: 0}, aging = {value: 0};
  const brow = {value: new THREE.Color()};
  const browShape = {value: new THREE.Vector2(.003, 7)};
  const lips = {value: new THREE.Color()};
  const lipStrength = {value: 0};
  const beardColor = {value: new THREE.Color()};
  const clothed = {value: false};
  const sleeves = {value: 0}, trousers = {value: 1}, shoes = {value: 0};
  const feature = {value: 0}, femaleClothing = {value: false};
  const previous = material.onBeforeCompile;
  const cacheKey = material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    previous.call(material, shader);
    setClothingUniforms(shader, sleeves, trousers, shoes, femaleClothing);
    Object.assign(shader.uniforms, {avatarActive: active, avatarSkin: skin, avatarHair: hair,
      avatarScalp: scalp, avatarAging: aging, avatarBeard: beard, avatarStubble: stubble, avatarBrow: brow, avatarBrowShape: browShape,
      avatarBeardColor: beardColor, avatarLips: lips, avatarLipStrength: lipStrength, avatarClothed: clothed, avatarFeature: feature});
    shader.vertexShader = `attribute vec3 avatarBase; varying vec3 avatarPoint;
      uniform vec2 avatarBeard;
      uniform bool avatarActive;
    ` + (beardShell ? beardMask : '') +
      shader.vertexShader.replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        if (avatarActive) {
          float rear = 1.-smoothstep(.006,.078,avatarBase.z);
          float weight = smoothstep(1.603,1.655,avatarBase.y + rear*.019);
          vec3 skullNormal = normalize((avatarBase-vec3(0.,1.618,-.010))
            * vec3(1.,.79,.62));
          objectNormal = normalize(mix(objectNormal,skullNormal,weight));
        }
      `).replace('#include <begin_vertex>', `
        #include <begin_vertex>
        avatarPoint = avatarBase;
        ${beardShell ? `
        float amount = beardCoverage(avatarBase);
        float lengthAtChin = (1.-smoothstep(1.488,1.533,avatarBase.y));
        transformed += normal * amount * (.0013 + .003 * lengthAtChin);
        transformed.y -= amount * lengthAtChin * (.004 + .014 * avatarBeard.y);
        ` : ''}
      `);
    shader.fragmentShader = featureCut + clothingBands + `
      varying vec3 avatarPoint;
      uniform bool avatarActive, avatarClothed;
      uniform vec3 avatarSkin, avatarHair;
      uniform vec4 avatarScalp;
      uniform vec2 avatarBeard;
      uniform float avatarStubble, avatarAging;
      uniform vec3 avatarBrow, avatarBeardColor, avatarLips;
      uniform float avatarLipStrength;
      uniform vec2 avatarBrowShape;
      float ridge(float distance, float width) {
        float t = distance / width;
        return exp(-t*t);
      }
      float ageRelief(vec3 p) {
        float x = abs(p.x);
        float front = smoothstep(.055,.105,p.z);
        float forehead = ridge(x,.059) * (
          ridge(p.y-1.636-.0018*cos(55.*p.x),.0014) +
          .76*ridge(p.y-1.648-.0024*cos(48.*p.x),.0013) +
          .47*ridge(p.y-1.659-.0020*cos(42.*p.x),.0011));
        float bag = ridge(x-.038,.022) * ridge(p.y-1.586-.004*pow((x-.037)/.026,2.),.0022);
        float smile = ridge(p.y-1.545,.025)
          * ridge(x-(.027+.63*max(0.,1.565-p.y)),.0022);
        float outer = smoothstep(.048,.059,x) * (1.-smoothstep(.068,.084,x));
        float corners = outer * (ridge(p.y-1.598+.43*(x-.052),.001) +
          .65*ridge(p.y-1.597+.72*(x-.052),.001));
        float chin = ridge(x,.038)*ridge(p.y-1.516-.8*x*x,.002);
        float neck = smoothstep(.026,.075,p.z) * ridge(x,.053) *
          (ridge(p.y-1.475+1.9*x*x,.0024)+.74*ridge(p.y-1.456+1.5*x*x,.0019));
        return avatarAging * avatarAging * (.0011*neck
          + front*(.00068*forehead+.00125*bag+.00135*smile+.00063*corners+.00049*chin));
      }
    ` + beardMask + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      if (avatarActive) {
        vec3 p = avatarPoint;
        if (avatarCut(p)) discard;
        ${beardShell ? `
        float coverage = beardCoverage(p);
        if (coverage < .02) discard;
        diffuseColor.a *= smoothstep(.02,.62,coverage);
        ` : ''}
        diffuseColor.rgb = avatarSkin;
        if (avatarScalp.x > 0.) {
          float x = abs(p.x);
          float front = smoothstep(.005, .103, p.z);
          float nape = mix(1.512, 1.580, smoothstep(-.040, .028, p.z));
          float hairline = mix(nape, 1.648 + avatarScalp.w, front);
          float band = 1., softness = .006;
          if (avatarScalp.y > .5) {
            hairline = mix(1.574, 1.685, front);
            softness = .003;
            band = (1.-smoothstep(1.650,1.666,p.y)) * (1.-smoothstep(.032,.086,p.z));
          }
          float ear = smoothstep(.071,.083,x) * (1.-smoothstep(1.605,1.619,p.y))
            * smoothstep(-.046,-.024,p.z) * (1.-smoothstep(.009,.027,p.z));
          float strand = sin(620.*p.x + 450.*p.z + (2.+16.*avatarScalp.z)*sin(p.y*(90.+130.*avatarScalp.z)));
          if (avatarScalp.y < -.5) band *= 1.-smoothstep(-.019,.044,p.z);
          float coverage = smoothstep(-softness,softness,p.y-hairline+.0028*strand) * (1.-ear) * band;
          vec3 shadedHair = avatarHair * (1.+strand*(.06+.16*avatarScalp.z));
          diffuseColor.rgb = mix(diffuseColor.rgb, shadedHair, coverage * avatarScalp.x);
        }
        float x = abs(p.x);
        float browY = 1.615 - avatarBrowShape.y*(x-.033)*(x-.033) - .10*(x-.033);
        float taper = smoothstep(.015,.023,x) * (1.-smoothstep(.048,.060,x));
        float thickness = avatarBrowShape.x * mix(.40,1.,taper);
        float grain = sin(1900.*x + 720.*(p.y - browY));
        float browMask = (1.-smoothstep(thickness*.68,thickness*1.16,abs(p.y-browY+.0003*grain)))
          * taper * smoothstep(.074,.086,p.z);
        diffuseColor.rgb = mix(diffuseColor.rgb, avatarBrow, browMask*mix(.89,.68,avatarAging));
        if (avatarLipStrength > 0.) {
          float u = p.x / .032;
          float width = max(.08, 1. - u*u);
          float seam = (femaleClothing ? 1.5235 : 1.5305) + .0013*u*u;
          float cupid = .77 + .26*exp(-pow((abs(u)-.25)/.17,2.));
          float edge = (p.y > seam ? .0051*cupid : .0072) * width * mix(1.,.72,avatarAging);
          float lip = (1.-smoothstep(.73,1.,abs(p.y-seam)/edge))
            * (1.-smoothstep(.85,1.,abs(u))) * smoothstep(.092,.115,p.z);
          float split = ridge(p.y-seam,.00085) * lip;
          vec3 tone = avatarLips * (p.y > seam ? .84 : 1.11);
          diffuseColor.rgb = mix(diffuseColor.rgb, tone, lip * avatarLipStrength);
          diffuseColor.rgb *= 1.-.15*split;
        }
        float lid = ridge(x-.038,.022) * ridge(p.y-(1.605-.003*pow((x-.037)/.019,2.)),.00145)
          * smoothstep(.085,.123,p.z);
        float fold = ridge(x-.038,.020) * ridge(p.y-(1.612-.005*pow((x-.037)/.020,2.)),.00115)
          * smoothstep(.089,.122,p.z);
        float lowerLid = ridge(x-.038,.019) * ridge(p.y-(1.594+.003*pow((x-.037)/.019,2.)),.0009)
          * smoothstep(.089,.122,p.z);
        diffuseColor.rgb *= 1.-.26*lid-.095*fold-.065*lowerLid;
        float lidTone = exp(-pow((p.y-1.583)/.017, 2.) - pow((x-.037)/.034, 2.));
        float cheekTone = exp(-pow((p.y-1.548)/.032, 2.) - pow((x-.058)/.031, 2.));
        diffuseColor.rgb *= mix(vec3(1.), vec3(.91,.88,.86),
          avatarAging * smoothstep(.055,.108,p.z) * (.55*lidTone+.45*cheekTone));
        vec2 spotUV = p.xy*vec2(198.,224.);
        vec2 cell = floor(spotUV);
        float seed = fract(sin(dot(cell,vec2(172.3,36.1)))*4129.1);
        vec2 offset = .30*vec2(sin(seed*8.1),cos(seed*12.7));
        float spot = 1.-smoothstep(.06,.30,length(fract(spotUV)-.5-offset));
        float spotArea = smoothstep(.050,.079,p.z) * smoothstep(1.502,1.545,p.y);
        diffuseColor.rgb *= mix(vec3(1.),vec3(.82,.74,.68),
          spotArea * spot * step(.91,seed) * avatarAging * avatarAging);
        if (avatarBeard.x > 0.) {
          float grain = sin(p.x*1450.+p.z*880.) * sin(p.y*1460.+p.z*440.);
          float strength = ${beardShell ? '1.' : 'mix(min(avatarBeard.x * 2.2,.88), min(avatarBeard.x * .9,.45),avatarStubble)'};
          if (avatarStubble > .5) strength *= .82 + .18 * grain;
          diffuseColor.rgb = mix(diffuseColor.rgb, avatarBeardColor*(1.+.11*grain), beardCoverage(p)*strength);
        }
        if (avatarFeature == 3.) {
          float edge = .10 * sin(p.x*313. + p.y*439.) * cos(p.y*600.);
          float patchDistance = length(vec2((p.x+.035)/.025,(p.y-1.566)/.029));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.96,.75,.66),
            (1.-smoothstep(.77,1.10,patchDistance+edge)) * smoothstep(.027,.080,p.z) * .73);
        }
      }
      if (avatarClothed) {
        float piece = clothBand(avatarPoint);
        if (piece > .5) discard;
      }
    `).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      if (avatarActive && avatarAging > 0. && avatarPoint.y > 1.425) {
        // Differentiate the height field in view space so the creases
        // respond to lighting and view angle like the surrounding skin.
        float height = ageRelief(avatarPoint);
        vec3 dx = dFdx(-vViewPosition);
        vec3 dy = dFdy(-vViewPosition);
        vec3 rx = cross(dy, normal);
        vec3 ry = cross(normal, dx);
        float det = dot(dx, rx);
        vec3 slope = sign(det) * (dFdx(height)*rx + dFdy(height)*ry);
        normal = normalize(max(abs(det),1e-10)*normal + slope);
      }
    `);
  };
  material.customProgramCacheKey = () => cacheKey + ':avatar-shell/10:' + beardShell;
  bindings.set(material, {active, skin, hair, scalp, beard, stubble, aging, brow, browShape, beardColor, lips, lipStrength, clothed, feature, sleeves, trousers, shoes, femaleClothing});
}

export function applySkin(mesh, root, profile, clothed, hairColor) {
  const material = bindings.get(mesh.material);
  if (!material) return;
  const geometry = mesh.geometry;
  if (!geometry.hasAttribute('avatarBase')) {
    mesh.updateWorldMatrix(true, false);
    const toAtlas = root.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
    geometry.setAttribute('avatarBase', geometry.attributes.position.clone().applyMatrix4(toAtlas));
  }
  material.active.value = Boolean(profile);
  material.clothed.value = Boolean(clothed);
  if (!profile) return;
  const fallback = new THREE.Color('#f5c5a5').lerp(new THREE.Color('#492a20'), profile.skin);
  material.skin.value.copy(pigment(profile, 'skin', fallback));
  material.hair.value.copy(hairColor);
  if (profile.hair === 'receding') {
    material.hair.value.lerp(new THREE.Color('#a19c94'), profile.gray * .86);
  }
  const style = profile.hair;
  const cropped = profile.hair === 'crop' || profile.hair === 'receding';
  const visibleHair = !['bald', 'hijab', 'turban'].includes(style);
  const female = profileIsFemale(profile);
  material.femaleClothing.value = female;
  const visibleLine = profile.hairFit?.style === style && Number.isFinite(profile.hairFit.line)
    ? THREE.MathUtils.clamp(profile.hairFit.line, -.025, .025) : 0;
  material.scalp.value.set(visibleHair ? (cropped ? THREE.MathUtils.smoothstep(profile.density, 0, style === 'receding' ? .13 : .55) : Number(profile.density > 0)) : 0,
    style === 'receding' ? 1 : !cropped && female ? -1 : 0, profile.curl, (female ? .005 : 0) + visibleLine);
  const ada = profile.referenceFile === 'ada-portrait.png';
  material.browShape.value.set(ada ? .0045 : female ? .0034 : .0040, ada ? 14 : 8);
  material.brow.value.copy(hairColor).multiplyScalar(profile.referenceFile?.includes('albinismus') ? .88 : .52);
  const lipColor = profile.pigments?.lips;
  material.lipStrength.value = typeof lipColor === 'string' && /^#[0-9a-f]{6}$/i.test(lipColor) ? .72 : 0;
  if (material.lipStrength.value) {
    const delta = profile.skin - (profile.pigmentSliders?.skin ?? profile.skin);
    material.lips.value.set(lipColor).multiplyScalar(2 ** (-3 * delta))
      .lerp(material.skin.value, THREE.MathUtils.smoothstep(profile.age, .58, .98) * .28);
  }
  material.beardColor.value.copy(profile.beardColor ? new THREE.Color(profile.beardColor) : hairColor);
  const level = profile.beardStyle === 'moustache' && profile.beard > 0 ? 2 : profile.beard;
  material.aging.value = THREE.MathUtils.smoothstep(profile.age, .40, .80);
  material.beard.value.set(level, Number(profile.beardStyle === 'long'));
  material.stubble.value = Number(level > 0 && level < .55);
  material.shoes.value = Number(Boolean(profile.clothing?.schuhe));
  material.sleeves.value = profile.clothing?.oberteil === 'aermellos' ? -1 : Number(profile.clothing?.oberteil === 'lang');
  material.trousers.value = Number(profile.clothing?.hose !== 'kurz');
  material.feature.value = featureCode(profile);
}

const eyeBindings = new WeakMap();

// The neutral eyes are single meshes without material groups. Use their
// existing surface coordinates to isolate the iris and pupil in the material.
export function applyIris(mesh, color, separateDisc = false) {
  let binding = eyeBindings.get(mesh);
  if (!binding) {
    const {geometry, material} = mesh;
    geometry.computeBoundingBox();
    geometry.setAttribute('avatarEyeBase', geometry.attributes.position.clone());
    const center = geometry.boundingBox.getCenter(new THREE.Vector3());
    const size = geometry.boundingBox.getSize(new THREE.Vector3());
    const axes = separateDisc
      ? new THREE.Vector2(Math.max(size.x/2, .0001), Math.max(size.y/2, .0001))
      : new THREE.Vector2(.0056, .0056);
    const iris = {value: new THREE.Color()};
    const active = {value: false};
    const cacheKey = material.customProgramCacheKey();
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, {irisColor: iris, irisActive: active, irisCenter: {value: center}, irisAxes: {value: axes}});
      shader.vertexShader = 'attribute vec3 avatarEyeBase; varying vec3 eyePoint;\n' + shader.vertexShader
        .replace('#include <begin_vertex>', '#include <begin_vertex>\neyePoint = avatarEyeBase;');
      shader.fragmentShader = 'varying vec3 eyePoint; uniform vec3 irisCenter, irisColor; uniform vec2 irisAxes; uniform bool irisActive;\n'
        + shader.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          vec3 eyeEmission = vec3(0.);
          if (irisActive) {
            vec3 q = eyePoint - irisCenter;
            vec2 uv = q.xy / irisAxes;
            float radius = length(uv);
            float front = ${separateDisc ? '1.' : 'step(0.,q.z)'};
            float irisMask = front * (1.-smoothstep(.94,1.08,radius));
            float limbus = smoothstep(.83,1.08,radius);
            float streak = .94 + .06*sin(22.*atan(uv.y,uv.x) + 3.4*radius);
            float pupilMask = front * (1.-smoothstep(.32,.43,radius));
            float glint = front * (1.-smoothstep(.115,.19,length(uv-vec2(-.16,.22))));
            vec3 ring = irisColor * 1.62 + vec3(.059,.046,.039);
            vec3 base = ${separateDisc ? 'ring * .48' : 'vec3(.78,.74,.68)'};
            diffuseColor.rgb = mix(base, ring * streak * (1.-.34*limbus), irisMask);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.006,.005,.004), pupilMask);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.94,.92), glint);
            eyeEmission = ring * .15 * irisMask * (1.-pupilMask) + vec3(.52 * glint);
          }
        `).replace('#include <emissivemap_fragment>', `
          #include <emissivemap_fragment>
          totalEmissiveRadiance += eyeEmission;
        `);
    };
    material.customProgramCacheKey = () => cacheKey + ':avatar-eye-pigment/3:' + separateDisc;
    material.needsUpdate = true;
    binding = {iris, active};
    eyeBindings.set(mesh, binding);
  }
  if (!mesh.geometry.hasAttribute('avatarEyeBase')) {
    mesh.geometry.setAttribute('avatarEyeBase', mesh.geometry.attributes.position.clone());
  }
  binding.active.value = Boolean(color);
  if (color) binding.iris.value.copy(color);
}

const beardParts = new Set([
  'Regio buccalis', 'Regio mentalis', 'Regio oralis', 'Regio parotideomasseterica',
  'Trigonum submentale', 'Trigonum submandibulare', 'Sulcus mentolabialis', 'Sulcus nasolabialis', 'Philtrum',
]);
const beardShells = new WeakMap();

// The skin retains its original geometry. A separate layer follows the jaw.
export function avatarBeardShell(skin, root, profile, hairColor) {
  let group = beardShells.get(skin);
  if (!profile || profile.beard < .55 || profile.beardStyle === 'moustache') return null;
  if (!group) {
    group = new THREE.Group();
    root.updateWorldMatrix(true, true);
    const inverseRoot = root.matrixWorld.clone().invert();
    const material = new THREE.MeshStandardMaterial({roughness: .88, transparent: true, depthWrite: false});
    prepareSkin(material, true);
    skin.traverse(mesh => {
      if (!mesh.isMesh || !beardParts.has(mesh.userData.label)) return;
      const toAtlas = inverseRoot.clone().multiply(mesh.matrixWorld);
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(toAtlas);
      geometry.deleteAttribute('avatarBase');
      group.add(new THREE.Mesh(geometry, material));
    });
    root.add(group);
    beardShells.set(skin, group);
  }
  for (const mesh of group.children) applySkin(mesh, root, profile, false, hairColor);
  return group;
}
