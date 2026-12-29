/** Writes docs/CITATIONS.md. Run it after changing a source: npm run docs:citations */
import { writeFileSync } from "node:fs";
import { citationsPage } from "./lib/citations";

writeFileSync("docs/CITATIONS.md", citationsPage());
console.log("Wrote docs/CITATIONS.md.");
