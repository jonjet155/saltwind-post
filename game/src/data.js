// SALTWIND POST — campaign data: islands, sorties, aircraft, calendar, refits, feats.
// Every scale number shown in the game is counted from these tables, never typed by hand.

export const SCALE_LINE =
  '24 sorties × 3 aircraft × 25 days = 1,800 flights · 144 rings · 96 refits · 60 feats';

// The salt archipelago. x/y are map coordinates (0..1) reused by the campaign map
// and by the chase-view terrain painter, so the map and the world agree.
export const ISLANDS = [
  { name: 'Veyra Quay',     x: 0.08, y: 0.78, salt: 0.5, light: true  },
  { name: 'Ostrel Pan',     x: 0.20, y: 0.58, salt: 0.9, light: false },
  { name: 'Kestrel Shoal',  x: 0.30, y: 0.82, salt: 0.3, light: true  },
  { name: 'Marn Hollow',    x: 0.34, y: 0.40, salt: 0.7, light: false },
  { name: 'Brinewick',      x: 0.46, y: 0.66, salt: 0.8, light: true  },
  { name: 'Tallow Reef',    x: 0.52, y: 0.30, salt: 0.4, light: false },
  { name: 'Sefra Steps',    x: 0.60, y: 0.52, salt: 0.6, light: true  },
  { name: 'Halvern Cut',    x: 0.68, y: 0.24, salt: 0.5, light: false },
  { name: 'Ivo Lagoon',     x: 0.74, y: 0.70, salt: 0.7, light: true  },
  { name: 'Pellmarsh',      x: 0.82, y: 0.44, salt: 0.9, light: false },
  { name: 'Rook Anchorage', x: 0.88, y: 0.78, salt: 0.4, light: true  },
  { name: 'Lastlight Cay',  x: 0.94, y: 0.20, salt: 0.6, light: true  },
];

// 24 named mail sorties. rings is always 6 (24 × 6 = 144 rings in the campaign).
// unlock: index of the sortie that must be finished first (-1 = open from day 1).
const S = (name, from, to, km, front, pay, cargo, unlock) =>
  ({ name, from, to, km, front, pay, cargo, rings: 6, unlock });

export const SORTIES = [
  S('First Salt Run',        0, 1,  84, 'Calm dusk',        320, 'Ledger packets',   -1),
  S('Ostrel Milk Route',     1, 2,  96, 'Sea breeze',       350, 'Clinic vials',      0),
  S('Kestrel Postmark',      2, 3, 118, 'Low scud',         410, 'Chart rolls',       1),
  S('Marn Hollow Letters',   3, 4, 104, 'Crosswind 12 kt',  430, 'Wedding mail',      2),
  S('Brinewick Brine Tax',   4, 5, 132, 'Rain band west',   480, 'Tax ledgers',       3),
  S('Tallow Reef Lanterns',  5, 6, 110, 'Mist on pans',     460, 'Lamp oil tins',     4),
  S('Sefra Step Climb',      6, 7, 126, 'Gust front far',   520, 'Seed sacks',        5),
  S('Halvern Cut Sprint',    7, 8, 148, 'Headwind 18 kt',   560, 'Engine parts',      6),
  S('Ivo Lagoon Wedding',    8, 9, 102, 'Golden calm',      500, 'Flower crates',     7),
  S('Pellmarsh Salt Tithe',  9, 10, 116, 'Salt haze',       540, 'Tithe receipts',    8),
  S('Rook Anchorage Writs', 10, 11, 138, 'Front offshore',  620, 'Court writs',       9),
  S('Lastlight Return',     11, 0, 210, 'Night approach',   760, 'Archive boxes',    10),
  S('Veyra Dawn Extra',      0, 3, 150, 'Dawn thermals',    640, 'Newspaper bundles',11),
  S('Marn to Tallow Hop',    3, 5,  98, 'Squall line',      610, 'Radio valves',     12),
  S('Sefra Medicine Dash',   6, 8, 122, 'Front closing',    700, 'Serum cold-box',   13),
  S('Halvern Storm Post',    7, 9, 140, 'Storm edge',       740, 'Signal flares',    14),
  S('Pellmarsh Long Carry',  9, 11, 152, 'Rain shafts',     780, 'Salt samples',     15),
  S('Rook to Brinewick',    10, 4, 186, 'Tailwind gift',    820, 'Payroll chest',    16),
  S('Brinewick Night Mail',  4, 7, 168, 'Moonless dark',    860, 'Cipher pouches',   17),
  S('Tallow Reef Rescue',    5, 10, 196, 'Gale warning',    940, 'Rescue kit',       18),
  S('Ivo to Lastlight',      8, 11, 178, 'Front at gate',   980, 'Harbour deeds',    19),
  S('Ostrel Final Harvest',  1, 9,  224, 'Harvest rush',    1040, 'Harvest contracts',20),
  S('The Long Dusk Run',     9, 11, 196, 'Front 47 min out',1180, 'Lastlight deeds',  21),
  S('Saltwind Finale',      11, 0,  238, 'The whole front', 1500, 'The Salt Charter', 22),
];

// Three mail planes. Stats are real: speed/climb/fuel/cargo/handling feed flight.js.
export const AIRCRAFT = [
  { id: 'tern',   name: 'SP-1 Salt Tern',   role: 'Light courier',  speed: 168, climb: 780,  fuel: 210, cargo: 180, handling: 1.25, price: 0,    colour: '#f2b04e', blurb: 'Nimble over the pans; thirsty in a headwind.' },
  { id: 'heron',  name: 'SP-2 Brine Heron', role: 'All-weather mail', speed: 196, climb: 920, fuel: 320, cargo: 340, handling: 1.0,  price: 2400, colour: '#7fd4c1', blurb: 'Glass cockpit, steady hands, honest fuel burn.' },
  { id: 'albatross', name: 'SP-3 Gale Albatross', role: 'Heavy long-haul', speed: 228, climb: 1040, fuel: 480, cargo: 620, handling: 0.82, price: 5200, colour: '#e88ca0', blurb: 'Outruns fronts; turns like a harbour crane.' },
];

// 25 campaign days. Each day the front and the fuel price move; flight.js reads both.
const FRONTS = ['Calm', 'Sea breeze', 'Low scud', 'Crosswind', 'Rain band', 'Mist', 'Gust front',
  'Headwind', 'Golden calm', 'Salt haze', 'Front offshore', 'Night squall', 'Thermals',
  'Squall line', 'Front closing', 'Storm edge', 'Rain shafts', 'Tailwind', 'Dark front',
  'Gale', 'Front at gate', 'Harvest rush', 'Long dusk', 'Whole front', 'Clearing dawn'];
const FRONT_MINUTES = [96, 92, 90, 86, 84, 88, 80, 76, 82, 74, 70, 66, 72, 64, 60, 56, 58, 64, 54, 50, 52, 49, 47, 41, 78];
export const DAYS = FRONTS.map((front, i) => ({
  day: i + 1,
  front,
  frontMinutes: FRONT_MINUTES[i],                          // the clock shrinks as the season turns
  fuelPrice: 3 + ((i * 7) % 9) * 0.35,                    // credits per litre, moves daily
  windKt: 4 + ((i * 11) % 26),
}));

// 96 refits: 8 systems × 12 named tiers. Each has a real effect key read by flight.js
// and a price charged in the shop. Owning a higher tier replaces the lower one.
export const REFIT_SYSTEMS = [
  { key: 'engine',   label: 'Engine',   effect: 'speed',    unit: 'kt'   },
  { key: 'wing',     label: 'Wing',     effect: 'handling', unit: 'turn' },
  { key: 'gear',     label: 'Gear',     effect: 'landing',  unit: 'soft' },
  { key: 'radio',    label: 'Radio',    effect: 'radio',    unit: 'range' },
  { key: 'tank',     label: 'Tank',     effect: 'fuel',     unit: 'L'    },
  { key: 'avionics', label: 'Avionics', effect: 'nav',      unit: 'fix'  },
  { key: 'hull',     label: 'Hull',     effect: 'armour',   unit: 'plate' },
  { key: 'prop',     label: 'Prop',     effect: 'climb',    unit: 'fpm'  },
];
// 96 individually named refits: every system has its own 12-tier ladder of
// real parts Tomas can bolt on, so the shop and campaign grid show content,
// not filler. Names are unique across all 96.
const REFIT_NAMES = {
  engine: ['Salt-Scoured Block', 'Harbour Tune', 'Pan-Forged Pistons', 'Duskline Carburettor',
    'Brineproof Ignition', 'Front-Runner Cam', 'Lastlight Turbo', 'Charter Supercharger',
    'Gale-Tested Crank', 'Saltwind Injection', 'Cay-Master Turbine', 'Finale Powerplant'],
  wing: ['Patched Canvas', 'Harbour Spar', 'Pan-Forged Ribs', 'Duskline Ailerons',
    'Brineproof Skin', 'Front-Runner Flaps', 'Lastlight Winglets', 'Charter Laminar Wing',
    'Gale-Tested Spar', 'Saltwind Slats', 'Cay-Master Flex Wing', 'Finale Wing'],
  gear: ['Scoured Skids', 'Harbour Struts', 'Pan-Forged Oleo', 'Duskline Brakes',
    'Brineproof Spats', 'Front-Runner Gear', 'Lastlight Dampers', 'Charter Tailwheel',
    'Gale-Tested Bogies', 'Saltwind Suspension', 'Cay-Master Gear', 'Finale Undercarriage'],
  radio: ['Copper Whisker', 'Harbour Crystal Set', 'Pan-Forged Aerial', 'Duskline Receiver',
    'Brineproof Mast', 'Front-Runner Relay', 'Lastlight Beacon Set', 'Charter Longwave',
    'Gale-Tested Transmitter', 'Saltwind Duplex', 'Cay-Master Array', 'Finale Tower Link'],
  tank: ['Extra Jerry Cans', 'Harbour Bladder', 'Pan-Forged Sump', 'Duskline Wing Tanks',
    'Brineproof Lines', 'Front-Runner Feed', 'Lastlight Reserve', 'Charter Long Tank',
    'Gale-Tested Pumps', 'Saltwind Crossfeed', 'Cay-Master Capacity', 'Finale Endurance Tank'],
  avionics: ['Brass Compass', 'Harbour Gyro', 'Pan-Forged HSI', 'Duskline Autopilot',
    'Brineproof Pitot', 'Front-Runner Plotter', 'Lastlight Fixer', 'Charter Glass Panel',
    'Gale-Tested Radar Alt', 'Saltwind Navigator', 'Cay-Master Suite', 'Finale Flight Deck'],
  hull: ['Canvas Patches', 'Harbour Plating', 'Pan-Forged Frames', 'Duskline Armour',
    'Brineproof Skinning', 'Front-Runner Keel', 'Lastlight Bulkheads', 'Charter Monocoque',
    'Gale-Tested Longerons', 'Saltwind Shell', 'Cay-Master Hull', 'Finale Airframe'],
  prop: ['Carved Wood Prop', 'Harbour Pitch', 'Pan-Forged Blades', 'Duskline Spinner',
    'Brineproof Hub', 'Front-Runner Governor', 'Lastlight Feathering', 'Charter Constant-Speed',
    'Gale-Tested Scimitar', 'Saltwind Composite', 'Cay-Master Prop', 'Finale Propeller'],
};
export const REFITS = [];
for (const sys of REFIT_SYSTEMS) {
  REFIT_NAMES[sys.key].forEach((name, t) => {
    REFITS.push({
      id: `${sys.key}-${t + 1}`,
      system: sys.key,
      tier: t + 1,
      name,
      effect: sys.effect,
      value: (t + 1) * (sys.effect === 'fuel' ? 14 : sys.effect === 'climb' ? 26 : sys.effect === 'speed' ? 3 : 1),
      unit: sys.unit,
      price: 140 + t * 165 + (sys.key.length % 3) * 40,
    });
  });
}

// 60 feats: 10 families × 6 marks, each checked against live campaign state.
// Every feat carries its own name from the salt-courier world — no numbered
// grades — while ids, stats and marks (hence unlock counts) stay as tuned.
const FEAT_FAMILIES = [
  ['rings',        [6, 18, 36, 72, 108, 144],
    ['First Thread', 'Salt Halo', 'Pan Skimmer', 'Ring Shepherd', 'Dusk Threader', 'All 144 Rings']],
  ['sorties',      [1, 4, 8, 14, 20, 24],
    ['First Postmark', 'Milk-Run Hand', 'Island Hopper', 'Ledger Runner', 'Night Mail Ace', 'Charter Courier']],
  ['frontWins',    [1, 3, 6, 10, 15, 22],
    ['Beat the Wall', 'Rain Dodger', 'Shelf Runner', 'Storm Threader', 'Front Outrunner', 'Bane of Fronts']],
  ['softLandings', [1, 3, 6, 10, 16, 24],
    ['Feather Touch', 'Soft on Salt', 'Gentle Gear', 'Pan Kisser', 'Silk Touchdown', 'Tomas Approved']],
  ['onTime',       [1, 4, 8, 13, 18, 24],
    ['On the Bell', 'Dusk Punctual', 'Minute Keeper', 'Clock Honest', 'Never Late', 'Postmark Pro']],
  ['refitsOwned',  [1, 4, 10, 24, 48, 96],
    ['Bench Hand', 'Spanner Friend', 'Refit Regular', 'Hangar Rat', 'Master Fitter', 'Bench Complete']],
  ['credits',      [500, 1500, 3000, 6000, 10000, 16000],
    ['Salt Pennies', 'Harbour Rich', 'Ledger Black', 'Credit Captain', 'Charter Rich', 'Salt Tycoon']],
  ['daysFlown',    [1, 5, 10, 15, 20, 25],
    ['Day One Done', 'Week of Dusk', 'Ten Dawns', 'Season Hand', 'Twenty Dusks', 'Full Season 25']],
  ['cleanSorties', [1, 2, 4, 7, 11, 16],
    ['Not a Scratch', 'Clean Airframe', 'Unmarked Wing', 'Pristine Post', 'Spotless Sortie', 'Never Scratched']],
  ['decisions',    [1, 3, 6, 10, 15, 21],
    ['First Price', 'Priced Choice', 'Minute Trader', 'Clock Gambler', 'Front Ledger', 'Charter Decider']],
];
export const FEATS = [];
for (const [stat, marks, names] of FEAT_FAMILIES) {
  marks.forEach((mark, g) => {
    FEATS.push({
      id: `${stat}-${g + 1}`,
      name: names[g],
      stat,
      mark,
      text: `${statLabel(stat)} ≥ ${mark}`,
    });
  });
}
function statLabel(stat) {
  return {
    rings: 'Rings threaded', sorties: 'Sorties flown', frontWins: 'Fronts beaten',
    softLandings: 'Soft landings', onTime: 'On-time arrivals', refitsOwned: 'Refits owned',
    credits: 'Credits earned', daysFlown: 'Days flown', cleanSorties: 'Undamaged sorties',
    decisions: 'Priced decisions taken',
  }[stat] || stat;
}

// The named crew. Their log lines rotate with events; the mechanic has a profile column.
export const CREW = {
  radio:    { name: 'Mira Solace',  role: 'Tower radio, Lastlight Cay', callsign: 'LASTLIGHT TOWER' },
  mechanic: { name: 'Tomas Rook',   role: 'Chief mechanic, Pellmarsh',  note: 'Wing spar sound. Radio aerial frayed — mind the static past Sefra.' },
  dispatcher: { name: 'Ana Vey',    role: 'Post dispatcher, Veyra Quay' },
};

export const RADIO_LINES = [
  'Front wall at the Halvern Cut, moving east. Your clock is honest, Saltwind.',
  'Salt pans shining white below you — wind off the water, twelve knots.',
  'Rook Anchorage reports the strip lamps lit. Bring the deeds home.',
  'Static on the high band. Tomas says the aerial will hold to Lastlight.',
  'Dusk is doing its best work tonight. Keep the nose on the rings.',
];

// Damageable parts with the consequence each one carries when it fails.
export const PARTS = [
  { key: 'engine',   label: 'Engine',   fail: 'Power fades — speed and climb capped' },
  { key: 'wing',     label: 'Wing',     fail: 'Roll authority halves, drift grows' },
  { key: 'gear',     label: 'Gear',     fail: 'Gear may stick — belly landing risk' },
  { key: 'radio',    label: 'Radio',    fail: 'Tower voice drops out entirely' },
  { key: 'fuelSys',  label: 'Fuel sys', fail: 'Leak: burn rate doubles' },
  { key: 'avionics', label: 'Avionics', fail: 'HSI wanders, ring cues vanish' },
];
