// world.js — sky, drowned town, living water. The reservoir is a
// cross-section: above the line a dawn barge, below it Old Road 9,
// a sunken car, a house with its lamp still lit, and fish going about
// their business whether you cast or not.

import { SPECIES } from "./species.js";
import { drawSilhouette } from "./fish-art.js";

export const W = 1280, H = 720, WATER_Y = 408;

function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export function drawSky(ctx, time, weather, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, time.sky[0]); g.addColorStop(0.62, time.sky[1]); g.addColorStop(1, time.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // sun / moon with halo
  const sx = W * 0.74, sy = 70 + time.sun * 250;
  const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260);
  const warm = time.name === "Night" ? "190,210,240" : "255,205,130";
  halo.addColorStop(0, `rgba(${warm},0.85)`); halo.addColorStop(1, `rgba(${warm},0)`);
  ctx.fillStyle = halo; ctx.fillRect(sx - 270, sy - 270, 540, 540);
  ctx.fillStyle = time.name === "Night" ? "#e8eef6" : "#ffe9bb";
  ctx.beginPath(); ctx.arc(sx, sy, time.name === "Night" ? 34 : 52, 0, 7); ctx.fill();
  if (time.name === "Night") { // stars
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 110; i++) {
      const x = seeded(i) * W, y = seeded(i + 500) * 300;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // layered clouds
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = time.name === "Night" ? "rgba(30,45,70,0.55)"
      : weather.name === "Rain Squall" ? "rgba(70,72,84,0.75)" : "rgba(255,235,215,0.5)";
    for (let i = 0; i < 6; i++) {
      const cx = ((seeded(i * 7 + layer * 31) * 1500 + t * (4 + layer * 3)) % 1500) - 110;
      const cy = 46 + layer * 52 + seeded(i + layer) * 26;
      const cw = 150 + seeded(i * 3 + layer) * 190;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2, 15 + layer * 4, 0, 0, 7);
      ctx.ellipse(cx + cw * 0.28, cy + 7, cw / 3, 12, 0, 0, 7);
      ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = "rgba(30,25,35,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = ((seeded(i * 13) * 1400 + t * 17) % 1400) - 60;
    const by = 92 + seeded(i * 29) * 110 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap); ctx.stroke();
  }
  // far hills + drowned rooftops
  ctx.fillStyle = time.name === "Night" ? "#101c2c" : "#5b4450";
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, WATER_Y - 42 - seeded(x) * 66);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = time.name === "Night" ? "#0a141f" : "#43303e";
  for (const [rx, rw] of [[120, 90], [330, 70], [1010, 110], [1160, 80]]) {
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y); ctx.lineTo(rx + rw / 2, WATER_Y - 46); ctx.lineTo(rx + rw, WATER_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(rx + rw * 0.68, WATER_Y - 58, 9, 26); // chimney
  }
}

export function drawWater(ctx, time, weather, t, spot) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, time.water[0]); g.addColorStop(1, time.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  const gx = W * 0.74;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + seeded(i * 3) * 150;
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = gx + (seeded(i * 7 + Math.floor(t * 2)) - 0.5) * spread * 2;
    ctx.strokeStyle = time.name === "Night" ? "rgba(200,220,245,0.5)" : "rgba(255,214,140,0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.stroke();
  }
  // light rays slanting down
  ctx.save(); ctx.globalAlpha = time.name === "Night" ? 0.05 : 0.13;
  ctx.fillStyle = "#ffe9bb";
  for (let i = 0; i < 5; i++) {
    const x = 240 + i * 210 + Math.sin(t * 0.4 + i) * 16;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 54, WATER_Y);
    ctx.lineTo(x + 150, H); ctx.lineTo(x + 30, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  drawSunkenTown(ctx, time, t);
  drawAmbientFish(ctx, t, spot);
  // surface wave lines
  ctx.strokeStyle = "rgba(255,255,255,0.34)"; ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const y = WATER_Y + 4 + row * 17 + Math.sin(x * 0.022 + t * 2.2 + row * 1.6) * 3.2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.5 - row * 0.1; ctx.stroke(); ctx.globalAlpha = 1;
  }
  // reeds at the edges
  for (const baseX of [18, 44, 1218, 1252]) {
    for (let i = 0; i < 6; i++) {
      const x = baseX + (seeded(baseX + i) - 0.5) * 26;
      const sway = Math.sin(t * 1.6 + i + baseX) * 7;
      ctx.strokeStyle = "#2e5a44"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 66);
      ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - 26, x + sway, WATER_Y - 74 - seeded(i + baseX) * 36);
      ctx.stroke();
      ctx.fillStyle = "#6b4a2e";
      ctx.beginPath(); ctx.ellipse(x + sway, WATER_Y - 80 - seeded(i + baseX) * 36, 4.5, 13, sway * 0.02, 0, 7); ctx.fill();
    }
  }
  if (weather.name === "Rain Squall") drawRain(ctx, t);
  if (weather.name === "Fog") {
    for (let i = 0; i < 5; i++) {
      const y = WATER_Y - 46 + i * 34;
      const fg = ctx.createLinearGradient(0, y - 26, 0, y + 26);
      fg.addColorStop(0, "rgba(225,235,240,0)"); fg.addColorStop(0.5, "rgba(225,235,240,0.34)");
      fg.addColorStop(1, "rgba(225,235,240,0)");
      ctx.fillStyle = fg; ctx.fillRect(0, y - 26, W, 52);
    }
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = "rgba(205,225,245,0.55)"; ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 150; i++) {
    const x = (seeded(i * 3) * 1400 + t * 260) % 1400 - 60;
    const y = (seeded(i * 7) * 760 + t * 620) % 760;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 24);
  }
  ctx.stroke();
  // rain rings on the surface
  ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const phase = (t * 0.9 + seeded(i * 11)) % 1;
    const x = seeded(i * 17) * W, y = WATER_Y + 10 + seeded(i * 19) * 120;
    ctx.globalAlpha = 1 - phase;
    ctx.beginPath(); ctx.ellipse(x, y, 4 + phase * 17, (4 + phase * 17) * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (Math.sin(t * 0.7) > 0.985) { ctx.fillStyle = "rgba(240,245,255,0.35)"; ctx.fillRect(0, 0, W, H); }
}

function drawSunkenTown(ctx, time, t) {
  const ink = "rgba(8,34,38,0.42)";
  ctx.fillStyle = ink;
  // Old Road 9 tarmac slanting down to the deep channel
  ctx.beginPath();
  ctx.moveTo(430, H); ctx.lineTo(560, WATER_Y + 92); ctx.lineTo(1010, WATER_Y + 92); ctx.lineTo(1180, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(240,230,190,0.4)"; ctx.lineWidth = 5; ctx.setLineDash([26, 22]);
  ctx.beginPath(); ctx.moveTo(800, H); ctx.lineTo(782, WATER_Y + 96); ctx.stroke();
  ctx.setLineDash([]);
  // sunken car
  ctx.save(); ctx.translate(905, WATER_Y + 196); ctx.rotate(-0.05);
  ctx.fillStyle = "rgba(10,40,44,0.85)";
  ctx.beginPath();
  ctx.moveTo(-96, 26); ctx.lineTo(-88, -8); ctx.lineTo(-40, -16); ctx.lineTo(-18, -44);
  ctx.lineTo(44, -44); ctx.lineTo(66, -14); ctx.lineTo(96, -4); ctx.lineTo(98, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(170,220,225,0.5)";
  ctx.fillRect(-12, -38, 26, 22); ctx.fillRect(20, -38, 24, 22);
  ctx.fillStyle = "#06222a";
  for (const wx of [-58, 60]) { ctx.beginPath(); ctx.arc(wx, 30, 19, 0, 7); ctx.fill(); }
  ctx.restore();
  // drowned house, lamp still lit
  ctx.save(); ctx.translate(150, WATER_Y + 150);
  ctx.fillStyle = "rgba(10,40,44,0.8)";
  ctx.fillRect(-72, -6, 144, 108);
  ctx.beginPath(); ctx.moveTo(-86, -6); ctx.lineTo(0, -58); ctx.lineTo(86, -6); ctx.closePath(); ctx.fill();
  const lamp = ctx.createRadialGradient(28, 34, 2, 28, 34, 62);
  lamp.addColorStop(0, "rgba(255,205,110,0.95)"); lamp.addColorStop(1, "rgba(255,180,70,0)");
  ctx.fillStyle = lamp; ctx.beginPath(); ctx.arc(28, 34, 62, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffd678"; ctx.fillRect(14, 18, 28, 34);
  ctx.fillStyle = "rgba(170,220,225,0.4)"; ctx.fillRect(-52, 18, 28, 34);
  ctx.restore();
  // toll booth where the Tollkeeper sleeps
  ctx.save(); ctx.translate(1092, WATER_Y + 168);
  ctx.fillStyle = "rgba(10,40,44,0.85)";
  ctx.fillRect(-34, -44, 68, 92);
  ctx.beginPath(); ctx.moveTo(-46, -44); ctx.lineTo(0, -72); ctx.lineTo(46, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,214,140,0.75)"; ctx.fillRect(-20, -30, 40, 30);
  ctx.fillStyle = "rgba(240,230,200,0.8)"; ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center"; ctx.fillText("TOLL", 0, 30);
  ctx.restore();
  // weeds + bubbles
  ctx.strokeStyle = "rgba(46,110,80,0.75)"; ctx.lineWidth = 3.6;
  for (let i = 0; i < 34; i++) {
    const x = seeded(i * 23) * W, tall = 34 + seeded(i * 29) * 74;
    const sway = Math.sin(t * 1.3 + i * 1.9) * 9;
    ctx.beginPath(); ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway * 0.5, H - tall * 0.6, x + sway, H - tall); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(220,245,250,0.65)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 30; i++) {
    const x = seeded(i * 31) * W;
    const y = H - ((seeded(i * 37) * 320 + t * (16 + seeded(i) * 22)) % 320);
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 4, y, 2 + seeded(i * 41) * 4, 0, 7); ctx.stroke();
  }
}

function drawAmbientFish(ctx, t, spot) {
  for (let i = 0; i < 9; i++) {
    const sp = SPECIES[(i * 5 + 2) % SPECIES.length];
    const speed = 13 + seeded(i * 7) * 17;
    const dir = i % 2 === 0 ? 1 : -1;
    const travel = (seeded(i * 13) * 1500 + t * speed) % 1500;
    const x = dir > 0 ? travel - 110 : W + 110 - travel;
    const depthBand = 56 + seeded(i * 17) * 196;
    const y = WATER_Y + depthBand + Math.sin(t * 1.8 + i * 2.4) * 9;
    drawSilhouette(ctx, sp, x, y, 52 + seeded(i * 19) * 74, t + i, dir);
  }
}

// The rust barge and the angler, rod bending under load.
export function drawBarge(ctx, t, bend, lanternOn) {
  ctx.save(); ctx.translate(0, Math.sin(t * 1.5) * 3);
  // hull
  const hull = ctx.createLinearGradient(0, 452, 0, 556);
  hull.addColorStop(0, "#9a4f30"); hull.addColorStop(1, "#5e2c1c");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(52, 462); ctx.lineTo(446, 462); ctx.lineTo(408, 548); ctx.lineTo(102, 548);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(30,14,8,0.6)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#c47a48"; ctx.fillRect(46, 448, 406, 16);
  ctx.fillStyle = "rgba(255,225,180,0.92)"; ctx.font = "bold 27px Georgia, serif";
  ctx.textAlign = "center"; ctx.fillText("R U S T W A T E R", 252, 516);
  // rust streaks + rivets
  ctx.fillStyle = "rgba(60,26,14,0.5)";
  for (let i = 0; i < 9; i++) ctx.fillRect(84 + i * 40, 466, 5, 34 + seeded(i) * 40);
  // crate, bucket, coiled rope, lantern post
  ctx.fillStyle = "#8a6238"; ctx.fillRect(96, 402, 52, 48);
  ctx.strokeStyle = "#5e4022"; ctx.lineWidth = 3; ctx.strokeRect(96, 402, 52, 48);
  ctx.beginPath(); ctx.moveTo(96, 402); ctx.lineTo(148, 450); ctx.moveTo(148, 402); ctx.lineTo(96, 450); ctx.stroke();
  ctx.fillStyle = "#7d8a92";
  ctx.beginPath(); ctx.moveTo(162, 420); ctx.lineTo(202, 420); ctx.lineTo(196, 450); ctx.lineTo(168, 450); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#d8b878"; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(356, 442 - i * 7, 34 - i * 6, 10, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = "#3a2c20"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(122, 402); ctx.lineTo(122, 322); ctx.moveTo(104, 338); ctx.lineTo(140, 338); ctx.stroke();
  if (lanternOn) {
    const glow = ctx.createRadialGradient(122, 366, 3, 122, 366, 86);
    glow.addColorStop(0, "rgba(255,210,120,0.9)"); glow.addColorStop(1, "rgba(255,180,70,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(122, 366, 86, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#2c2c30"; ctx.fillRect(108, 346, 28, 40);
  ctx.fillStyle = lanternOn ? "#ffd678" : "#9aa4ac"; ctx.fillRect(114, 354, 16, 24);
  // angler
  const ax = 268, ay = 448;
  ctx.strokeStyle = "#33404e"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax - 4, ay); ctx.lineTo(ax - 8, ay - 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 16, ay); ctx.lineTo(ax + 14, ay - 62); ctx.stroke();
  const coat = ctx.createLinearGradient(ax - 26, ay - 150, ax + 30, ay - 50);
  coat.addColorStop(0, "#c65a34"); coat.addColorStop(1, "#8e3a20");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(ax - 27, ay - 56); ctx.quadraticCurveTo(ax - 30, ay - 138, ax + 2, ay - 146);
  ctx.quadraticCurveTo(ax + 32, ay - 140, ax + 30, ay - 56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b48c"; ctx.beginPath(); ctx.arc(ax + 4, ay - 164, 19, 0, 7); ctx.fill();
  ctx.fillStyle = "#2e5a44"; // sou'wester hat
  ctx.beginPath(); ctx.ellipse(ax + 4, ay - 178, 34, 9, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 4, ay - 180, 20, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#5e4028"; ctx.fillRect(ax + 12, ay - 156, 15, 17); // beard
  // arms to the rod grip
  ctx.strokeStyle = "#a84a2a"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax + 18, ay - 128); ctx.quadraticCurveTo(ax + 58, ay - 112, ax + 82, ay - 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 14, ay - 112); ctx.quadraticCurveTo(ax + 52, ay - 92, ax + 76, ay - 84); ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath(); ctx.arc(ax + 84, ay - 97, 9, 0, 7); ctx.fill();
  ctx.restore();
  // rod: grip at (352,351), tip bends with load
  const grip = { x: 352, y: 351 };
  const tip = { x: 618 - bend * 66, y: 196 + bend * 92 };
  ctx.strokeStyle = "#2c2118"; ctx.lineWidth = 5.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(grip.x - 34, grip.y + 16);
  ctx.quadraticCurveTo(500, 268 - bend * 30, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,210,0.5)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(grip.x - 34, grip.y + 13);
  ctx.quadraticCurveTo(500, 265 - bend * 30, tip.x, tip.y - 3); ctx.stroke();
  // reel
  ctx.fillStyle = "#9fb2bc"; ctx.beginPath(); ctx.arc(366, 372, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = "#4c5a62"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(366, 372, 7, 0, 7); ctx.stroke();
  return tip;
}

export function drawRoadSign(ctx, t) {
  ctx.save(); ctx.translate(1116, WATER_Y);
  ctx.fillStyle = "#4c4238"; ctx.fillRect(-4, -66, 8, 78);
  ctx.fillStyle = "#e8dcc0"; ctx.strokeStyle = "#4c4238"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-58, -122, 116, 58, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3a3026"; ctx.font = "bold 25px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("OLD RD 9", 0, -94);
  ctx.font = "italic 15px Georgia, serif"; ctx.fillText("toll 500", 0, -74);
  ctx.restore();
}

export function splash(ctx, x, y, t, power = 1) {
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    const p = (t * 1.6 + i / 3) % 1;
    ctx.globalAlpha = (1 - p) * 0.8;
    ctx.beginPath(); ctx.ellipse(x, y, 8 + p * 52 * power, (8 + p * 52 * power) * 0.28, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 14; i++) {
    const a = seeded(i * 3) * Math.PI - Math.PI;
    const d = (0.3 + seeded(i * 7)) * 44 * power * (0.6 + 0.4 * Math.sin(t * 9 + i));
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y - Math.abs(Math.sin(a)) * d * 0.9, 2.4, 0, 7); ctx.fill();
  }
}
