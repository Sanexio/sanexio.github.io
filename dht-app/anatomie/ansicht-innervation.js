const read = async file => {
  const response = await fetch(new URL(file, import.meta.url));
  if (!response.ok) throw new Error('Anatomiedaten fehlen: ' + file);
  return response.json();
};

let profiles;

function loadProfiles() {
  profiles ??= Promise.all([read('muskelfunktion.json'), read('nervenbahnen.json')])
    .then(([muscles, nerves]) => {
      const byMuscle = new Map(muscles.muskeln.flatMap(profile =>
        profile.structureIds.map(id => [id, profile])));
      const byNerve = new Map(Object.entries({
        ...nerves.structures, ...nerves.cranialNerves, ...nerves.trigeminalDivisions,
      }));
      const byNerveStructure = new Map([...byNerve].flatMap(([key, profile]) =>
        (profile.catalogIds ?? []).map(id => [id, key])));
      return { byMuscle, byNerve, byNerveStructure, sources: muscles.sources };
    }).catch(error => {
      profiles = undefined;
      throw error;
    });
  return profiles;
}

function node(tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function sourceRows(evidence, sources) {
  const rows = [];
  const keys = [evidence?.source, ...(evidence?.additionalSources ?? [])];
  for (const key of new Set(keys)) {
    const source = sources[key];
    if (!source) continue;
    const row = node('p', 'Quelle: ');
    const link = node('a', source.title);
    link.href = source.url;
    link.title = [evidence.row, evidence.column].filter(Boolean).join(' · ');
    row.append(link);
    rows.push(row);
  }
  return rows;
}

export function mountInnervation(stage, structureName) {
  const host = node('section');
  host.className = 'studienbereich';
  host.setAttribute('aria-label', 'Muskelinnervation und Zielmuskeln');
  host.hidden = true;
  stage.after(host);

  let version = 0;

  function clear() {
    version++;
    host.hidden = true;
    host.replaceChildren();
    delete host.dataset.profileId;
  }

  function showProfile(id, data, focusHeading = false) {
    const muscle = data.byMuscle.get(id);
    const nerve = data.byNerve.get(id);
    if (!muscle && !nerve?.muscleTargetIds?.length) return;
    const heading = node('h2', structureName(id) || (muscle ?? nerve).title);
    heading.tabIndex = -1;
    const list = node('ul');

    function navigate(label, target) {
      const button = node('button', label);
      button.type = 'button';
      button.addEventListener('click', () => showProfile(target, data, true));
      return button;
    }

    const content = [heading];
    if (muscle) {
      const links = muscle.innervation.nervenbahnIds ?? [muscle.innervation.nervenbahnId];
      content.push(node('p', 'Innervation: ' + muscle.innervation.name));
      const segments = muscle.innervation.segmente ?? muscle.segment;
      if (segments) content.push(node('p', 'Segmente: ' + segments));
      for (const key of links.filter(Boolean)) {
        const profile = data.byNerve.get(key);
        const row = node('li');
        if (profile?.muscleTargetIds?.includes(id)) {
          row.append(navigate(profile.title, key));
          if (profile.segments && profile.segments !== segments) row.append(' · Segmente: ' + profile.segments);
        } else {
          row.textContent = 'Nervenverweis für ' + muscle.title + ' offen: ' + (profile?.title ?? key);
        }
        list.append(row);
      }
      if (list.childElementCount) content.push(list);
      for (const {ort, bewegung} of muscle.funktion) {
        content.push(node('p', 'Funktion · ' + ort + ': ' + bewegung));
      }
      content.push(...sourceRows(muscle.belege.innervation, data.sources));
    } else {
      content.push(node('h3', 'Zielmuskeln'));
      for (const target of new Set(nerve.muscleTargetIds)) {
        const profile = data.byMuscle.get(target);
        const row = node('li');
        if (profile) row.append(navigate(structureName(target) || profile.title, target));
        else row.textContent = 'Zielmuskel offen: ' + (structureName(target) || target);
        list.append(row);
      }
      content.push(list);
    }
    host.replaceChildren(...content);
    host.dataset.profileId = id;
    host.hidden = false;
    if (focusHeading) heading.focus();
  }

  return {
    clear,
    async select(id) {
      clear();
      if (!id) return;
      const selection = version;
      try {
        const data = await loadProfiles();
        if (version === selection) showProfile(data.byNerveStructure.get(id) ?? id, data);
      } catch (error) {
        if (version === selection) console.warn('Innervation konnte nicht geladen werden:', error.message);
      }
    },
  };
}
