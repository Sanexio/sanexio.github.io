export function appendEinordnungQuellen(parent, sources) {
  if (!Array.isArray(sources) || !sources.length) return;

  const block = document.createElement('section');
  block.dataset.einordnungQuellen = '';
  const heading = document.createElement('h4');
  heading.textContent = 'Quellen der Einordnung';
  const list = document.createElement('dl');
  list.className = 'physio-measures';

  for (const { werk, fundstelle, url, spezies, abrufdatum } of sources) {
    const row = document.createElement('div');
    const title = document.createElement('dt');
    title.textContent = [werk, fundstelle].filter(Boolean).join(' · ');
    row.append(title);

    const description = document.createElement('dd');
    const address = typeof url === 'string' ? url.trim() : '';
    if (address) {
      const parsed = URL.canParse(address) ? new URL(address) : null;
      if (parsed?.protocol === 'https:' || parsed?.protocol === 'http:') {
        const link = document.createElement('a');
        link.dataset.hilfe = 'quelle';
        link.textContent = address;
        link.href = parsed.href;
        link.target = '_blank';
        link.rel = 'noopener';
        description.append(link);
      } else {
        description.append(address);
      }
    }
    const metadata = [spezies && 'Spezies ' + spezies, abrufdatum && 'Abruf ' + abrufdatum]
      .filter(Boolean).join(' · ');
    if (metadata) description.append(address ? ' · ' + metadata : metadata);
    if (description.hasChildNodes()) row.append(description);
    list.append(row);
  }

  block.append(heading, list);
  parent.append(block);
}
