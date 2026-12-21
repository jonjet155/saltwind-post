// Shared painting kit: palette, dawn delta scenery, the patched floatplane.
export const C = { ink: "#10160f", obsidian: "#161c14", brass: "#c9a24b", amber: "#f2b04a",
  cream: "#f6ecd4", paper: "#efe3c2", green: "#3f7d33", lime: "#79b34a", deep: "#1e4d2a",
  silver: "#cfd8cf", red: "#d94f3d", teal: "#2e6f6a" };
export const FONT = `"Avenir Next", "Segoe UI", system-ui, sans-serif`;
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function panel(g, x, y, w, h, fill = "rgba(16,22,15,0.88)") {
  g.save(); g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 18; g.shadowOffsetY = 6;
  rr(g, x, y, w, h, 14); g.fillStyle = fill; g.fill(); g.restore();
  rr(g, x, y, w, h, 14); g.strokeStyle = "rgba(201,162,75,0.85)"; g.lineWidth = 2; g.stroke();
}
export function text(g, s, x, y, size, color = C.cream, weight = 700, align = "left") {
  g.fillStyle = color; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align;
  g.textBaseline = "alphabetic"; g.fillText(s, x, y);
}
export function chip(g, s, x, y, color = C.amber) {
  g.font = `800 17px ${FONT}`; const w = g.measureText(s).width + 26;
  rr(g, x, y, w, 32, 16); g.fillStyle = "rgba(16,22,15,0.85)"; g.fill();
  g.strokeStyle = color; g.lineWidth = 1.6; g.stroke();
  text(g, s, x + w / 2, y + 22, 17, C.cream, 800, "center"); return w;
}
// Dawn over the Lumut delta: amber sky, rain wall, terraced paddies, silver river.
export function deltaScene(g, W, H, t = 0, horizon = 0.42) {
  const sky = g.createLinearGradient(0, 0, 0, H * horizon);
  sky.addColorStop(0, "#2c4a4a"); sky.addColorStop(0.55, "#c98a3e"); sky.addColorStop(1, "#f6c66b");
  g.fillStyle = sky; g.fillRect(0, 0, W, H * horizon + 2);
  const sun = g.createRadialGradient(W * 0.72, H * horizon, 10, W * 0.72, H * horizon, 340);
  sun.addColorStop(0, "rgba(255,236,180,0.95)"); sun.addColorStop(1, "rgba(255,236,180,0)");
  g.fillStyle = sun; g.fillRect(0, 0, W, H * horizon);
  // rain wall on the left third, slanting sheets
  const wall = g.createLinearGradient(0, 0, W * 0.34, 0);
  wall.addColorStop(0, "rgba(38,58,60,0.92)"); wall.addColorStop(1, "rgba(38,58,60,0)");
  g.fillStyle = wall; g.fillRect(0, 0, W * 0.34, H * horizon + 60);
  g.strokeStyle = "rgba(220,235,230,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = ((i * 137 + t * 220) % (W * 0.34)), y = (i * 89 + t * 420) % (H * horizon + 80);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 34); g.stroke();
  }
  // distant karang hills
  g.fillStyle = "#33523c"; g.beginPath(); g.moveTo(0, H * horizon);
  for (let x = 0; x <= W; x += 80) g.lineTo(x, H * horizon - 26 - 34 * Math.abs(Math.sin(x * 0.004 + 2)));
  g.lineTo(W, H * horizon); g.fill();
  // terraced paddies in perspective
  const greens = ["#79b34a", "#5da243", "#8fc45c", "#478a38", "#a8cc6d", "#3f7d33"];
  for (let row = 0; row < 9; row++) {
    const y0 = H * horizon + Math.pow(row / 9, 1.6) * H * (1 - horizon);
    const y1 = H * horizon + Math.pow((row + 1) / 9, 1.6) * H * (1 - horizon);
    for (let col = -2; col < 12; col++) {
      const x0 = (col + (row % 2) * 0.5) * W / 10 - row * 14, x1 = x0 + W / 10 + row * 6;
      g.fillStyle = greens[(row * 3 + col + 12) % greens.length];
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0);
      g.lineTo(x1 + 26, y1); g.lineTo(x0 - 26, y1); g.fill();
      g.strokeStyle = "rgba(246,236,212,0.5)"; g.lineWidth = 2; g.stroke();
    }
  }
  // silver river S-curve to the horizon
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const p = i / 40, y = H - p * H * (1 - horizon);
    const x = W * (0.62 - 0.16 * Math.sin(p * 4.4)) , wdt = 150 * (1 - p) + 12;
    i === 0 ? g.moveTo(x - wdt, y) : g.lineTo(x - wdt, y);
  }
  for (let i = 40; i >= 0; i--) {
    const p = i / 40, y = H - p * H * (1 - horizon);
    const x = W * (0.62 - 0.16 * Math.sin(p * 4.4)), wdt = 150 * (1 - p) + 12;
    g.lineTo(x + wdt, y);
  }
  const riv = g.createLinearGradient(0, H * horizon, 0, H);
  riv.addColorStop(0, "#e8ddba"); riv.addColorStop(1, "#9fc4bd");
  g.fillStyle = riv; g.fill();
  g.strokeStyle = "rgba(255,250,230,0.75)"; g.lineWidth = 3; g.stroke();
}
// The patched floatplane, side view. borrowed=true paints the donor strut amber.
export function floatplane(g, x, y, s, opts = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); if (opts.flip) g.scale(-1, 1);
  g.rotate(opts.bank || 0);
  const body = opts.body || "#e8e2cc", trim = opts.trim || C.deep;
  g.fillStyle = body; // fuselage
  g.beginPath(); g.moveTo(-150, 6); g.quadraticCurveTo(-60, -34, 60, -30);
  g.quadraticCurveTo(150, -26, 168, 2); g.quadraticCurveTo(120, 26, 20, 28);
  g.quadraticCurveTo(-100, 28, -150, 6); g.fill();
  g.fillStyle = trim; g.fillRect(-150, 8, 300, 9); // cheatline
  g.beginPath(); g.moveTo(-150, 4); g.lineTo(-196, -52); g.lineTo(-158, -56); g.lineTo(-122, -8); g.fill(); // tail fin
  g.fillStyle = "#22392b"; rr(g, 28, -52, 92, 30, 12); g.fill(); // cabin glass
  g.fillStyle = "rgba(180,220,215,0.85)"; rr(g, 36, -48, 36, 22, 8); g.fill(); rr(g, 78, -48, 34, 22, 8); g.fill();
  g.fillStyle = trim; // high wing
  g.beginPath(); g.moveTo(-58, -44); g.lineTo(96, -58); g.lineTo(118, -44); g.lineTo(-30, -34); g.fill();
  g.strokeStyle = "#3a3a32"; g.lineWidth = 5; // struts
  g.beginPath(); g.moveTo(6, 22); g.lineTo(52, -40); g.stroke();
  g.strokeStyle = opts.borrowed ? C.amber : "#3a3a32"; g.lineWidth = opts.borrowed ? 8 : 5;
  g.beginPath(); g.moveTo(66, 22); g.lineTo(96, -42); g.stroke(); // borrowed donor strut
  if (opts.borrowed) { g.fillStyle = C.red; g.beginPath(); g.arc(81, -10, 9, 0, 7); g.fill();
    text(g, "!", 81, -3, 17, "#fff", 900, "center"); }
  g.strokeStyle = "#3a3a32"; g.lineWidth = 5; // float legs + floats
  g.beginPath(); g.moveTo(-40, 26); g.lineTo(-58, 66); g.moveTo(70, 26); g.lineTo(86, 66); g.stroke();
  g.fillStyle = trim; rr(g, -128, 62, 270, 20, 10); g.fill();
  g.fillStyle = "rgba(255,255,255,0.25)"; rr(g, -128, 62, 270, 7, 4); g.fill();
  g.strokeStyle = "rgba(40,40,36,0.8)"; g.lineWidth = 6; // prop blur
  g.beginPath(); g.ellipse(176, -6, 10, 58, 0, 0, 7); g.stroke();
  g.fillStyle = C.brass; g.beginPath(); g.arc(172, -6, 10, 0, 7); g.fill();
  text(g, opts.label || "LUMUT-07", -96, 2, 19, trim, 900);
  g.restore();
}
export function ringGate(g, x, y, r, done) {
  g.save(); g.lineWidth = 9; g.strokeStyle = done ? C.lime : C.amber;
  g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 8;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.lineWidth = 3; g.strokeStyle = C.cream; g.beginPath(); g.arc(x, y, r - 8, 0, 7); g.stroke();
  g.restore();
}
