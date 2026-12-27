import { renderPharmacologyCurves } from './kinetik.js';
import retrievalDates from './pharmakologie/abrufe.json' with { type: 'json' };

async function readFile(file) {
  const result = await fetch(new URL('./pharmakologie/' + file, import.meta.url));
  if (!result.ok) throw new Error(file + ' fehlt (HTTP ' + result.status + ')');
  return result.json();
}

function sourceLink(element, label, url) {
  const link = element('a', label);
  link.dataset.hilfe = 'quelle';
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

export function renderPharmacology(element) {
  const section = element('section');
  section.dataset.molPharmacology = '';
  section.append(element('h3', 'Wirkstoff und Ziel'));
  section.style.scrollMarginTop = '12px';
  const content = element('div', 'Wirkstoffdaten werden geladen …');
  section.append(content);

  const entries = Object.entries(retrievalDates);
  Promise.all([Promise.all(entries.map(([file]) => readFile(file))), readFile('fragen.json')])
    .then(([pairs, { fragen }]) => {
      const label = element('label', 'Wirkstoff-Ziel-Paar ');
      const select = element('select');
      select.dataset.hilfe = 'pharmakologie-wahl';
      for (const [index, pair] of pairs.entries()) {
        const option = element('option', pair.wirkstoff.name + ' · ' + pair.ziel.gen);
        option.value = entries[index][0];
        select.append(option);
      }
      select.value = 'denosumab-tnfsf11.json';
      label.append(select);
      const detail = element('article');
      const show = () => {
        const file = select.value;
        const pair = pairs[select.selectedIndex];
        const { wirkstoff, ziel, kinetik, effekt_signalweg: pathway } = pair;
        const value = kinetik.ic50_oder_ec50;
        const format = number => number.toLocaleString('de-DE', { maximumSignificantDigits: 7 });
        const source = () => [
          sourceLink(element, kinetik.quelle.kennung, kinetik.quelle.url),
          ' · ', sourceLink(element, 'UniProt ' + ziel.uniprot_id, 'https://www.uniprot.org/uniprotkb/' + ziel.uniprot_id),
          ' · ', sourceLink(element, wirkstoff.chembl_id, 'https://www.ebi.ac.uk/chembl/explore/compound/' + wirkstoff.chembl_id),
          ' · ChEMBL-Abruf ' + retrievalDates[file],
        ];
        const metric = element('p');
        metric.append(element('strong', value.typ + ' ' + format(value.wert) + ' ' + value.einheit),
          ' · ' + value.herkunft + ' · ', ...source());
        const readings = element('ul');
        for (const reading of pair.rechenbeispiele) {
          const row = element('li', format(reading.konzentration) + ' ' + reading.einheit + ' → ' +
            format(reading.anteil * 100) + ' % · Modellrechnung aus ' + value.typ + ' · ');
          row.append(...source());
          readings.append(row);
        }
        const questions = fragen.filter(question => question.paar_ref === file).map(question => {
          const item = element('details');
          const summary = element('summary', question.frage);
          summary.dataset.hilfe = 'aufklappen';
          item.append(summary, element('p', question.antwort));
          return item;
        });
        detail.replaceChildren(
          element('p', pair.warnhinweis_lehre),
          element('p', 'Form im Vergleich: ' + pair.beziehungsart + ' · ' + pair.zuordnung),
          metric,
          element('p', pair.mechanismus + ' · ' + pair.bindungsort),
          element('p', 'Signalweg ' + pathway.id + ' · Schritt ' + pathway.schritt_nr + ' · ' + pathway.effekt),
          element('p', pair.effekt_physiologie),
          element('p', kinetik.messgroesse + ' ' + kinetik.grenze),
          element('p', kinetik.n_quelle), readings, ...questions);
      };
      select.addEventListener('change', show);
      show();
      content.replaceChildren(renderPharmacologyCurves(element), label, detail);
    })
    .catch(error => {
      content.setAttribute('role', 'alert');
      content.textContent = 'Wirkstoffdaten konnten nicht geladen werden. ' + error.message;
    });
  return section;
}
