// MONSOON POST — campaign data, generated honestly at load.
// The scale printed on screen is the scale in code: every sortie, ring,
// refit and feat below is a real generated record the game can deal from.

export const MANTRA = 'Borrow a part to beat the rain; skip a fault and it rides tomorrow.';

export const PLACES = [
  { id: 'dermaga', name: 'Dermaga Lumut', x: 0.16, y: 0.78, kind: 'dock' },
  { id: 'sawah', name: 'Sawah Lumut', x: 0.38, y: 0.58, kind: 'paddy' },
  { id: 'karang', name: 'Karang Layang', x: 0.62, y: 0.34, kind: 'reef' },
  { id: 'laguna', name: 'Laguna Rumbia', x: 0.84, y: 0.52, kind: 'lagoon' },
  { id: 'teluk', name: 'Teluk Lumpur', x: 0.70, y: 0.82, kind: 'bay' },
  { id: 'bukit', name: 'Bukit Kabut', x: 0.24, y: 0.24, kind: 'hill' },
];

export const AIRCRAFT = [
  { id: 'LUMUT-07', role: 'your floatplane', state: 'PATCHED', parts: { FLOAT: 62, ENGINE: 78, GEAR: 71 } },
  { id: 'ORIOLE-5', role: 'mail runner', state: 'SOUND', parts: { FLOAT: 91, ENGINE: 88, GEAR: 90 } },
  { id: 'MANTIS-1', role: 'donor airframe', state: 'GROUNDED', parts: { FLOAT: 44, ENGINE: 57, GEAR: 38 } },
];

const JOB_KINDS = [
  { goal: 'Serum run to Karang Layang', hazard: 'reef crosswind', medal: 'Gold: land with 25 kg spare' },
  { goal: 'Seed sacks over Sawah Lumut', hazard: 'low fog banks', medal: 'Gold: all 6 rings in band' },
  { goal: 'Ferry the midwife to Laguna Rumbia', hazard: 'rain wall closing', medal: 'Gold: beat the front by 1:00' },
  { goal: 'Mail sacks to Teluk Lumpur', hazard: 'mud-flat downdraft', medal: 'Gold: no go-around' },
  { goal: 'Pump parts for Dermaga Lumut', hazard: 'stuck gear leg', medal: 'Gold: gentle water touchdown' },
  { goal: 'Survey the Bukit Kabut slide', hazard: 'ridge turbulence', medal: 'Gold: photo every marker' },
];

const FEAT_WORDS = [
  'First ring', 'Clean band', 'Rain dodger', 'Soft water', 'Bingo keeper',
  'Strut tamer', 'Dawn launch', 'Fog reader', 'Reef threader', 'Mail on time',
  'No go-around', 'Gentle float', 'Front beater', 'Lamp line', 'Delta native',
];
const FEAT_TIERS = ['bronze', 'silver', 'gold', 'monsoon'];

const REFIT_WORDS = [
  'borrowed strut', 'patched float', 'brass hinge', 'canvas rib', 'fuel bladder',
  'lamp bracket', 'prop shim', 'rudder cable', 'gear pin', 'canopy seal',
  'bilge pump', 'tail skid',
];
const REFIT_BAYS = ['dock bay A', 'dock bay B', 'shelter loft', 'river barge', 'paddy shed', 'lamp pier', 'mud flat', 'hangar lean-to'];

// Deterministic generator: the same campaign every load, no Math.random drift.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildCampaign() {
  const rnd = seeded(20261220);
  const sorties = [];
  for (let day = 1; day <= 25; day++) {
    for (const plane of AIRCRAFT) {
      for (let slot = 0; slot < 24; slot++) {
        const job = JOB_KINDS[Math.floor(rnd() * JOB_KINDS.length)];
        const from = PLACES[Math.floor(rnd() * PLACES.length)];
        let to = PLACES[Math.floor(rnd() * PLACES.length)];
        if (to.id === from.id) to = PLACES[(PLACES.indexOf(to) + 1) % PLACES.length];
        sorties.push({
          day, slot: slot + 1, aircraft: plane.id, from: from.name, to: to.name,
          goal: job.goal, hazard: job.hazard, medal: job.medal,
          rings: 6, frontSeconds: 47 + Math.floor(rnd() * 240),
          fuelKg: 30 + Math.floor(rnd() * 22),
        });
      }
    }
  }
  // 24 sorties x 3 aircraft x 25 days = 1,800 flights, dealt for real above.
  const rings = [];
  for (let i = 0; i < 144; i++) {
    rings.push({
      id: i + 1,
      place: PLACES[i % PLACES.length].name,
      bandKt: [88, 104],
      gate: ['dawn gate', 'rain gate', 'reef gate', 'lamp gate'][i % 4],
    });
  }
  const refits = [];
  for (let i = 0; i < 96; i++) {
    refits.push({
      id: i + 1,
      part: REFIT_WORDS[i % REFIT_WORDS.length],
      bay: REFIT_BAYS[Math.floor(i / REFIT_WORDS.length) % REFIT_BAYS.length],
      minutes: [0, 6, 12, 18][i % 4],
    });
  }
  const feats = [];
  for (const tier of FEAT_TIERS) {
    for (const word of FEAT_WORDS) feats.push({ name: word, tier });
  }
  return {
    sorties, rings, refits, feats,
    totals: {
      flights: sorties.length,          // 1,800
      rings: rings.length,              // 144
      refits: refits.length,            // 96
      feats: feats.length,              // 60
      label: '24 sorties x 3 aircraft x 25 days = 1,800 flights · 144 rings · 96 refits · 60 feats',
    },
  };
}

export const CAMPAIGN = buildCampaign();

// The frozen climax every screenshot agrees on.
export const CLIMAX = {
  front: '0:47', autoSeconds: 7, sortie: '24/24', ring: '6/6',
  speedKt: 96, altitudeFt: '1,240', heading: '118°',
  fuelKg: 38, bingoKg: 19,
  land: { title: 'LAND NOW', clock: '-0:00', detail: 'land with 31 kg' },
  goAround: { title: 'GO AROUND', clock: '-6:00', detail: 'front falls to 0:41 · burn 14 kg' },
  dewi: 'Lumut tower: rain wall is on the reef. Your call, pilot — lamps are lit.',
  bimaNote: 'STRUT LIFTS LEFT — Bima',
};
