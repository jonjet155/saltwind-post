// SALTWIND POST — glass cockpit: PFD attitude ball, HSI rose, tapes, engine gauges,
// per-part damage panel, crew profile column, priced decision + turnaround cards.

import { panel, txt, bar, rr, healthColour, INK, DIM, GOLD, TEAL, ROSE } from './render.js';
import { PARTS, CREW } from './data.js';
import { clockText } from './flight.js';

// Primary flight display: attitude ball with pitch ladder, roll pointer, flight director.
export function drawPFD(ctx, x, y, w, h, flight) {
  panel(ctx, x, y, w, h, 'PFD · ATTITUDE');
  const cx = x + w / 2, cy = y + h / 2 + 2, r = Math.min(w, h) * 0.32;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-flight.roll * 0.7);
  const pitchPx = flight.pitch * r * 0.55;
  const skyG = ctx.createLinearGradient(0, -r, 0, pitchPx);
  skyG.addColorStop(0, '#2a4d8f'); skyG.addColorStop(1, '#7fb6c9');
  ctx.fillStyle = skyG; ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 1.4 + pitchPx);
  const gndG = ctx.createLinearGradient(0, pitchPx, 0, r);
  gndG.addColorStop(0, '#c98a4b'); gndG.addColorStop(1, '#6e4a2f');
  ctx.fillStyle = gndG; ctx.fillRect(-r * 1.4, pitchPx, r * 2.8, r * 1.4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-r * 1.4, pitchPx - 1.5, r * 2.8, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
  ctx.fillStyle = '#ffffff'; ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const deg of [-20, -10, 10, 20]) {
    const ly = pitchPx - deg * r * 0.028;
    const lw = deg % 20 === 0 ? r * 0.34 : r * 0.2;
    ctx.beginPath(); ctx.moveTo(-lw, ly); ctx.lineTo(lw, ly); ctx.stroke();
    ctx.fillText(String(Math.abs(deg)), lw + 5, ly);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(244,234,216,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  // Fixed aircraft symbol + roll pointer.
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy); ctx.lineTo(cx - r * 0.18, cy); ctx.lineTo(cx - r * 0.18, cy + 9);
  ctx.moveTo(cx + r * 0.55, cy); ctx.lineTo(cx + r * 0.18, cy); ctx.lineTo(cx + r * 0.18, cy + 9);
  ctx.stroke();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  const ra = -Math.PI / 2 - flight.roll * 0.7;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(ra) * (r - 2), cy + Math.sin(ra) * (r - 2));
  ctx.lineTo(cx + Math.cos(ra - 0.09) * (r - 15), cy + Math.sin(ra - 0.09) * (r - 15));
  ctx.lineTo(cx + Math.cos(ra + 0.09) * (r - 15), cy + Math.sin(ra + 0.09) * (r - 15));
  ctx.closePath(); ctx.fill();
  txt(ctx, `VS ${flight.vspeed >= 0 ? '+' : ''}${Math.round(flight.vspeed)} fpm`, cx, y + h - 24, 13, TEAL, 700, 'center');
}

// Horizontal situation indicator: heading rose, course needle, ring bearing bug.
export function drawHSI(ctx, x, y, w, h, flight) {
  panel(ctx, x, y, w, h, 'HSI · NAVIGATION');
  const cx = x + w / 2, cy = y + h / 2 + 2, r = Math.min(w, h) * 0.32;
  ctx.fillStyle = '#101a30';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(127,212,193,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-flight.heading * Math.PI / 180);
  ctx.fillStyle = INK; ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const points = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'];
  points.forEach((p, i) => {
    const a = i * Math.PI / 6 - Math.PI / 2;
    ctx.fillStyle = p === 'N' ? GOLD : INK;
    ctx.fillText(p, Math.cos(a) * (r - 15), Math.sin(a) * (r - 15));
    ctx.strokeStyle = 'rgba(244,234,216,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r - 26), Math.sin(a) * (r - 26));
    ctx.lineTo(Math.cos(a) * (r - 31), Math.sin(a) * (r - 31));
    ctx.stroke();
  });
  // Course needle to destination (118°) and deviation bar.
  ctx.rotate(118 * Math.PI / 180);
  ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.lineTo(0, -r * 0.62); ctx.stroke();
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.moveTo(0, -r * 0.78); ctx.lineTo(-7, -r * 0.58); ctx.lineTo(7, -r * 0.58); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Fixed plane symbol + heading readout.
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 11, cy + 10); ctx.lineTo(cx + 3, cy + 6);
  ctx.lineTo(cx - 3, cy + 6); ctx.lineTo(cx - 11, cy + 10); ctx.closePath(); ctx.fill();
  txt(ctx, `HDG ${String(Math.round(flight.heading)).padStart(3, '0')}°`, cx, y + h - 24, 13, TEAL, 700, 'center');
}

// Vertical tape (speed or altitude) with a boxed current value.
export function drawTape(ctx, x, y, w, h, value, unit, step, label) {
  panel(ctx, x, y, w, h, label);
  const cy = y + h / 2 + 6;
  ctx.save(); rr(ctx, x + 4, y + 26, w - 8, h - 34, 6); ctx.clip();
  ctx.fillStyle = '#101a30'; ctx.fillRect(x + 4, y + 26, w - 8, h - 34);
  const pxPerUnit = (h - 40) / (step * 6);
  const base = Math.round(value / step) * step;
  ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let v = base - step * 4; v <= base + step * 4; v += step) {
    if (v < 0) continue;
    const ty = cy - (v - value) * pxPerUnit;
    if (ty < y + 30 || ty > y + h - 12 || Math.abs(ty - cy) < 20) continue;
    ctx.strokeStyle = 'rgba(244,234,216,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w - 20, ty); ctx.lineTo(x + w - 9, ty); ctx.stroke();
    ctx.fillStyle = DIM; ctx.fillText(String(v), x + 9, ty);
  }
  ctx.restore();
  ctx.fillStyle = '#0d1424'; rr(ctx, x + 6, cy - 15, w - 12, 30, 6); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, `${Math.round(value)}`, x + w / 2, cy - 12, 19, GOLD, 800, 'center');
  txt(ctx, unit, x + w / 2, y + h - 22, 11, DIM, 700, 'center');
}

// Round engine gauge with a coloured arc.
export function drawGauge(ctx, cx, cy, r, frac, label, valueText, colour) {
  ctx.fillStyle = '#101a30';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(127,212,193,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, a0, a1); ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, a0, a0 + (a1 - a0) * Math.max(0, Math.min(1, frac))); ctx.stroke();
  const na = a0 + (a1 - a0) * Math.max(0, Math.min(1, frac));
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 13), cy + Math.sin(na) * (r - 13)); ctx.stroke();
  txt(ctx, valueText, cx, cy + r * 0.28, 13, INK, 800, 'center');
  txt(ctx, label, cx, cy + r + 3, 10.5, DIM, 700, 'center');
}

// Per-part damage with the consequence written beside any part under 75%.
export function drawDamagePanel(ctx, x, y, w, h, flight, compact = false) {
  panel(ctx, x, y, w, h, 'AIRFRAME · DAMAGE BY PART');
  const rowH = (h - 34) / PARTS.length;
  PARTS.forEach((part, i) => {
    const v = flight.damage[part.key];
    const ry = y + 30 + i * rowH;
    txt(ctx, part.label, x + 12, ry, compact ? 12 : 13, INK, 700);
    bar(ctx, x + (compact ? 76 : 82), ry + 3, w - (compact ? 138 : 150), 9, v / 100, healthColour(v));
    txt(ctx, `${v}%`, x + w - 12, ry, compact ? 12 : 13, healthColour(v), 800, 'right');
    if (!compact && v < 75) txt(ctx, part.fail, x + 82, ry + (h < 190 ? 13 : 15), h < 190 ? 9.5 : 10.5, ROSE, 600);
  });
}

// Crew profile column: named mechanic (or radio operator) with role + latest note.
export function drawProfile(ctx, x, y, w, h, person, note, initialsColour, extra = []) {
  panel(ctx, x, y, w, h, 'CREW PROFILE');
  const cx = x + 38, cy = y + 58;
  ctx.fillStyle = initialsColour;
  ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  const initials = person.name.split(' ').map((s) => s[0]).join('');
  txt(ctx, initials, cx, cy - 13, 20, '#14202e', 800, 'center');
  // Simple portrait cues: cap + shoulders.
  ctx.strokeStyle = 'rgba(20,32,46,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy - 8, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + 30, 17, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  txt(ctx, person.name, x + 76, y + 34, 17, INK, 800);
  txt(ctx, person.role, x + 76, y + 56, 12, TEAL, 600);
  const noteEnd = wrapText(ctx, `“${note}”`, x + 14, y + 96, w - 28, 12.5, DIM, 17);
  extra.forEach((line, i) => txt(ctx, line, x + 14, noteEnd + 8 + i * 20, 12.5, TEAL, 600));
}

export function wrapText(ctx, s, x, y, maxW, size, colour, lineH) {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  const words = s.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      txt(ctx, line, x, ly, size, colour, 600);
      line = word; ly += lineH;
    } else line = trial;
  }
  if (line) txt(ctx, line, x, ly, size, colour, 600);
  return ly + lineH;
}

// The priced decision card. Each option shows key, name, price in minutes + credits,
// and the written consequence — the decision is the game, so it is never hidden.
export function drawDecisionCard(ctx, x, y, w, card, flight) {
  const rowH = 58, h = 44 + card.options.length * rowH + 8;
  ctx.fillStyle = 'rgba(20,16,34,0.94)';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
  txt(ctx, card.title, x + 14, y + 10, 14.5, GOLD, 800);
  txt(ctx, `front ${clockText(flight.frontMinutes)}`, x + w - 14, y + 10, 14.5, ROSE, 800, 'right');
  card.options.forEach((opt, i) => {
    const ry = y + 40 + i * rowH;
    ctx.fillStyle = i === 2 ? 'rgba(232,140,160,0.13)' : 'rgba(127,212,193,0.10)';
    rr(ctx, x + 10, ry, w - 20, rowH - 8, 8); ctx.fill();
    ctx.fillStyle = GOLD; rr(ctx, x + 18, ry + 8, 26, 26, 6); ctx.fill();
    txt(ctx, opt.key, x + 31, ry + 12, 16, '#14202e', 800, 'center');
    txt(ctx, opt.name, x + 54, ry + 6, w < 380 ? 13.5 : 14.5, INK, 800);
    const price = `${opt.minutes ? `−${opt.minutes} min` : 'keeps clock'}${opt.credits ? ` · −${opt.credits} cr` : ''}`;
    txt(ctx, price, x + w - 16, ry + 6, w < 380 ? 12.5 : 13.5, opt.minutes || opt.credits ? GOLD : TEAL, 800, 'right');
    wrapText(ctx, opt.consequence, x + 54, ry + 27, w - 70, 12, DIM, 15);
  });
  return h;
}

// Turnaround pick-1-of-3, paid in front-clock minutes.
export function drawTurnaround(ctx, x, y, w, options, flight) {
  const colW = (w - 24) / 3, h = 118;
  panel(ctx, x, y, w, h, `TURNAROUND AT ${flight.sortie ? 'PELLMARSH' : ''} — PICK 1 OF 3 · PAID IN FRONT-CLOCK MINUTES`);
  options.forEach((opt, i) => {
    const ox = x + 8 + i * (colW + 4);
    ctx.fillStyle = 'rgba(127,212,193,0.09)';
    rr(ctx, ox, y + 30, colW - 4, h - 40, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(127,212,193,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = GOLD; rr(ctx, ox + 9, y + 39, 24, 24, 6); ctx.fill();
    txt(ctx, opt.key, ox + 21, y + 43, 15, '#14202e', 800, 'center');
    wrapText(ctx, opt.name, ox + 40, y + 38, colW - 52, 13.5, INK, 16);
    txt(ctx, `−${opt.minutes} min · −${opt.credits} cr`, ox + 10, y + h - 48, 13, GOLD, 800);
    wrapText(ctx, opt.consequence, ox + 10, y + h - 30, colW - 24, 11, DIM, 13.5);
  });
  return h;
}

// Radio log with the named tower operator.
export function drawRadioLog(ctx, x, y, w, h, lines, radioDead) {
  panel(ctx, x, y, w, h, `RADIO · ${CREW.radio.name.toUpperCase()} — LASTLIGHT CAY`);
  if (radioDead) {
    txt(ctx, '— static only. Radio below 50%: tower voice lost. —', x + 14, y + 36, 13, ROSE, 700);
    return;
  }
  let ly = y + 30;
  const narrow = w < 300;
  for (const line of lines.slice(-3)) {
    if (ly > y + h - 16) break;
    txt(ctx, '▸', x + 12, ly, 13, TEAL, 800);
    ly = wrapText(ctx, line, x + 30, ly, w - 42, narrow ? 11.5 : 12.5, INK, narrow ? 14 : 15) + 5;
  }
}
