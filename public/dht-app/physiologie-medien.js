const videoCredit = 'KI-Illustration (Artlist, Kling 4.0) – schematisch, kein Messbild';
const imageCredit = 'KI-Illustration (Artlist, Nano Banana 2) – schematisch, kein Messbild';
const imageTitle = 'Schnitt: parasternale kurze Achse';
const alt = 'Schematischer Schnitt auf Höhe der Aortenklappe mit drei Taschen und rechtsventrikulärem Ausflusstrakt';

function element(tag, label) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  return node;
}

function asset(name, extension) {
  return new URL('./medien/artlist-' + name + '.' + extension, import.meta.url).href;
}

export function mountPhysiologyMedia(panel, anchor, { clip, title, image, note }) {
  const section = element('section');
  section.className = 'physio-medien';
  section.dataset.physioMedia = clip;
  const figure = element('figure');
  const video = element('video');
  video.controls = video.loop = video.muted = video.defaultMuted = video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', title);
  video.poster = asset(clip, 'jpg');
  video.src = asset(clip, 'mp4');
  const caption = element('figcaption', videoCredit);
  if (note) caption.append(element('br'), note);
  figure.append(video, caption);
  section.append(figure);

  if (image) {
    const still = element('figure');
    const button = element('button');
    button.type = 'button';
    button.className = 'physio-schnittbild';
    button.setAttribute('aria-haspopup', 'dialog');
    const preview = element('img');
    preview.src = asset(image, 'jpg');
    preview.alt = alt;
    button.append(preview, element('span', imageTitle));
    const dialog = element('dialog');
    dialog.className = 'physio-schnittdialog';
    dialog.setAttribute('aria-label', imageTitle);
    const close = element('button', 'Schließen');
    close.type = 'button';
    close.addEventListener('click', () => dialog.close());
    const enlarged = element('img');
    enlarged.alt = alt;
    dialog.append(close, enlarged, element('p', imageCredit));
    button.addEventListener('click', () => {
      enlarged.src = preview.src;
      dialog.showModal();
    });
    still.append(button, element('figcaption', imageCredit));
    section.append(still, dialog);
  }
  if (panel) panel.append(section);
  else anchor.after(section);
  return () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    section.remove();
  };
}
