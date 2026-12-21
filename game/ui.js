// Canvas UI primitives: panels, gauges, lamps, avatars, text that pays.
export const INK = '#fff7e8';
export const DIM = '#cfe3d8';
export const AMBER = '#ffb347';
export const RED = '#ff6b57';
export const TEAL = '#57e6c9';
export function panel(c, x, y, w, h, r = 14, alpha = 0.88) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, `rgba(16,34,40,${alpha})`);
  g.addColorStop(1, `rgba(8,20,28,${alpha})`);
  c.beginPath(); c.roundRect(x, y, w, h, r);
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,214,150,.55)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.roundRect(x + 3, y + 3, w - 6, h - 6, r - 3);
  c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 1; c.stroke();
}
export function text(c, s, x, y, size = 20, color = INK, align = 'left', weight = 700) {
  c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(s, x + 2, y + 2);
  c.fillStyle = color; c.fillText(s, x, y);
}
export function wrapText(c, s, x, y, maxW, size = 19, color = INK, lh = 25) {
  c.font = `600 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + ' ' + w).width > maxW && line) {
      text(c, line, x, yy, size, color, 'left', 600); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) text(c, line, x, yy, size, color, 'left', 600);
  return yy;
}
export function chip(c, x, y, label, value, color = AMBER) {
  text(c, label, x, y, 17, DIM, 'left', 700);
  text(c, value, x, y + 34, 32, color, 'left', 800);
}
export function bar(c, x, y, w, frac, color) {
  c.fillStyle = 'rgba(255,255,255,.18)';
  c.beginPath(); c.roundRect(x, y, w, 12, 6); c.fill();
  c.fillStyle = color;
  c.beginPath(); c.roundRect(x, y, Math.max(12, w * Math.min(1, frac)), 12, 6); c.fill();
}
export function gauge(c, x, y, r, label, value, unit, frac, color = TEAL) {
  const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .2, x, y, r);
  g.addColorStop(0, '#2c4a52'); g.addColorStop(.75, '#12262e'); g.addColorStop(1, '#08161c');
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  c.strokeStyle = '#d9b878'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * .75 + i * Math.PI * 1.5 / 10;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8);
    c.lineTo(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92);
    c.strokeStyle = i >= 8 ? RED : DIM; c.lineWidth = 2; c.stroke();
  }
  const a = Math.PI * .75 + Math.min(1, Math.max(0, frac)) * Math.PI * 1.5;
  c.beginPath(); c.moveTo(x, y);
  c.lineTo(x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78);
  c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#e8cf9a'; c.fill();
  text(c, value, x, y + r * .55, 24, INK, 'center', 800);
  text(c, label + ' ' + unit, x, y + r + 20, 16, DIM, 'center', 700);
}
export function lamp(c, x, y, label, on, color = RED) {
  c.beginPath(); c.arc(x, y, 11, 0, 7);
  c.fillStyle = on ? color : '#33454c'; c.fill();
  if (on) { c.shadowColor = color; c.shadowBlur = 16; c.fill(); c.shadowBlur = 0; }
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke();
  text(c, label, x + 18, y + 6, 17, on ? INK : DIM, 'left', 700);
}
// A shaped portrait: hair, face shading, headset, collar — never a plain circle.
export function avatar(c, x, y, r, kind) {
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  const bg = c.createLinearGradient(x, y - r, x, y + r);
  bg.addColorStop(0, kind === 'bima' ? '#7a5a34' : '#2e6f74');
  bg.addColorStop(1, kind === 'bima' ? '#3d2c18' : '#173d42');
  c.fillStyle = bg; c.fillRect(x - r, y - r, r * 2, r * 2);
  // shoulders / jacket
  c.beginPath(); c.ellipse(x, y + r * 1.05, r * .95, r * .62, 0, 0, 7);
  c.fillStyle = kind === 'bima' ? '#8a4b2a' : '#c96f2e'; c.fill();
  c.beginPath(); c.moveTo(x - r * .3, y + r * .55); c.lineTo(x, y + r * .95); c.lineTo(x + r * .3, y + r * .55);
  c.lineTo(x + r * .18, y + r * .5); c.lineTo(x, y + r * .78); c.lineTo(x - r * .18, y + r * .5);
  c.closePath(); c.fillStyle = '#f2e3c4'; c.fill();
  // neck + face with dawn rim light on one side
  c.fillStyle = '#a96b45'; c.fillRect(x - r * .16, y + r * .28, r * .32, r * .34);
  const face = c.createLinearGradient(x - r * .5, y, x + r * .5, y);
  face.addColorStop(0, '#8a5433'); face.addColorStop(.55, '#c98a5a'); face.addColorStop(1, '#e8b07c');
  c.beginPath(); c.ellipse(x, y - r * .05, r * .46, r * .56, 0, 0, 7); c.fillStyle = face; c.fill();
  // ears, nose, eyes, brows, mouth
  c.fillStyle = '#b57a4e';
  c.beginPath(); c.ellipse(x - r * .47, y, r * .09, r * .14, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x + r * .47, y, r * .09, r * .14, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,50,25,.8)'; c.lineWidth = Math.max(2, r * .045); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + r * .02, y - r * .02); c.lineTo(x - r * .05, y + r * .16); c.lineTo(x + r * .06, y + r * .2); c.stroke();
  c.fillStyle = '#2a1a10';
  c.beginPath(); c.ellipse(x - r * .19, y - r * .12, r * .055, r * .075, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x + r * .19, y - r * .12, r * .055, r * .075, 0, 0, 7); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x - r * .17, y - r * .15, r * .02, 0, 7); c.fill();
  c.beginPath(); c.arc(x + r * .21, y - r * .15, r * .02, 0, 7); c.fill();
  c.strokeStyle = '#3a2415'; c.lineWidth = Math.max(2, r * .06);
  c.beginPath(); c.moveTo(x - r * .3, y - r * .27); c.quadraticCurveTo(x - r * .18, y - r * .33, x - r * .07, y - r * .27); c.stroke();
  c.beginPath(); c.moveTo(x + r * .07, y - r * .27); c.quadraticCurveTo(x + r * .18, y - r * .33, x + r * .3, y - r * .27); c.stroke();
  c.strokeStyle = kind === 'bima' ? '#5a3420' : '#8a4030'; c.lineWidth = Math.max(2, r * .055);
  c.beginPath(); c.moveTo(x - r * .16, y + r * .34);
  c.quadraticCurveTo(x, y + r * (kind === 'bima' ? .38 : .44), x + r * .16, y + r * .34); c.stroke();
  if (kind === 'bima') { // stubble + cap
    c.fillStyle = 'rgba(40,26,16,.35)';
    c.beginPath(); c.ellipse(x, y + r * .3, r * .34, r * .24, 0, 0, Math.PI); c.fill();
    c.beginPath(); c.ellipse(x, y - r * .52, r * .52, r * .3, 0, Math.PI, 0); c.fillStyle = '#274b4f'; c.fill();
    c.beginPath(); c.ellipse(x + r * .1, y - r * .5, r * .62, r * .13, 0, 0, 7); c.fillStyle = '#1b363a'; c.fill();
    c.fillStyle = AMBER; c.fillRect(x - r * .52, y - r * .58, r * 1.04, r * .07);
  } else { // hair mass + headset with boom mic
    c.beginPath();
    c.moveTo(x - r * .55, y + r * .5);
    c.quadraticCurveTo(x - r * .72, y - r * .7, x, y - r * .78);
    c.quadraticCurveTo(x + r * .72, y - r * .7, x + r * .55, y + r * .5);
    c.quadraticCurveTo(x + r * .34, y + r * .1, x + r * .4, y - r * .34);
    c.quadraticCurveTo(x, y - r * .62, x - r * .4, y - r * .34);
    c.quadraticCurveTo(x - r * .34, y + r * .1, x - r * .55, y + r * .5);
    c.fillStyle = '#241611'; c.fill();
    c.strokeStyle = 'rgba(255,179,71,.75)'; c.lineWidth = Math.max(2, r * .05);
    c.beginPath(); c.arc(x, y - r * .08, r * .58, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
    c.strokeStyle = '#10181c'; c.lineWidth = Math.max(3, r * .09);
    c.beginPath(); c.arc(x, y - r * .05, r * .56, Math.PI * .95, Math.PI * 2.02); c.stroke();
    c.fillStyle = '#10181c';
    c.beginPath(); c.roundRect(x - r * .66, y - r * .14, r * .2, r * .34, r * .08); c.fill();
    c.beginPath(); c.roundRect(x + r * .46, y - r * .14, r * .2, r * .34, r * .08); c.fill();
    c.strokeStyle = '#10181c'; c.lineWidth = Math.max(2, r * .06);
    c.beginPath(); c.moveTo(x + r * .55, y + r * .18);
    c.quadraticCurveTo(x + r * .5, y + r * .44, x + r * .22, y + r * .42); c.stroke();
    c.beginPath(); c.arc(x + r * .2, y + r * .42, r * .07, 0, 7); c.fillStyle = RED; c.fill();
  }
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 7);
  c.strokeStyle = 'rgba(255,214,150,.8)'; c.lineWidth = 3; c.stroke();
}
