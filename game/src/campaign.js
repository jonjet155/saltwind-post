// SALTWIND POST — campaign screen: route map of 24 sorties, 25-day calendar,
// three aircraft cards, the 60-feat grid and the 96-refit grid. Dense but gridded.

import { panel, txt, bar, rr, INK, DIM, GOLD, TEAL, ROSE } from './render.js';
import { ISLANDS, SORTIES, AIRCRAFT, DAYS, FEATS, REFITS, REFIT_SYSTEMS } from './data.js';
import { drawPlane } from './render.js';

// Per-sortie node placement along its route curve (t) and curve bow, tuned so
// no numbered node sits on another node or on an island label. Duplicate
// routes (12/24 Lastlight↔Veyra, 17/23 Pellmarsh→Lastlight) bow opposite
// ways and carry their nodes at different points along the curve.
const NODE_PLACE = {
  0: { t: 0.42 }, 1: { t: 0.82 }, 3: { t: 0.75 }, 4: { t: 0.22 },
  5: { t: 0.30 }, 7: { t: 0.42 }, 8: { t: 0.30 }, 10: { t: 0.30 },
  11: { bow: -46 }, 12: { t: 0.62 }, 13: { t: 0.45 }, 15: { t: 0.42 },
  16: { t: 0.22 }, 19: { t: 0.38 }, 20: { t: 0.64 }, 21: { t: 0.58, bow: 14 },
  22: { t: 0.62 }, 23: { bow: 52 },
};
// Island label offsets [dx, dy] from the island centre: crowded islands put
// their name above or beside the pans instead of underneath.
const LABEL_PLACE = {
  'Tallow Reef': [0, -30], 'Halvern Cut': [-8, -30], 'Lastlight Cay': [0, -30],
  'Pellmarsh': [46, -7], 'Ostrel Pan': [10, 10], 'Sefra Steps': [-4, 10],
};

export function drawRouteMap(ctx, x, y, w, h, campaign, selected) {
  panel(ctx, x, y, w, h, 'SALT ARCHIPELAGO — 24 MAIL SORTIES');
  const mx = (v) => x + 26 + v * (w - 52);
  const my = (v) => y + 40 + v * (h - 66);
  // Sea wash inside the map.
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, 'rgba(38,64,96,0.55)'); sea.addColorStop(1, 'rgba(18,41,61,0.75)');
  ctx.fillStyle = sea; rr(ctx, x + 6, y + 28, w - 12, h - 36, 8); ctx.fill();
  const curve = (s, i) => {
    const a = ISLANDS[s.from], b = ISLANDS[s.to];
    const bow = NODE_PLACE[i]?.bow ?? -22;
    return {
      ax: mx(a.x), ay: my(a.y), bx: mx(b.x), by: my(b.y),
      cx: mx((a.x + b.x) / 2), cy: my((a.y + b.y) / 2) + bow,
    };
  };
  // Routes first, then islands + labels, then numbered nodes on top so every
  // number stays readable and nothing is painted over.
  SORTIES.forEach((s, i) => {
    const c = curve(s, i);
    const done = !!campaign.results[i];
    const isSel = i === selected;
    ctx.strokeStyle = isSel ? GOLD : done ? 'rgba(127,212,193,0.75)' : 'rgba(184,196,212,0.35)';
    ctx.lineWidth = isSel ? 3 : 1.6;
    ctx.setLineDash(done || isSel ? [] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(c.ax, c.ay);
    ctx.quadraticCurveTo(c.cx, c.cy, c.bx, c.by);
    ctx.stroke(); ctx.setLineDash([]);
  });
  // Islands with salt pans + names.
  ISLANDS.forEach((isle) => {
    const ix = mx(isle.x), iy = my(isle.y);
    ctx.fillStyle = '#4a3d63';
    ctx.beginPath(); ctx.ellipse(ix, iy, 21, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(250,238,224,0.95)';
    ctx.beginPath(); ctx.ellipse(ix, iy - 2, 21 * isle.salt, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(190,150,140,0.9)'; ctx.lineWidth = 1;
    for (let g = -2; g <= 2; g++) {
      ctx.beginPath(); ctx.moveTo(ix + g * 8 * isle.salt, iy - 7); ctx.lineTo(ix + g * 8 * isle.salt, iy + 3); ctx.stroke();
    }
    if (isle.light) {
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(ix + 20, iy - 9, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4ead8'; ctx.fillRect(ix + 18.6, iy - 9, 2.8, 9);
    }
    const [dx, dy] = LABEL_PLACE[isle.name] ?? [0, 10];
    ctx.font = '700 10px system-ui, sans-serif';
    const nameW = ctx.measureText(isle.name).width + 10;
    ctx.fillStyle = 'rgba(10,16,31,0.78)';
    rr(ctx, ix + dx - nameW / 2, iy + dy, nameW, 15, 4); ctx.fill();
    txt(ctx, isle.name, ix + dx, iy + dy + 2, 10, INK, 700, 'center');
  });
  // Numbered sortie nodes, each on its own curve at its tuned position.
  SORTIES.forEach((s, i) => {
    const c = curve(s, i);
    const t = NODE_PLACE[i]?.t ?? 0.5, u = 1 - t;
    const lx = u * u * c.ax + 2 * u * t * c.cx + t * t * c.bx;
    const ly = u * u * c.ay + 2 * u * t * c.cy + t * t * c.by;
    const done = !!campaign.results[i];
    const isSel = i === selected;
    ctx.fillStyle = isSel ? GOLD : done ? TEAL : '#5a6c86';
    ctx.beginPath(); ctx.arc(lx, ly, isSel ? 10 : 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,31,0.85)'; ctx.lineWidth = 1.4; ctx.stroke();
    txt(ctx, String(i + 1), lx, ly - 5.5, 10, '#14202e', 800, 'center');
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
    txt(ctx, open ? '★' : '☆', cx + 5, cy + 3, 11, open ? GOLD : DIM, 800);
    // Each feat's own name, sized to fit its cell (longest names step down).
    const size = feat.name.length > 14 ? 8.8 : feat.name.length > 12 ? 9.4 : 10;
    txt(ctx, feat.name, cx + 18, cy + 4, size, open ? INK : DIM, 700);
  });
}

export function featUnlocked(feat, campaign) {
  return (campaign.stats[feat.stat] || 0) >= feat.mark;
}

// Plain-language consequence of each system, for the refit detail line.
const REFIT_WHY = {
  engine: 'more speed against the front clock', wing: 'sharper roll through the rings',
  gear: 'softer arrivals on rough salt strips', radio: 'Mira’s tower voice carries further',
  tank: 'longer legs before bingo fuel', avionics: 'ring cues and heading stay honest',
  hull: 'front shear tears less airframe', prop: 'climb to ring altitude sooner',
};

// 96 refits as an 8-system × 12-tier grid. Owned tiers light with a tick, the
// next tier in each system is outlined gold and priced in its cell, and a
// detail strip under the grid names the cheapest next refit with its price
// and concrete effect — the grid shows its contents, not just numbers.
export function drawRefitGrid(ctx, x, y, w, h, campaign) {
  panel(ctx, x, y, w, h, `REFITS — ${campaign.refits.length}/96 OWNED · 8 SYSTEMS × 12 TIERS (SHOP: KEY R)`);
  const labelW = 78, cols = 12, detailH = 42;
  const cellW = (w - labelW - 16) / cols;
  const rowH = (h - 36 - detailH) / REFIT_SYSTEMS.length;
  const nextBySystem = new Map();
  REFIT_SYSTEMS.forEach((sys, r) => {
    const ry = y + 30 + r * rowH;
    const ownedTiers = REFITS.filter((rf) => rf.system === sys.key && campaign.refits.includes(rf.id));
    const best = ownedTiers.length ? Math.max(...ownedTiers.map((rf) => rf.tier)) : 0;
    txt(ctx, sys.label, x + 10, ry + 2, 11, TEAL, 800);
    txt(ctx, best ? `T${best}` : '—', x + labelW - 4, ry + 2, 10, GOLD, 800, 'right');
    for (let tier = 1; tier <= 12; tier++) {
      const refit = REFITS.find((rf) => rf.system === sys.key && rf.tier === tier);
      const owned = campaign.refits.includes(refit.id);
      const isNext = tier === best + 1;
      if (isNext) nextBySystem.set(sys.key, refit);
      const cx = x + labelW + 6 + (tier - 1) * cellW;
      ctx.fillStyle = owned ? 'rgba(127,212,193,0.42)' : isNext ? 'rgba(242,176,78,0.30)' : 'rgba(255,255,255,0.06)';
      rr(ctx, cx, ry, cellW - 3, rowH - 4, 4); ctx.fill();
      if (isNext) { ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.stroke(); }
      if (owned) txt(ctx, `✓${tier}`, cx + (cellW - 3) / 2, ry + 2, 9.5, '#0d1424', 800, 'center');
      else if (isNext) txt(ctx, `${refit.price}cr`, cx + (cellW - 3) / 2, ry + 2.5, 9, GOLD, 800, 'center');
      else txt(ctx, String(tier), cx + (cellW - 3) / 2, ry + 2, 9.5, DIM, 700, 'center');
    }
  });
  // Detail strip: cheapest next refit across all systems, named and priced.
  const next = [...nextBySystem.values()].sort((a, b) => a.price - b.price)[0];
  const dy = y + h - detailH + 4;
  ctx.fillStyle = 'rgba(242,176,78,0.14)';
  rr(ctx, x + 8, dy, w - 16, detailH - 10, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(242,176,78,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (next) {
    const sys = REFIT_SYSTEMS.find((s) => s.key === next.system);
    txt(ctx, `NEXT REFIT · ${next.name} (${sys.label} T${next.tier})`, x + 18, dy + 5, 13, INK, 800);
    txt(ctx, `${next.price.toLocaleString()} cr`, x + w - 18, dy + 5, 13, GOLD, 800, 'right');
    txt(ctx, `+${next.value} ${next.unit} — ${REFIT_WHY[next.system]} · gold cells price each system’s next tier`,
      x + 18, dy + 22, 11, TEAL, 700);
  } else {
    txt(ctx, 'ALL 96 REFITS FITTED — the bench is complete.', x + 18, dy + 10, 13, GOLD, 800);
  }
}
