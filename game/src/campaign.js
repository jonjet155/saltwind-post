// SALTWIND POST — campaign screen: route map of 24 sorties, 25-day calendar,
// three aircraft cards, the 60-feat grid and the 96-refit grid. Dense but gridded.

import { panel, txt, bar, rr, INK, DIM, GOLD, TEAL, ROSE } from './render.js';
import { ISLANDS, SORTIES, AIRCRAFT, DAYS, FEATS, REFITS, REFIT_SYSTEMS } from './data.js';
import { drawPlane } from './render.js';

export function drawRouteMap(ctx, x, y, w, h, campaign, selected) {
  panel(ctx, x, y, w, h, 'SALT ARCHIPELAGO — 24 MAIL SORTIES');
  const mx = (v) => x + 26 + v * (w - 52);
  const my = (v) => y + 40 + v * (h - 66);
  // Sea wash inside the map.
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, 'rgba(38,64,96,0.55)'); sea.addColorStop(1, 'rgba(18,41,61,0.75)');
  ctx.fillStyle = sea; rr(ctx, x + 6, y + 28, w - 12, h - 36, 8); ctx.fill();
  // Routes.
  SORTIES.forEach((s, i) => {
    const a = ISLANDS[s.from], b = ISLANDS[s.to];
    const done = !!campaign.results[i];
    const isSel = i === selected;
    ctx.strokeStyle = isSel ? GOLD : done ? 'rgba(127,212,193,0.75)' : 'rgba(184,196,212,0.35)';
    ctx.lineWidth = isSel ? 3 : 1.6;
    ctx.setLineDash(done || isSel ? [] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(mx(a.x), my(a.y));
    ctx.quadraticCurveTo(mx((a.x + b.x) / 2), my((a.y + b.y) / 2) - 22, mx(b.x), my(b.y));
    ctx.stroke(); ctx.setLineDash([]);
    const lx = mx((a.x + b.x) / 2), ly = my((a.y + b.y) / 2) - 11;
    ctx.fillStyle = isSel ? GOLD : done ? TEAL : '#5a6c86';
    ctx.beginPath(); ctx.arc(lx, ly, isSel ? 10 : 7.5, 0, Math.PI * 2); ctx.fill();
    txt(ctx, String(i + 1), lx, ly - 6, 10.5, '#14202e', 800, 'center');
  });
  // Islands with salt pans + names.
  ISLANDS.forEach((isle) => {
    const ix = mx(isle.x), iy = my(isle.y);
    ctx.fillStyle = '#4a3d63';
    ctx.beginPath(); ctx.ellipse(ix, iy, 25, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(250,238,224,0.95)';
    ctx.beginPath(); ctx.ellipse(ix, iy - 2, 25 * isle.salt, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,150,140,0.9)'; ctx.lineWidth = 1;
    for (let g = -2; g <= 2; g++) {
      ctx.beginPath(); ctx.moveTo(ix + g * 9 * isle.salt, iy - 8); ctx.lineTo(ix + g * 9 * isle.salt, iy + 3); ctx.stroke();
    }
    if (isle.light) {
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(ix + 24, iy - 9, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4ead8'; ctx.fillRect(ix + 22.6, iy - 9, 2.8, 9);
    }
    ctx.font = '700 10.5px system-ui, sans-serif';
    const nameW = ctx.measureText(isle.name).width + 10;
    ctx.fillStyle = 'rgba(10,16,31,0.78)';
    rr(ctx, ix - nameW / 2, iy + 9, nameW, 15, 4); ctx.fill();
    txt(ctx, isle.name, ix, iy + 11, 10.5, INK, 700, 'center');
  });
}

export function drawCalendar(ctx, x, y, w, campaign) {
  const cols = 5, cellW = (w - 20) / cols, cellH = 30;
  panel(ctx, x, y, w, 34 + Math.ceil(DAYS.length / cols) * cellH + 6, '25-DAY SEASON — FRONT + FUEL PRICE MOVE DAILY');
  DAYS.forEach((d, i) => {
    const cx = x + 10 + (i % cols) * cellW;
    const cy = y + 32 + Math.floor(i / cols) * cellH;
    const today = d.day === campaign.day;
    const past = d.day < campaign.day;
    ctx.fillStyle = today ? 'rgba(242,176,78,0.28)' : past ? 'rgba(127,212,193,0.10)' : 'rgba(255,255,255,0.05)';
    rr(ctx, cx, cy, cellW - 5, cellH - 5, 6); ctx.fill();
    if (today) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.stroke(); }
    txt(ctx, `D${d.day}`, cx + 7, cy + 4, 12.5, today ? GOLD : INK, 800);
    txt(ctx, `${d.frontMinutes}m`, cx + cellW - 12, cy + 4, 11, ROSE, 700, 'right');
    txt(ctx, `${d.fuelPrice.toFixed(2)} cr/L`, cx + 7, cy + 18, 10, DIM, 600);
  });
  return 34 + Math.ceil(DAYS.length / cols) * cellH + 6;
}

export function drawAircraftCards(ctx, x, y, w, campaign, t) {
  const cardW = (w - 16) / 3, h = 150;
  panel(ctx, x, y, w, h + 30, 'THREE MAIL PLANES — STATS FLY FOR REAL (KEYS A / S / D TO SELECT)');
  AIRCRAFT.forEach((plane, i) => {
    const cx = x + 8 + i * (cardW + 4);
    const active = campaign.plane === i;
    const owned = campaign.planesOwned.includes(i);
    ctx.fillStyle = active ? 'rgba(242,176,78,0.16)' : 'rgba(255,255,255,0.05)';
    rr(ctx, cx, y + 30, cardW - 4, h, 8); ctx.fill();
    ctx.strokeStyle = active ? GOLD : 'rgba(127,212,193,0.3)'; ctx.lineWidth = active ? 2.2 : 1.2; ctx.stroke();
    drawPlane(ctx, cx + cardW / 2 - 2, y + 64, 0.34, Math.sin(t * 1.4 + i) * 0.08, plane.colour, t);
    txt(ctx, plane.name, cx + cardW / 2 - 2, y + 98, 13.5, INK, 800, 'center');
    txt(ctx, plane.role, cx + cardW / 2 - 2, y + 115, 10.5, TEAL, 600, 'center');
    txt(ctx, `${plane.speed} kt · ${plane.climb} fpm · ${plane.fuel} L`, cx + cardW / 2 - 2, y + 130, 10.5, DIM, 700, 'center');
    txt(ctx, `${plane.cargo} kg · turn ×${plane.handling.toFixed(2)}`, cx + cardW / 2 - 2, y + 144, 10.5, DIM, 700, 'center');
    txt(ctx, owned ? (active ? '● FLYING' : 'owned') : `${plane.price.toLocaleString()} cr`, cx + cardW / 2 - 2, y + 160, 11.5, owned ? TEAL : GOLD, 800, 'center');
  });
  return h + 30;
}

// 60 feats as a 10×6 grid of named cells; unlocked ones light up.
export function drawFeatGrid(ctx, x, y, w, h, campaign) {
  panel(ctx, x, y, w, h, `FEATS — ${FEATS.filter((f) => featUnlocked(f, campaign)).length}/60 UNLOCKED`);
  const cols = 6, rows = 10;
  const cellW = (w - 16) / cols, cellH = (h - 36) / rows;
  FEATS.forEach((feat, i) => {
    const cx = x + 8 + (i % cols) * cellW;
    const cy = y + 30 + Math.floor(i / cols) * cellH;
    const open = featUnlocked(feat, campaign);
    ctx.fillStyle = open ? 'rgba(242,176,78,0.30)' : 'rgba(255,255,255,0.05)';
    rr(ctx, cx, cy, cellW - 4, cellH - 4, 5); ctx.fill();
    txt(ctx, open ? '★' : '☆', cx + 6, cy + 3, 11, open ? GOLD : DIM, 800);
    const short = feat.name.replace('Decision Maker', 'Decider').replace('Punctual Post', 'Punctual').replace('Clean Sheet', 'Clean').replace('Ring Runner', 'Rings').replace('Front Dodger', 'Front').replace('Sortie Hand', 'Sorties').replace('Soft Hands', 'Soft').replace('Refit Bench', 'Refits').replace('Day Keeper', 'Days').replace('Salt Rich', 'Rich');
    txt(ctx, short, cx + 19, cy + 4, 9.8, open ? INK : DIM, 700);
  });
}

export function featUnlocked(feat, campaign) {
  return (campaign.stats[feat.stat] || 0) >= feat.mark;
}

// 96 refits as an 8-system × 12-tier grid; owned tiers light, best tier outlined.
export function drawRefitGrid(ctx, x, y, w, h, campaign) {
  panel(ctx, x, y, w, h, `REFITS — ${campaign.refits.length}/96 OWNED · 8 SYSTEMS × 12 TIERS (SHOP: KEY R)`);
  const labelW = 62, cols = 12;
  const cellW = (w - labelW - 16) / cols;
  const rowH = (h - 36) / REFIT_SYSTEMS.length;
  REFIT_SYSTEMS.forEach((sys, r) => {
    const ry = y + 30 + r * rowH;
    txt(ctx, sys.label, x + 10, ry + 2, 11, TEAL, 800);
    for (let tier = 1; tier <= 12; tier++) {
      const refit = REFITS.find((rf) => rf.system === sys.key && rf.tier === tier);
      const owned = campaign.refits.includes(refit.id);
      const cx = x + labelW + 6 + (tier - 1) * cellW;
      ctx.fillStyle = owned ? 'rgba(127,212,193,0.42)' : 'rgba(255,255,255,0.06)';
      rr(ctx, cx, ry, cellW - 3, rowH - 4, 4); ctx.fill();
      txt(ctx, String(tier), cx + (cellW - 3) / 2, ry + 2, 10, owned ? '#0d1424' : DIM, 800, 'center');
    }
  });
}
