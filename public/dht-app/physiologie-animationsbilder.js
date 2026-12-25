const ink = '#143842', signal = '#087e8c', warm = '#aa472e', gold = '#9b6600';
const mix = (from, to, phase) => from + (to - from) * phase;

function drawing(ctx) {
  function path(points, color, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
  }
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function dot(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  function text(value, x, y, color = ink) {
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  function arrow(x, y, toX, toY, color, inhibition = false) {
    path([[x, y], [toX, toY]], color);
    const angle = Math.atan2(toY - y, toX - x);
    if (inhibition) {
      const dx = 7 * Math.sin(angle), dy = 7 * Math.cos(angle);
      path([[toX - dx, toY + dy], [toX + dx, toY - dy]], color);
    } else {
      const wing = offset => [toX - 9 * Math.cos(angle + offset), toY - 9 * Math.sin(angle + offset)];
      path([wing(.48), [toX, toY], wing(-.48)], color);
    }
  }
  return { ctx, path, rect, dot, text, arrow };
}

function synapse({ path, rect, dot, text, arrow }, index, t) {
  rect(46, 26, 388, 52, '#d7e9ef');
  rect(46, 135, 388, 32, '#f2dfd8');
  path([[46, 76], [434, 76]], signal, 3);
  path([[46, 136], [434, 136]], warm, 3);
  text('Präsynapse', 104, 49);
  text('Synaptischer Spalt', 362, 111);
  text('Postsynapse', 99, 158);
  rect(121, 71, 20, 10, index === 1 ? signal : '#577480');
  rect(240, 130, 23, 12, index === 3 ? warm : '#577480');
  if (index === 0) {
    arrow(199, 39, 288, 39, signal);
    dot(mix(202, 284, t), 39, 6, signal);
    text('Aktionspotential', 245, 60);
  }
  if (index === 1) {
    arrow(131, 117, 131, 54, signal);
    dot(131, mix(111, 58, t), 5, signal);
    text('Ca²⁺', 108, 108);
  }
  if (index < 3) {
    const y = index === 2 ? mix(53, 75, t) : 53;
    dot(251, y, 14, '#a2bdc7');
    for (const dx of [-7, 0, 7]) dot(251 + dx, y, 2.8, gold);
  }
  if (index === 2 || index === 3) {
    for (const dx of [-12, 0, 12]) dot(251 + dx, mix(82, 127, index === 3 ? 1 : t), 3.5, gold);
    text('Glutamat', 206, 112);
  }
  if (index === 3) arrow(252, 121, 252, 161, warm);
  if (index === 4) {
    arrow(240, 109, 188, 80, signal);
    dot(mix(236, 191, t), mix(107, 82, t), 4, gold);
    text('Aufnahme', 164, 113);
  }
}

function sarkomer({ path, rect, dot, text, arrow }, index, t) {
  const slide = [0, 0, 0, t, 1, 1][index] * 38;
  const left = 42 + slide, right = 438 - slide;
  text('Sarkoplasmatisches Retikulum', 240, 24);
  rect(161, 32, 158, 14, '#aabcd1');
  if ([1, 2, 3, 4, 5].includes(index)) {
    const calciumY = index === 1 ? mix(47, 76, t) : index === 5 ? mix(76, 47, t) : 76;
    for (const x of [203, 240, 277]) dot(x, calciumY, 4, gold);
    text('Ca²⁺', 306, calciumY + 4, gold);
  }
  path([[left, 86], [left, 148]], ink, 5);
  path([[right, 86], [right, 148]], ink, 5);
  path([[left, 101], [left + 154, 101]], signal, 6);
  path([[right, 101], [right - 154, 101]], signal, 6);
  path([[135, 135], [345, 135]], warm, 8);
  for (const x of [158, 178, 302, 322]) {
    const side = x < 240 ? 1 : -1;
    const headX = x + side * mix(-8, 21, index === 3 ? t : index === 4 ? 1 - t : 0);
    const headY = index === 2 ? mix(116, 101, t) : index === 3 ? 101 : index === 4 ? mix(101, 116, t) : 116;
    path([[x, 135], [headX, headY]], warm, 3);
    dot(headX, headY, 4.5, warm);
  }
  if (index === 3) {
    arrow(left + 18, 83, left + 69, 83, signal);
    arrow(right - 18, 83, right - 69, 83, signal);
  }
  text('Z-Scheibe', left + 24, 173);
  text('Aktin', 169, 173, signal);
  text('Myosin', 282, 173, warm);
  text('Z-Scheibe', right - 24, 173);
}

function knochen({ ctx, path, rect, dot, text }, index, t) {
  const depth = [0, t, 1, 1][index] * 66;
  const fill = index === 3 ? t * depth : 0;
  rect(40, 76, 400, 91, '#dac398');
  ctx.fillStyle = '#f2f7f8';
  ctx.beginPath();
  ctx.moveTo(143, 75);
  ctx.bezierCurveTo(165, 75 + depth, 315, 75 + depth, 337, 75);
  ctx.fill();
  if (index === 3) {
    ctx.save();
    ctx.clip();
    rect(143, 75 + (depth - fill) * .75, 194, fill, '#bd8569');
    ctx.restore();
  }
  for (const x of [75, 99, 378, 405]) path([[x, 138], [x + 12, 144]], '#8a6d47');
  if (index < 2) {
    const y = 61 + depth * .7;
    for (const x of [220, 240, 260]) dot(x, y, 14, warm);
    for (const x of [220, 240, 260]) dot(x, y - 2, 4, '#643340');
    text(index === 0 ? 'Osteoklastenvorläufer' : 'Osteoklast', 240, 30);
  } else {
    const y = 65 + (depth - fill) * .75;
    for (const x of [207, 229, 251, 273]) dot(x, y, 8, signal);
    text(index === 2 ? 'Umkehrzellen und Vorläufer' : 'Osteoblasten · Osteoid', 240, 30);
  }
  text('Lokale Knochenoberfläche', 240, 159);
}

function extravasation({ ctx, path, rect, dot, text, arrow }, index, t) {
  rect(30, 27, 420, 82, '#f4e4e0');
  rect(30, 127, 420, 42, '#e1eee9');
  rect(30, 109, 270, 15, '#738c9f');
  rect(311, 109, 139, 15, '#738c9f');
  path([[30, 128], [450, 128]], '#738c9f');
  text('Venole', 71, 48);
  arrow(123, 44, 356, 44, warm);
  text('Gewebe', 73, 156);
  text('Endothel', 402, 104);
  const x = [mix(108, 211, t), mix(211, 251, t), mix(251, 305, t), 305][index];
  const y = index === 3 ? mix(89, 153, t) : 89;
  ctx.save();
  ctx.translate(x, y);
  if (index === 0) ctx.rotate(t * Math.PI * 2);
  if (index === 3) ctx.scale(1 - .5 * Math.sin(Math.PI * t), 1 + .2 * Math.sin(Math.PI * t));
  dot(0, 0, 17, '#cab4e1');
  for (const [dx, dy] of [[-8, -3], [0, 3], [8, -3]]) dot(dx, dy, 5, '#58447a');
  ctx.restore();
  if (index < 3) path([[x, 105], [x + 6, 112]], index === 2 ? warm : signal, 3);
}

function gerinnung({ path, rect, dot, text, arrow }, index, t) {
  const nodes = [['Gewebefaktor', 'TF–VIIa'], ['Aktivierte Platte', 'V und VIII'], ['Thrombinbildung', 'IXa–VIIIa, Xa–Va'], ['Fibrinnetz', 'XIIIa']];
  for (const [i, [title, detail]] of nodes.entries()) {
    const x = 68 + i * 115;
    rect(x - 51, 34, 102, 48, i === index ? '#bce1e2' : '#e1e9ed');
    text(title, x, 54);
    text(detail, x, 73, i === index ? signal : ink);
    if (i < nodes.length - 1) arrow(x + 51, 58, x + 64, 58, signal);
  }
  if (index < 3) {
    text(index < 2 ? 'Erste Thrombinsignale' : 'Thrombin auf Plättchenoberfläche', 240, 120);
    const count = index === 2 ? 10 : 3;
    for (let i = 0; i < count; i++) dot(92 + i * 22 + 37 * t, 147 + i % 2 * 13, 5, gold);
  } else {
    for (let i = 0; i < 7; i++) path([[86 + i * 38, 104], [144 + i * 38, 104 + 58 * t]], warm, 2);
    for (let i = 0; i < 4; i++) path([[101, 114 + i * 12], [101 + 300 * t, 114 + i * 12]], warm, 2);
  }
}

function staebchen({ path, rect, dot, text, arrow }, index, t) {
  rect(36, 44, 226, 72, '#dbe6f5');
  rect(262, 62, 78, 35, '#dcebed');
  path([[340, 80], [403, 80], [419, 58], [419, 102], [403, 80]], ink, 2);
  for (const x of [57, 78, 99, 120, 141, 162, 183, 204, 225]) path([[x, 51], [x, 108]], '#798fb5', 3);
  text('Außensegment', 145, 32);
  text('Innensegment', 303, 51);
  text('Synapse', 416, 35);
  if (index === 1) {
    arrow(52, 164, 112, 94, gold);
    dot(mix(58, 112, t), mix(157, 94, t), 6, gold);
    text('Photon', 58, 181, gold);
    text('Rhodopsin → Transducin', 249, 156);
  }
  const open = index < 2 || index === 4 && t > .58;
  rect(223, 104, 23, 16, open ? signal : '#71818a');
  text(open ? 'CNG offen' : 'CNG geschlossen', 234, 138);
  if (open) {
    arrow(234, 175, 234, 93, signal);
    dot(234, mix(173, 96, t), 4, signal);
    text('Na⁺, Ca²⁺', 283, 172, signal);
  }
  if (index === 2) text('PDE6 · cGMP fällt', 136, 163, gold);
  if (index === 3) arrow(310, 81, 310, 121, warm);
  if (index === 3) text('K⁺', 326, 115, warm);
  if (open) for (const y of [65, 80, 95]) dot(mix(426, 449, t), y, 3.5, gold);
  text(index === 3 ? 'Weniger Glutamat' : 'Glutamat', 405, 133);
}

function welle({ path, text, arrow }, index, t) {
  const basal = index === 0;
  const peak = basal ? .30 : .83;
  const travel = mix(0, 1.12, t);
  const x = u => 42 + u * 396;
  const points = [];
  path([[x(0), 94], [x(1), 94]], '#9aafba');
  path([[x(peak), 55], [x(peak), 140]], '#a66b52');
  text('Maximalort', x(peak), 43, warm);
  for (let i = 0; i <= 160; i++) {
    const u = i / 160;
    const rise = Math.exp(-1 * ((u - peak) / (u < peak ? .27 : .07)) ** 2);
    const front = Math.max(0, Math.min(1, (travel - u) * 8));
    const oscillation = Math.sin(2 * Math.PI * (u * (basal ? 12 : 7) - t * 11));
    points.push([x(u), 94 + rise * front * 35 * oscillation]);
  }
  path(points, signal, 2.5);
  arrow(80, 155, 399, 155, ink);
  text('Basis', 51, 160);
  text('Spitze', 429, 160);
}

function regelkreis({ path, rect, dot, text, arrow }, index, t, _, clip) {
  const [organ, first, second, result] = clip.achse;
  for (const [i, label] of ['Hypothalamus', 'Hypophyse', organ].entries()) {
    const x = 25 + i * 151;
    rect(x, 56, 125, 40, i === index ? '#bce1e2' : '#e1e9ed');
    text(label, x + 62, 81);
  }
  arrow(150, 76, 174, 76, signal);
  arrow(301, 76, 325, 76, signal);
  text(first, 163, 46, signal);
  text(second, 314, 46, signal);
  if (index < 2) dot(mix(151, 173, t) + index * 151, 76, 4, signal);
  const feedback = index === 3 ? warm : '#8c7770';
  path([[390, 96], [390, 143], [87, 143]], feedback);
  arrow(238, 143, 238, 101, feedback, true);
  arrow(87, 143, 87, 101, feedback, true);
  text(result, 417, 123, feedback);
  text('Negative Rückkopplung', 239, 167, feedback);
  if (index === 2) dot(390, mix(99, 142, t), 5, signal);
  if (index === 3) dot(mix(390, 87, t), 143, 5, warm);
}

function wunde({ path, rect, dot, text, arrow }, index, t) {
  const epidermis = '#b5775d', dermis = '#edc7ab';
  rect(38, 72, 404, 96, dermis);
  const closure = index === 2 ? t : index === 3 ? 1 : 0;
  const left = 173 + closure * 67, right = 307 - closure * 67;
  rect(38, 59, left - 38, 13, epidermis);
  rect(right, 59, 442 - right, 13, epidermis);
  if (index < 2) {
    rect(174, 60, 132, 76, '#a66a69');
    for (const x of [180, 203, 226, 249, 272]) {
      path([[x, 69], [x + 29, 69 + (index === 0 ? t : 1) * 55]], '#773d49');
    }
    if (index === 1) {
      for (const x of [99, 122, 351, 379]) dot(mix(x, 240 + (x - 240) * .28, t), mix(150, 103, t), 7, '#755491');
    }
  } else {
    rect(174, 72, 132, 76, index === 2 ? '#cd8b87' : '#cda195');
    const sprouts = index === 2 ? t : (1 - t) * .55;
    for (const x of [189, 221, 258, 287]) {
      path([[x, 146], [x + 3, 146 - 35 * sprouts], [x + 10, 146 - 57 * sprouts]], warm, 2);
    }
    if (index === 3) for (const y of [84, 99, 119, 137]) {
      path([[184, y], [224, y + 9 * (1 - t)], [257, y - 9 * (1 - t)], [295, y]], '#754f5b');
    }
    if (index === 2) {
      arrow(left - 40, 48, left - 2, 48, signal);
      arrow(right + 40, 48, right + 2, 48, signal);
    }
  }
  text(['Fibrinpfropf', 'Leukozyten', 'Granulationsgewebe', 'Narbenmatrix'][index], 240, 33);
  text('Epidermis', 88, 52);
  text('Dermis', 88, 153);
}

function thermo({ path, rect, dot, text, arrow }, index, t) {
  const warmExposure = index < 2;
  const heat = index === 1 ? t : 0;
  const constriction = index === 3 ? t : 0;
  rect(34, 86, 412, 77, '#f0d7b6');
  path([[34, 86], [446, 86]], '#8b6550', 3);
  path([[74, 133], [398, 133]], '#c37769', 12 + 10 * heat - 7 * constriction);
  arrow(114, 132, 365, 132, warm);
  if (index === 1 || index === 3) dot(mix(116, 361, t), 133, 4, '#a24b45');
  path([[325, 113], [337, 105], [344, 117], [333, 119], [337, 100], [337, 86]], signal, 2);
  if (index === 1) {
    for (const x of [128, 192, 256]) arrow(x, 113, x, 72 - 10 * t, warm);
    arrow(337, 84, 337, 48, signal);
    dot(337, mix(83, 47, t), 5, signal);
    text('Verdunstung', 338, 37, signal);
  }
  text(warmExposure ? 'Wärme' : 'Kälte', 99, 35, warmExposure ? warm : signal);
  text(['Wärmesignal', 'Wärmeabgabe ↑', 'Kältesignal', 'Wärmeabgabe ↓'][index], 240, 61);
  text('Hautgefäß', 101, 156);
  text('Ekkrine Drüse', 340, 153);
}

const scenes = { synapse, sarkomer, knochen, extravasation, gerinnung, staebchen, welle, regelkreis, wunde, thermo };

export function animationDiagram(clip) {
  const scene = scenes[clip.bild];
  if (!scene) return null;
  const figure = document.createElement('figure');
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 190;
  canvas.style.cssText = 'width:100%;max-width:480px;height:auto';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', clip.titel + ' · Funktionsdiagramm');
  const caption = document.createElement('figcaption');
  caption.textContent = 'Funktionsdiagramm · ohne Maßstab';
  figure.append(canvas, caption);
  const ctx = canvas.getContext('2d');
  const paint = drawing(ctx);
  return { figure, draw(index, phase, progress) {
    ctx.fillStyle = '#f2f7f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.font = '14px system-ui';
    scene(paint, index, phase, progress, clip);
  } };
}
