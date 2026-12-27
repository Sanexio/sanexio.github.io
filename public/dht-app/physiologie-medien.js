const videoCredit = 'KI-Illustration (Artlist, Kling 4.0) – schematisch, kein Messbild';
const editedVideoCredit = 'KI-Illustration (Artlist, Kling 4.0, lokal nachbearbeitet) – schematisch, kein Messbild';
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

function videoFor(clip, title) {
  const video = element('video');
  video.controls = video.loop = video.muted = video.defaultMuted = video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', title);
  video.poster = asset(clip, 'jpg');
  video.src = asset(clip, 'mp4');
  return video;
}

function releaseVideo(video) {
  video.pause();
  video.removeAttribute('src');
  video.load();
}

function mountPreview(figure, image, title, description, showTitle = false, note) {
  const button = element('button');
  button.type = 'button';
  button.className = 'physio-schnittbild';
  button.setAttribute('aria-haspopup', 'dialog');
  if (!showTitle) button.setAttribute('aria-label', title + ' vergrößern');
  const preview = element('img');
  preview.src = asset(image, 'jpg');
  preview.alt = description;
  button.append(preview);
  if (showTitle) button.append(element('span', title));
  figure.append(button);

  const dialog = element('dialog');
  dialog.className = 'physio-schnittdialog';
  dialog.setAttribute('aria-label', title);
  const close = element('button', 'Schließen');
  close.type = 'button';
  close.addEventListener('click', () => dialog.close());
  const enlarged = element('img');
  enlarged.alt = description;
  dialog.append(close, enlarged, element('p', imageCredit));
  if (note) dialog.append(element('p', note));
  button.addEventListener('click', () => {
    enlarged.src = preview.src;
    dialog.showModal();
  });
  return dialog;
}

function mountExistingMedia(section, { clip, title, image, note }) {
  section.dataset.physioMedia = clip;
  const figure = element('figure');
  const video = videoFor(clip, title);
  const caption = element('figcaption', videoCredit);
  if (note) caption.append(element('br'), note);
  figure.append(video, caption);
  section.append(figure);

  if (image) {
    const still = element('figure');
    const dialog = mountPreview(still, image, imageTitle, alt, true);
    still.append(element('figcaption', imageCredit));
    section.append(still, dialog);
  }
  return () => releaseVideo(video);
}

function mountView(parent, { title, clip, image, caption, note }) {
  const view = element('details');
  view.dataset.physioView = clip ?? image;
  view.append(element('summary', title));
  parent.append(view);

  let video;
  view.addEventListener('toggle', () => {
    if (!view.isConnected || !view.open) {
      video?.pause();
      return;
    }
    if (view.querySelector('figure')) return;

    const figure = element('figure');
    let dialog;
    if (clip) {
      video = videoFor(clip, title);
      figure.append(video);
    } else {
      dialog = mountPreview(figure, image, title, caption, false, note);
    }
    const label = element('figcaption', caption);
    label.append(element('div', clip ? editedVideoCredit : imageCredit));
    if (note) label.append(element('div', note));
    figure.append(label);
    view.append(figure);
    if (dialog) view.append(dialog);
  });

  return () => {
    if (video) releaseVideo(video);
  };
}

export function mountPhysiologyMedia(panel, anchor, media, mode, views = []) {
  const section = element('section');
  section.className = 'physio-medien';
  const closeExisting = media && mountExistingMedia(section, media);
  if (views.length) {
    section.dataset.physioViews = mode;
    section.setAttribute('aria-label', 'Medienansichten');
  }
  const closeViews = views.map(view => mountView(section, view));
  if (panel) panel.append(section);
  else anchor.after(section);
  return () => {
    closeExisting?.();
    closeViews.forEach(close => close());
    section.remove();
  };
}
