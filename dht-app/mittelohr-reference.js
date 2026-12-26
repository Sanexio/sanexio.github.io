const manifestURL = new URL('./mittelohr/mittelohr.json', import.meta.url);

export function mountEarReference(button, dialog) {
  const select = dialog.querySelector('select');
  const image = dialog.querySelector('img');
  const status = dialog.querySelector('[role="status"]');
  const caption = dialog.querySelector('[data-caption]');
  const credit = dialog.querySelector('[data-source-article]');
  const license = dialog.querySelector('[data-source-license]');
  const changes = dialog.querySelector('[data-changes]');
  let manifest;

  function showSlice() {
    const slice = manifest.slices.find(entry => entry.id === select.value);
    status.textContent = '';
    image.alt = `${slice.title}: ${slice.landmarks.join(', ')}`;
    image.src = new URL(slice.file, manifestURL).href;
    image.hidden = false;
  }

  select.addEventListener('change', showSlice);
  image.addEventListener('error', () => {
    image.hidden = true;
    status.textContent = 'Mikro-CT-Schnitt konnte nicht geladen werden.';
  });
  button.addEventListener('click', async () => {
    if (dialog.open) return;
    dialog.showModal();
    if (manifest) return;
    status.textContent = 'Mikro-CT-Referenz wird geladen …';
    try {
      const response = await fetch(manifestURL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.schema !== 1 || data.slices.length !== 3 || !data.slices.some(slice => slice.id === 'koronarschnitt')) {
        throw new Error('Unbekanntes Format der Mikro-CT-Referenz');
      }
      manifest = data;
      dialog.querySelector('h2').textContent = manifest.title;
      caption.textContent = manifest.caption;
      credit.textContent = manifest.credit;
      credit.href = manifest.sourceURL;
      license.textContent = manifest.license;
      license.href = manifest.licenseURL;
      changes.textContent = manifest.changes;
      select.replaceChildren(...manifest.slices.map(slice => new Option(slice.title, slice.id)));
      select.value = 'koronarschnitt';
      select.disabled = false;
      showSlice();
    } catch (error) {
      manifest = undefined;
      status.textContent = 'Mikro-CT-Referenz konnte nicht geladen werden.';
      console.error(error);
    }
  });

  return function updateEarReference(available) {
    button.hidden = !available;
    if (!available && dialog.open) dialog.close();
  };
}
