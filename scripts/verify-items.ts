/**
 * Compares the statements of a questionnaire with the text of its original paper.
 *
 *   npm run verify:items -- sd4 paper.txt
 *
 * The text has to come out of the PDF first, for example with "pdftotext paper.pdf paper.txt".
 */
import { readFileSync } from "node:fs";
import { instrumentSchema, PLACEHOLDER } from "@/lib/instruments/schema";
import { readPaper } from "./lib/wording";

function main() {
  const [id, file] = process.argv.slice(2);
  if (!id || !file || !/^[a-z0-9-]+$/.test(id)) {
    throw new Error("Say which questionnaire and which text: npm run verify:items -- sd4 paper.txt");
  }
  const instrument = instrumentSchema.parse(
    JSON.parse(readFileSync(`data/instruments/${id}.json`, "utf8")),
  );
  const paper = readPaper(readFileSync(file, "utf8"));
  const different = instrument.items.filter(({ text }) => !paper.has(text));

  console.log(`${instrument.name}, version ${instrument.version}\n`);
  console.log(
    `${instrument.items.length - different.length} of ${instrument.items.length} statements are in the text word for word.`,
  );
  for (const { id: item, text } of different) {
    if (text === PLACEHOLDER) {
      console.log(`\n  ${item} has no wording yet.`);
      continue;
    }
    const start = paper.startOf(text);
    console.log(`\n  ${item}: ${text}`);
    console.log(start ? `  Matches up to: ${start}` : "  Not even the first word matches.");
  }

  console.log("\nCompare this with the scoring key in the paper yourself. (R) is scored in reverse.");
  for (const { name, itemIds } of instrument.subscales) {
    console.log(`\n${name}`);
    for (const item of instrument.items.filter((entry) => itemIds.includes(entry.id))) {
      console.log(`  ${item.reverse ? "(R)" : "   "} ${item.id}: ${item.text}`);
    }
  }
  if (different.length > 0) process.exitCode = 1;
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
