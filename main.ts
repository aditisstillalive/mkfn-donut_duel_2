// Donut Duel: entry program.
// Keeps a yeast-raised donut recipe as data, checks its dough ratios against the ranges that give a
// light fried donut (baker's percentages of flour), checks the brief's elements and the gate
// (1-1000 chars), then writes the recipe to /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 990;

// Dough, grams (the egg weight is without shell). Makes 10 donuts.
const DOUGH = { flour: 375, milk: 180, eggs: 100, sugar: 50, butter: 55, yeast: 7, salt: 5 };

// Baker's percentages that make an enriched fried dough: not bread (too lean), not cake (no yeast).
const RANGES: Record<string, [number, number, number]> = {
  hydration: [(DOUGH.milk + DOUGH.eggs) / DOUGH.flour, 0.65, 0.8],
  sugar: [DOUGH.sugar / DOUGH.flour, 0.08, 0.18],
  fat: [DOUGH.butter / DOUGH.flour, 0.1, 0.2],
  yeast: [DOUGH.yeast / DOUGH.flour, 0.012, 0.025],
  salt: [DOUGH.salt / DOUGH.flour, 0.01, 0.02],
};

const RECIPE = [
  // Review: brown butter is only in the glaze, so the title says so.
  "Yeast Donuts with Brown-Butter Maple Glaze (10)",
  `DOUGH: ${DOUGH.flour} g bread flour; ${DOUGH.milk} ml whole milk warmed to 40°C; 2 large eggs; ${DOUGH.sugar} g sugar; ${DOUGH.butter} g soft butter; ${DOUGH.yeast} g instant yeast; ${DOUGH.salt} g salt; 1/4 tsp nutmeg. 2 L oil to fry.`,
  "GLAZE: 55 g butter; 200 g icing sugar; 40 ml milk; 2 tbsp maple syrup; pinch salt.",
  "1. Stir milk, yeast, sugar; wait 5 min till foamy.",
  // Revision 2 (criterion 3, no gaps for a first timer): hand-kneading time, the glaze spelled
  // out, a doneness check inside the first donut, and which side to dip.
  "2. Add eggs, flour, salt, nutmeg; knead 3 min. Add butter bit by bit; knead 8 min by mixer (12 by hand) till smooth, slightly tacky.",
  "3. Cover; rise somewhere warm 60-90 min till doubled.",
  "4. Roll 1.3 cm thick; cut 8 cm rounds, 2.5 cm holes; set on floured parchment squares.",
  "5. Cover; proof 30-45 min till puffy; a fingertip dent springs back slowly.",
  "6. Heat oil 5 cm deep to 175°C (thermometer). Fry 3 at a time, 75 s per side, till deep golden; break the first open: no raw dough. Drain on a rack; keep oil 170-180°C.",
  "7. Glaze: brown butter 4-5 min till nutty; whisk in sugar, milk, syrup, salt.",
  "8. Cool donuts 5 min; dip tops; set 10 min.",
];

const REQUIRED: Array<[string, RegExp]> = [
  ["grams", /\d+ g /],
  ["oil temperature", /oil .*\d+°C/],
  ["fry time", /\d+ s per side/],
  ["rise time", /rise .*\d+-\d+ min/],
  ["proof time", /proof \d+-\d+ min/],
  ["glaze", /GLAZE:/],
  ["doneness sign", /deep golden/],
];

function check(text: string): string {
  for (const [name, [v, lo, hi]] of Object.entries(RANGES)) {
    if (v < lo || v > hi) throw new Error(`${name} ${(v * 100).toFixed(1)}% is outside ${lo * 100}-${hi * 100}%`);
  }
  const n = Math.max([...text].length, Buffer.byteLength(text, "utf8"));
  if (n < 1 || n > LIMIT) throw new Error(`recipe is ${n} chars/bytes; the gate allows 1-${LIMIT}`);
  const missing = REQUIRED.filter(([, re]) => !re.test(text)).map(([name]) => name);
  if (missing.length) throw new Error(`recipe is missing: ${missing.join(", ")}`);
  return text;
}

const text = check(RECIPE.join("\n"));
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`wrote ${[...text].length} chars to ${join(outDir, "entry.txt")}`);
