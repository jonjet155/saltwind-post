// MONSOON POST — campaign data. Every scale number on screen is counted
// from these arrays, never typed into a label by hand.
export const AIRCRAFT = [
  { id: 'KESTREL-2', role: 'mail floatplane', state: 'PATCHED', note: 'borrowed strut, lifts left' },
  { id: 'MANTIS-1', role: 'donor floatplane', state: 'GROUNDED', note: 'gave its strut to KESTREL-2' },
  { id: 'HERON-3', role: 'reserve floatplane', state: 'SOUND', note: 'cold engine, full tanks' },
];
export const DAYS = Array.from({ length: 25 }, (_, i) => ({
  day: i + 1,
  front: ['first squall', 'river fog', 'hard rain', 'clear dawn', 'crosswind'][i % 5],
}));
const PLACES = ['Sungai Lumut', 'Kuala Padi', 'Tanjung Sagu', 'Muara Kecil', 'Bukit Rumbia',
  'Kampung Nipah', 'Teluk Beras', 'Paya Lebar', 'Anak Sungai', 'Dermaga Fajar'];
const CARGO = ['clinic vials', 'exam papers', 'seed rice', 'radio batteries', 'wedding letters',
  'insulin box', 'flood maps', 'pump gaskets', 'school books', 'harvest pay'];
const HAZARDS = ['rain front 0:47 out', 'crosswind 14 kt', 'fog on the river bend',
  'debris in the channel', 'gusting downdraft', 'low cloud base 900 ft'];
export const SORTIES = Array.from({ length: 24 }, (_, i) => ({
  n: i + 1,
  from: PLACES[i % PLACES.length],
  to: PLACES[(i + 3) % PLACES.length],
  cargo: CARGO[i % CARGO.length],
  hazard: HAZARDS[i % HAZARDS.length],
  rings: 6,
  medal: i % 4 === 0 ? 'GOLD' : i % 4 === 1 ? 'SILVER' : i % 4 === 2 ? 'BRONZE' : '—',
  minutes: 9 + (i % 7),
  pay: 40 + (i % 5) * 15,
}));
export const RINGS = SORTIES.flatMap((s) =>
  Array.from({ length: s.rings }, (_, k) => ({ sortie: s.n, ring: k + 1, bandKt: 96 })));
const PARTS = ['strut', 'float', 'prop blade', 'aileron', 'fuel line', 'magneto',
  'tail wire', 'windscreen', 'oil cooler', 'rudder hinge', 'wing rib', 'radio set'];
export const REFITS = Array.from({ length: 96 }, (_, i) => ({
  part: PARTS[i % PARTS.length],
  aircraft: AIRCRAFT[i % AIRCRAFT.length].id,
  minutes: 4 + (i % 9),
  effect: ['+6 kt band', '−3 kg drag', 'holds 3° trim', 'starts first try'][i % 4],
}));
const FEAT_NAMES = ['First Light', 'Ring Runner', 'Bingo Keeper', 'Storm Dodger', 'Soft Hands',
  'Donor Friend', 'Night Ledger', 'Calm Radio', 'Paddy Skimmer', 'Front Beater'];
export const FEATS = Array.from({ length: 60 }, (_, i) => ({
  name: FEAT_NAMES[i % FEAT_NAMES.length] + ' ' + (Math.floor(i / FEAT_NAMES.length) + 1),
  need: (i % 6) + 1,
}));
export const SCALE = {
  flights: SORTIES.length * AIRCRAFT.length * DAYS.length, // 24 × 3 × 25 = 1,800
  rings: RINGS.length,                                     // 144
  refits: REFITS.length,                                   // 96
  feats: FEATS.length,                                     // 60
};
export const FINAL = {
  sortie: 24, sorties: SORTIES.length, ring: 6, ringsPerSortie: 6,
  speedKt: 96, altitudeFt: 1240, headingDeg: 118, fuelKg: 38, bingoKg: 19,
  frontClock: '0:47', autoSeconds: 7,
  damage: [
    ['LEFT STRUT', 'BORROWED · lifts left, hold 3° right'],
    ['RIGHT FLOAT', 'dented · +4 kg drag'],
    ['PROP', 'nicked · −3 kt top speed'],
    ['RADIO', 'crackles · range halved'],
  ],
};
export const CREW = {
  pilot: { name: 'SARI', role: 'pilot, KESTREL-2' },
  radio: { name: 'LARAS', role: 'dock radio', quote: '“Front hits the dock in 0:47, Sari. Your call.”' },
  mechanic: { name: 'BIMA', role: 'mechanic', note: 'Strut is MANTIS-1’s. She lifts left — hold 3° right.' },
};
