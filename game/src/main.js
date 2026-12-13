// main.js — RUSTWATER: The Salvage Angler (v3).
// Cast, read the chew-rings, pulse-reel against a drifting band,
// land fish that swallowed the drowned town, sell the salvage to
// Mara, and pay her 500-salvage toll before Day 7 — or meet the
// Tollkeeper in the deep channel at dusk, in the rain.

import { SPOTS, TIMES, WEATHERS, SPECIES, LEGENDARY, pickSpecies, rollSize, salvageFor } from "./species.js";
import { drawFish, roundRect } from "./fish-art.js";
import { W, H, WATER_Y, drawSky, drawWater, drawBarge, drawRoadSign, splash } from "./world.js";
import {
  GEAR, drawTitleHud, drawLedger, drawBottomBar, drawSpotTabs, drawBaitCards,
  drawFightMeter, drawChewRing, drawCatchCard, drawShop, drawGuide, drawBanner,
} from "./panels.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Deterministic scene presets for screenshots (?scene=cover|bite|shop|guide)
const scene = new URLSearchParams(location.search).get("scene") || "";

let seed = 1962;
function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }

const s = {
  mode: "idle", // idle | cast | wait | bite | fight | caught | shop | guide | won | lost
  day: 4, spot: 2, time: 0, weather: 0, bait: 1,
  salvage: 186, caught: 7, logged: new Set(), recent: [],
  gear: [2, 1, 1, 1],
  bobber: { x: 880, y: WATER_Y + 6 }, castT: 0,
  waitT: 0, biteAt: 2.4, chewPhase: 0, nibbles: 0,
  fish: null, fishCm: 0, boss: false,
  fightDist: 31, tension: 0.5, bandLo: 0.42, bandHi: 0.68, bandDrift: 0,
  holding: false, surgeT: 0, pulseStamp: "", stampT: 0,
  lastCatch: null, catchT: 0, message: "", tollPaid: false,
};
for (const name of ["License-Plate Carp", "Tire Perch", "Coin Gudgeon", "Bottlecap Bream",
  "Cork Pike", "Keyring Eel", "Boot Catfish", "Anchor Bass", "Spoon Trout", "Bell Perch"])
  s.logged.add(name);
s.recent = [
  { sp: SPECIES[0], value: 64 }, { sp: SPECIES[1], value: 38 }, { sp: SPECIES[6], value: 26 },
];
s.message = "SPACE to cast into the Deep Channel — Mara wants her toll.";

function spotX() { return [640, 800, 940][s.spot] + s.gear[0] * 14; }

function cast() {
  s.mode = "cast"; s.castT = 0; sfx.cast();
  s.message = "The cast arcs over Old Road 9…";
}
function landBobber() {
  s.mode = "wait"; s.waitT = 0; s.nibbles = 0;
  const weather = WEATHERS[s.weather];
  s.biteAt = (1.6 + rand() * 2.6) * weather.bite * (1 - s.gear[3] * 0.08);
  s.bobber = { x: spotX(), y: WATER_Y + 6 };
  s.fish = chooseFish();
  sfx.plip();
  s.message = "Watch the rings. Nibbles lie; the deep ring tells the truth.";
}
function chooseFish() {
  const tollkeeperRising =
    s.spot === 2 && (s.time === 2 || s.time === 3) && s.weather === 1 && rand() < 0.4;
  if (tollkeeperRising) { s.boss = true; return LEGENDARY; }
  s.boss = false;
  return pickSpecies(rand, s.spot, s.time, s.bait, s.weather);
}
function hook() {
  s.mode = "fight";
  s.fishCm = rollSize(rand, s.fish);
  s.fightDist = 24 + s.fish.fight * 14;
  s.tension = 0.5; s.bandLo = 0.4; s.bandHi = 0.4 + 0.26 + s.gear[1] * 0.035;
  s.surgeT = 1.2; s.pulseStamp = "";
  if (s.boss) { sfx.bell(); s.message = "The bell under the water rings. THE TOLLKEEPER."; }
  else { sfx.hook(); s.message = `Hooked — something heavy swallowed ${s.fish.junk}.`; }
}
function landFish() {
  const value = salvageFor(s.fish, s.fishCm);
  s.salvage += value; s.caught += 1;
  s.logged.add(s.fish.name);
  s.recent.unshift({ sp: s.fish, value }); s.recent = s.recent.slice(0, 3);
  s.lastCatch = { sp: s.fish, cm: s.fishCm, value, boss: s.boss };
  s.mode = "caught"; s.catchT = 0;
  sfx.catchJingle(value >= 80);
  if (s.boss) sfx.bell();
  if (s.salvage >= 500 && !s.tollPaid) {
    s.tollPaid = true;
    s.message = "Mara's toll is paid. The river owes you now.";
  } else {
    s.message = `${s.fish.name} landed — ${value} salvage for Mara.`;
  }
}
function loseFish(why) {
  s.mode = "idle"; s.fish = null; s.boss = false;
  s.message = why;
}

function press() {
  if (s.mode === "idle") cast();
  else if (s.mode === "bite") {
    if (s.chewPhase > 0.66) hook();
    else { sfx.nibble(); loseFish("Too soon — it spits the bait and keeps the junk."); }
  } else if (s.mode === "caught") { s.mode = "idle"; s.message = "SPACE to cast again."; }
  else if (s.mode === "won" || s.mode === "lost") resetRun();
}
function resetRun() {
  s.day = 1; s.salvage = 0; s.caught = 0; s.tollPaid = false;
  s.logged.clear(); s.recent = []; s.gear = [0, 0, 0, 0]; s.mode = "idle";
  s.message = "Day 1. Mara's toll: 500 salvage by Day 7.";
}
function advanceTime() {
  s.time = (s.time + 1) % 4;
  if (s.time === 0) {
    s.day += 1;
    if (s.day > 7 && !s.tollPaid) { s.mode = "lost"; return; }
    if (s.tollPaid) { s.mode = "won"; return; }
  }
  s.message = `${TIMES[s.time].name} on the reservoir. Different fish rise.`;
}

function update(dt, t) {
  if (s.stampT > 0) { s.stampT -= dt; if (s.stampT <= 0) s.pulseStamp = ""; }
  if (s.mode === "cast") {
    s.castT += dt * 1.5;
    const p = Math.min(1, s.castT);
    s.bobber.x = 618 + (spotX() - 618) * p;
    s.bobber.y = 196 + (WATER_Y + 6 - 196) * p - Math.sin(p * Math.PI) * 130;
    if (p >= 1) landBobber();
  } else if (s.mode === "wait") {
    s.waitT += dt;
    s.chewPhase = (s.waitT * 0.55) % 1;
    if (s.waitT > s.biteAt * 0.55 && s.nibbles === 0) { s.nibbles = 1; sfx.nibble(); }
    if (s.waitT >= s.biteAt) {
      s.mode = "bite"; s.chewPhase = 0; sfx.bite();
      s.message = s.boss ? "The rings go still. Something enormous has it — SPACE!"
        : "Deep ring — it has the bait. SPACE now!";
    }
  } else if (s.mode === "bite") {
    s.chewPhase += dt * 0.85;
    if (s.chewPhase > 1.25) loseFish("Too slow — the deep ring fades, the fish keeps its secret.");
  } else if (s.mode === "fight") {
    s.surgeT -= dt;
    if (s.surgeT <= 0) {
      s.surgeT = 0.9 + rand() * 1.1;
      s.bandDrift = (rand() - 0.5) * 0.34 * s.fish.fight;
    }
    const centre = 0.54 + Math.sin(t * 0.9) * 0.13 + s.bandDrift * 0.4;
    const half = (0.13 + s.gear[1] * 0.018) / Math.sqrt(s.fish.fight);
    s.bandLo = Math.max(0.05, centre - half);
    s.bandHi = Math.min(0.9, centre + half);
    s.tension += (s.holding ? 0.62 : -0.5) * dt + Math.sin(t * 5.2) * 0.1 * dt * s.fish.fight;
    s.tension = Math.max(0, Math.min(1.04, s.tension));
    const inBand = s.tension >= s.bandLo && s.tension <= s.bandHi;
    if (inBand) {
      s.fightDist -= dt * (3.4 + s.gear[2] * 1.1);
      if (Math.random() < dt * 7) sfx.reelTick(true);
      s.pulseStamp = "CLEAN PULSE"; s.stampT = 0.5;
    } else if (s.tension > 0.92) {
      sfx.snap(); loseFish("SNAP — the line parts over the sunken road."); return;
    } else if (s.tension < 0.06) {
      s.fightDist += dt * 2.4;
      s.pulseStamp = "SLACK — it shakes the hook"; s.stampT = 0.5;
      if (s.fightDist > 58) { loseFish("Slack line — it shakes free into the deep channel."); return; }
    } else {
      s.pulseStamp = s.tension > s.bandHi ? "GRAZE — ease off" : "GRAZE — hold on";
      s.stampT = 0.5;
    }
    if (s.fightDist <= 0) landFish();
  } else if (s.mode === "caught") {
    s.catchT += dt;
    if (s.catchT > 4.2) { s.mode = "idle"; s.message = "SPACE to cast again — the toll clock ticks."; }
  }
}

function drawLineAndBobber(tip, t) {
  if (!["cast", "wait", "bite", "fight"].includes(s.mode)) return;
  const target = s.mode === "fight"
    ? { x: 640 + Math.sin(t * 2.1) * 90, y: WATER_Y - 66 - Math.abs(Math.sin(t * 2.6)) * 96 }
    : s.bobber;
  ctx.strokeStyle = "rgba(20,16,12,0.85)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = s.mode === "fight" ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (s.mode !== "fight") {
    // bobber
    ctx.fillStyle = "#d84a34";
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y - 4, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#f4ead2";
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y - 4, 10, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = "rgba(20,16,12,0.6)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(s.bobber.x, s.bobber.y - 4, 10, 0, 7); ctx.stroke();
    if (s.mode === "wait" || s.mode === "bite") {
      drawChewRing(ctx, s.bobber.x, s.bobber.y + 4, s.chewPhase, t);
      // the fish rising under the bobber, junk glinting
      const rise = s.mode === "bite" ? 1 : Math.min(1, s.waitT / s.biteAt);
      if (s.fish) {
        ctx.save(); ctx.globalAlpha = 0.35 + rise * 0.6;
        drawFish(ctx, s.fish, s.bobber.x - 66, WATER_Y + 58 - rise * 26,
          s.boss ? 300 : 168, t, 1);
        ctx.restore();
      }
      if (s.mode === "bite") {
        ctx.fillStyle = "rgba(24,17,12,0.9)";
        roundRect(ctx, s.bobber.x - 252, WATER_Y - 96, 504, 46, 14); ctx.fill();
        ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ffd98a"; ctx.font = "bold 22px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(s.boss ? "THE BELL RINGS BELOW — SPACE TO HOOK!"
          : "CHEW-RING: it has the bait — SPACE to hook!", s.bobber.x, WATER_Y - 66);
      }
    }
  } else if (s.fish) {
    // airborne fight: fish on the line, spray flying
    const fx = target.x, fy = target.y;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 3.1) * 0.34 - 0.12);
    drawFish(ctx, s.fish, 0, 0, s.boss ? 430 : 330, t, 1);
    ctx.restore();
    splash(ctx, fx - 40, WATER_Y + 8, t, s.boss ? 1.7 : 1.15);
    if (s.boss) {
      ctx.fillStyle = "rgba(24,17,12,0.9)";
      roundRect(ctx, 452, 176, 376, 44, 14); ctx.fill();
      ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#ffd98a"; ctx.font = "bold 22px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("⚿ THE TOLLKEEPER ⚿", 640, 205);
    }
  }
}

function draw(t) {
  const time = TIMES[s.time], weather = WEATHERS[s.weather];
  drawSky(ctx, time, weather, t);
  drawRoadSign(ctx, t);
  drawWater(ctx, time, weather, t, s.spot);
  const bend = s.mode === "fight" ? 0.55 + s.tension * 0.45
    : s.mode === "bite" ? 0.34 : s.mode === "cast" ? 0.2 : 0.08;
  const tip = drawBarge(ctx, t, bend, s.time === 3 || s.gear[3] > 0);
  drawLineAndBobber(tip, t);
  if (s.mode === "idle" || s.mode === "wait") drawBaitCards(ctx, s);
  drawSpotTabs(ctx, s);
  drawTitleHud(ctx, s);
  drawLedger(ctx, s, t);
  if (s.mode === "fight") drawFightMeter(ctx, s);
  if (s.mode === "caught") drawCatchCard(ctx, s, t);
  if (s.mode === "shop") drawShop(ctx, s, t);
  if (s.mode === "guide") drawGuide(ctx, s, t);
  if (s.mode === "won") drawBanner(ctx, "THE TOLL IS PAID", "Mara waves you past Old Road 9. SPACE to fish a new week.");
  if (s.mode === "lost") drawBanner(ctx, "DAY 8 — THE BELL TOLLS", "Mara keeps the barge. SPACE to try the week again.");
  drawBottomBar(ctx, s, s.message);
}

// ---- screenshot scene presets (real game state, frozen mid-action) ----
function applyScene() {
  if (scene === "cover") {
    s.mode = "fight"; s.fish = SPECIES[0]; s.boss = false; s.fishCm = 58;
    s.fightDist = 31; s.tension = 0.55; s.bandLo = 0.42; s.bandHi = 0.68;
    s.pulseStamp = "CLEAN PULSE";
    s.message = "Pulse reel: hold in the green — the License-Plate Carp is airborne.";
  } else if (scene === "bite") {
    s.spot = 1; s.mode = "bite"; s.fish = SPECIES[1]; s.chewPhase = 0.82;
    s.bobber = { x: spotX(), y: WATER_Y + 6 }; s.bait = 1;
    s.message = "Deep ring — it has the bait. SPACE now!";
  } else if (scene === "shop") {
    s.mode = "shop"; s.salvage = 248; s.caught = 9;
    s.message = "The pawn barge: salvage becomes gear before the next dawn.";
  } else if (scene === "guide") {
    s.mode = "guide"; s.salvage = 248;
    s.message = "Field guide: ten of sixteen swallowed things logged.";
  }
}
applyScene();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = scene ? 7.3 : now / 1000; // frozen clock for screenshots
  if (!scene) update(dt, t);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener("keydown", (e) => {
  if (e.repeat) { if (e.code === "Space") s.holding = true; return; }
  if (e.code === "Space") { e.preventDefault(); s.holding = true; press(); }
  else if (e.code === "ArrowLeft") { s.spot = Math.max(0, s.spot - 1); s.message = `${SPOTS[s.spot].name} — ${SPOTS[s.spot].note}.`; }
  else if (e.code === "ArrowRight") { s.spot = Math.min(2, s.spot + 1); s.message = `${SPOTS[s.spot].name} — ${SPOTS[s.spot].note}.`; }
  else if (["Digit1", "Digit2", "Digit3", "Digit4"].includes(e.code)) {
    const n = Number(e.code.slice(-1)) - 1;
    if (s.mode === "shop" && n < 4) {
      const price = GEAR[n].price * (s.gear[n] + 1);
      if (s.gear[n] >= 3) { sfx.denied(); s.message = "Mara: “That one's as good as it gets, love.”"; }
      else if (s.salvage >= price) {
        s.salvage -= price; s.gear[n] += 1; sfx.buy();
        s.message = `${GEAR[n].name} fitted. ${GEAR[n].note}.`;
      } else { sfx.denied(); s.message = `Mara: “${price} salvage, love. The river provides.”`; }
    } else if (n < 3) { s.bait = n; s.message = `Bait: ${["Bread Crust", "Brass Spinner", "Glow Grub"][n]}.`; }
  }
  else if (e.code === "KeyT" && s.mode === "idle") advanceTime();
  else if (e.code === "KeyW" && s.mode === "idle") {
    s.weather = (s.weather + 1) % 3;
    s.message = `${WEATHERS[s.weather].name} — ${WEATHERS[s.weather].note}.`;
  }
  else if (e.code === "KeyS") s.mode = s.mode === "shop" ? "idle" : "shop";
  else if (e.code === "KeyL") s.mode = s.mode === "guide" ? "idle" : "guide";
  else if (e.code === "Escape") { if (s.mode === "shop" || s.mode === "guide") s.mode = "idle"; }
});
window.addEventListener("keyup", (e) => { if (e.code === "Space") s.holding = false; });
canvas.addEventListener("pointerdown", () => { s.holding = true; press(); });
canvas.addEventListener("pointerup", () => { s.holding = false; });
