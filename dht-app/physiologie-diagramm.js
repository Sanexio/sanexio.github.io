import { mountStoffHerkunft } from './stoffmodell/stoff-herkunft.js';

const stoffForm = globalThis.document?.getElementById('stoff-versuch-form');
if (stoffForm) mountStoffHerkunft(stoffForm);

const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const colors = ['#11586b', '#a04d25', '#563c94', '#397338', '#942f62', '#263846'];

export function physiologyChart(element, { x, y, curves, references = [] }) {
  const canvas = element('canvas', '');
  canvas.width = 480;
  canvas.height = 220;
  canvas.style.cssText = 'width:100%;max-width:480px;height:auto;background:#fff';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', y.label + ' über ' + x.label);
  const caption = element('figcaption', x.label + ' · ' + y.label +
    (y.min > 0 ? ' · verkürzte y-Achse' : ''));
  const figure = element('figure', '');
  figure.append(canvas, caption);
  if (curves.length > 1) {
    for (const [index, curve] of curves.entries()) {
      const label = element('div', curve.label);
      label.style.cssText = 'border-left:4px solid ' + colors[index] + ';padding-left:6px';
      figure.append(label);
    }
  }

  function draw(marker) {
    const ctx = canvas.getContext('2d');
    const left = 46, right = 452, top = 14, bottom = 192;
    const px = value => left + (value - x.min) / (x.max - x.min) * (right - left);
    const py = value => bottom - (value - y.min) / (y.max - y.min) * (bottom - top);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '12px system-ui';
    ctx.fillStyle = '#15333f';
    ctx.textAlign = 'right';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#a4b3b8';
    for (let i = 0; i <= 4; i++) {
      const value = y.min + (y.max - y.min) * i / 4;
      const at = py(value);
      ctx.fillText(number.format(value), left - 6, at + 4);
      ctx.beginPath();
      ctx.moveTo(left, at);
      ctx.lineTo(right, at);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillText(number.format(x.min), left, bottom + 18);
    ctx.fillText(number.format(x.max), right, bottom + 18);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top - 1, right - left, bottom - top + 2);
    ctx.clip();
    for (const [value, label] of references) {
      ctx.strokeStyle = '#6e4b62';
      ctx.fillStyle = '#6e4b62';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, py(value));
      ctx.lineTo(right, py(value));
      ctx.stroke();
      ctx.fillText(label, (left + right) / 2, py(value) - 5);
    }
    for (const [index, curve] of curves.entries()) {
      ctx.strokeStyle = colors[index];
      ctx.lineWidth = index === 0 ? 3 : 2;
      ctx.setLineDash(index === 1 ? [5, 3] : []);
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const input = x.min + (x.max - x.min) * i / 240;
        ctx.lineTo(px(input), py(curve.value(input)));
      }
      ctx.stroke();
    }
    if (marker !== undefined) {
      ctx.strokeStyle = '#15333f';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px(marker), top);
      ctx.lineTo(px(marker), bottom);
      ctx.stroke();
      for (const [index, curve] of curves.entries()) {
        ctx.fillStyle = colors[index];
        ctx.beginPath();
        ctx.arc(px(marker), py(curve.value(marker)), 4, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  return { canvas, figure, draw };
}
