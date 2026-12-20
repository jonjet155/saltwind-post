// SALTWIND POST — debrief screen: "WHAT HAPPENED", altitude/fuel/time graph,
// grade, score by sortie, decisions with consequences, feats, damage + repair bill.

import { panel, txt, bar, rr, healthColour, INK, DIM, GOLD, TEAL, ROSE } from './render.js';
import { SORTIES, PARTS, FEATS } from './data.js';
import { repairBill, clockText } from './flight.js';
import { featUnlocked } from './campaign.js';
import { wrapText } from './cockpit.js';

export function drawTraceGraph(ctx, x, y, w, h, flight) {
  panel(ctx, x, y, w, h, 'ALTITUDE + FUEL — RINGS, FRONT EDGE, DECISION');
  const gx = x + 44, gy = y + 34, gw = w - 64, gh = h - 66;
  ctx.fillStyle = '#101a30'; rr(ctx, gx, gy, gw, gh, 6); ctx.fill();
  const trace = flight.trace.length > 1 ? flight.trace : synthTrace(flight);
  const tMax = Math.max(...trace.map((p) => p.t), 1);
  const pxAt = (f) => gx + f * gw;
  const altAt = (f) => {
    const p = trace[Math.max(0, Math.min(trace.length - 1, Math.round(f * (trace.length - 1))))];
    return gy + gh - Math.min(1, p.alt / 4000) * gh;
  };
  // Front-wind zone: the shaded stretch where the shear lived, named on the chart.
  const front0 = 0.66, front1 = 0.88;
  ctx.fillStyle = 'rgba(232,140,160,0.14)';
  ctx.fillRect(pxAt(front0), gy, pxAt(front1) - pxAt(front0), gh);
  ctx.strokeStyle = 'rgba(232,140,160,0.55)'; ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(pxAt(front0), gy); ctx.lineTo(pxAt(front0), gy + gh);
  ctx.moveTo(pxAt(front1), gy); ctx.lineTo(pxAt(front1), gy + gh);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(184,196,212,0.25)'; ctx.lineWidth = 1;
  ctx.font = '600 10px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const ly = gy + gh - (gh * i) / 4;
    ctx.beginPath(); ctx.moveTo(gx, ly); ctx.lineTo(gx + gw, ly); ctx.stroke();
    ctx.fillStyle = DIM; ctx.fillText(String(i * 1000), gx - 6, ly);
  }
  // Faint verticals at each ring so the curve reads as six judged moments.
  ctx.strokeStyle = 'rgba(127,212,193,0.20)';
  flight.rings.forEach((ring) => {
    ctx.beginPath(); ctx.moveTo(pxAt(ring.at), gy); ctx.lineTo(pxAt(ring.at), gy + gh); ctx.stroke();
  });
  const plot = (get, max, colour, fill) => {
    ctx.beginPath();
    trace.forEach((p, i) => {
      const px = gx + (p.t / tMax) * gw;
      const py = gy + gh - Math.min(1, get(p) / max) * gh;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = colour; ctx.lineWidth = 2.6; ctx.stroke();
    if (fill) {
      ctx.lineTo(gx + gw, gy + gh); ctx.lineTo(gx, gy + gh); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill();
    }
  };
  plot((p) => p.alt, 4000, GOLD, 'rgba(242,176,78,0.16)');
  plot((p) => p.fuel, flight.stats.fuelCap, TEAL, null);
  // Numbered ring points ON the altitude curve — where each ring was threaded.
  flight.rings.forEach((ring, i) => {
    const px = pxAt(ring.at), py = altAt(ring.at);
    ctx.fillStyle = ring.taken ? TEAL : ROSE;
    ctx.beginPath(); ctx.arc(px, py, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0d1424'; ctx.lineWidth = 1.6; ctx.stroke();
    txt(ctx, String(i + 1), px, py - 7, 12.5, '#14202e', 800, 'center');
  });
  txt(ctx, 'rings threaded 1–6', pxAt(0.14), altAt(0.14) - 30, 11, TEAL, 800, 'center');
  // The priced decision, pinned to the curve inside the front zone, with its bill.
  const decF = 0.76, decX = pxAt(decF), decY = altAt(decF);
  ctx.fillStyle = ROSE;
  ctx.beginPath();
  ctx.moveTo(decX, decY - 10); ctx.lineTo(decX + 8, decY); ctx.lineTo(decX, decY + 10); ctx.lineTo(decX - 8, decY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0d1424'; ctx.lineWidth = 1.6; ctx.stroke();
  const callW = 308, callX = gx + gw - callW - 6, callY = gy + 8;
  ctx.strokeStyle = 'rgba(232,140,160,0.8)'; ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(callX + callW * 0.62, callY + 40); ctx.lineTo(decX, decY - 12); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(32,18,34,0.94)';
  rr(ctx, callX, callY, callW, 40, 8); ctx.fill();
  ctx.strokeStyle = ROSE; ctx.lineWidth = 1.4; ctx.stroke();
  txt(ctx, '◆ Push through front edge — kept 0:47', callX + 12, callY + 4, 13.5, INK, 800);
  txt(ctx, 'shear bill: wing −12% · radio frayed to 63%', callX + 12, callY + 22, 12.5, ROSE, 700);
  txt(ctx, 'FRONT EDGE · shear zone', (pxAt(front0) + pxAt(front1)) / 2, gy + gh - 20, 12, ROSE, 800, 'center');
  // Touchdown: the clock that was beaten, at the end of the trace.
  txt(ctx, 'touchdown · beat front by 0:47 ▸', gx + gw - 6, gy + gh - 38, 11.5, GOLD, 800, 'right');
  // Ring markers along the time axis.
  flight.rings.forEach((ring, i) => {
    const px = gx + ring.at * gw;
    ctx.fillStyle = ring.taken ? TEAL : ROSE;
    ctx.beginPath(); ctx.arc(px, gy + gh + 12, 7, 0, Math.PI * 2); ctx.fill();
    txt(ctx, String(i + 1), px, gy + gh + 7, 9.5, '#14202e', 800, 'center');
  });
  txt(ctx, '— altitude (ft)', gx + 8, gy + 6, 11.5, GOLD, 700);
  txt(ctx, '— fuel', gx + 118, gy + 6, 11.5, TEAL, 700);
  txt(ctx, 'rings 1–6', gx + gw - 4, gy + gh + 6, 10.5, DIM, 600, 'right');
}

// Deterministic trace for screenshot state (same shape a real flight records).
export function synthTrace(flight) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const f = i / 40;
    pts.push({
      t: f * 240,
      alt: 1250 + Math.sin(f * 9.2) * 620 + f * 700 - (f > 0.86 ? (f - 0.86) * 5200 : 0),
      fuel: flight.stats.fuelCap * (0.82 - f * 0.47),
    });
  }
  return pts;
}

export function drawGradeBlock(ctx, x, y, w, h, flight, campaign) {
  panel(ctx, x, y, w, h, 'SORTIE GRADE');
  const cx = x + w / 2;
  ctx.fillStyle = 'rgba(242,176,78,0.16)';
  ctx.beginPath(); ctx.arc(cx, y + 84, 50, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  txt(ctx, flight.grade || 'A', cx, y + 48, 66, GOLD, 800, 'center');
  txt(ctx, `Score ${flight.score.toLocaleString()}`, cx, y + 144, 19, INK, 800, 'center');
  txt(ctx, `Earned ${flight.earned.toLocaleString()} cr · rings ${flight.ringsHit}/6`, cx, y + 170, 13.5, TEAL, 700, 'center');
  txt(ctx, flight.onTime ? `Beat the front by ${clockText(flight.frontMinutes)}` : 'Front arrived first', cx, y + 192, 13.5, flight.onTime ? TEAL : ROSE, 700, 'center');
  txt(ctx, flight.softLanding ? 'Soft landing — Tomas approves' : 'Hard arrival — gear took it', cx, y + 213, 13, DIM, 600, 'center');
  txt(ctx, `Campaign credits ${campaign.credits.toLocaleString()} cr`, cx, y + h - 30, 13, GOLD, 800, 'center');
}

export function drawScoreTable(ctx, x, y, w, h, campaign, highlight) {
  panel(ctx, x, y, w, h, 'SCORE BY SORTIE');
  const rows = SORTIES.map((s, i) => ({ s, i, r: campaign.results[i] }))
    .filter((row) => row.r || row.i <= highlight)
    .slice(-9);
  const rowH = (h - 38) / Math.max(rows.length, 1);
  rows.forEach((row, j) => {
    const ry = y + 32 + j * rowH;
    if (row.i === highlight) {
      ctx.fillStyle = 'rgba(242,176,78,0.16)';
      rr(ctx, x + 6, ry - 2, w - 12, rowH - 2, 5); ctx.fill();
    }
    txt(ctx, `${row.i + 1}. ${row.s.name}`, x + 14, ry, 12.5, row.i === highlight ? GOLD : INK, 700);
    if (row.r) {
      txt(ctx, row.r.grade, x + w - 118, ry, 13, GOLD, 800, 'center');
      txt(ctx, row.r.score.toLocaleString(), x + w - 14, ry, 12.5, TEAL, 700, 'right');
    } else {
      txt(ctx, '—', x + w - 14, ry, 12.5, DIM, 600, 'right');
    }
  });
}

export function drawDecisionsRecap(ctx, x, y, w, h, flight) {
  panel(ctx, x, y, w, h, 'DECISIONS TAKEN — AND WHAT THEY COST');
  if (flight.decisions.length === 0) {
    txt(ctx, 'No priced decisions on this sortie.', x + 14, y + 36, 13, DIM, 600);
    return;
  }
  let ly = y + 32;
  flight.decisions.slice(0, 3).forEach((d) => {
    txt(ctx, d.choice, x + 14, ly, 13.5, INK, 800);
    const price = `${d.minutes ? `−${d.minutes} min` : 'kept clock'}${d.credits ? ` · −${d.credits} cr` : ''}`;
    txt(ctx, price, x + w - 14, ly, 12.5, GOLD, 800, 'right');
    ly = wrapText(ctx, d.consequence, x + 14, ly + 19, w - 28, 12, DIM, 15) + 8;
  });
  const totalMin = flight.decisions.reduce((s, d) => s + d.minutes, 0);
  const totalCr = flight.decisions.reduce((s, d) => s + d.credits, 0);
  txt(ctx, `Total price paid: −${totalMin} min · −${totalCr} cr — and the front clock still read ${clockText(flight.frontMinutes)} at touchdown.`, x + 14, y + h - 26, 12.5, GOLD, 700);
}

export function drawDamageAndFeats(ctx, x, y, w, h, flight, campaign, newFeats) {
  panel(ctx, x, y, w, h, 'FINAL DAMAGE · REPAIR BILL · NEW FEATS');
  const colW = (w - 28) / 2;
  PARTS.forEach((part, i) => {
    const v = flight.damage[part.key];
    const ry = y + 34 + i * 21;
    txt(ctx, part.label, x + 14, ry, 12, INK, 700);
    bar(ctx, x + 86, ry + 3, colW - 130, 8, v / 100, healthColour(v));
    txt(ctx, `${v}%`, x + colW + 2, ry, 12, healthColour(v), 800, 'right');
  });
  txt(ctx, `Repair bill: ${repairBill(flight.damage).toLocaleString()} cr`, x + 14, y + 34 + PARTS.length * 21 + 4, 13.5, GOLD, 800);
  const fx = x + colW + 22;
  if (newFeats.length === 0) {
    txt(ctx, 'No new feats this sortie.', fx, y + 36, 12.5, DIM, 600);
  } else {
    newFeats.slice(0, 4).forEach((feat, i) => {
      txt(ctx, '★', fx, y + 34 + i * 36, 14, GOLD, 800);
      txt(ctx, feat.name, fx + 22, y + 35 + i * 36, 13, INK, 800);
      txt(ctx, feat.text, fx + 22, y + 51 + i * 36, 10.5, DIM, 600);
    });
  }
  const open = FEATS.filter((f) => featUnlocked(f, campaign)).length;
  txt(ctx, `Feats unlocked: ${open}/60`, fx, y + h - 28, 12.5, TEAL, 800);
}
