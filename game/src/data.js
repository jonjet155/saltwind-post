// HALCYON RUN — honest multiplied scale, generated in code.
// 24 sorties x 3 aircraft x 25 days = 1,800 flights. 144 rings, 96 refits, 60 feats.
'use strict';
const AIRCRAFT = [
  { id: 'LAYANG-3', status: 'PATCHED', note: 'float 62% · borrowed strut' },
  { id: 'LAYANG-5', status: 'SOUND', note: 'ready at dawn' },
  { id: 'LAYANG-2', status: 'GROUNDED', note: 'donor — strut lent to Layang-3' },
];
const DAYS = 25;
const SORTIE_DEFS = [
  ['First Rings', 'Tern Cay', 'thread 6 rings', 'crosswind gusts', 'S'],
  ['Vaccine Run', 'Coral Steps', 'cold box under 4°C', 'heat shimmer', 'A'],
  ['Lantern Post', 'Pelican Shoal', 'mail before dark', 'squall wall', 'A'],
  ['Reef Survey', 'Glasswater', 'photo 9 transects', 'low cloud', 'B'],
  ['Midwife Ferry', 'Mango Atoll', 'two souls aboard', 'chop on landing', 'A'],
  ['Pump Parts', 'Salt Lantern', '180 kg, one crate', 'headwind 18 kt', 'B'],
  ['Night Mail', 'Kite Reef', 'lit rings only', 'no moon', 'A'],
  ['Storm Intercept', 'Low Anchorage', 'drop 3 sondes', 'shear band', 'S'],
  ['School Books', 'Mango Atoll', '40 kg of readers', 'reef glare', 'B'],
  ['Generator Swap', 'Salt Lantern', 'one crate, fragile', 'gust front', 'A'],
  ['Clinic Ice', 'Coral Steps', 'melt clock 2 h', 'hot ramp', 'A'],
  ['Wedding Cake', 'Glasswater', 'three tiers, level', 'thermal bumps', 'B'],
  ['Radio Valves', 'Kite Reef', 'glass, no drops', 'static storm', 'A'],
  ['Goat Ferry', 'Low Anchorage', 'one goat, loud', 'crosswind', 'B'],
  ['Water Samples', 'Pelican Shoal', '12 bottles, cold', 'rain shaft', 'A'],
  ['Payroll Run', 'Tern Cay', 'sealed tin, fast', 'squall chase', 'S'],
  ['Anchor Chain', 'Salt Lantern', '90 kg of iron', 'short lagoon', 'B'],
  ['Birthday Post', 'Mango Atoll', 'one letter, today', 'headwind', 'A'],
  ['Turtle Count', 'Glasswater', 'slow, low, steady', 'sun glare', 'B'],
  ['Fuel Bladder', 'Kite Reef', '60 kg, sloshing', 'chop', 'A'],
  ['Midwife Return', 'Coral Steps', 'two souls, tired', 'dusk landing', 'A'],
  ['Storm Debris', 'Low Anchorage', 'mark the wrecks', 'debris field', 'B'],
  ['Last Lantern', 'Pelican Shoal', 'light before dark', 'squall wall', 'S'],
  ['Home Run', 'Tern Cay', 'everyone home', 'the wall itself', 'S'],
];
// The full campaign: every sortie flown by every aircraft on every day.
const FLIGHTS = [];
for (let day = 1; day <= DAYS; day++)
  for (const ac of AIRCRAFT)
    SORTIE_DEFS.forEach((s, i) => FLIGHTS.push({
      day, aircraft: ac.id, sortie: i + 1, name: s[0], place: s[1],
      goal: s[2], hazard: s[3], medal: s[4], rings: 6,
    }));
const RINGS = SORTIE_DEFS.length * 6;              // 144 ring gates on the chart
const REFIT_KINDS = ['float trueing', 'strut swap', 'mag check', 'prop dress',
  'rigging tune', 'bilge pump', 'lamp rewire', 'tank flush'];
const REFITS = [];
for (let i = 0; i < 96; i++) REFITS.push({
  n: i + 1, kind: REFIT_KINDS[i % REFIT_KINDS.length],
  minutes: 20 + (i * 7) % 160, credits: 40 + (i * 37) % 420,
});
const FEAT_KINDS = ['clean turn', 'on rails', 'bingo keeper', 'ring streak',
  'soft touchdown', 'squall dodger', 'borrowed wing', 'dawn patrol',
  'glasswater glide', 'last light landing'];
const FEATS = [];
for (let i = 0; i < 60; i++) FEATS.push({
  n: i + 1, kind: FEAT_KINDS[i % FEAT_KINDS.length],
  points: 500 + (i * 131) % 9000, earned: i < 10,
});
const SCALE = {
  sorties: SORTIE_DEFS.length, aircraft: AIRCRAFT.length, days: DAYS,
  flights: FLIGHTS.length, rings: RINGS, refits: REFITS.length, feats: FEATS.length,
};
const PICKS = [
  { key: '1', title: 'REFUEL +60 kg', cost: '−2:30', line: '58 → 118 kg in the tanks',
    squall: 'squall → 04:18', quote: 'Bimo: “Sixty kilos in. Mind the gusts.”' },
  { key: '2', title: 'REPAIR FLOAT', cost: '−3:00', line: '62% → 97% · pull cured',
    squall: 'squall → 03:48', quote: 'Bimo: “Float trued. She flies straight again.”' },
  { key: '3', title: 'BORROW STRUT', cost: '−0:00', line: 'free · donor GROUNDED',
    squall: 'squall → 06:48', quote: 'Bimo: “Her strut, your lift. She waits.”' },
];
