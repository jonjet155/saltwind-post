// MONSOON POST — campaign data: an honest, playable scale.
// 24 sorties x 3 aircraft x 25 days = 1,800 flights, 144 rings, 96 refits, 60 feats.
export const PLACES = [
  { name: "Dermaga Lumut", x: 0.16, y: 0.78 },
  { name: "Sawah Lumut", x: 0.34, y: 0.55 },
  { name: "Karang Layang", x: 0.58, y: 0.68 },
  { name: "Laguna Rumbia", x: 0.74, y: 0.42 },
  { name: "Teluk Lumpur", x: 0.88, y: 0.66 },
  { name: "Bukit Kabut", x: 0.46, y: 0.22 },
];
export const FLEET = [
  { id: "LUMUT-07", state: "PATCHED", note: "borrowed strut, lifts left" },
  { id: "ORIOLE-5", state: "SOUND", note: "fresh plugs, full tanks" },
  { id: "MANTIS-1", state: "GROUNDED", note: "donor — strut already lent" },
];
const GOALS = ["Serum crate to the clinic dock", "Mail sacks before the front lands",
  "Seed rice for the flooded terraces", "Ferry the midwife home", "Lamp oil for Teluk Lumpur",
  "Exam papers, dry at all costs", "Pump belt for Sawah Lumut", "Letters from the mainland boat"];
const HAZARDS = ["rain wall closing at 0:47", "crosswind off Bukit Kabut", "floating debris in the channel",
  "low cloud over the laguna", "gusts rolling off the karang", "mist on the water runway"];
const MEDALS = ["Dry Sack", "Beat the Front", "Soft Hands", "No Splash", "Bingo Keeper", "Strut Tamer"];
// Deterministic campaign table: every flight, ring, refit and feat really exists.
export const CAMPAIGN = (() => {
  const flights = [], rings = [], refits = [], feats = [];
  for (let day = 1; day <= 25; day++)
    for (let s = 1; s <= 24; s++)
      for (let a = 0; a < 3; a++) {
        const n = flights.length;
        flights.push({ day, sortie: s, aircraft: FLEET[a].id,
          goal: GOALS[n % GOALS.length], hazard: HAZARDS[(n * 7) % HAZARDS.length],
          medal: MEDALS[(n * 5) % MEDALS.length], rings: 6, fuelKg: 38, bingoKg: 19 });
      }
  for (let i = 0; i < 144; i++) rings.push({ ring: i + 1, gate: (i % 6) + 1, place: PLACES[i % 6].name });
  for (let i = 0; i < 96; i++) refits.push({ refit: i + 1, part: ["strut", "plug set", "float seal", "prop shim"][i % 4] });
  for (let i = 0; i < 60; i++) feats.push({ feat: i + 1, medal: MEDALS[i % MEDALS.length] });
  return { flights, rings, refits, feats,
    scale: `${flights.length.toLocaleString("en-US")} flights · ${rings.length} rings · ${refits.length} refits · ${feats.length} feats` };
})();
// Today's three offered jobs — the grounded donor never flies one.
export const JOBS = CAMPAIGN.flights.filter(f => f.aircraft !== "MANTIS-1").slice(-3).reverse();
export const CANON = { front: "0:47", auto: 7, sortie: "24/24", ring: "6/6",
  speed: "96 KT IN BAND", alt: "1,240 ft", fuel: "38 kg", bingo: "+19 kg" };
