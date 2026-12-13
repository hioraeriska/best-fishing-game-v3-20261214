// main.ts — RUSTWATER hand-in step.
// The grader runs this file from a read-only checkout, so every path
// below is resolved from this script's own location rather than the
// process working directory, and the output folder comes from the
// MAKEFUN_OUTPUT_DIR environment variable (falling back to /output).
// We only ever create that folder — never delete it, since in the
// grading sandbox it is a mount point and removing it would fail.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The two payload trees the dossier describes: the playable game and
// its four cover screenshots.
const payloadTrees = ["game", "screenshots"] as const;

mkdirSync(outputDir, { recursive: true });
for (const tree of payloadTrees) {
  cpSync(join(repoRoot, tree), join(outputDir, tree), { recursive: true });
}

// Dossier limits mirror the competition's published caps: text blob,
// screenshot count/size, and total game file count/size/path length.
const dossier = buildDossier(repoRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
