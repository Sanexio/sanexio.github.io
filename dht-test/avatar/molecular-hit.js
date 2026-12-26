const endplate = ['motorische-endplatte', 'muskelfaser', 'Moleküle der Endplatte'];
const thyrocyte = ['thyreozyt', 'thyreozyt', 'Thyreozyt · Follikelepithel'];
const prostate = ['prostata-druesenepithelzelle', 'prostata-druesenepithelzelle', 'Prostata-Drüsenepithelzelle'];
const sweatDuct = ['ekkrine-schweissdruesen-gangzelle', 'ekkrine-schweissdruesen-gangzelle', 'Ekkrine Gangzelle'];
const growthPlate = ['wachstumsfugen-chondrozyt', 'wachstumsfugen-chondrozyt', 'Wachstumsfugen-Chondrozyt · Wildtypmaus'];
const betaCell = ['pankreas-betazelle', 'betazelle', 'Betazelle · Inselkontext'];
const pasMaterial = 'histologie-nierenkoerperchen-pas';
const mol9CollectingDuct = ['mol9/niere', 'sammelrohr', 'Sammelrohr-Hauptzelle · Gewebekontext'];
const specimens = {
  'histologie-nebenschilddruese': ['nebenschilddruese-hauptzelle', 'hauptzelle', 'Hauptzelle der Nebenschilddrüse'],
  'histologie-nierenmark-mikroskopie': ['sammelrohr-hauptzelle', 'hauptzelle', 'Sammelrohr-Hauptzelle · Gewebekontext'],
  'histologie-nierenmark-he': mol9CollectingDuct,
  'histologie-nierenmark-he-mark': mol9CollectingDuct,
  'histologie-ovarium-graaf-follikel': ['ovarialfollikel', 'granulosa', 'Granulosazelle · Follikel'],
  'histologie-ovarialfollikel-frueh-he': ['mol9/ovarialfollikel', 'granulosa', 'Granulosazelle · Follikel'],
  'histologie-herzmuskel': ['myokard-arbeitszelle', 'ventrikulaere-arbeitszelle', 'Ventrikuläre Arbeitszelle · Gewebekontext'],
  'histologie-wachstumsfuge-maus': ['knochen-umbau', 'osteoklast', 'Osteoklast und Osteoblast · Gewebekontext'],
  'histologie-myokard-interstitielle-fibrose': ['herzmuskelzelle', 'kardiomyozyt', 'Kardiomyozyt · Gewebekontext'],
  'histologie-leberzirrhose': ['leber-hepatozyt', 'hepatozyt', 'Hepatozyt · Vergleichspräparat'],
  'histologie-lungengefaesse-und-bronchiole': ['lunge-typ-ii-pneumozyt', 'typ-ii', 'Typ-II-Pneumozyt · Gewebekontext'],
  'histologie-lungenemphysem-he': ['lunge-typ-ii-pneumozyt', 'typ-ii', 'Typ-II-Pneumozyt · Vergleichspräparat'],
  'histologie-pankreas-schnitt': betaCell,
  'histologie-insel-he': betaCell,
  'histologie-insel-insulin-ihc': betaCell,
  'histologie-blutausstrich-thrombozyten': ['erythrozyt', 'erythrozyt', 'Erythrozyt', , , 'Kurvenvergleich: Sättigung, Regelkennlinie und Kooperativität'],
  'histologie-darmzotten': ['duenndarm-enterozyt', 'enterozyt', 'Enterozyt · Zottenepithel'],
  'histologie-nebenniere-rindenzonen': ['nebennierenrinde', 'zf', 'Zona fasciculata · Gewebekontext'],
  'histologie-netzhaut-he': ['netzhaut-staebchen', 'stab', 'Stäbchen · Gewebekontext'],
  'histologie-osteon': ['knochenumbau', 'ob', 'Knochenumbau · Gewebekontext'],
  'histologie-endplatte-einzelfeld': endplate,
  'histologie-endplatte-konturen': endplate,
  'histologie-kleinhirnrinde': ['purkinje-zelle', 'purkinje-zelle', 'Purkinje-Zelle', 41.3, 64.8],
  'histologie-sinusknoten-he': ['mol9/sinusknoten', 'schrittmacher', 'Sinusknoten-Schrittmacherzelle', , , 'Gegenregulation: Sympathikus, Basis und Parasympathikus'],
  'histologie-harnblase-urothel': ['mol9/harnblase', 'deckzelle', 'Urotheliale Deckzelle'],
  'histologie-harnblase-gefaess': ['mol9/harnblase', 'afferenz', 'Afferente Endigung · Organkontext'],
  'histologie-harnblase-detrusor': ['harnblase', 'detrusor-muskelzelle', 'Detrusor-Muskelzelle'],
  'histologie-adenohypophyse-pars-distalis': ['cortisol-achse', 'kortikotrophe-zelle', 'Kortikotrophe Zelle · Gewebekontext'],
  [pasMaterial]: ['niere', 'jg', 'Granulazelle · Gewebekontext'],
  'histologie-magen': ['magen-belegzelle', 'beleg', 'Belegzellen', 53, 56],
  'histologie-skelettmuskel': ['motorische-endplatte', 'muskelfaser', 'Motorische Endplatte · Gewebekontext'],
  'histologie-schilddruesenfollikel': thyrocyte,
  'histologie-prostata-druesen': prostate,
  'histologie-prostata-druesen-konturen': prostate,
  'histologie-ekkrine-schweissdruese': sweatDuct,
  'histologie-ekkrine-schweissdruese-konturen': sweatDuct,
  'histologie-epiphysenfuge-he': growthPlate,
  'histologie-epiphysenfuge-zonen': growthPlate,
};

const additionalSpecimens = {
  [pasMaterial]: ['mol9/niere', 'podozyt', 'Podozyt · Gewebekontext'],
  'histologie-ovarialfollikel-frueh-he': ['ovarialfollikel', 'granulosa', 'Granulosa / Theca'],
};

export function hasSpecimenHit(key) {
  return Object.hasOwn(specimens, key);
}

function molecularTrigger(surface, [candidate, cell, label, , , description]) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.textContent = label;
  if (description) trigger.title = description;
  trigger.addEventListener('click', async () => {
    try {
      const { openMolecular } = await import('../../dht-app/molekular/ansicht.js');
      if (trigger.isConnected) await openMolecular(trigger, candidate, cell);
    } catch (error) {
      const status = document.createElement('p');
      status.setAttribute('role', 'alert');
      status.textContent = 'Molekularansicht konnte nicht geladen werden. ' + error.message;
      status.style.cssText = 'position:absolute;top:8px;left:8px;background:#fff;color:#8a1515;padding:8px';
      surface.append(status);
    }
  });
  trigger.dataset.molHit = cell;
  trigger.dataset.molCandidate = candidate;
  trigger.setAttribute('aria-haspopup', 'dialog');
  return trigger;
}

export function specimenHit(surface, image, key, actions) {
  const specimen = specimens[key];
  if (!specimen) return;
  const [candidate, cell, , x, y] = specimen;
  const trigger = molecularTrigger(surface, specimen);
  if (actions && (specimen === endplate ||
      key.startsWith('histologie-insel-'))) {
    actions.append(trigger);
    return () => trigger.remove();
  }
  trigger.style.cssText = 'position:absolute;z-index:1;white-space:nowrap;background:#f6fbfc;color:#392b27;border:2px solid #392b27;border-radius:5px;padding:4px 8px';
  if (candidate.startsWith('mol9/')) {
    trigger.style.backgroundColor = '#faf5f2';
  }
  if (specimen === prostate) {
    trigger.style.color = '#243236';
    trigger.style.borderColor = '#435258';
  }
  surface.append(trigger);
  const additional = additionalSpecimens[key];
  const alternate = additional && actions ? molecularTrigger(surface, additional) : null;
  if (alternate) actions.append(alternate);
  const mark = document.createElement('span');
  if (x != null) {
    mark.dataset.molRing = cell;
    mark.style.cssText = 'position:absolute;width:42px;height:42px;border:2px solid #184f69;border-radius:50%;box-sizing:border-box;pointer-events:none;transform:translate(-50%,-50%)';
    surface.append(mark);
  }
  function position() {
    const frame = surface.getBoundingClientRect();
    const photo = image.getBoundingClientRect();
    const left = photo.left - frame.left + photo.width * (x ?? 0) / 100;
    const top = photo.top - frame.top + photo.height * (y ?? 0) / 100;
    const maxLeft = frame.width - trigger.offsetWidth - 4;
    const alignRight = cell === 'kortikotrophe-zelle' || specimen === growthPlate
      || key === 'histologie-ovarialfollikel-frueh-he';
    const labelLeft = alignRight ? maxLeft : left - (x == null ? 0 : trigger.offsetWidth + 26);
    trigger.style.left = Math.max(4, Math.min(maxLeft, labelLeft)) + 'px';
    trigger.style.top = Math.max(4, top - (x == null ? 4 : trigger.offsetHeight / 2)) + 'px';
    if (x != null) {
      mark.style.left = left + 'px';
      mark.style.top = top + 'px';
    }
  }
  const observer = new ResizeObserver(position);
  observer.observe(image);
  observer.observe(surface);
  position();
  return () => {
    observer.disconnect();
    alternate?.remove();
  };
}
