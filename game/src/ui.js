// MONSOON POST — shared drawing kit: palette, type, panels, gauges.
// One style everywhere: paddy green, dawn amber, obsidian and brass.

export const PAL = {
  obsidian: '#101613', panel: 'rgba(13,20,17,0.88)', panelSoft: 'rgba(16,26,21,0.78)',
  brass: '#c9973f', amber: '#ffb84d', amberHot: '#ffd27a', cream: '#f4ead2',
  ink: '#e9e2cf', dim: '#b9c4ae', paddy: '#4d8a3d', paddyLight: '#8fbf57',
  water: '#2e6f73', danger: '#ff7a59', good: '#9fe08a', line: 'rgba(201,151,63,0.55)',
};

export const FONT = {
  display: '"Avenir Next Condensed","Arial Narrow","Liberation Sans Narrow",sans-serif',
  body: '"Avenir Next","Segoe UI","Helvetica Neue",sans-serif',
  mono: 'ui-monospace,"SF Mono","DejaVu Sans Mono",monospace',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = PAL.panel; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = PAL.line; ctx.lineWidth = 1.5; ctx.stroke();
  // brass rivets in the corners, like a flown instrument plate
  ctx.fillStyle = PAL.brass;
  for (const [cx, cy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function text(ctx, str, x, y, size, color = PAL.ink, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 600} ${size}px ${opts.font || FONT.body}`;
  ctx.fillStyle = color;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  if (opts.spacing) ctx.letterSpacing = `${opts.spacing}px`;
  if (opts.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2; }
  ctx.fillText(str, x, y);
  ctx.restore();
  return ctx.measureText(str).width;
}

export function wrapText(ctx, str, x, y, maxWidth, size, lineHeight, color = PAL.ink, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 500} ${size}px ${opts.font || FONT.body}`;
  const words = str.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, cy, size, color, opts);
      line = word; cy += lineHeight;
    } else line = trial;
  }
  if (line) text(ctx, line, x, cy, size, color, opts);
  ctx.restore();
  return cy;
}

export function bar(ctx, x, y, w, h, frac, color) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  if (frac > 0) {
    rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = color; ctx.fill();
  }
}

export function chip(ctx, x, y, label, color = PAL.amber) {
  ctx.save();
  ctx.font = `700 15px ${FONT.body}`;
  const w = ctx.measureText(label).width + 22;
  rr(ctx, x, y, w, 26, 13);
  ctx.fillStyle = 'rgba(13,20,17,0.82)'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke();
  text(ctx, label, x + w / 2, y + 18, 15, color, { align: 'center', weight: 700 });
  ctx.restore();
  return w;
}

// Round brass-rimmed gauge with an animated needle.
export function gauge(ctx, cx, cy, r, frac, label, value, t, wobble = 0.012) {
  ctx.save();
  const rim = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.2, cx, cy, r);
  rim.addColorStop(0, '#e8c476'); rim.addColorStop(0.7, '#a87c2e'); rim.addColorStop(1, '#6e4f1a');
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = rim; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  const face = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r * 0.9);
  face.addColorStop(0, '#232d26'); face.addColorStop(1, '#0c110e');
  ctx.fillStyle = face; ctx.fill();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const inner = i % 5 === 0 ? r * 0.62 : r * 0.7;
    ctx.strokeStyle = i >= 8 ? PAL.danger : PAL.cream;
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8);
    ctx.stroke();
  }
  const needleFrac = Math.max(0, Math.min(1, frac + Math.sin(t * 7 + cx) * wobble));
  const na = Math.PI * 0.75 + needleFrac * Math.PI * 1.5;
  ctx.strokeStyle = PAL.amber; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(na) * r * 0.16, cy - Math.sin(na) * r * 0.16);
  ctx.lineTo(cx + Math.cos(na) * r * 0.72, cy + Math.sin(na) * r * 0.72);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = PAL.brass; ctx.fill();
  text(ctx, value, cx, cy + r * 0.52, Math.max(15, r * 0.3), PAL.cream, { align: 'center', weight: 800, font: FONT.mono });
  text(ctx, label, cx, cy + r * 0.78, 15, PAL.dim, { align: 'center', weight: 700, spacing: 1 });
  ctx.restore();
}

export function avatarDewi(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  bg.addColorStop(0, '#3d6b5e'); bg.addColorStop(1, '#1d332b');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // shoulders + tower headset, drawn simple and warm
  ctx.fillStyle = '#b45a2e';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.95, r * 0.72, r * 0.55, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e8b088';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.05, r * 0.42, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.34, r * 0.46, r * 0.3, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - r * 0.46, cy - r * 0.34, r * 0.16, r * 0.72);
  ctx.fillRect(cx + r * 0.3, cy - r * 0.34, r * 0.16, r * 0.72);
  ctx.strokeStyle = '#101613'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.05, r * 0.52, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = '#101613';
  rr(ctx, cx - r * 0.62, cy - r * 0.12, r * 0.2, r * 0.34, r * 0.08); ctx.fill();
  ctx.strokeStyle = '#101613'; ctx.lineWidth = r * 0.06;
  ctx.beginPath(); ctx.moveTo(cx - r * 0.52, cy + r * 0.2); ctx.quadraticCurveTo(cx - r * 0.3, cy + r * 0.42, cx - r * 0.08, cy + r * 0.4); ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.arc(cx - r * 0.16, cy, r * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.16, cy, r * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.18, r * 0.16, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = PAL.brass; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}
