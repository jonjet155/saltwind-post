// SALTWIND POST — flight model, rings, damage, the front clock, priced decisions.

import { SORTIES, AIRCRAFT, DAYS, REFITS, PARTS } from './data.js';

export function freshDamage() {
  return { engine: 100, wing: 100, gear: 100, radio: 100, fuelSys: 100, avionics: 100 };
}

export function refitBonus(owned, effect) {
  let best = 0;
  for (const id of owned) {
    const r = REFITS.find((x) => x.id === id);
    if (r && r.effect === effect) best = Math.max(best, r.value);
  }
  return best;
}

export function aircraftStats(plane, owned) {
  return {
    speed: plane.speed + refitBonus(owned, 'speed'),
    climb: plane.climb + refitBonus(owned, 'climb'),
    fuelCap: plane.fuel + refitBonus(owned, 'fuel'),
    cargo: plane.cargo,
    handling: plane.handling * (1 + refitBonus(owned, 'handling') * 0.03),
    armour: refitBonus(owned, 'armour'),
    landing: refitBonus(owned, 'landing'),
    radioRange: refitBonus(owned, 'radio'),
    nav: refitBonus(owned, 'nav'),
  };
}

// Deterministic ring layout per sortie: same rings every attempt, learnable.
export function ringLayout(sortieIndex) {
  const rings = [];
  let seed = 1234567 + sortieIndex * 7919;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < SORTIES[sortieIndex].rings; i++) {
    rings.push({
      at: 0.14 + i * 0.135,                       // fraction of route distance
      lateral: (rnd() * 2 - 1) * 0.55,            // -1..1 across the course
      alt: 900 + rnd() * 1600,                    // feet
      taken: null,                                // true = threaded, false = missed
    });
  }
  return rings;
}

export function startFlight(campaign, sortieIndex) {
  const sortie = SORTIES[sortieIndex];
  const plane = AIRCRAFT[campaign.plane];
  const stats = aircraftStats(plane, campaign.refits);
  const day = DAYS[Math.min(campaign.day - 1, DAYS.length - 1)];
  return {
    sortieIndex, sortie, plane, stats, day,
    progress: 0,               // 0..1 along the route
    lateral: 0,                // -1..1
    alt: 1400, vspeed: 0,
    speed: stats.speed * 0.72, throttle: 0.72,
    heading: 118, roll: 0, pitch: 0,
    fuel: stats.fuelCap * 0.82,
    frontMinutes: sortieIndex === 22 ? 47 : day.frontMinutes,
    rings: ringLayout(sortieIndex),
    ringsHit: 0,
    damage: { ...campaign.damage },
    decisions: [],             // {title, choice, minutes, credits, consequence}
    decisionOffered: false,
    turnaroundDone: false,
    log: [],
    trace: [],                 // {t, alt, fuel} for the debrief graph
    elapsed: 0,
    finished: false,
    grade: null, score: 0, earned: 0,
    turbulence: 0,
  };
}

// The priced decision card: every option costs minutes off the front clock and/or
// credits, and states its consequence before the player commits (keys 1/2/3).
export function decisionCard(flight) {
  return {
    title: 'FRONT DECISION — priced choices',
    options: [
      { key: '1', name: 'Bingo fuel → Sefra Steps', minutes: 14, credits: 180,
        consequence: 'Safe fuel, late mail: −14 min, −180 cr, pay cut 25%' },
      { key: '2', name: 'Go around rain shaft', minutes: 9, credits: 0,
        consequence: 'Clean air, longer leg: −9 min, rings shift wide' },
      { key: '3', name: 'Push through front edge', minutes: 0, credits: 0,
        consequence: 'Keep the clock: turbulence may tear wing + radio' },
    ],
  };
}

export function applyDecision(flight, campaign, optionIndex) {
  const card = decisionCard(flight);
  const opt = card.options[optionIndex];
  flight.frontMinutes = Math.max(0, flight.frontMinutes - opt.minutes);
  campaign.credits = Math.max(0, campaign.credits - opt.credits);
  let consequence = opt.consequence;
  if (optionIndex === 0) { flight.fuel = flight.stats.fuelCap; flight.payCut = 0.25; }
  if (optionIndex === 1) { flight.rings[3].lateral *= 1.5; flight.rings[4].lateral *= 1.5; }
  if (optionIndex === 2) {
    const tear = 8 + Math.round(Math.random() * 10);
    hurt(flight, 'wing', tear); hurt(flight, 'radio', Math.round(tear * 0.8));
    consequence = `Pushed through: wing −${tear}%, radio frayed, clock kept`;
  }
  flight.decisions.push({ title: 'Front decision', choice: opt.name, minutes: opt.minutes, credits: opt.credits, consequence });
  campaign.stats.decisions += 1;
  return consequence;
}

// Turnaround pick-1-of-3: exactly one service, paid in front-clock minutes.
export function turnaroundOptions(flight) {
  const worst = PARTS.map((p) => [p.key, flight.damage[p.key]]).sort((a, b) => a[1] - b[1])[0];
  return [
    { key: '1', name: 'Refuel to the brim', minutes: 11, credits: Math.round((flight.stats.fuelCap - flight.fuel) * flight.day.fuelPrice),
      consequence: `Full tanks at today's ${flight.day.fuelPrice.toFixed(2)} cr/L` },
    { key: '2', name: `Repair ${worst[0]} (${worst[1]}% → 100%)`, minutes: 16, credits: (100 - worst[1]) * 6,
      consequence: 'Tomas Rook does it himself, properly' },
    { key: '3', name: 'Reroute over the calm pans', minutes: 7, credits: 60,
      consequence: 'Less turbulence, rings lower + wider' },
  ];
}

export function applyTurnaround(flight, campaign, optionIndex) {
  const opts = turnaroundOptions(flight);
  const opt = opts[optionIndex];
  flight.frontMinutes = Math.max(0, flight.frontMinutes - opt.minutes);
  campaign.credits = Math.max(0, campaign.credits - opt.credits);
  if (optionIndex === 0) flight.fuel = flight.stats.fuelCap;
  if (optionIndex === 1) {
    const worst = PARTS.map((p) => p.key).sort((a, b) => flight.damage[a] - flight.damage[b])[0];
    flight.damage[worst] = 100;
  }
  if (optionIndex === 2) flight.rings.forEach((r) => { r.alt = Math.max(700, r.alt - 350); });
  flight.decisions.push({ title: 'Turnaround (pick 1 of 3)', choice: opt.name, minutes: opt.minutes, credits: opt.credits, consequence: opt.consequence });
  flight.turnaroundDone = true;
  return opt;
}

export function hurt(flight, part, amount) {
  const armour = flight.stats ? flight.stats.armour : 0;
  const reduced = Math.max(1, Math.round(amount * (1 - Math.min(0.5, armour * 0.03))));
  flight.damage[part] = Math.max(0, flight.damage[part] - reduced);
  return reduced;
}

// One simulation step. input: {pitch:-1..1, roll:-1..1, throttle:-1..1}
export function stepFlight(flight, input, dt) {
  if (flight.finished) return;
  const d = flight.damage;
  const handling = flight.stats.handling * (d.wing < 50 ? 0.5 : 1);
  const powerCap = d.engine < 50 ? 0.62 : 1;

  flight.throttle = clamp(flight.throttle + input.throttle * dt * 0.55, 0.15, 1);
  flight.roll += (input.roll * 0.85 - flight.roll) * Math.min(1, dt * 3.2);
  flight.pitch += (input.pitch * 0.6 - flight.pitch) * Math.min(1, dt * 2.6);
  flight.heading = (flight.heading + flight.roll * 26 * handling * dt + 360) % 360;
  flight.lateral = clamp(flight.lateral + flight.roll * 0.42 * handling * dt, -1.25, 1.25);

  const targetSpeed = flight.stats.speed * flight.throttle * powerCap - flight.pitch * 34;
  flight.speed += (targetSpeed - flight.speed) * Math.min(1, dt * 0.8);
  flight.vspeed = flight.pitch * flight.stats.climb * powerCap - (flight.speed < 95 ? 420 : 0);
  flight.alt = clamp(flight.alt + (flight.vspeed / 60) * dt, 120, 4200);

  // Route progress: a sortie is a few minutes of real flying.
  flight.progress += dt * (flight.speed / 3600) / (flight.sortie.km * 0.028);
  flight.elapsed += dt;
  flight.frontMinutes = Math.max(0, flight.frontMinutes - dt / 9); // 1 clock-minute ≈ 9 s

  const burn = (0.55 + flight.throttle * 1.5) * (d.fuelSys < 50 ? 2 : 1);
  flight.fuel = Math.max(0, flight.fuel - burn * dt);
  if (flight.fuel <= 0) { flight.vspeed -= 300; flight.alt = Math.max(120, flight.alt - 14 * dt); }

  // Turbulence grows as the front closes in.
  flight.turbulence = clamp(1 - flight.frontMinutes / 60, 0, 1);
  if (flight.turbulence > 0.72 && Math.random() < dt * 0.05) {
    hurt(flight, Math.random() < 0.5 ? 'wing' : 'radio', 2);
  }

  // Rings: judged as the plane crosses each ring's route fraction.
  for (const ring of flight.rings) {
    if (ring.taken === null && flight.progress >= ring.at) {
      const latOk = Math.abs(flight.lateral - ring.lateral) < 0.34;
      const altOk = Math.abs(flight.alt - ring.alt) < 520;
      ring.taken = latOk && altOk;
      if (ring.taken) flight.ringsHit += 1;
      else if (Math.abs(flight.lateral - ring.lateral) < 0.5 && Math.abs(flight.alt - ring.alt) < 800) {
        hurt(flight, 'wing', 3); // clipped the ring frame
      }
    }
  }

  if (flight.trace.length === 0 || flight.elapsed - flight.trace[flight.trace.length - 1].t > 1.5) {
    flight.trace.push({ t: flight.elapsed, alt: flight.alt, fuel: flight.fuel });
  }
  if (flight.progress >= 1) finishFlight(flight);
}

export function finishFlight(flight) {
  flight.finished = true;
  const gearOk = flight.damage.gear >= 40;
  const soft = Math.abs(flight.vspeed) < 260 && gearOk;
  if (!soft) { hurt(flight, 'gear', gearOk ? 9 : 22); hurt(flight, 'hull' in flight.damage ? 'hull' : 'wing', 5); }
  const ringScore = flight.ringsHit * 160;
  const timeBonus = Math.round(flight.frontMinutes) * 12;
  const damagePenalty = PARTS.reduce((sum, p) => sum + (100 - flight.damage[p.key]) * 2, 0);
  flight.score = Math.max(0, ringScore + timeBonus + 420 - damagePenalty);
  flight.earned = Math.round(flight.sortie.pay * (1 - (flight.payCut || 0)) * (0.55 + flight.ringsHit / flight.rings.length * 0.45));
  flight.softLanding = soft;
  flight.onTime = flight.frontMinutes > 0;
  flight.grade = flight.score >= 1250 ? 'S' : flight.score >= 1020 ? 'A' : flight.score >= 800 ? 'B'
    : flight.score >= 580 ? 'C' : flight.score >= 380 ? 'D' : 'E';
}

export function commitFlight(campaign, flight) {
  campaign.damage = { ...flight.damage };
  campaign.credits += flight.earned;
  campaign.stats.rings += flight.ringsHit;
  campaign.stats.sorties += 1;
  campaign.stats.credits += flight.earned;
  if (flight.onTime) { campaign.stats.onTime += 1; campaign.stats.frontWins += 1; }
  if (flight.softLanding) campaign.stats.softLandings += 1;
  if (PARTS.every((p) => flight.damage[p.key] >= 97)) campaign.stats.cleanSorties += 1;
  campaign.results[flight.sortieIndex] = { grade: flight.grade, score: flight.score, earned: flight.earned, rings: flight.ringsHit };
  if (flight.sortieIndex >= campaign.unlocked) campaign.unlocked = Math.min(SORTIES.length - 1, flight.sortieIndex + 1);
  campaign.day = Math.min(25, campaign.day + 1);
  campaign.stats.daysFlown = Math.max(campaign.stats.daysFlown, campaign.day - 1);
}

export function repairBill(damage) {
  return PARTS.reduce((sum, p) => sum + (100 - damage[p.key]) * 6, 0);
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function clockText(minutes) {
  const m = Math.max(0, Math.round(minutes));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}
