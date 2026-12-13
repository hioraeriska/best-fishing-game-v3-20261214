// panels.js — interface that stays out of the water: slim ledger,
// Mara's pawn barge, the field guide, quest banner, fight meter.

import { SPECIES, SPOTS, TIMES, WEATHERS, BAITS } from "./species.js";
import { drawFish, drawJunk, roundRect } from "./fish-art.js";

export const GEAR = [
  { name: "Longer Rod", note: "casts reach the deep channel sooner", price: 160 },
  { name: "Braided Line", note: "tension band widens, fewer snaps", price: 80 },
  { name: "Barge Winch", note: "each pulse pulls the fish closer", price: 110 },
  { name: "Dawn Lamp", note: "rare salvage glints before the bite", price: 100 },
];

const INK = "#f4e8ce";
function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.fillStyle = `rgba(24,17,12,${alpha})`;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = "rgba(232,196,140,0.55)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function text(ctx, s, x, y, size, color = INK, bold = false, align = "left", italic = false) {
  ctx.fillStyle = color;
  ctx.font = `${italic ? "italic " : ""}${bold ? "bold " : ""}${size}px Georgia, serif`;
  ctx.textAlign = align; ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

export function drawTitleHud(ctx, s) {
  panel(ctx, 18, 16, 512, 86);
  text(ctx, "RUSTWATER", 38, 60, 36, INK, true);
  text(ctx, "THE SALVAGE ANGLER", 40, 88, 17, "#e8a65a", true);
  const time = TIMES[s.time], spot = SPOTS[s.spot], weather = WEATHERS[s.weather];
  text(ctx, `Day ${s.day} · ${time.name} ${time.clock}`, 510, 50, 20, INK, true, "right");
  text(ctx, `${spot.name} · ${weather.name}`, 510, 78, 16, "#d8e4dc", false, "right");
  // Mara's Toll quest bar
  panel(ctx, 18, 112, 512, 44, 0.8);
  text(ctx, "MARA'S TOLL", 38, 132, 15, "#e8a65a", true);
  text(ctx, `${Math.min(s.salvage, 500)} / 500 salvage by Day 7`, 510, 132, 16, INK, false, "right");
  ctx.fillStyle = "rgba(255,255,255,0.16)"; roundRect(ctx, 38, 140, 472, 9, 5); ctx.fill();
  ctx.fillStyle = "#8fd07a";
  roundRect(ctx, 38, 140, 472 * Math.min(1, s.salvage / 500), 9, 5); ctx.fill();
}

export function drawLedger(ctx, s, t) {
  panel(ctx, 972, 16, 290, 196);
  text(ctx, "SALVAGE LEDGER", 994, 46, 16, "#e8a65a", true);
  text(ctx, `${s.salvage} salvage`, 994, 84, 34, INK, true);
  text(ctx, `Caught ${s.caught} fish · Log ${s.logged.size}/16`, 994, 110, 17, "#d8e4dc");
  s.recent.slice(0, 3).forEach((r, i) => {
    const y = 140 + i * 26;
    drawFish(ctx, r.sp, 1022, y - 6, 52, t + i);
    text(ctx, r.sp.name, 1058, y, 16, INK);
    text(ctx, `+${r.value}`, 1240, y, 16, "#8fd07a", true, "right");
  });
}

export function drawBottomBar(ctx, s, message) {
  panel(ctx, 18, 642, 1244, 62);
  text(ctx, message, 40, 682, 21, INK, true);
  text(ctx, "SPACE cast/hook/reel  ←→ spot  1-3 bait  T time  W weather  S pawn  L guide",
    1240, 682, 16, "#cbb894", false, "right");
}

export function drawSpotTabs(ctx, s) {
  SPOTS.forEach((spot, i) => {
    const x = 330 + i * 250, active = i === s.spot;
    ctx.save(); ctx.globalAlpha = active ? 1 : 0.55;
    text(ctx, spot.short, x, 628, 19, active ? "#ffd98a" : "#e8e2d2", true, "center");
    if (active) {
      ctx.fillStyle = "#ffd98a"; ctx.fillRect(x - 62, 636, 124, 4);
    }
    ctx.restore();
  });
}

export function drawBaitCards(ctx, s) {
  BAITS.forEach((bait, i) => {
    const x = 452 + i * 152, active = i === s.bait;
    panel(ctx, x, 556, 142, 54, active ? 0.95 : 0.72);
    if (active) { ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 3; roundRect(ctx, x, 556, 142, 54, 16); ctx.stroke(); }
    text(ctx, `${i + 1} ${bait.name}`, x + 71, 580, 16, INK, true, "center");
    text(ctx, bait.note, x + 71, 600, 13, "#cbb894", false, "center");
  });
}

export function drawFightMeter(ctx, s) {
  panel(ctx, 322, 500, 636, 104, 0.92);
  const label = s.boss ? "THE TOLLKEEPER — hold in the green" : "PULSE REEL — hold in the green";
  text(ctx, `${label} · ${Math.max(0, Math.round(s.fightDist))} m`, 640, 534, 21, "#ffd98a", true, "center");
  const x = 352, w = 576, y = 548;
  ctx.fillStyle = "rgba(255,255,255,0.14)"; roundRect(ctx, x, y, w, 26, 13); ctx.fill();
  const bandX = x + w * s.bandLo, bandW = w * (s.bandHi - s.bandLo);
  ctx.fillStyle = "#7ec86b"; roundRect(ctx, bandX, y, bandW, 26, 13); ctx.fill();
  ctx.fillStyle = "#d86a4a"; roundRect(ctx, x + w * 0.86, y, w * 0.14, 26, 13); ctx.fill();
  const needle = x + w * Math.min(1, Math.max(0, s.tension));
  ctx.fillStyle = "#fff"; ctx.fillRect(needle - 3, y - 7, 6, 40);
  text(ctx, "SLACK", x, y + 50, 15, INK, true);
  text(ctx, s.pulseStamp || "", 640, y + 50, 16, "#ffd98a", true, "center");
  text(ctx, "SNAP", x + w, y + 50, 15, "#e88a6a", true, "right");
}

export function drawChewRing(ctx, x, y, phase, t) {
  // phase 0..1: rings contract; deep ring = strike window.
  for (let i = 0; i < 3; i++) {
    const p = (phase + i / 3) % 1;
    ctx.strokeStyle = p > 0.72 ? "rgba(255,217,138,0.95)" : "rgba(255,255,255,0.65)";
    ctx.lineWidth = p > 0.72 ? 4 : 2.4;
    ctx.globalAlpha = 1 - p * 0.55;
    ctx.beginPath(); ctx.ellipse(x, y, 16 + p * 88, (16 + p * 88) * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawCatchCard(ctx, s, t) {
  const c = s.lastCatch; if (!c) return;
  panel(ctx, 402, 128, 476, 252, 0.94);
  text(ctx, c.boss ? "THE TOLL IS PAID" : "CAUGHT!", 640, 172, 30, "#ffd98a", true, "center");
  drawFish(ctx, c.sp, 640, 238, c.boss ? 300 : 236, t);
  text(ctx, `${c.sp.name} · ${c.cm} cm`, 640, 316, 25, INK, true, "center");
  text(ctx, `swallowed ${c.sp.junk} — +${c.value} salvage`, 640, 346, 18, "#cbb894", false, "center", true);
}

export function drawShop(ctx, s, t) {
  panel(ctx, 272, 92, 736, 512, 0.96);
  text(ctx, "THE PAWN BARGE", 640, 150, 40, INK, true, "center");
  text(ctx, `Mara counts your salvage: ${s.salvage} · caught ${s.caught} · gear changes the cast`,
    640, 182, 18, "#e8a65a", false, "center");
  text(ctx, "“Everything the river took, love, comes back with teeth.” — Mara",
    640, 210, 17, "#cbb894", false, "center", true);
  GEAR.forEach((gear, i) => {
    const y = 232 + i * 82;
    panel(ctx, 312, y, 656, 68, 0.55);
    text(ctx, `${i + 1}. ${gear.name}`, 340, y + 32, 24, "#ffd98a", true);
    text(ctx, gear.note, 340, y + 56, 16, "#d8e4dc");
    for (let pip = 0; pip < 3; pip++) {
      ctx.fillStyle = pip < s.gear[i] ? "#8fd07a" : "rgba(255,255,255,0.2)";
      roundRect(ctx, 742 + pip * 34, y + 16, 26, 13, 7); ctx.fill();
    }
    const price = gear.price * (s.gear[i] + 1);
    text(ctx, s.gear[i] >= 3 ? "MAX" : `${price} salvage`, 940, y + 56, 20, INK, true, "right");
  });
  text(ctx, "Keys 1-4 buy · ESC back to the water", 640, 586, 17, "#cbb894", false, "center");
}

export function drawGuide(ctx, s, t) {
  panel(ctx, 162, 70, 956, 540, 0.96);
  text(ctx, "FIELD GUIDE OF SWALLOWED THINGS", 640, 120, 34, INK, true, "center");
  text(ctx, `Logged ${s.logged.size} of 16 species · the day is worth ${s.salvage} salvage`,
    640, 150, 18, "#e8a65a", false, "center");
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 190 + col * 232, y = 168 + row * 104;
    panel(ctx, x, y, 216, 94, 0.5);
    if (s.logged.has(sp.name)) {
      drawFish(ctx, sp, x + 104, y + 36, 112, t + i);
      text(ctx, sp.name, x + 14, y + 74, 16, INK, true);
      text(ctx, `swallowed ${sp.junk}`, x + 14, y + 90, 12.5, "#cbb894");
    } else {
      text(ctx, "?", x + 108, y + 48, 34, "#8a7a5e", true, "center");
      text(ctx, `${TIMES[sp.time].name.toLowerCase()} · ${SPOTS[sp.spot].short.toLowerCase()}`,
        x + 108, y + 82, 14, "#a8946e", false, "center");
    }
  });
  text(ctx, "ESC back to the water", 640, 596, 16, "#cbb894", false, "center");
}

export function drawBanner(ctx, title, sub) {
  panel(ctx, 372, 236, 536, 128, 0.94);
  text(ctx, title, 640, 292, 38, "#ffd98a", true, "center");
  text(ctx, sub, 640, 330, 19, INK, false, "center");
}
