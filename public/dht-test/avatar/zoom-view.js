// Loaded only after a structure is selected. Zoom-Katalog plus Histologie-Paket.
import { addHistology, loadHistology } from './histology-catalog.js';
import { hasSpecimenHit, specimenHit } from './molecular-hit.js';

const BASE = new URL('zoom/', import.meta.url);
const names = ['Körper', 'Organ', 'Gewebe', 'Zelle', 'Molekül'];

function materialFileRef(material) {
  const f = material.file;
  if (f.startsWith('http:') || f.startsWith('https:')) return f;
  return new URL(f, BASE).href;
}

async function buildCatalog() {
  const response = await fetch(new URL('catalog.json', BASE));
  if (!response.ok) throw new Error('Zoomkatalog fehlt');
  const catalog = await response.json();
  catalog.binding_labels = {
    ...(catalog.binding_labels || {}),
    'histologie:haut': { 1: 'Haut', 2: 'Histologie' },
    'female:skin': { 2: 'Histologie' },
  };
  addHistology(catalog, await loadHistology());
  return catalog;
}

export async function mountZoom(host, { organ, body }) {
  const catalog = await buildCatalog();
  const viewport = host.querySelector('.avatar-viewport');
  const panel = document.createElement('section');
  panel.id = 'zoom-panel';
  panel.setAttribute('aria-label', 'Hineinzoomen');
  panel.hidden = true;
  panel.innerHTML =
    '<strong id="zoom-location"></strong><small id="zoom-credit"></small><small id="zoom-color-legend" hidden></small><nav id="zoom-steps" aria-label="Zoomstufen"></nav><div id="zoom-variants" role="group" aria-label="Gewebeansicht" hidden></div><p id="zoom-explanation"></p><div class="zoom-buttons"><button id="zoom-back" type="button">Zurück</button><button id="zoom-in" type="button">Hineinzoomen</button></div><progress id="zoom-progress" aria-label="Zoomstufe laden" hidden></progress><p id="zoom-status" role="status"></p><details id="zoom-source"><summary>Quelle und Grenzen</summary><small></small></details>';
  const style = document.createElement('style');
  style.textContent = `
 #zoom-panel{position:absolute;z-index:6;bottom:8px;left:8px;right:8px;padding:10px;border-radius:14px;background:rgba(246,251,252,.97);color:#16394c;box-shadow:0 4px 20px #122e4930;font-size:13px;line-height:1.25;max-height:min(240px,46vh);overflow-y:auto;display:flex;flex-direction:column;box-sizing:border-box}
 #zoom-panel:is([data-material='purkinje-subendokard-mark'],[data-material='histologie-purkinje-subendokard']){max-height:min(340px,48vh)}
 #zoom-panel:is([data-material='purkinje-subendokard-mark'],[data-material='histologie-purkinje-subendokard']) .zoom-buttons{position:static}
 @media(max-width:760px){#zoom-panel[data-structure='dht:sensorik-lippe'][data-level='2']{max-height:min(300px,46vh)}}
 #zoom-panel[data-structure='dht:dura-mater'][data-histology]{max-height:min(320px,48vh)}
 #zoom-panel[data-structure='dht:dura-mater'][data-histology] .zoom-buttons{position:static}
 #zoom-surface:has(img[data-zoom-material*="/dura-"]){
   background:#eee;max-width:663px;margin-inline:auto;box-shadow:0 0 0 100vmax #eee
 }
 @media(min-width:761px){
  #zoom-panel[data-structure='dht:dura-mater'][data-histology]:not([hidden]){
    display:grid;grid-template-columns:3fr 2fr;column-gap:8px;align-items:center
  }
  #zoom-panel[data-structure='dht:dura-mater'][data-histology] > :is(#zoom-location,#zoom-credit,#zoom-explanation,.zoom-buttons,#zoom-progress,#zoom-source[open]){
    grid-column:1/-1
  }
  #zoom-panel[data-structure='dht:dura-mater'][data-histology] #zoom-steps{margin-block:3px}
  #zoom-panel[data-structure='dht:dura-mater'][data-histology] .zoom-buttons{margin-top:0;padding-top:3px}
  #zoom-panel[data-structure='dht:dura-mater'][data-histology] #zoom-source{grid-column:2}
 }
 #zoom-surface img[data-zoom-material$="/dura-normal.png"]{
   filter:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='dura' color-interpolation-filters='sRGB'%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 .43 .22 .35 0 -.012 0 0 0 1 0'/%3E%3C/filter%3E%3C/svg%3E#dura")
 }
 #zoom-surface img[data-zoom-material$="/corpus-luteum-rind-he-detail.png"]{
   filter:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='luteum' color-interpolation-filters='sRGB'%3E%3CfeColorMatrix values='1.35 0 0 0 -.164706 0 1.35 0 0 -.223529 0 0 1.35 0 -.156863 0 0 0 1 0'/%3E%3C/filter%3E%3C/svg%3E#luteum")
 }
 @media(min-width:761px){
  .app[data-sex=weiblich][data-mode=explore]:has(#zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology]) .app-content{container-type:size}
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology]):has(#zoom-surface img){
    height:calc(100cqh - 28px)!important;
    min-height:calc(100cqh - 28px)!important;
  }
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology]:not([hidden]){
    display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:4px 8px;align-items:center
  }
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology] > :not(#zoom-steps,#zoom-variants,.zoom-buttons,#zoom-status,#zoom-source){grid-column:1/-1}
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology] .zoom-buttons{grid-column:1;grid-row:5/span 2;margin:0;padding:0}
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology] :is(#zoom-status,#zoom-source){grid-column:2}
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology] #zoom-source[open]{grid-column:1/-1}
  #zoom-panel[data-structure="dht:reproduktion-corpus-luteum"][data-histology] :is(#zoom-steps,#zoom-variants){margin-block:2px}
 }
 #zoom-panel[data-structure='dht:augenlinse'][data-level='2']{max-height:min(340px,46vh)}
 .zoom-buttons{position:sticky;bottom:0;background:rgba(246,251,252,.97);padding-top:6px;margin-top:4px;z-index:1;flex-shrink:0}
 #zoom-variants[hidden],#zoom-panel[hidden],#zoom-surface[hidden]{display:none}#zoom-variants{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}#zoom-variants button{flex:1;min-width:44%;min-height:44px}#zoom-variants button[aria-pressed="true"]{background:#184f69;color:white}#zoom-panel p{margin:4px 0}#zoom-location{display:block;font-size:15px}#zoom-steps{display:flex;gap:3px;margin:7px 0}#zoom-steps button{flex:1;min-width:0;padding:6px 2px;min-height:44px;font-size:12px;border-radius:7px}#zoom-steps button[aria-current="step"]{background:#184f69;color:white;box-shadow:inset 0 -3px #f0ba77}#zoom-steps button:disabled{background:#e5e9eb;color:#58666c;opacity:.65}.zoom-buttons{display:flex;gap:8px}.zoom-buttons button{min-height:44px}#zoom-in{flex:1;background:#184f69;color:#fff;font-size:17px}#zoom-in:disabled{opacity:.45}#zoom-credit{display:block;font-size:11px;margin-top:3px}#zoom-progress{width:100%}#zoom-status{font-size:12px}#zoom-source{font-size:11px;overflow-wrap:anywhere}#zoom-source small{display:block;max-height:90px;overflow:auto}
 @media(min-width:761px){
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology]:not([hidden]){
    display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:4px 8px;align-items:center
  }
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology] :is(#zoom-steps,#zoom-variants,p,.zoom-buttons){
    margin:0;padding-top:0
  }
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology] #zoom-explanation{grid-column:1/-1}
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology] .zoom-buttons{grid-row:4/span 2;grid-column:1}
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology] :is(#zoom-status,#zoom-source){grid-column:2}
  #zoom-panel:is([data-structure='dht:netzhaut'],[data-structure='org1:organ:stomach'],[data-structure='TA2:2958:M'],[data-structure='female:node:505'],[data-structure^='TA2:3621:'],[data-structure='dht:kleinhirnrinde'],[data-structure='dht:herz-sinusknoten'],[data-structure='dht:harnsystem-nierenmark-sammelrohr'])[data-histology] #zoom-source[open]{grid-column:1/-1}
  #zoom-variants:has(button:nth-child(4)) button,
  #zoom-panel:is([data-structure='TA2:2958:M'],[data-structure='female:node:505']) #zoom-variants button{min-width:0}
  #zoom-panel:is([data-structure='TA2:2958:M'],[data-structure='female:node:505']) #zoom-variants{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
  #zoom-panel:is([data-structure='TA2:2958:M'],[data-structure='female:node:505']) #zoom-variants[hidden]{display:none}
  #zoom-panel[data-histology]{max-height:min(350px,48vh)}
  #zoom-panel:is([data-structure='dht:bewegungsapparat-epiphysenfuge'],[data-material='histologie-pankreas-schnitt'],[data-material='histologie-nierenkoerperchen-pas']) #zoom-variants:not([hidden]){
    display:grid;grid-template-columns:repeat(3,minmax(0,1fr))
  }
  #zoom-panel:is([data-structure='dht:bewegungsapparat-epiphysenfuge'],[data-material='histologie-pankreas-schnitt'],[data-material='histologie-nierenkoerperchen-pas']) #zoom-variants button{min-width:0}

  #zoom-panel[data-histology] .zoom-buttons{position:static}
  #zoom-panel:is([data-material='histologie-darmzotten'],[data-material='histologie-lungengefaesse-und-bronchiole'])[data-histology]{
    max-height:min(390px,49vh);
  }
  #zoom-panel:is([data-material='histologie-nierenmark-mikroskopie'],[data-material='histologie-nierenkoerperchen-pas'])[data-histology]{max-height:min(380px,48vh)}
  #zoom-panel:is([data-material='histologie-ovarium-graaf-follikel'],[data-material^='histologie-ovarialfollikel-']) #zoom-variants button{
    flex:1 1 30%;min-width:0;
  }
  #zoom-panel[data-material='histologie-skelettmuskel'] #zoom-variants button{flex:1 1 0;min-width:0}
  #zoom-panel:is([data-structure='dht:endokrin-nebenschilddruese'],[data-material^='histologie-zirbeldruese-'])[data-histology]:not([hidden]){
    display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);column-gap:8px;align-items:center
  }
  #zoom-panel:is([data-structure='dht:endokrin-nebenschilddruese'],[data-material^='histologie-zirbeldruese-'])[data-histology] > :not(#zoom-steps,#zoom-variants){grid-column:1/-1}
  #zoom-panel:is([data-structure='dht:endokrin-nebenschilddruese'],[data-material^='histologie-zirbeldruese-'])[data-histology] :is(#zoom-steps,#zoom-variants){margin-block:2px}
 }
 #zoom-panel[data-structure='dht:blut-knochenmark'][data-level='2']{max-height:min(340px,48vh)}
 #zoom-panel[data-structure='dht:blut-knochenmark'][data-level='2'] .zoom-buttons{position:static}
 #zoom-panel[data-material='plexus-he-mark']{max-height:min(265px,46vh)}
 #zoom-panel[data-material='plexus-he-mark'] .zoom-buttons{position:static}
 #zoom-panel #zoom-credit[hidden]{display:none}
 #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]){max-height:min(330px,52vh)}
 #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]) .zoom-buttons{position:static}
 #zoom-panel[data-material^="glomus-"]{max-height:min(340px,48vh)}
 #zoom-panel[data-material^="glomus-"] .zoom-buttons{position:static}
 @media(min-width:761px){
  #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]):not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding-block:8px}
  #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]) > :not(#zoom-status,#zoom-source), #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]) #zoom-source[open]{grid-column:1/-1}
  #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]) #zoom-steps{margin-block:2px}
  #zoom-panel:is([data-material^="fett-"],[data-material^="meissner-"],[data-material^="nebenniere-"]) .zoom-buttons{padding-top:0;margin-top:0}
  .app[data-sex=weiblich][data-mode=explore]:has(#zoom-panel[data-material^="fett-"]):has(#zoom-surface img) .notice-rail > :not(#safety-core){display:none}
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel:is([data-structure="org1:organ:stomach"],[data-structure="dht:netzhaut"],[data-structure="TA2:2958:M"],[data-structure="female:node:505"],[data-structure^="TA2:3621:"],[data-structure="dht:kleinhirnrinde"])[data-histology]):has(#zoom-surface img),
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel:is([data-material^="fett-"],[data-material^="nebenniere-"])):has(#zoom-surface img){
    height:clamp(440px, calc(100dvh - 84px), 760px)!important;
    min-height:clamp(440px, calc(100dvh - 84px), 760px)!important;
  }
 }
 #zoom-surface{position:absolute;inset:0;z-index:4;background:radial-gradient(ellipse at 45% 26%,#fff,#e2edf0 57%,#c5d8df);display:flex;align-items:flex-start;justify-content:center;padding:8px 8px calc(var(--zoom-panel-height, 210px) + 8px);box-sizing:border-box;overflow:hidden}.avatar-viewport{scroll-margin-top:5.75rem}#zoom-surface img{width:auto;min-width:0;max-width:100%;height:auto;max-height:100%;object-fit:contain;align-self:center}#zoom-surface canvas{width:100%;height:100%;display:block;touch-action:none}#zoom-surface:focus-within{outline:2px solid #184f69}
 @media(min-width:761px){
  .app[data-sex=weiblich][data-mode=explore]:has(#zoom-panel:is([data-structure="female:node:505"],[data-material="histologie-ovarium-graaf-follikel"])[data-histology]) .app-content{container-type:size}
  .app[data-sex=weiblich][data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel:is([data-structure="female:node:505"],[data-material="histologie-ovarium-graaf-follikel"])[data-histology]):has(#zoom-surface img){
    height:calc(100cqh - 32px)!important;
    min-height:calc(100cqh - 32px)!important;
  }
 }
 #zoom-surface:has(img[data-zoom-material*="/endplatte-"],img[data-zoom-material*="/nebenschilddruese"]){background:#f4f4f4}
 #zoom-surface:has(img[data-zoom-material*="/jejunum"],img[data-zoom-material$="/magen.jpg"],img[data-zoom-material$="/magen-konturen.svg"],img[data-zoom-material*="/ductus-deferens"],img[data-zoom-material*="/kleinhirnrinde"]){background:#f4f4f4}
 #zoom-surface img[data-zoom-material$="/ductus-deferens.jpg"]{filter:saturate(.75)}
 #zoom-surface img[data-zoom-material$="/tracheawand-epithelrand.svg"]{filter:saturate(.92)}
 #zoom-surface img:is([data-zoom-material$="/endometrium.jpg"],[data-zoom-material$="/endometrium-konturen.svg"]){filter:saturate(.84)}
 .avatar-viewport:has(#zoom-panel[data-material^="nebenniere-"]) #zoom-surface{background:#edf4f6}
 @media(max-width:760px){.avatar-viewport:has(#zoom-panel:not([hidden])){min-height:560px;height:560px!important}}
 .app[data-sex=weiblich][data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel:not([hidden])):not(:has(#zoom-surface img)){height:min(560px,58vh)!important;min-height:min(560px,58vh)!important;flex:none}
 @media(min-width:761px){
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-surface img){
    height:min(710px, calc(100dvh - 128px))!important;
    min-height:min(710px, calc(100dvh - 128px))!important;
    flex:none;
  }
 }
 .avatar-viewport:has(#zoom-panel[data-structure='TA2:2820:M'][data-level='2']) #zoom-surface:has(img){
   background:#f6fbfc;
 }
 @media(min-width:761px){
  .app[data-sex=weiblich][data-mode=explore]:has(#zoom-panel[data-material="histologie-leber"]) .app-content{container-type:size}
  .app[data-sex=weiblich][data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel[data-material="histologie-leber"]):has(#zoom-surface img){
    height:calc(100cqh - 28px)!important;
    min-height:calc(100cqh - 28px)!important;
  }
 }
 #zoom-panel[data-material^="histologie-harnblase-"]{background:#f6fbfc}
 #zoom-panel[data-material^="histologie-harnblase-"] .zoom-buttons{position:static}
 @media(min-width:1000px){
  #avatar-stage:has(#zoom-panel[data-material^="histologie-harnblase-"]):has(#zoom-surface img)>.avatar-viewport{
    grid-column:1/-1;
    width:100%;
    height:min(730px, calc(100dvh - 60px))!important;
    min-height:min(730px, calc(100dvh - 60px))!important;
  }
  #zoom-panel[data-structure='dht:haut-talgdruese'][data-histology]:not([hidden]),
  #zoom-panel[data-material^="histologie-harnblase-"]:not([hidden]){
    display:grid;
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);
    align-items:center;
  }
  #zoom-panel[data-structure='dht:haut-talgdruese'][data-histology] > :not(#zoom-steps,#zoom-variants,#zoom-status,#zoom-source),
  #zoom-panel[data-material^="histologie-harnblase-"]> :not(#zoom-steps,#zoom-variants,#zoom-status,#zoom-source){grid-column:1/-1}
  #zoom-panel[data-material^="histologie-harnblase-"] #zoom-source[open]{grid-column:1/-1}
  #zoom-panel[data-structure='dht:haut-talgdruese'] #zoom-variants button,
  #zoom-panel[data-material^="histologie-harnblase-"] #zoom-variants button{min-width:0}
 }
 @media(min-width:1100px){
  .app[data-mode=explore] #avatar-stage:has(#zoom-surface img){
    grid-template-columns:minmax(0, 1.65fr) minmax(0, 1fr);
  }
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-material^="histologie-prostata-"]):has(#zoom-surface img){
    grid-template-columns:min(679px, 60%) minmax(0, 1fr);
  }
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel[data-material^="histologie-prostata-"]):has(#zoom-surface img){
    height:min(692px, calc(100dvh - 128px))!important;
    min-height:min(692px, calc(100dvh - 128px))!important;
  }
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-material^="histologie-ovarialfollikel-"]):has(#zoom-surface img){
    grid-template-columns:min(920px,84%) minmax(0,1fr);
  }
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-material="histologie-ovarialfollikel-frueh-he"]):has(#zoom-surface img){
    grid-template-columns:min(630px,70%) minmax(0,1fr);
  }
  #zoom-surface:has(img[data-zoom-material$="/ovarialfollikel-frueh-mark.svg"]){padding-inline:0}

  .app[data-mode=explore]:has(#zoom-panel:is([data-material^="histologie-ovarialfollikel-"],[data-material="histologie-blutausstrich-thrombozyten"])) .app-content{container-type:size}
  .app[data-mode=explore] #avatar-stage>.avatar-viewport:has(#zoom-panel:is([data-material^="histologie-ovarialfollikel-"],[data-material="histologie-blutausstrich-thrombozyten"])):has(#zoom-surface img){
    height:calc(100cqh - 28px)!important;
    min-height:calc(100cqh - 28px)!important;
  }
  #zoom-panel[data-material^="histologie-ovarialfollikel-"]:not([hidden]){
    display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;align-items:center;
  }
  #zoom-panel[data-material^="histologie-ovarialfollikel-"] > :is(#zoom-location,#zoom-credit,#zoom-explanation,#zoom-progress,#zoom-source[open]){
    grid-column:1/-1;
  }
  #zoom-panel[data-material^="histologie-ovarialfollikel-"] > :is(#zoom-steps,#zoom-variants){margin:0}
  #zoom-panel[data-material^="histologie-ovarialfollikel-"] .zoom-buttons{
    position:static;grid-column:1;grid-row:5/span 2;margin:0;padding:0;
  }
  #zoom-panel[data-material="histologie-ovarialfollikel-frueh-he"] .zoom-buttons:has([data-mol-candidate="ovarialfollikel"]){
    gap:4px;
  }
  #zoom-panel[data-material="histologie-ovarialfollikel-frueh-he"] .zoom-buttons:has([data-mol-candidate="ovarialfollikel"]) button{
    min-width:0;padding-inline:5px;font-size:12px;white-space:nowrap;
  }
  #zoom-panel[data-material^="histologie-ovarialfollikel-"] #zoom-status{grid-column:2}

  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-material^="histologie-milz-pulpa"]):has(#zoom-surface img){
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-structure='dht:netzhaut'][data-level='2']):has(#zoom-surface img){
    grid-template-columns:minmax(0, 3fr) minmax(0, 1fr);
  }
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-structure='TA2:2820:M'][data-level='2']):has(#zoom-surface img){
    grid-template-columns:minmax(0, 3fr) minmax(0, 1fr);
  }
 }
 @media(min-width:1250px){
  .app[data-mode=explore] #avatar-stage:has(#zoom-panel[data-structure='dht:haut-talgdruese'][data-histology]):has(#zoom-surface img){
    grid-template-columns:minmax(0, 1.75fr) minmax(0, 1fr);
  }
 }
`;
  host.append(style);
  viewport.append(panel);
  const surface = document.createElement('div');
  surface.id = 'zoom-surface';
  surface.hidden = true;
  viewport.prepend(surface);
  let relayoutSpecimen = () => {};
  const panelSize = new ResizeObserver(() => {
    viewport.style.setProperty('--zoom-panel-height', `${panel.getBoundingClientRect().height}px`);
    const img = surface.querySelector('img');
    if (img && !surface.hidden) relayoutSpecimen(img);
  });
  panelSize.observe(panel);
  const $ = s => panel.querySelector(s);
  const nav = $('#zoom-steps');
  const back = $('#zoom-back');
  const next = $('#zoom-in');
  const status = $('#zoom-status');
  const progress = $('#zoom-progress');
  let entry = null;
  let level = 1;
  let generation = 0;
  let controller;
  let dispose = () => {};
  let busy = false;
  const cached = new Map();
  const variants = {};
  const stepName = i => (entry && catalog.binding_labels?.[entry.id]?.[String(i)]) || names[i];
  const available = i =>
    i === 0
      ? Boolean(entry)
      : i === 1
        ? Boolean(entry?.geometry?.length || catalog.bindings[entry?.id])
        : Boolean(catalog.bindings[entry?.id]?.[i]);
  const choices = i => {
    const v = catalog.bindings[entry?.id]?.[i];
    return Array.isArray(v) ? v : v ? [v] : [];
  };
  const spec = (i, index = variants[i] || 0) => catalog.materials[choices(i)[index]];
  const title = () => {
    const de = Array.isArray(entry.names.de) ? entry.names.de.join(', ') : entry.names.de;
    if (de) return de;
    const bind = catalog.binding_labels?.[entry.id]?.['1'];
    if (bind) return bind;
    return entry.id;
  };

  function sync() {
    panel.hidden = !entry;
    if (!entry) return;
    panel.dataset.level = String(level);
    panel.toggleAttribute('data-histology', level === 2 && (stepName(level) === 'Histologie' || spec(level)?.bildtyp === 'lichtmikroskop'));
    panel.dataset.structure = entry.id;
    panel.dataset.busy = String(busy);
    panel.dataset.material = level > 1 ? choices(level)[variants[level] || 0] : '';
    const options = level > 1 ? choices(level) : [];
    const switcher = $('#zoom-variants');
    switcher.hidden = options.length < 2;
    if (switcher.dataset.options !== options.join(',')) {
      switcher.replaceChildren(
        ...options.map((key, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.dataset.zoomVariant = i;
          const m = catalog.materials[key];
          b.textContent =
            m.variant_label ||
            m.variantLabel ||
            (m.kind === 'glb' ? '3D-Modell' : m.file?.endsWith?.('.jpg') ? 'Gewebebild' : m.title || 'Gewebebild');
          b.addEventListener('click', () => go(level, i));
          return b;
        }),
      );
      switcher.dataset.options = options.join(',');
    }
    for (const b of switcher.children) {
      b.disabled = busy;
      b.setAttribute('aria-pressed', String(Number(b.dataset.zoomVariant) === (variants[level] || 0)));
    }
    const sLevel = level > 1 ? spec(level) : null;
    const locationRoot = sLevel?.organTitle || (sLevel && catalog.binding_labels?.[entry.id]?.location_root) || title();
    const locationStep = sLevel?.organTitle && sLevel.bildtyp === 'lichtmikroskop' ? 'Histologie' : stepName(level);
    let locationBits = `${locationRoot} › ${locationStep}`;
    if (sLevel) {
      const st = sLevel.title || '';
      const dup = /histologie/i.test(locationStep) && /^histologie\s*·/i.test(st);
      locationBits += ` · ${dup ? st.replace(/^Histologie\s*·\s*/i, '') : st}`;
      const prep = sLevel.kind === 'pending' ? '' : prepOriginLine(sLevel);
      if (prep) locationBits += ` · ${prep}`;
    }
    $('#zoom-location').textContent = locationBits;
    const legend = $('#zoom-color-legend');
    legend.hidden = !(level > 1 && spec(level).kind === 'lines');
    legend.textContent = legend.hidden ? '' : 'Farbe: Kettenanfang blau → Kettenende rot';
    for (const [i, b] of [...nav.children].entries()) {
      b.disabled = !available(i) || busy;
      b.setAttribute('aria-current', i === level ? 'step' : 'false');
      b.title = available(i) ? stepName(i) : catalog.missing;
    }
    const target = names.findIndex((_, i) => i > level && available(i));
    next.disabled = target < 0 || busy;
    back.disabled = level === 0 || busy;
    next.textContent = target >= 0 ? `Hineinzoomen · ${stepName(target)}` : 'Hineinzoomen';
    const missing = names.map((_, i) => (i > 1 && !available(i) ? stepName(i) : null)).filter(Boolean);
    $('#zoom-explanation').textContent =
      level > 1
        ? (sLevel.kind === 'pending' ? '' : sLevel.sentence || '')
        : missing.length
          ? `${missing.join(' / ')}: ${catalog.missing}`
          : '';
    const credit = $('#zoom-source small');
    credit.replaceChildren();
    const s = sLevel;
    const pending = s?.kind === 'pending';
    const source = $('#zoom-source');
    const sourceLine = $('#zoom-credit');
    source.hidden = sourceLine.hidden = pending;
    if (pending) {
      source.open = false;
      sourceLine.textContent = '';
      return;
    }
    sourceLine.textContent =
      'Quelle: ' + (s
        ? [s.credit.split(' · ')[0], s.license, s.spezies].filter(Boolean).join(' · ')
        : 'LOOK1-Atlas');
    if (s) {
      credit.append(
        document.createTextNode(
          `${s.bytes.toLocaleString('de-DE')} Bytes · ${s.credit} · ${s.license}. Thematische Referenz; nicht räumlich im Organ registriert. `,
        ),
      );
      if (s.limits) credit.append(document.createTextNode(`${s.limits} `));
      if (s.file === 'renal_corpuscle_kidney.png') {
        credit.append(document.createTextNode('Deutsche Beschriftung: Übersetzung, ärztliche Prüfung ausstehend. '));
      }
      if (s.licenseURL) {
        const licenseLink = document.createElement('a');
        licenseLink.href = s.licenseURL;
        licenseLink.textContent = 'Lizenz';
        licenseLink.target = '_blank';
        licenseLink.rel = 'noopener';
        credit.append(licenseLink, ' ');
      }
      if (s.sourceURL) {
        const sourceLink = document.createElement('a');
        sourceLink.href = s.sourceURL;
        sourceLink.textContent = 'Originalquelle';
        sourceLink.target = '_blank';
        sourceLink.rel = 'noopener';
        credit.append(sourceLink, ' ');
      }
      const link = document.createElement('a');
      link.href = new URL('QUELLEN-LIZENZEN.txt', BASE);
      link.textContent = 'Quellen und Lizenzen (.txt)';
      link.target = '_blank';
      link.rel = 'noopener';
      credit.append(link);
    } else {
      credit.append(document.createTextNode('Bestehender LOOK1-Atlas. '));
      const link = document.createElement('a');
      link.href = new URL('../sources/ZOOM1-Atlas-Quellen.txt', BASE);
      link.textContent = 'Quellen und Lizenzen (.txt)';
      link.target = '_blank';
      link.rel = 'noopener';
      credit.append(link);
    }
  }

  function clear() {
    controller?.abort();
    dispose();
    dispose = () => {};
    surface.replaceChildren();
    surface.hidden = true;
    progress.hidden = true;
  }

  function bytesToBase64(data) {
    let binary = '';
    for (let i = 0; i < data.length; i += 0x8000) {
      binary += String.fromCharCode(...data.subarray(i, i + 0x8000));
    }
    return btoa(binary);
  }

  /** Lernmarkierungen ≤35 % Deckkraft; volle Flächen in Kontur umwandeln wo möglich. */
  function softenHistologyMarks(svgText) {
    const yellowFill = /\bfill="#(?:[Ff]{2}[Dd]042|[Ff][Ff][Ee][Bb]3[Bb]|fff59d)"/i;
    return svgText
      .replace(/\bfill-opacity="([0-9.]+)"/g, (match, n, offset, whole) => {
        const open = whole.lastIndexOf('<', offset);
        const close = whole.indexOf('>', offset);
        const tag = whole.slice(open, close + 1);
        if (yellowFill.test(tag)) return match;
        const v = Math.min(0.35, Number(n));
        return `fill-opacity="${v}"`;
      })
      .replace(/(?<!-)opacity="([0-9.]+)"/g, (_, n) => {
        const v = Math.min(0.35, Number(n));
        return `opacity="${v}"`;
      });
  }

  function prepOriginLine(material) {
    if (material?.prep_origin) return material.prep_origin;
    const hay = `${material?.limits || ''} ${material?.sentence || ''}`;
    if (/Hund/i.test(hay) && /Gach|MDPI|ani11061678/i.test(hay)) {
      return 'Präparat vom Hund (Gach et al. 2021)';
    }
    if (/Mensch/i.test(hay)) return '';
    if (/Spezies nicht angegeben/i.test(hay)) return '';
    return '';
  }

  function specimenPixelSpan(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return 1;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    const bg = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      bg[0] += d[corners[i]];
      bg[1] += d[corners[i] + 1];
      bg[2] += d[corners[i] + 2];
    }
    bg[0] /= 3;
    bg[1] /= 3;
    bg[2] /= 3;
    let minX = w;
    let maxX = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const delta = Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]);
        if (delta > 25) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
        }
      }
    }
    if (maxX < minX) return 1;
    return (maxX - minX + 1) / w;
  }

  function displayedSpecimenWidth(img, surfaceWidth) {
    const rect = img.getBoundingClientRect();
    const w = Math.max(4, Math.round(rect.width));
    const h = Math.max(4, Math.round(rect.height));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const isContent = (i) => {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      if (g > 205 && b > 205 && r > 215 && Math.max(r, g, b) - Math.min(r, g, b) < 35) return false;
      if (r > 252 && g > 252 && b > 252) return false;
      if (r < 45 && g > 55 && g < 95 && b > 85 && b < 115) return false;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max ? (max - min) / max : 0;
      return sat > 0.18 || r < 230;
    };
    const col = new Array(w).fill(0);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        if (isContent((y * w + x) * 4)) col[x]++;
      }
    }
    const thr = h * 0.08;
    let best = 0;
    let run = 0;
    for (let x = 0; x < w; x++) {
      if (col[x] >= thr) {
        run++;
        best = Math.max(best, run);
      } else run = 0;
    }
    return best > 0 ? best : rect.width;
  }

  function layoutHistologyImage(img) {
    viewport.style.setProperty('--zoom-panel-height', `${panel.getBoundingClientRect().height}px`);
    const surfaceBox = surface.getBoundingClientRect();
    const panelBox = panel.getBoundingClientRect();
    const minContent = Math.ceil(surfaceBox.width * 0.6);
    const maxHeight = Math.max(96, panelBox.top - surfaceBox.top - 10);
    img.style.flex = '0 1 auto';
    img.style.alignSelf = 'center';
    img.style.objectFit = img.dataset.framing || 'cover';
    img.style.objectPosition = entry?.id === 'dht:haut-talgdruese' ? 'center top' : 'center center';
    img.style.width = `${Math.ceil(surfaceBox.width)}px`;
    img.style.minWidth = `${Math.ceil(surfaceBox.width)}px`;
    img.style.maxWidth = `${Math.ceil(surfaceBox.width)}px`;
    img.style.height = `${Math.ceil(maxHeight)}px`;
    img.style.maxHeight = `${Math.ceil(maxHeight)}px`;
    let contentW = displayedSpecimenWidth(img, surfaceBox.width);
    if (contentW < minContent - 1 && img.dataset.framing !== 'scale-down') {
      const boost = Math.min(1.35, minContent / Math.max(24, contentW));
      const boostedW = Math.ceil(surfaceBox.width * boost);
      img.style.width = `${boostedW}px`;
      img.style.minWidth = `${boostedW}px`;
      contentW = displayedSpecimenWidth(img, surfaceBox.width);
    }
    surface.style.paddingBottom = `${Math.ceil(panelBox.height + 12)}px`;
  }
  relayoutSpecimen = layoutHistologyImage;

  function applyArticlePanelCrop(svgText, crop) {
    if (!crop?.w || !crop?.h) return svgText;
    const { x = 0, y = 0, w, h } = crop;
    let text = svgText;
    if (/\bviewBox=/.test(text)) {
      text = text.replace(/\bviewBox="[^"]+"/, `viewBox="${x} ${y} ${w} ${h}"`);
    } else {
      text = text.replace(/<svg\b/, `<svg viewBox="${x} ${y} ${w} ${h}"`);
    }
    text = text.replace(/\bwidth="[^"]*"/, `width="${w}"`).replace(/\bheight="[^"]*"/, `height="${h}"`);
    if (x || y) {
      text = text.replace(
        /(<image\b[^>]*\bx=")([^"]*)(")/,
        (_, pre, cur, post) => `${pre}${Number(cur) - x}${post}`,
      );
      text = text.replace(
        /(<image\b[^>]*\by=")([^"]*)(")/,
        (_, pre, cur, post) => `${pre}${Number(cur) - y}${post}`,
      );
    }
    text = text.replace(/\bpreserveAspectRatio="xMidYMid meet"/g, 'preserveAspectRatio="xMinYMid slice"');
    return text;
  }

  /** SVG-as-img via blob: cannot fetch external rasters; inline them before createObjectURL. */
  async function prepareSvgBytes(raw, materialFile, signal, panelCrop, raster) {
    const root = new URL('./', materialFile);
    let text = softenHistologyMarks(new TextDecoder().decode(raw));
    text = applyArticlePanelCrop(text, panelCrop);
    const refs = new Set();
    for (const m of text.matchAll(/(?:xlink:)?href="([^"]+)"/g)) {
      const ref = m[1];
      if (!ref.startsWith('#') && !ref.startsWith('data:')) refs.add(ref);
    }
    for (const ref of refs) {
      const target =
        ref.startsWith('http:') || ref.startsWith('https:') ? new URL(ref) : new URL(ref, root);
      const r = await fetch(target, { signal });
      if (!r.ok) throw Error(`SVG-Raster fehlt: ${ref}`);
      const body = new Uint8Array(await r.arrayBuffer());
      if (raster) {
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', body));
        const sha256 = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
        if (ref !== raster.file || body.length !== raster.byteCount || sha256 !== raster.sha256) {
          throw Error('SVG-Präparat stimmt nicht mit dem Quellenkatalog überein');
        }
      }
      const type =
        (r.headers.get('Content-Type') || '').split(';')[0].trim() ||
        (ref.endsWith('.png') ? 'image/png' : ref.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
      const data = `data:${type};base64,${bytesToBase64(body)}`;
      const escaped = ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      text = text.replace(new RegExp(`((?:xlink:)?href=")${escaped}(")`, 'g'), `$1${data}$2`);
    }
    return new TextEncoder().encode(text);
  }

  async function bytes(material, signal) {
    const cacheKey = material.file;
    if (cached.has(cacheKey)) return cached.get(cacheKey);
    if (material.bytes > catalog.budget) throw Error('Stufe überschreitet 2 MB');
    const r = await fetch(materialFileRef(material), { signal });
    if (!r.ok) throw Error('Zoommaterial fehlt');
    if (Number(r.headers.get('Content-Length')) > catalog.budget) throw Error('Stufe überschreitet 2 MB');
    const reader = r.body.getReader();
    const chunks = [];
    let count = 0;
    progress.hidden = false;
    progress.max = material.bytes;
    progress.value = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.length;
      if (count > catalog.budget) {
        await reader.cancel();
        throw Error('Stufe überschreitet 2 MB');
      }
      chunks.push(value);
      progress.value = count;
      status.textContent = `Wird geladen: ${count.toLocaleString('de-DE')} / ${material.bytes.toLocaleString('de-DE')} Bytes`;
    }
    const b = new Uint8Array(count);
    let offset = 0;
    for (const c of chunks) {
      b.set(c, offset);
      offset += c.length;
    }
    const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))]
      .map(x => x.toString(16).padStart(2, '0'))
      .join('');
    if (count !== material.bytes || sha !== material.sha256) {
      throw Error('Zoomdatei stimmt nicht mit dem Quellenkatalog überein');
    }
    cached.set(cacheKey, b);
    return b;
  }

  async function go(target, variant = variants[target] || 0) {
    if (!entry || !available(target) || busy) return;
    const token = ++generation;
    const previous = level;
    clear();
    status.textContent = '';
    if (target < 2) {
      level = target;
      if (target === 0) body();
      else organ();
      busy = false;
      sync();
      return;
    }
    controller = new AbortController();
    busy = true;
    sync();
    try {
      const s = spec(target, variant);
      progress.hidden = false;
      progress.max = s.bytes;
      progress.value = 0;
      status.textContent = `${names[target]} wird geladen …`;
      if (s.kind === 'pending') {
        if (token !== generation) return;
        surface.hidden = false;
        const pending = document.createElement('p');
        pending.className = 'zoom-pending-notice';
        pending.setAttribute('role', 'status');
        pending.textContent = 'Präparat folgt';
        surface.append(pending);
        level = target;
        variants[target] = variant;
        status.textContent = '';
      } else {
      const b = await bytes(s, controller.signal);
      if (token !== generation) return;
      surface.hidden = false;
      if (s.kind === 'image' || !s.kind || s.kind === 'lines') {
        let payload = b;
        const fileName = s.file.split('/').pop() || s.file;
        const mime = fileName.endsWith('.svg')
          ? 'image/svg+xml'
          : fileName.endsWith('.png')
            ? 'image/png'
            : fileName.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
        if (fileName.endsWith('.svg')) {
          payload = await prepareSvgBytes(b, materialFileRef(s), controller.signal, s.article_panel_crop, s.raster);
        }
        const img = document.createElement('img');
        const url = URL.createObjectURL(new Blob([payload], { type: mime }));
        dispose = () => URL.revokeObjectURL(url);
        img.src = url;
        img.alt = s.title;
        img.dataset.zoomMaterial = s.file;
        if (s.framing) img.dataset.framing = s.framing;
        img.dataset.zoomSrc = fileName.endsWith('.svg') ? s.file : materialFileRef(s);
        surface.append(img);
        await img.decode();
        layoutHistologyImage(img);
        const material = choices(target)[variant];
        if (s.bildtyp === 'lichtmikroskop' && hasSpecimenHit(material) && token === generation) {
          const clearHit = specimenHit(surface, img, material, panel.querySelector('.zoom-buttons'));
          const clearImage = dispose;
          dispose = () => {
            clearHit();
            clearImage();
          };
        }
        requestAnimationFrame(() => {
          viewport.scrollIntoView({
            block: s.organTitle ? 'end' : 'start',
            inline: 'nearest',
          });
        });
        level = target;
        variants[target] = variant;
        status.textContent = s.bildtyp === 'lichtmikroskop' ? 'Lichtmikroskopisches Präparat' : 'Referenzschema / Bild';
      } else if (s.kind === 'glb') {
        const { drawZoom } = await import('./zoom-renderer.js');
        if (token !== generation) return;
        dispose = await drawZoom(surface, s, b);
        if (token !== generation) {
          dispose();
          return;
        }
        level = target;
        variants[target] = variant;
        status.textContent = 'Ziehen zum Drehen · Pfeiltasten';
      }
      }
    } catch (e) {
      if (token !== generation) return;
      clear();
      level = choices(target).length > 1 ? target : previous;
      status.textContent = `Diese Stufe konnte nicht geladen werden: ${e.message}`;
    } finally {
      if (token === generation) {
        busy = false;
        progress.hidden = true;
        sync();
        if (/^(fett|meissner|nebenniere)-/.test(panel.dataset.material)) {
          const image = surface.querySelector('img');
          if (image) layoutHistologyImage(image);
        }
        if ((entry?.id === 'dht:augenlinse' || Boolean(spec(level)?.raster)) && level === 2) {
          const image = surface.querySelector('img');
          if (image) layoutHistologyImage(image);
        }
        if (
          document.activeElement === document.body &&
          choices(target).length > 1
        ) {
          $('#zoom-variants')
            .querySelector(`[data-zoom-variant="${variants[target] || 0}"]`)
            ?.focus({ preventScroll: true });
        }
      }
    }
  }

  for (const [i, name] of names.entries()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.dataset.zoomLevel = i;
    b.addEventListener('click', () => go(i));
    nav.append(b);
  }
  next.addEventListener('click', () => go(names.findIndex((_, i) => i > level && available(i))));
  back.addEventListener('click', () => {
    for (let i = level - 1; i >= 0; i--) {
      if (available(i)) {
        go(i);
        break;
      }
    }
  });

  return {
    select(e) {
      ++generation;
      clear();
      entry = e;
      for (const k of Object.keys(variants)) delete variants[k];
      level = 1;
      busy = false;
      status.textContent = '';
      sync();
      if (e.geometry?.length) organ();
    },
    hide() {
      ++generation;
      clear();
      entry = null;
      busy = false;
      sync();
    },
    goTo(target, variant = 0) {
      return go(target, variant);
    },
    dispose() {
      ++generation;
      clear();
      panelSize.disconnect();
      viewport.style.removeProperty('--zoom-panel-height');
      panel.remove();
      surface.remove();
      style.remove();
    },
  };
}