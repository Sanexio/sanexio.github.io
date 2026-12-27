let pending;

export function readLexicon() {
  pending ??= fetch(new URL('./lexikon.json', import.meta.url)).then(async response => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { eintraege } = await response.json();
    return new Map(Object.entries(eintraege));
  }).catch(error => {
    pending = undefined;
    console.warn('Lexikon:', error.message);
    return new Map();
  });
  return pending;
}

export function lexiconParagraph(article) {
  if (!article?.text?.trim()) return null;
  const paragraph = document.createElement('p');
  paragraph.className = 'lexikontext';
  paragraph.textContent = article.text;
  return paragraph;
}

// The molecular renderer exposes its current cell in the dialog title.
// Reapply the article after cell and tab changes without changing the packages.
export function mountMolecularLexicon() {
  const dialogs = new MutationObserver(records => {
    for (const { addedNodes } of records) {
      for (const dialog of addedNodes) {
        if (!dialog.matches?.('dialog.mol-panel') || !dialog.open) continue;
        const title = dialog.querySelector('h2');
        const content = dialog.querySelector('section');
        async function render() {
          const label = title.textContent;
          if (!label.startsWith('Zelle · ')) return;
          const lexicon = await readLexicon();
          if (!dialog.open || title.textContent !== label || content.querySelector('.lexikontext')) return;
          const article = [...lexicon].find(([id, entry]) =>
            id.startsWith('zelle:') && entry.titel === label.slice('Zelle · '.length))?.[1];
          const text = lexiconParagraph(article);
          if (text) content.prepend(text);
        }
        const changes = new MutationObserver(render);
        changes.observe(title, { childList: true });
        dialog.addEventListener('close', () => changes.disconnect(), { once: true });
        void render();
      }
    }
  });
  dialogs.observe(document.body, { childList: true });
}
