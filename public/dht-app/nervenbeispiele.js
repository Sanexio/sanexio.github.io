export function nerveExamples(panel, data) {
  const buttons = [...panel.querySelectorAll('[data-nerven-beispiel]')];
  const path = panel.querySelector('[data-nerven-weg]');
  const progress = panel.querySelector('progress');
  const output = panel.querySelector('output');
  const controller = new AbortController();
  let active, start, displayed;

  function choose(id) {
    active = data.examples[id];
    start = displayed = undefined;
    path.replaceChildren();
    output.value = '';
    progress.hidden = !active;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.nervenBeispiel === id));
    if (!active) {
      path.textContent = 'Wählen Sie ein motorisches oder sensorisches Beispiel.';
      return;
    }
    progress.max = active.steps.length;
    progress.value = 0;
    data.selectStructure?.(active.structure);
    const source = data.sources[active.source];
    const link = document.createElement('a');
    link.dataset.hilfe = 'quelle';
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = source.locator;
    path.append(active.steps.join(' → '), ' · ', link);
  }

  for (const button of buttons) {
    button.addEventListener('click', () => choose(button.dataset.nervenBeispiel), {signal: controller.signal});
  }
  choose('rest');
  return {
    targets: data.structures.length,
    usesVitalControls: false,
    caption: 'Motorisches und sensorisches Beispiel · schematische Schrittfolge',
    update(frame) {
      if (!active) return '';
      start ??= frame.seconds;
      const step = Math.min(active.steps.length - 1, Math.floor((frame.seconds - start) / 1.4));
      if (step !== displayed) {
        progress.value = step + 1;
        output.value = active.steps[step];
        displayed = step;
      }
      return '';
    },
    close() {
      controller.abort();
      choose('rest');
    },
  };
}
nerveExamples.available = true;
