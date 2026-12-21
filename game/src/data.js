// HALCYON RUN — campaign data. The advertised scale is generated, not typed:
// 24 sorties x 3 aircraft x 25 days = 1,800 flights, 144 rings, 96 refits, 60 feats.
export const DAYS = 25, SORTIES_PER_DAY = 24, AIRCRAFT = [
  { id: 'LAYANG-3', role: 'you fly her', state: 'PATCHED', hull: 88 },
  { id: 'LAYANG-1', role: 'mail spare', state: 'SOUND', hull: 96 },
  { id: 'LAYANG-2', role: 'donor', state: 'GROUNDED', hull: 41 },
];
const CAYS = ['Tern Cay','Pelican Reef','Karang Layang','Laguna Rumbia','Teluk Lumpur','Bukit Kabut',
  'Sawah Lumut','Dermaga Lumut','Pandan Shoal','Rumbia Kecil','Garam Pan','Seroja Cay',
  'Bakau Point','Camar Reef','Layar Cay','Ombak Shoal','Pinang Cay','Rawa Kecil',
  'Sagu Point','Tanjung Api','Ubur Reef','Waru Cay','Yodium Pan','Zamrud Cay'];
const JOBS = ['serum run','mail sack','midwife lift','radio battery','school books','diesel drum',
  'wedding cake','insulin cold-box','chart survey','rescue flare kit','seed rice','lens glass'];
const HAZARDS = ['squall wall','crosswind 18 kt','reef glare','low cloud 600 ft','gust front',
  'rain shaft','thermal chop','dark water','bird flock','tide race'];
const MEDALS = ['Clean Thread','Beat the Wall','Bingo Keeper','Soft Water','No-Scratch Day',
  'Ring Surgeon','Fuel Saint','Dawn Patrol','Borrowed Wing','Home Dry'];
const PARTS = ['float strut','aileron cable','prop governor','magneto','fuel pump','rudder hinge',
  'pitot heater','oil cooler','trim tab','brake valve','starter motor','exhaust stack'];
const QUIRKS = ['lifts left · hold 3° right','drags in rain · +4 kt','whines above 2,300 rpm',
  'sticks at dawn · tap twice','pulls left on climb','heavy rudder · trim early'];

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export const SORTIES = [];
for (let d = 1; d <= DAYS; d++) for (let s = 1; s <= SORTIES_PER_DAY; s++) {
  const r = rng(d * 1000 + s * 37);
  SORTIES.push({ day: d, n: s, from: CAYS[(d + s) % 24], to: CAYS[(d * 3 + s * 5) % 24],
    job: JOBS[(d * 5 + s * 7) % 12], hazard: HAZARDS[(d + s * 3) % 10],
    rings: 6, pay: 900 + Math.floor(r() * 2400), fuelKg: 24 + Math.floor(r() * 22) });
}
export const FLIGHTS = SORTIES.length * AIRCRAFT.length;           // 1,800
export const RINGS = SORTIES_PER_DAY * 6;  // 144 ring gates across a day's 24 sorties
export const REFITS = Array.from({ length: 96 }, (_, i) => ({
  part: PARTS[i % 12], tier: 1 + (i % 4), price: 180 + (i % 12) * 65 + (i % 4) * 140,
  minutes: 6 + (i % 9) * 3, quirk: QUIRKS[i % 6] }));
export const FEATS = Array.from({ length: 60 }, (_, i) => ({
  name: `${MEDALS[i % 10]} ${['I','II','III','IV','V','VI'][Math.floor(i / 10)]}`,
  need: `${2 + (i % 9)}× ${['rings clean','landings dry','sorties early','bingo kept','walls beaten'][i % 5]}`,
  pts: 250 * (1 + (i % 6)) }));
export const PEOPLE = {
  nara: { name: 'NARA · PELICAN TOWER', line: '“Layang-3, the squall is on the reef. Come home now.”' },
  bimo: { name: 'BIMO HART · LINE MECHANIC', line: '“Borrow her strut, fly her fault — or pay me 18 minutes.”' },
};
export const CLOCK = '06:48'; // squall landfall, same on every screen
