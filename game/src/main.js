// MONSOON POST — game loop and state machine.
// book -> ring flight (strut quirk) -> AUTO 7s decision -> turnaround -> next sortie.
import { drawCover, drawBook, drawDock } from "./scenes.js";
import { drawCockpit } from "./cockpit.js";
import { newFlight, stepFlight, drawFlight, drawResult } from "./flight.js";
import { CAMPAIGN, JOBS } from "./data.js";
import { startAudio, engineSpeed, chime } from "./audio.js";

const cv = document.getElementById("game"), g = cv.getContext("2d");
const W = 1280, H = 720;
const shot = new URLSearchParams(location.search).get("shot");
const save = JSON.parse(localStorage.getItem("monsoon-post") || "{}");
const st = { mode: "cover", t: 0, auto: 7, cards: [], keys: {}, frozen: !!shot,
  sortie: save.sortie || 24, damage: save.damage || 1, donorGrounded: save.donorGrounded ?? true,
  flight: null, result: null, job: CAMPAIGN.flights.at(-1) };
if (shot) st.mode = ["cover", "cockpit", "book", "dock"][Number(shot) - 1] || "cover";

function persist() {
  localStorage.setItem("monsoon-post", JSON.stringify(
    { sortie: st.sortie, damage: st.damage, donorGrounded: st.donorGrounded }));
}
function pick(i) {
  startAudio();
  if (st.mode === "cover") { decide(i); return; }
  if (st.mode === "book") {
    st.job = JOBS[i] || st.job;
    st.flight = newFlight(st.job); st.mode = "flight"; chime(true); return;
  }
  if (st.mode === "dock") {
    const heads = ["FIXED PROPERLY", "BORROWED AGAIN", "FLEW BROKEN"];
    if (i === 0) st.damage = 0;
    if (i === 1) { st.damage = 1; st.donorGrounded = true; }
    if (i === 2) st.damage = Math.min(3, st.damage + 1);
    st.result = { head: heads[i], lines: [
      `damage ${st.damage}/3 rides into tomorrow · donor MANTIS-1 ${st.donorGrounded ? "GROUNDED" : "flying"}`,
      `sortie ${st.sortie}/24 logged · medal: ${st.job.medal}`] };
    st.sortie = st.sortie >= 24 ? 1 : st.sortie + 1; persist();
    st.mode = "result"; chime(i !== 2);
  }
}
function decide(i) {
  st.result = i === 0
    ? { head: "LANDED — MAIL DRY", lines: ["−4 MIN · fuel 34 kg on the dock",
        "the front breaks over Sawah Lumut behind you"] }
    : { head: "WENT AROUND", lines: ["+6 MIN · fuel 21 kg, bingo +2 kg",
        "borrowed strut stressed — Bima will want words"] };
  if (i === 1) st.damage = Math.min(3, st.damage + 1);
  persist(); st.mode = "dock"; chime(i === 0);
}
addEventListener("keydown", e => {
  st.keys[e.key] = true; startAudio();
  if (["1", "2", "3"].includes(e.key)) pick(Number(e.key) - 1);
  if (e.key === "Enter" && st.mode === "result") st.mode = "book";
  if (e.key === "Enter" && st.mode === "cover") st.mode = "book";
  if (e.key.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", e => st.keys[e.key] = false);
cv.addEventListener("click", e => {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  const i = st.cards.findIndex(c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
  if (i >= 0) pick(i);
  else if (st.mode === "result") st.mode = "book";
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!st.frozen) {
    st.t += dt;
    if (st.mode === "cover") { st.auto -= dt; if (st.auto <= 0) { st.auto = 7; decide(0); } }
    if (st.mode === "flight") {
      const before = st.flight.ring;
      if (stepFlight(st.flight, st.keys, dt)) { st.mode = "cover"; st.auto = 7; }
      if (st.flight.ring > before) chime(true);
      engineSpeed(st.flight.speed);
    }
  }
  ({ cover: drawCover, cockpit: drawCockpit, book: drawBook, dock: drawDock,
     flight: drawFlight, result: drawResult })[st.mode](g, W, H, st);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
