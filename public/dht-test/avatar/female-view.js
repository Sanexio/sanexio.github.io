import { loadHistology } from './histology-catalog.js';
import { loadFemaleGroups, loadFemaleOriginalDetails } from './female-groups.js';
import { loadFemaleDetailPackages } from './female-connective-tissue.js';
import {femaleSourceNodes} from './frauatlas-quellen.js';
import {attachOrganAtlas} from './organatlas-suche.js';
import {organSearchTerms} from './organnamen.js';
import {femaleDataMarkers} from './female-data-markers.js';
import {mountAvatarShell,layerChoices,peelLayers} from './explore-shell.js';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {studio,outlineMaterial,calmGlassFace} from './look1-style.js';
import {smoothHullNormals} from './smooth-hull.js';
import {MeshoptDecoder} from './vendor/meshopt/meshopt_decoder.js';
import {layerLifecycle,organsAfterPaint,surfaceSelection,replayPendingSelection} from './layer-lifecycle.js';
import {femaleLabel, femaleBindingAllowed, femaleFitNote} from './female-policy.js';
import { fillFemaleOrganDetail } from './female-organ-learner.js';

const BASE = new URL('./', import.meta.url);
const LIMIT = 400000;
const systemLayer = system => system === 'VH_F_skeletal_system' ? 'skelett' : system === 'VH_F_muscular_system' ? 'muskel' : 'organ';
const button = (id, text, fn) => {
  const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'secondary'; b.textContent = text; b.addEventListener('click', fn); return b;
};

export async function createFemaleView(host, register, {signal,onDataOrgan=()=>{}} = {}) {
  mountAvatarShell(host);
  [...host.querySelectorAll('#technical-info > p')].at(-1).textContent=femaleFitNote;
  const reasonNode=document.createElement('p');reasonNode.id='avatar-binding-reason';reasonNode.className='notice';host.querySelector('#technical-info').append(reasonNode);
  const credits=document.createElement('p');credits.id='female-credits';host.querySelector('#technical-info').append(credits);
  host.querySelector('#muscle-coverage').textContent='Illustrativ eingepasste weibliche Atlasstrukturen; keine individuelle Morphometrie.';
  host.querySelector('.quick-suggestions').replaceChildren();
  const status = host.querySelector('#avatar-status'), detail = host.querySelector('#avatar-treffer'), reason = host.querySelector('#avatar-binding-reason');
  const select = host.querySelector('#anatomie-struktur'), search = host.querySelector('#anatomie-suche');
  const viewport = host.querySelector('.avatar-viewport'), labels = host.querySelector('.avatar-labels'), actions = host.querySelector('.avatar-actions');
  const BLUT_AUSSTRICH = {
    id: 'dht:blut-ausstrich',
    names: { de: ['Blut'] },
    mesh: 'Ausstrich · Hämatologie',
    quality: 'gesichert',
    reason: 'Lehrpfad Blutausstrich (V1 haematologie-haematokrit).',
  };
  const BRUSTDRUESE = {
    id: 'dht:brustdruese',
    names: { de: ['Brustdrüse'], la: 'Glandula mammaria' },
    mesh: 'Brustdrüse · reproduktion-brustdruese',
    quality: 'gesichert',
    reason: 'Lehrpfad Brustdrüse (V1 reproduktion-brustdruese).',
  };
  const FETTGEWEBE = {
    id: 'dht:fettgewebe',
    names: { de: ['Fettgewebe'], la: 'Textus adiposus' },
    mesh: 'Fettgewebe · stoffwechsel-fettgewebe',
    quality: 'gesichert',
    reason: 'Lehrpfad Fettgewebe (V1 stoffwechsel-fettgewebe).',
  };
  const ILEUM_PEYER = {
    id: 'dht:ileum-peyer',
    names: { de: ['Ileum'], la: 'Ileum' },
    mesh: 'Peyer-Plaques · verdauung-ileum-peyer',
    quality: 'gesichert',
    reason: 'Lehrpfad Ileum/Peyer und Resorption (DHTVOR5 verdauung-ileum-peyer).',
  };
  const ENDPLATTE = {
    id: 'dht:motorische-endplatte',
    names: { de: ['Motorische Endplatte'] },
    mesh: 'Neuromuskuläre Übertragung',
    quality: 'gesichert',
  };
  const LEBER_LEHR = {
    id: 'dht:verdauung-leberlaeppchen',
    names: { de: ['Leber'], la: 'Hepar' },
    mesh: 'Leberläppchen · Gallebildung · Gallefluss',
    quality: 'gesichert',
  };
  const isLeberLehr = entry => entry?.id === LEBER_LEHR.id;
  const VAGINA_LEHR = {
    id: 'dht:reproduktion-vagina',
    names: { de: ['Vagina'], la: 'Vagina' },
    mesh: 'Plattenepithel · Glykogen · vaginaler pH',
    quality: 'gesichert',
    reason: 'Lehrpfad Vaginal-pH (DHTVOR6 reproduktion-vagina).',
  };
  const ENDOMETRIUM = {
    id: 'dht:reproduktion-endometrium',
    names: { de: ['Gebaermutterschleimhaut'], la: 'Endometrium' },
    mesh: 'Schleimhautzyklus · Sekretionsphase',
    quality: 'gesichert',
  };
  const isEndometrium = entry => entry?.id === ENDOMETRIUM.id;
  const CORPUS_LUTEUM = {
    id: 'dht:reproduktion-corpus-luteum',
    names: { de: ['Gelbkörper'], la: 'Corpus luteum' },
    mesh: 'Lutealphase · Progesteron',
    quality: 'gesichert',
    reason: 'Lehrpfad zu Gelbkörper und Progesteron.',
  };
  const SYNOVIALMEMBRAN = {
    id: 'dht:bewegung-synovialmembran',
    names: { de: ['Synovialmembran'], la: 'Membrana synovialis' },
    mesh: 'Synoviozyten · Synovia · Schmierung',
    quality: 'gesichert',
    reason: 'Lehrpfad Synovia-Schmierung (DHTVOR9 bewegung-synovialmembran).',
  };
  const TUBA_UTERINA = {
    id: 'dht:reproduktion-tuba-uterina',
    names: { de: ['Eileiter'], la: 'Tuba uterina' },
    mesh: 'Flimmerepithel · Eizelltransport',
    quality: 'gesichert',
    reason: 'Lehrpfad Zilienschlag und Transportzeit (DHTVOR9 reproduktion-tuba-uterina).',
  };
  const GALLENBLASE = {
    id: 'dht:verdauung-gallenblase',
    names: { de: ['Gallenblase'], la: 'Vesica biliaris' },
    mesh: 'Schleimhautfalten · Eindickung · CCK',
    quality: 'gesichert',
    reason: 'Lehrpfad Gallenblasenhistologie und CCK-Modell (DHTVOR9 verdauung-gallenblase).',
  };
  const SINUSKNOTEN = {
    id: 'dht:herz-sinusknoten',
    names: { de: ['Sinusknoten'], la: 'Nodus sinuatrialis' },
    mesh: 'Schrittmacherzellen · Knotenarterie',
    quality: 'gesichert',
  };
  const NIERENMARK = {
    id: 'dht:harnsystem-nierenmark-sammelrohr',
    names: { de: ['Nierenmark'], la: 'Medulla renalis' },
    mesh: 'Sammelrohr · Henle-Schleife · Vasa recta',
    quality: 'gesichert',
  };
  const EPIPHYSENFUGE = {
    id: 'dht:bewegungsapparat-epiphysenfuge',
    names: { de: ['Wachstumsfuge'], la: 'Epiphysenfuge' },
    mesh: 'Schienbein · Längenwachstum',
    quality: 'gesichert',
  };
  const isEpiphysenfuge = entry => entry?.id === EPIPHYSENFUGE.id;
  const isNierenmark = entry => entry?.id === NIERENMARK.id;
  const isSinusknoten = entry => entry?.id === SINUSKNOTEN.id;
  const dhtLehrEntry = id =>
    id === 'dht:blut-ausstrich' ? BLUT_AUSSTRICH
    : id === 'dht:brustdruese' ? BRUSTDRUESE
    : id === 'dht:fettgewebe' ? FETTGEWEBE
    : id === 'dht:ileum-peyer' ? ILEUM_PEYER
    : id === 'dht:bewegung-synovialmembran' ? SYNOVIALMEMBRAN
    : id === 'dht:reproduktion-tuba-uterina' ? TUBA_UTERINA
    : id === 'dht:verdauung-gallenblase' ? GALLENBLASE
    : id === SINUSKNOTEN.id ? SINUSKNOTEN
    : id === EPIPHYSENFUGE.id ? EPIPHYSENFUGE
    : id === NIERENMARK.id ? NIERENMARK
    : id === ENDOMETRIUM.id ? ENDOMETRIUM
    : id === CORPUS_LUTEUM.id ? CORPUS_LUTEUM
    : id === LEBER_LEHR.id ? LEBER_LEHR
    : id === VAGINA_LEHR.id ? VAGINA_LEHR
    : id === ENDPLATTE.id ? ENDPLATTE
    : null;
  const isThymus = e => Boolean(e && (e.ta2_id === 'TA2:5153' || e.ta2_id === 'TA2:5152:M' || /thymus/i.test(e.mesh || '')));
  const isBlutAusstrich = e => Boolean(e && e.id === 'dht:blut-ausstrich');
  const isBrustdruese = e => Boolean(e && e.id === 'dht:brustdruese');
  const isFettgewebe = e => Boolean(e && e.id === 'dht:fettgewebe');
  const isIleumPeyerLehr = e => Boolean(e && e.id === 'dht:ileum-peyer');
  const isSynovialmembranLehr = e => Boolean(e && e.id === 'dht:bewegung-synovialmembran');
  const isTubaUterinaLehr = e => Boolean(e && e.id === 'dht:reproduktion-tuba-uterina');
  const isGallenblaseLehr = e => Boolean(e && e.id === 'dht:verdauung-gallenblase');
  const isGallenblaseOrgan = e =>
    Boolean(e && (e.id === 'female:node:560' || e.ta2_id === 'TA2:3081' || /gallbladder/i.test(e.mesh || '')));
  const isCornea = e => Boolean(e && (e.ta2_id === 'TA2:6744' || e.id === 'female:node:47' || e.id === 'female:node:58' || /cornea/i.test(e.mesh || '')));
  const isAppendix = e => Boolean(e && (e.ta2_id === 'TA2:2976' || e.ta2_id === 'TA2:2976:M' || e.id === 'female:node:490' || /vermiform_appendix/i.test(e.mesh || '')));
  const isUreter = e => Boolean(e && (e.ta2_id === 'TA2:3394' || e.id === 'female:node:643' || e.id === 'female:node:663' || /ureter/i.test(e.mesh || '')));
  const isCholedochus = e => Boolean(e && (e.ta2_id === 'TA2:3103' || e.ta2_id === 'TA2:3103:M' || e.id === 'female:node:516' || /common_bile_duct/i.test(e.mesh || '')));
  const isEpiglottis = e => Boolean(e && (e.ta2_id === 'TA2:3190' || e.ta2_id === 'TA2:3190:M' || e.ta2_id === 'TA2:965' || e.id === 'female:node:889' || /epiglottis/i.test(e.mesh || '')));
  const isOvary = e => Boolean(e && (e.id === 'female:node:469' || e.id === 'female:node:470'));
  const isUterineBody = entry => entry?.id === 'female:node:473';
  const isVaginaLehr = e => e?.id === VAGINA_LEHR.id;
  const isVagina = e => isVaginaLehr(e) || e?.id === 'female:node:431' || e?.ta2_id === 'TA2:3523';
  const isLymphZoom = e => Boolean(e && (e.id === 'female:node:955' || e.ta2_id === 'TA2:5193'));
  const isKnorpelZoom = e =>
    Boolean(e && (e.id === 'female:node:999' || e.id === 'female:node:1035' || e.ta2_id === 'TA2:1386' || e.ta2_id === 'TA2:1386:M' || e.ta2_id === 'TA2:1386:R' || /^kms2:bone:femur/i.test(e.id || '')));
  const isEndplatteZoom = e =>
    e?.id === ENDPLATTE.id || /^(?:atlas:muskel|kms2:muscle):2614:[LR]$/.test(e?.id || '');
  const isRiechZoom = e => Boolean(e && e.ta2_id === 'TA2:3158:M');
  const isVestibularZoom = e =>
    Boolean(e && (e.id === 'female:node:168' || e.id === 'female:node:302' || /^kms2:bone:temporal-bone/i.test(e.id || '')));
  const isChordae = e =>
    Boolean(e && (e.id === 'female:node:689' || e.id === 'female:node:690' || /mitral_valve|tricuspid_valve|chordae/i.test(e.mesh || '')));
  const hasTissueZoom = e =>
    isLeberLehr(e) || isEndometrium(e) || isSinusknoten(e) || isNierenmark(e) || isEpiphysenfuge(e) || e?.id === CORPUS_LUTEUM.id || e?.id === 'female:node:505' || isThymus(e) || isBlutAusstrich(e) || isBrustdruese(e) || isFettgewebe(e) || isIleumPeyerLehr(e) || isGallenblaseLehr(e) || isGallenblaseOrgan(e) || isTubaUterinaLehr(e) || isSynovialmembranLehr(e) || isCornea(e) || isAppendix(e) || isUreter(e) || isChordae(e) || isCholedochus(e) || isEpiglottis(e) || isOvary(e) || isVagina(e) || isUterineBody(e) || isLymphZoom(e) || isKnorpelZoom(e) || isEndplatteZoom(e) || isRiechZoom(e) || isVestibularZoom(e);
  host.setAttribute('aria-busy', 'true');
  const progress = host.querySelector('#male-load-progress'); progress.id = 'female-load-progress';
  progress.setAttribute('aria-label', 'Weibliche Teilansicht laden');
  const paint = () => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
  status.textContent = 'Weibliche Teilansicht wird geladen …'; await paint();
  const web = await (await fetch(new URL('female-web.json', BASE), {signal})).json();
  if(web.original_sha256!==register.geometry.sha256)throw Error('Webfassung passt nicht zum Originalregister');
  const digest=async data=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(b=>b.toString(16).padStart(2,'0')).join('');
  async function download(spec,quiet=false){
    const response=await fetch(new URL(spec.file,BASE),{signal});if(!response.ok)throw Error('3D-Datei fehlt: '+spec.file);
    if(!quiet){progress.hidden=false;progress.max=spec.bytes;progress.value=0;}
    const reader=response.body.getReader(),chunks=[];let received=0;
    while(true){const {done,value}=await reader.read();if(done)break;chunks.push(value);received+=value.length;
      if(!quiet){progress.value=received;status.textContent=`Weibliche Ansicht wird geladen … ${Math.min(100,Math.floor(received/spec.bytes*100))} %`;}}
    const data=new Uint8Array(received);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
    if(received!==spec.bytes||await digest(data)!==spec.sha256)throw Error('Weibliche Webgeometrie-Prüfsumme abweichend');return data.buffer;
  }
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  async function parse(bytes){let timer;try{return await Promise.race([new Promise((resolve,reject)=>loader.parse(bytes,BASE.href,resolve,reject)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Weibliche Ansicht konnte in diesem Browser nicht vorbereitet werden.')),60000);})]);}finally{clearTimeout(timer);}}
  const gltf=await parse(await download(web));
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),device=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'';
  const economy=/swiftshader|llvmpipe|softpipe|software/i.test(device);
  host.dataset.renderer=device;host.dataset.renderQuality=economy?'economy':'full';
  const SurfaceMaterial=economy?THREE.MeshLambertMaterial:THREE.MeshStandardMaterial;
  renderer.setPixelRatio(economy?.75:Math.min(devicePixelRatio,2));renderer.domElement.id='avatar-canvas';
  renderer.domElement.setAttribute('aria-label','Weiblicher Glas-Avatar; ziehen zum Drehen, Rad zum Zoomen');viewport.prepend(renderer.domElement);
  const scene=new THREE.Scene();scene.add(gltf.scene);
  const disposeStudio=studio(renderer,scene,viewport,{economy});
  viewport.style.background='radial-gradient(ellipse at 45% 26%, #426b80 0%, #294d66 57%, #183649 100%)';
  const camera = new THREE.PerspectiveCamera(34, 1, 0.001, 100000);
  const controls = new OrbitControls(camera, renderer.domElement);
  const detailPackages = await loadFemaleDetailPackages(web.original_sha256, signal);
  const entries = [...register.entries, ...detailPackages.entries];
  const layerById=new Map(Object.entries(web.layers).flatMap(([layer,packs])=>packs.flatMap(p=>p.ids.map(id=>[id,layer]))));
  for (const entry of detailPackages.entries) layerById.set(entry.id, entry.detailLayer);
  const objects=new Map(entries.map(entry=>[entry.id,{entry,object:null,triangles:0,layer:layerById.get(entry.id)}]));
  const [organGroups, originalDetails] = await Promise.all([
    loadFemaleGroups(web.original_sha256, layerById, signal),
    loadFemaleOriginalDetails(web.original_sha256, layerById, new Set(objects.keys()), signal),
  ]);
  const groups = [...organGroups, ...originalDetails.groups];
  const groupByID = new Map(groups.map(group => [group.id, group]));
  const entryFor = id => groupByID.get(id) || objects.get(id)?.entry;
  const layerFor = id => groupByID.get(id)?.layer || objects.get(id)?.layer;
  const markers=femaleDataMarkers({THREE,viewport,objects,camera,onDataOrgan});
  let markerSignature=null;
  const skin=gltf.scene;skin.updateWorldMatrix(true,true);let skinTriangles=0,skinOpacity=1;
  skin.traverse(m=>{if(m.isMesh){skinTriangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;smoothHullNormals(m.geometry);m.material=outlineMaterial(economy,true);m.userData.skinMaterial=m.material;m.userData.outlineMaterial=outlineMaterial(economy);m.userData.faceMaterial=calmGlassFace(m,economy,1.48);}});
  const layerStatus=host.querySelector('#layer-status');
  const {ensureLayer,loaded}=layerLifecycle({host,progress,layerStatus,
    async load(value,{background,added}){
      // These HRA structures are already fitted and bound in this atlas's organ packs.
      if(value==='nerven'){await ensureLayer('organ',{background});return;}
      const detailPackage = detailPackages.packages.get(value) ?? originalDetails.packages.get(value);
      for(const spec of detailPackage ? [detailPackage] : (web.layers[value] || [])){
        const group=(await parse(await download(spec,background))).scene;
        const ids=[];
        group.traverse(o=>{if(!o.isMesh)return;const id=o.userData.id,a=objects.get(id);if(!a||!spec.ids.includes(id)||o.userData.nicht_eingepasst!==false||o.userData.show_with_shell!==true)throw Error('Einpassungsbindung abweichend');
          let triangles=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
          const isConnective = value === 'binde' || a.entry.detailLayer === 'binde' ||
            (originalDetails.packages.has(value) && /ligament/i.test(a.entry.mesh));
          smoothHullNormals(o.geometry);o.material=new SurfaceMaterial({color:value==='skelett'?0xe8ddbb:isConnective?0xd5b273:0xb75743,...(economy?{}:{roughness:.45}),side:THREE.DoubleSide,forceSinglePass:true});
          o.userData.baseColor=o.material.color.clone();o.userData.entry=a.entry;
          a.object=o;a.triangles=triangles;o.visible=false;ids.push(id);added.push(id);
        });
        if(ids.length!==spec.ids.length)throw Error('Einpassungsumfang abweichend');scene.add(group);
      }
    },
    rollback(added){for(const id of added){const a=objects.get(id);a.object?.removeFromParent();a.object?.geometry.dispose();a.object?.material.dispose();a.object=null;}}
  });
  // World bounds and camera only: no deformation, fitted coordinates or relations.
  const bounds = new THREE.Box3().setFromObject(skin), center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
  let layer = 'haut', selected = null, labelsOn = false, lastHit = null, generation=0,initialLayerApplied=false;
  function selectionBox(entry) {
    if (!entry) return null;
    const group = groupByID.get(entry.id);
    if (!group && !femaleBindingAllowed(entry) && !detailPackages.packageByID.has(entry.id)) return null;
    const ids = group?.segments || [entry.id];
    const meshes = ids.map(id => objects.get(id)?.object);
    if (meshes.some(mesh => !mesh)) return null;
    return meshes.reduce((box, mesh) => box.union(new THREE.Box3().setFromObject(mesh)), new THREE.Box3());
  }
  function frame(box, factor = 1.12, fitDetail = false) {
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dir = camera.position.clone().sub(controls.target).normalize(); if (!dir.lengthSq()) dir.set(0, 0, 1);
    let distance = Math.max(s.y, s.x / camera.aspect, s.z, size.y / 100) / (2 * tangent) * factor;
    if (fitDetail) {
      const horizontal = new THREE.Vector3().crossVectors(camera.up, dir).normalize();
      const vertical = new THREE.Vector3().crossVectors(dir, horizontal).normalize();
      const halfExtent = axis => (Math.abs(axis.x) * s.x + Math.abs(axis.y) * s.y + Math.abs(axis.z) * s.z) / 2;
      const visibleExtent = Math.max(halfExtent(vertical), halfExtent(horizontal) / camera.aspect, size.y / 200);
      distance = halfExtent(dir) + visibleExtent / tangent * factor;
    }
    controls.target.copy(c); camera.position.copy(c).addScaledVector(dir, distance); controls.update(); render();
  }
  function render() {
    renderer.render(scene, camera); markers.paint();labels.replaceChildren();
    if (!labelsOn) return;
    const candidates = [...objects.values()].filter(a => a.object?.visible);
    if (selected) candidates.sort((a, b) => Number(b.entry.id === selected.id) - Number(a.entry.id === selected.id));
    for (const a of candidates.slice(0, 6)) {
      const p = new THREE.Box3().setFromObject(a.object).getCenter(new THREE.Vector3()).project(camera);
      if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1) continue;
      const el = document.createElement('span'); el.className = 'avatar-label'; el.textContent = femaleLabel(a.entry); el.dataset.entry = a.entry.id; el.style.whiteSpace = 'normal'; el.style.maxWidth = '220px';
      el.style.left = `${Math.max(0, Math.min(viewport.clientWidth - 180, (p.x + 1) * viewport.clientWidth / 2))}px`; el.style.top = `${(1 - p.y) * viewport.clientHeight / 2}px`; labels.append(el);
    }
  }
  function visibility() {
    skin.traverse(m=>{if(m.isMesh)m.material=layer==='haut'?[m.userData.skinMaterial,m.userData.faceMaterial]:m.userData.outlineMaterial;});
    const isolatedOriginal = groupByID.get(selected?.id)?.isolated === true;
    skin.visible = !isolatedOriginal;
    let triangles=isolatedOriginal ? 0 : skinTriangles,omitted=0;
    // Torso organs first in the glass overview; no skull/eye fragments in the face.
    const priority=a=>/bronchopulmonary|^VH_F_(left|right)_(cardiac_atrium|ventricle)$|^VH_F_interventricular_septum$/i.test(a.entry.mesh)?0:/mammary_lobes/i.test(a.entry.mesh)?1:/lung|stomach|intestin|colon|uter|heart|bladder/i.test(a.entry.mesh)?2:3;
    const selectedParts = new Set(groupByID.get(selected?.id)?.segments || (selected ? [selected.id] : []));
    const isolateOrganGroup = isolatedOriginal || selected?.id.startsWith('female:kidney:') || selected?.id.startsWith('female:liver:') || detailPackages.packageByID.has(selected?.id);
    const ordered=[...objects.values()].filter(a=>a.object).sort((a,b)=>Number(markers.present.has(b.entry.id))-Number(markers.present.has(a.entry.id))||Number(selectedParts.has(b.entry.id))-Number(selectedParts.has(a.entry.id))||priority(a)-priority(b));
    for(const a of ordered){
      const box=new THREE.Box3().setFromObject(a.object),c=box.getCenter(new THREE.Vector3());
      const activePart = selectedParts.has(a.entry.id);
      const visibleContext = markers.present.has(a.entry.id) || (layer === 'haut'
        ? a.layer === 'organ' && c.y < size.y * .85
        : layer === 'nerven' ? a.entry.system === 'VH_F_nervous_system' : a.layer === layer);
      const wanted = activePart || (!isolateOrganGroup && !detailPackages.packageByID.has(a.entry.id) && visibleContext);
      a.object.visible=Boolean(wanted&&triangles+a.triangles<=LIMIT);
      if(a.object.visible)triangles+=a.triangles;else if(wanted)omitted++;
      surfaceSelection(a.object.material,a.object.userData.baseColor,{selected:activePart,muted:Boolean(selected&&!activePart),opacity:layer==='haut'?.44:1});
    }
    status.textContent=`Weiblicher Glas-Avatar lokal bereit · 761 von 868 Strukturen eingepasst · ${triangles.toLocaleString('de-DE')} Dreiecke · ${omitted} Objekte durch Detailbudget ausgeblendet`;
    if(layer==='haut'&&host.dataset.organs==='error')layerStatus.textContent='Organe konnten nicht geladen werden. Die Glasfigur bleibt bedienbar.';
    else layerStatus.textContent=(layerChoices.find(c=>c[0]===layer)?.[2]||layer)+' · bereit';
    host.dataset.layer=layer;host.dataset.triangles=triangles;host.dispatchEvent(new CustomEvent('avatar-layer',{bubbles:true,detail:{layer}}));
    for(const b of host.querySelectorAll('[data-layer]'))b.setAttribute('aria-pressed',String(b.dataset.layer===layer));
    host.querySelector('#layer-peel').value=peelLayers.indexOf(layer);
    host.querySelector('#layer-peel').setAttribute('aria-valuetext',layerChoices.find(c=>c[0]===layer)?.[2]||'');render();
  }
  function binding(e) {
    tissueView?.hide();
    updateTissueButton();
    const allowed = Boolean(selectionBox(e));
    for (const id of ['avatar-focus', 'avatar-region']) host.querySelector('#' + id).disabled = !allowed;
    reason.textContent = groupByID.has(e?.id) ? e.reason : e&&!layerFor(e.id) ? 'Strukturbindung gesperrt: in der weiblichen Ansicht noch nicht enthalten.' : allowed ? 'Gesicherte terminologische Einzelbindung. Kamera zeigt die vorhandene Quellgeometrie; keine klinische Lageabnahme.' : 'Strukturbindung gesperrt: ' + (!e ? 'keine gesicherte Struktur gewählt.' : e.quality === 'gesichert' ? 'nur ein Oberbegriff ist belegt, keine Einzelidentität.' : `${e.quality === 'wahrscheinlich' ? 'Benennung nur wahrscheinlich' : 'Struktur noch nicht benannt'}; keine gesicherte Zuordnung.`);
  }
  async function choose(e,hit=null){
    const task=++generation, entryLayer=layerFor(e.id);
    const commitSelection=()=>{
      selected=e;lastHit=hit;select.value=dhtLehrEntry(e.id)?.id || e.id;
      fillFemaleOrganDetail(detail, e);
      host.dataset.selected=e.id;const badge=host.querySelector('#canvas-name');badge.querySelector('p').textContent=femaleLabel(e);badge.hidden=false;return badge;
    };
    if (isLeberLehr(e) || isEndometrium(e) || isSinusknoten(e) || isNierenmark(e) || isEpiphysenfuge(e) || e.id === CORPUS_LUTEUM.id || isBlutAusstrich(e) || isBrustdruese(e) || isFettgewebe(e) || isIleumPeyerLehr(e) || isGallenblaseLehr(e) || isTubaUterinaLehr(e) || isSynovialmembranLehr(e) || isVaginaLehr(e) || e.id === ENDPLATTE.id) {
      commitSelection();
      layer = 'organ';
      document.querySelector('#schicht-wahl').value = layer;
      binding(e);
      visibility();
      await openTissueZoom(e);
      syncHistologieButton();
      return;
    }
    if(!entryLayer){
      const badge=commitSelection();
      detail.append(document.createTextNode(' — in der weiblichen Ansicht noch nicht enthalten. '));
      badge.querySelector('p').append(document.createTextNode(' · in der weiblichen Ansicht noch nicht enthalten'));
      if (femaleSourceNodes.has(e.source_node_index)) {
        const source = button('female-source-model', 'Quellmodell einzeln ansehen', async () => {
          source.disabled = true;
          try {
            const {openOrganAtlas} = await import('./organatlas-ansicht.js');
            if (!signal?.aborted && host.isConnected) await openOrganAtlas(host, 'frau2-' + e.source_node_index, 'frauatlas', signal);
          } catch {
            if (!signal?.aborted) source.textContent = 'Quellmodell erneut öffnen';
          } finally { source.disabled = false; }
        });
        detail.append(source);
      }
      detail.append(button('female-missing-male','Zur männlichen Ansicht',()=>document.querySelector('#avatar-maennlich')?.click()));
      binding(e);
      visibility();
      if (isEpiglottis(e)) {
        await openTissueZoom(e);
        syncHistologieButton();
      }
      return;
    }
    try {
      const sources = e.isolated ? new Set(e.segments.map(id => originalDetails.packageByID.get(id) ?? layerById.get(id))) :
        [detailPackages.packageByID.get(e.id) || entryLayer];
      for (const source of sources) {
        await ensureLayer(source);
        if (task !== generation || signal?.aborted) return;
      }
      if (groupByID.has(e.id) && !selectionBox(e)) throw Error('Strukturgruppe konnte nicht vollständig geladen werden.');
      commitSelection();layer=layer==='nerven'&&e.system==='VH_F_nervous_system'?'nerven':entryLayer;document.querySelector('#schicht-wahl').value=layer;binding(e);visibility();
      if (hasTissueZoom(e)) await openTissueZoom(e);
      else tissueView?.hide();
      syncHistologieButton();
    }catch(error){if(task===generation){select.value=selected?.id||'';layerStatus.textContent=error.message;}}
  }
  const rotate = angle => {camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).add(controls.target); controls.update(); render();};
  const zoom = f => {camera.position.sub(controls.target).multiplyScalar(f).add(controls.target); controls.update(); render();};
  const frameSelection = factor => { const box = selectionBox(selected); if (box) frame(box, factor, selected?.detailLayer === 'organ'); };
  let tissueView, tissueMount, disposed = false;
  let syncHistologieButton = () => {};
  const tissueIDs = new Set();
  async function openTissueZoom(entry) {
    tissueMount ||= import('./zoom-view.js').then(module => module.mountZoom(host, {
      body: () => frame(bounds),
      organ: () => {
        const object = objects.get(selected?.id)?.object;
        frame(object ? new THREE.Box3().setFromObject(object) : bounds, 2, true);
      },
    }));
    tissueView = await tissueMount;
    if (disposed || signal?.aborted) { tissueView.dispose(); return; }
    const zoomEntry = isUterineBody(entry)
      ? { ...entry, id: 'dht:reproduktion-myometrium', names: { de: ['Gebärmutter'], la: 'Corpus uteri' }, geometry: [entry.id] }
      : isVagina(entry)
      ? { ...entry, names: VAGINA_LEHR.names, geometry: [entry.id] }
      : isBlutAusstrich(entry)
      ? { ...entry, names: { de: ['Ausstrich'], la: 'Smear' }, geometry: [entry.id] }
      : isAppendix(entry)
        ? { ...entry, names: { de: ['Appendix'], la: entry.names?.la || 'Appendix vermiformis' }, geometry: [entry.id] }
        : isThymus(entry)
          ? { ...entry, names: { de: ['Thymus'], la: entry.names?.la || 'Thymus' }, geometry: [entry.id] }
          : isCornea(entry)
            ? { ...entry, names: { de: ['Cornea'], la: entry.names?.la || 'Cornea' }, geometry: [entry.id] }
            : isUreter(entry)
              ? { ...entry, names: { de: ['Ureter'], la: entry.names?.la || 'Ureter' }, geometry: [entry.id] }
              : isCholedochus(entry)
                ? { ...entry, names: { de: ['Ductus choledochus'], la: entry.names?.la || 'Ductus biliaris' }, geometry: [entry.id] }
                : isEpiglottis(entry)
                  ? { ...entry, names: { de: ['Epiglottis'], la: entry.names?.la || 'Epiglottis' }, geometry: [entry.id] }
                  : isChordae(entry)
                    ? { ...entry, names: { de: ['Chordae tendineae'], la: 'Chordae tendineae' }, geometry: [entry.id] }
                    : isLymphZoom(entry)
                      ? { ...entry, names: { de: ['Lymphknoten'], la: entry.names?.la || 'Capsula nodi lymphoidei' }, geometry: [entry.id] }
                      : isKnorpelZoom(entry)
                        ? { ...entry, names: { de: ['Gelenkknorpel'], la: entry.names?.la || 'Cartilago articularis' }, geometry: [entry.id] }
                        : isEndplatteZoom(entry)
                          ? { ...entry, names: { de: ['Motorische Endplatte'], la: 'Motor end plate' }, geometry: [entry.id] }
                          : isRiechZoom(entry)
                            ? { ...entry, names: { de: ['Riechschleimhaut'], la: entry.names?.la || 'Olfactory mucosa' }, geometry: [entry.id] }
                            : isVestibularZoom(entry)
                              ? { ...entry, names: { de: ['Schläfenbein'], la: entry.names?.la || 'Temporal bone' }, geometry: [entry.id] }
                              : isOvary(entry)
                                ? { ...entry, names: { de: ['Eierstock'], la: entry.names?.la || 'Ovarium' }, geometry: [entry.id] }
                                : isBrustdruese(entry)
                                  ? { ...entry, names: { de: ['Brustdrüse'], la: 'Glandula mammaria' }, geometry: [entry.id] }
                                  : isFettgewebe(entry)
                                    ? { ...entry, names: { de: ['Fettgewebe'], la: 'Textus adiposus' }, geometry: [entry.id] }
                                    : isIleumPeyerLehr(entry)
                                      ? { ...entry, names: { de: ['Ileum'], la: 'Ileum' }, geometry: [entry.id] }
                                      : isSynovialmembranLehr(entry)
                                        ? { ...entry, names: { de: ['Synovialmembran'], la: 'Membrana synovialis' }, geometry: [entry.id] }
                                        : isTubaUterinaLehr(entry)
                                          ? { ...entry, names: { de: ['Eileiter'], la: 'Tuba uterina' }, geometry: [entry.id] }
                                          : isGallenblaseLehr(entry) || isGallenblaseOrgan(entry)
                                            ? { ...entry, names: { de: ['Gallenblase'], la: entry.names?.la || 'Vesica biliaris' }, geometry: [entry.id] }
                                            : { ...entry, names: { de: femaleLabel(entry) }, geometry: [entry.id] };
    if (selected?.id === entry.id) tissueView.select(zoomEntry);
    syncHistologieButton();
  }
  const variantsIndex = () => Number(document.querySelector('#zoom-variants [aria-pressed="true"]')?.dataset.zoomVariant || 0);
  const histologieBtn = button('avatar-histologie', 'Histologie', () => { if (tissueView && hasTissueZoom(selected)) void tissueView.goTo(2, variantsIndex()); });
  syncHistologieButton = () => {
    const active = Boolean(tissueView && hasTissueZoom(selected));
    histologieBtn.hidden = !active;
    histologieBtn.disabled = !active;
  };
  actions.append(button('avatar-body', 'Körper', () => frame(bounds)), button('avatar-region', 'Region', () => frameSelection(2)), button('avatar-focus', 'Struktur', () => frameSelection()), histologieBtn, button('avatar-left', '↶ Drehen', () => rotate(Math.PI / 6)), button('avatar-right', 'Drehen ↷', () => rotate(-Math.PI / 6)), button('avatar-near', '＋ Näher', () => zoom(.75)), button('avatar-far', '− Weiter', () => zoom(1.33)));
  histologieBtn.hidden = true;
  const tissueButton = button('avatar-gewebe', 'Gewebeschnitt', async () => {
    const reference = tissueReference();
    if (!reference || tissueButton.disabled) return;
    tissueButton.disabled = true;
    try {
      await openTissueZoom(reference);
      if (tissueReference()?.id === reference.id) await tissueView.goTo(2, 0);
    } catch (error) {
      tissueMount = undefined;
      if (!disposed && !signal?.aborted) layerStatus.textContent = error.message;
    } finally {
      if (!disposed && !signal?.aborted) updateTissueButton();
    }
  });
  function tissueReference() {
    if (!selected) return layer === 'haut' && tissueIDs.has('female:skin')
      ? {id:'female:skin', names:{de:'Haut'}, geometry:['haut']} : null;
    if (!objects.get(selected.id)?.object || !tissueIDs.has(selected.id)) return null;
    return {id:selected.id, names:{de:femaleLabel(selected)}, geometry:[selected.id]};
  }
  function updateTissueButton() { tissueButton.disabled = !tissueReference(); }
  updateTissueButton();
  actions.append(tissueButton);
  void loadHistology().then(slides => {
    if (disposed || signal?.aborted) return;
    for (const slide of slides) for (const id of slide.nativeEntryIDs) tissueIDs.add(id);
    updateTissueButton();
  }).catch(() => {});
  for (const name of ['Zelle', 'Molekül']) {const b = button('avatar-' + name.toLowerCase(), name + ' · keine Daten', () => {}); b.disabled = true; actions.append(b);}
  const results=host.querySelector('#search-results');
  function searchSideHint(entry) {
    const mesh = entry.mesh || '';
    if (/(?:^|[_ -])right(?:$|[_ -])/i.test(mesh)) return 'rechts';
    if (/(?:^|[_ -])left(?:$|[_ -])/i.test(mesh)) return 'links';
    if (entry.id === 'female:node:262') return 'rechts';
    if (entry.id === 'female:node:126') return 'links';
    if (entry.id === 'female:node:643') return 'rechts';
    if (entry.id === 'female:node:663') return 'links';
    if (entry.id === 'female:node:168') return 'links';
    if (entry.id === 'female:node:302') return 'rechts';
    const id = entry.id || '';
    if (/:L$/.test(id) || id.endsWith(':left')) return 'links';
    if (/:R$/.test(id) || id.endsWith(':right')) return 'rechts';
    return '';
  }
  function searchResultLabel(entry) {
    const side = searchSideHint(entry);
    const base = isOvary(entry) ? 'Eierstock · Ovarialfollikel' : isUterineBody(entry) ? 'Gebärmutterkörper · Myometrium' : femaleLabel(entry);
    if (!side || base.toLocaleLowerCase('de').includes(side)) return base;
    return `${base} · ${side}`;
  }
  const fill = () => {
    results.replaceChildren();results.hidden=!search.value;
    select.replaceChildren(new Option('Struktur wählen', ''));
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de').trim();
    const term = normalize(search.value);
    const matches = [...entries, ...groups].filter(e => normalize([searchResultLabel(e), e.mesh, organSearchTerms(e), isOvary(e) ? 'Follikelreifung Follikelphase Östradiol' : '', isUterineBody(e) ? 'Uterus Gebaermutter Wehen Laplace' : '', groupByID.has(e.id) ? e.keyword ?? 'Lungenlappen' : ''].join(' ')).includes(term));
    if (term && /endplatt|neuromuskul/.test(term) && normalize(searchResultLabel(ENDPLATTE) + ' ' + ENDPLATTE.mesh + ' Endplattenpotenzial').includes(term)) matches.unshift(ENDPLATTE);
    if (term && /blut/.test(term) && !matches.some(e => isBlutAusstrich(e))) matches.unshift(BLUT_AUSSTRICH);
    if (term && /(brustdr|mamma)/.test(term) && !matches.some(e => isBrustdruese(e))) matches.unshift(BRUSTDRUESE);
    if (term && /(fettgew|adipos)/.test(term) && !matches.some(e => isFettgewebe(e))) matches.unshift(FETTGEWEBE);
    if (term && /ileum|peyer|duenndarm|dünndarm/.test(term) && !matches.some(e => isIleumPeyerLehr(e))) matches.unshift(ILEUM_PEYER);
    if (term && normalize([femaleLabel(CORPUS_LUTEUM), CORPUS_LUTEUM.names.la, CORPUS_LUTEUM.mesh].join(' ')).includes(term)
        && !matches.some(e => e.id === CORPUS_LUTEUM.id)) matches.unshift(CORPUS_LUTEUM);
    if (term && /endometrium|geb(?:a|ae)rmutterschleimhaut|schleimhautzyklus/.test(term)) {
      matches.unshift(ENDOMETRIUM);
    }
    if (term && /vagina|scheide|glykogen|laktobaz|milchsaure|milchsaeure/.test(term) && !matches.some(isVaginaLehr)) {
      matches.unshift(VAGINA_LEHR);
    }
    if (term && /synovial|synovia|gelenkkapsel/.test(term) && !matches.some(e => isSynovialmembranLehr(e))) matches.unshift(SYNOVIALMEMBRAN);
    if (term && /eileiter|tuba|flimmer|zilien/.test(term) && !matches.some(e => isTubaUterinaLehr(e))) matches.unshift(TUBA_UTERINA);
    if (term && /wachstumsfuge|epiphysenfuge|langenwachstum|laengenwachstum|chondrozyten/.test(term)) {
      matches.unshift(EPIPHYSENFUGE);
    }
    if (term && /nierenmark|medulla renalis|sammelrohr|henle|vasa recta|vasopressin|^adh$/.test(term) && !matches.some(isNierenmark)) matches.unshift(NIERENMARK);
    if (term && /sinusknoten|sinuatrialis|schrittmacherzell|knotenarterie/.test(term) && !matches.some(isSinusknoten)) matches.unshift(SINUSKNOTEN);
    if (term && /gallenblase|galle|cck|cholecystokinin/.test(term) && !matches.some(e => isGallenblaseLehr(e))) matches.unshift(GALLENBLASE);
    if (term) matches.sort((a,b) => Number(Boolean(layerFor(b.id))) - Number(Boolean(layerFor(a.id)))
      || Number(normalize(organSearchTerms(b)) === term) - Number(normalize(organSearchTerms(a)) === term));
    if (term && /^(leber|hepar|gallebildung|gallefluss)/.test(term)) matches.unshift(LEBER_LEHR);
    for (const e of matches) select.append(new Option(searchResultLabel(e), dhtLehrEntry(e.id)?.id || e.id));
    if (selected) select.value = selected.id;
    const seen = new Set();
    if (search.value) for (const option of [...select.options].slice(1,9)) {
      const e = dhtLehrEntry(option.value) || entryFor(option.value);
      if (!e) continue;
      const label = searchResultLabel(e) + (layerFor(e.id) || isLeberLehr(e) || isEndometrium(e) || isSinusknoten(e) || isNierenmark(e) || isEpiphysenfuge(e) || e.id === CORPUS_LUTEUM.id || e.id === ENDPLATTE.id ? '' : ' · in der weiblichen Ansicht noch nicht enthalten');
      if (seen.has(label)) continue;
      seen.add(label);
      const id = isLeberLehr(e) ? 'leber' : groupByID.has(e.id) || isEndometrium(e) || isSinusknoten(e) || isNierenmark(e) || isEpiphysenfuge(e) || e.id === ENDPLATTE.id ? e.id.replaceAll(':', '-') : e.id === CORPUS_LUTEUM.id ? 'gelbkoerper' : e.source_node_index;
      results.append(button('female-result-'+id, label, () => void choose(e)));
    }

  };
  const refreshAtlas = attachOrganAtlas(host, 'female', signal);
  search.addEventListener('input', fill);
  select.addEventListener('change', () => {
    const lehr = dhtLehrEntry(select.value);
    if (lehr) void choose(lehr);
    else { const entry = entryFor(select.value); if (entry) void choose(entry); }
  });
  fill(); binding(null);
  const ray = new THREE.Raycaster(); let pointer = null;
  renderer.domElement.addEventListener('pointerdown', e => {pointer = [e.clientX, e.clientY];});
  renderer.domElement.addEventListener('pointerup', e => {
    if (!pointer || Math.hypot(e.clientX - pointer[0], e.clientY - pointer[1]) > 5) {pointer = null; return;} pointer = null;
    const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    const meshes = []; scene.traverse(m => {if (m.isMesh && m.visible && m.userData.entry) meshes.push(m);});
    const hit = ray.intersectObjects(meshes, false)[0]; if (hit) choose(hit.object.userData.entry, {faceIndex: hit.faceIndex, point: hit.point.toArray()});
  });
  host.querySelector('#female-credits').textContent='Hülle: MakeHuman hm08 und Kern-Targets, CC0-1.0. Atlas: CC BY 4.0; Kristen Browne; Heidi Schlehlein; HuBMAP; Courtesy of the U.S. National Library of Medicine. Abgeleitete Namenszuordnungen: CC BY-SA 4.0. '+femaleFitNote;
  for (const entry of [BRUSTDRUESE, FETTGEWEBE, VAGINA_LEHR, CORPUS_LUTEUM]) {
    const title = entry.names.de[0];
    host.querySelector('.quick-suggestions').append(button('female-idea-' + title, title, () => void choose(entry)));
  }
  controls.addEventListener('change', render);
  const resize = new ResizeObserver(() => {const w = viewport.clientWidth, h = viewport.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); render();}); resize.observe(viewport);
  renderer.setSize(viewport.clientWidth,viewport.clientHeight);camera.aspect=viewport.clientWidth/viewport.clientHeight;camera.updateProjectionMatrix();camera.position.copy(center).add(new THREE.Vector3(0, 0, size.y * 2)); controls.target.copy(center); frame(bounds,1.12); visibility(); progress.hidden = true; host.setAttribute('aria-busy', 'false'); host.dataset.ready = 'true';
  const api = {
    setDataMarkers(counts,selected){
      const signature=JSON.stringify(counts);
      if(signature===markerSignature&&counts===null)return;
      markers.set(counts,selected);
      if(signature!==markerSignature){markerSignature=signature;visibility();}else markers.paint();
    },
    dataOrganStatus(id){const failed=host.dataset.organs==='error';return failed||loaded.has('organ')?markers.status(id,failed):'loading';},
    async setLayer(value){const task=++generation;await ensureLayer(value);if(task!==generation)return;if(!initialLayerApplied&&value===layer){initialLayerApplied=true;visibility();return;}initialLayerApplied=true;layer=value;host.querySelector('#canvas-name').hidden=true;search.value='';fill();refreshAtlas();selected=null;lastHit=null;select.value='';delete host.dataset.selected;detail.textContent='Schicht gewechselt — Struktur wählen.';binding(null);visibility();},
    setOpacity(value){skinOpacity=value;skin.traverse(m=>{if(m.isMesh){const material=m.userData.skinMaterial;material.opacity=value*(economy?.48:.78);if(material.uniforms)material.uniforms.opacity.value=material.opacity;const face=m.userData.faceMaterial;face.opacity=value;face.transparent=value<1;face.depthWrite=value>=1;face.needsUpdate=true;}});render();},
    setLabels(value) {labelsOn = value; render();}, focusRegion() {},
    state() {return {sex: 'female', selected: selected?.id, quality: selected?.quality, bindingAllowed: Boolean(selectionBox(selected)), hit: lastHit, layer, register: register.entries.length, skinOpacity, skinSide: THREE.FrontSide, viewProjection:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(), visible:[...objects.values()].filter(a=>a.object?.visible).map(a=>a.entry.id), triangles: renderer.info.render.triangles, camera: camera.position.toArray(), target: controls.target.toArray()};},
    dispose() {disposed = true; tissueView?.dispose(); stopOrgans();disposeStudio();resize.disconnect(); controls.dispose(); scene.traverse(m => {if (m.isMesh) {m.geometry.dispose();for(const mat of new Set([...(Array.isArray(m.material)?m.material:[m.material]),m.userData.skinMaterial,m.userData.outlineMaterial,m.userData.faceMaterial].filter(Boolean)))mat.dispose();}}); renderer.dispose();}
  };
  Object.defineProperty(host, 'avatarInventory', {value: () => [...objects.values()].map(a => ({id: a.entry.id, node: a.entry.source_node_index, name:a.entry.mesh, available:Boolean(a.layer),loaded:Boolean(a.object),visible:Boolean(a.object?.visible),triangles:a.triangles,materials:a.object?[{opacity:a.object.material.opacity,depthWrite:a.object.material.depthWrite,transparent:a.object.material.transparent}]:[]}))});
  Object.defineProperty(host, 'avatarState', {value: () => api.state()});
  Object.defineProperty(host,'avatarGeometry',{value:()=>{const rows=[];skin.updateWorldMatrix(true,true);skin.traverse(o=>{if(o.isMesh){const g=o.geometry,p=g.attributes.position,positions=[];for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);o.localToWorld(v);positions.push(v.x,v.y,v.z);}rows.push({id:'female-a',positions,indices:g.index?Array.from(g.index.array):Array.from({length:p.count},(_,i)=>i)});}});return rows;}});
  const run=task=>task.catch(error=>{layerStatus.textContent='Diese Schicht konnte nicht geladen werden. Bitte erneut wählen.';});
  const changeLayer=value=>run(api.setLayer(value).then(()=>{if(matchMedia('(max-width:760px)').matches)viewport.scrollIntoView({block:'start'});}));
  for(const b of host.querySelectorAll('[data-layer]'))b.addEventListener('click',()=>changeLayer(b.dataset.layer));
  host.querySelector('#layer-peel').addEventListener('input',e=>run(api.setLayer(peelLayers[e.target.value])));
  for(const id of ['whole-body','canvas-reset'])host.querySelector('#'+id).addEventListener('click',()=>{selected=null;host.querySelector('#canvas-name').hidden=true;delete host.dataset.selected;binding(null);frame(bounds,1.12);visibility();});
  host.querySelector('.quick-suggestions').append(button('female-idea-Synovialmembran', 'Synovialmembran', () => void choose(SYNOVIALMEMBRAN)));
  host.querySelector('.quick-suggestions').append(button('female-idea-Eileiter', 'Eileiter', () => void choose(TUBA_UTERINA)));
  host.querySelector('.quick-suggestions').append(button('female-idea-Gallenblase', 'Gallenblase', () => void choose(GALLENBLASE)));
  for (const term of ['Herz', 'Lunge', 'Leber', 'Niere', 'Thymus', 'Darm', 'Blut', 'Ileum', 'Auge', 'Cornea', 'Verdauung', 'Appendix', 'Kehlkopf', 'Gallengang']) {
    host.querySelector('.quick-suggestions').append(button('female-idea-' + term, term, () => {
      search.value = term;
      fill();
      refreshAtlas();
      if (term === 'Blut') void choose(BLUT_AUSSTRICH);
      else if (term === 'Ileum') void choose(ILEUM_PEYER);
    }));
  }
  performance.mark('dht-glass-ready');
  const stopOrgans=organsAfterPaint({host,signal,ensureLayer,isSkin:()=>layer==='haut',refresh:visibility,render});
  replayPendingSelection(host,{setLayer:changeLayer});
  return api;
}
