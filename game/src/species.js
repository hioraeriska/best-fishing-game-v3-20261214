// species.js — the sixteen fish of the drowned town, plus the Tollkeeper.
// Every species carries one swallowed thing in its mouth; that thing is
// its salvage, its silhouette, and its story.

export const SPOTS = [
  { name: "The Shallows", short: "SHALLOWS", depth: 0.32, note: "honest fish, small salvage" },
  { name: "The Sunken Road", short: "SUNKEN ROAD", depth: 0.58, note: "perch over the old tarmac" },
  { name: "The Deep Channel", short: "DEEP CHANNEL", depth: 0.88, note: "carp, eels, heavy salvage" },
];

export const TIMES = [
  { name: "Dawn", clock: "05:40", sky: ["#3d2b52", "#b85c4a", "#f2a65a"], sun: 0.86, water: ["#2e6f6a", "#123c3e"] },
  { name: "Day", clock: "11:20", sky: ["#7ec8e3", "#bfe6f2", "#fdf3d8"], sun: 0.55, water: ["#3f9db0", "#175263"] },
  { name: "Dusk", clock: "18:05", sky: ["#2c2340", "#8e3b54", "#e8764d"], sun: 0.9, water: ["#27586b", "#0e2c3a"] },
  { name: "Night", clock: "23:15", sky: ["#060a1e", "#12203d", "#1d3350"], sun: 0.16, water: ["#123a4a", "#051820"] },
];

export const WEATHERS = [
  { name: "Clear", bite: 1.0, rare: 1.0, note: "glass water, honest bites" },
  { name: "Rain Squall", bite: 0.72, rare: 1.7, note: "rain wakes the heavy ones" },
  { name: "Fog", bite: 1.25, rare: 1.35, note: "slow rings, strange fish" },
];

export const BAITS = [
  { name: "Bread Crust", note: "honest fish, small" },
  { name: "Brass Spinner", note: "draws fish that chase" },
  { name: "Glow Grub", note: "night feeders rise" },
];

// shape: body profile key used by fish-art.js; junk: what it swallowed.
export const SPECIES = [
  { name: "License-Plate Carp", junk: "a bent license plate", tag: "RW-1962", shape: "carp", body: "#c97b4a", belly: "#f0c297", fin: "#8a4a28", spot: 2, time: 0, bait: 1, size: [38, 64], value: 64, fight: 0.8 },
  { name: "Tire Perch", junk: "a bicycle tire", tag: "", shape: "perch", body: "#5f8f6e", belly: "#cfe3c0", fin: "#33523d", spot: 1, time: 1, bait: 0, size: [22, 40], value: 38, fight: 0.5 },
  { name: "Bottlecap Bream", junk: "nine bottlecaps", tag: "", shape: "bream", body: "#b8a24e", belly: "#f2e3ae", fin: "#7a6a2e", spot: 0, time: 1, bait: 0, size: [18, 32], value: 26, fight: 0.35 },
  { name: "Cork Pike", junk: "a wine cork", tag: "", shape: "pike", body: "#4e7d74", belly: "#c9e0d4", fin: "#2c4a44", spot: 0, time: 0, bait: 1, size: [34, 58], value: 44, fight: 0.7 },
  { name: "Keyring Eel", junk: "a ring of brass keys", tag: "", shape: "eel", body: "#6b5b95", belly: "#c9bfe0", fin: "#40355e", spot: 2, time: 3, bait: 2, size: [46, 80], value: 72, fight: 0.9 },
  { name: "Boot Catfish", junk: "one left boot", tag: "", shape: "catfish", body: "#7a6248", belly: "#d8c4a4", fin: "#4c3a28", spot: 1, time: 2, bait: 0, size: [36, 62], value: 58, fight: 0.85 },
  { name: "Coin Gudgeon", junk: "a pocket of coins", tag: "", shape: "gudgeon", body: "#c9a83c", belly: "#f6e7b0", fin: "#8a7124", spot: 0, time: 1, bait: 0, size: [12, 22], value: 34, fight: 0.25 },
  { name: "Umbrella Trout", junk: "a folded umbrella", tag: "", shape: "trout", body: "#8a9a5b", belly: "#eef0d0", fin: "#55613a", spot: 1, time: 0, bait: 1, size: [28, 48], value: 52, fight: 0.65 },
  { name: "Mirror Minnow", junk: "a hand mirror", tag: "", shape: "minnow", body: "#a8c8d8", belly: "#ffffff", fin: "#6b93a8", spot: 0, time: 0, bait: 2, size: [8, 15], value: 30, fight: 0.2 },
  { name: "Anchor Bass", junk: "a toy anchor", tag: "", shape: "bass", body: "#4a6b8a", belly: "#c4d6e4", fin: "#2c4258", spot: 2, time: 1, bait: 1, size: [32, 56], value: 66, fight: 0.95 },
  { name: "Spoon Trout", junk: "a silver spoon", tag: "", shape: "trout", body: "#b07a6b", belly: "#f2d8cc", fin: "#74493e", spot: 1, time: 2, bait: 1, size: [26, 44], value: 48, fight: 0.6 },
  { name: "Bell Perch", junk: "a bicycle bell", tag: "", shape: "perch", body: "#c98a5b", belly: "#f2ddc0", fin: "#8a5a36", spot: 1, time: 2, bait: 0, size: [20, 36], value: 42, fight: 0.5 },
  { name: "Lantern Loach", junk: "a storm lantern", tag: "", shape: "eel", body: "#3d5a80", belly: "#a8c4e0", fin: "#22384f", spot: 2, time: 3, bait: 2, size: [30, 52], value: 80, fight: 0.75 },
  { name: "Kettle Sturgeon", junk: "a copper kettle", tag: "", shape: "sturgeon", body: "#5b6b73", belly: "#d4dde0", fin: "#37424a", spot: 2, time: 2, bait: 1, size: [60, 105], value: 120, fight: 1.25 },
  { name: "Postcard Roach", junk: "a soggy postcard", tag: "", shape: "roach", body: "#9ab8a0", belly: "#f0f4e4", fin: "#5f7a66", spot: 0, time: 2, bait: 0, size: [16, 28], value: 36, fight: 0.3 },
  { name: "Clockwork Chub", junk: "a stopped pocket watch", tag: "4:47", shape: "chub", body: "#8a7a9e", belly: "#e2d8f0", fin: "#57496b", spot: 1, time: 3, bait: 2, size: [24, 42], value: 88, fight: 0.8 },
];

export const LEGENDARY = {
  name: "The Tollkeeper", junk: "the toll-booth bell of Old Road 9", tag: "TOLL",
  shape: "sturgeon", body: "#3a4a52", belly: "#b8c8cc", fin: "#1e2a30",
  spot: 2, time: 2, bait: 1, size: [150, 190], value: 400, fight: 1.9,
};

// Weighted pick: spot and time and bait and weather all matter.
export function pickSpecies(rand, spot, time, bait, weather) {
  const pool = [];
  for (const sp of SPECIES) {
    let w = 10;
    if (sp.spot === spot) w *= 4; else if (Math.abs(sp.spot - spot) === 2) w *= 0.15;
    if (sp.time === time) w *= 3;
    if (sp.bait === bait) w *= 2.2;
    if (sp.value >= 80) w *= WEATHERS[weather].rare;
    pool.push([sp, w]);
  }
  let total = 0;
  for (const [, w] of pool) total += w;
  let roll = rand() * total;
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) return sp; }
  return pool[0][0];
}

export function rollSize(rand, sp) {
  return Math.round(sp.size[0] + rand() * (sp.size[1] - sp.size[0]));
}

export function salvageFor(sp, cm) {
  const mid = (sp.size[0] + sp.size[1]) / 2;
  return Math.max(4, Math.round(sp.value * (0.55 + (cm / mid) * 0.55)));
}
