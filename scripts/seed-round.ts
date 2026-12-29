/**
 * Fills an open 360° round with made-up answers, so you can see a result without asking anyone.
 * Create a round in the app first and pass its link:
 *
 *   npm run db:seed -- "http://localhost:3000/rate#…"
 *
 * It only talks to an app on this computer. Nobody should fake answers in a real round.
 */
import { readFileSync } from "node:fs";
import { instrumentSchema } from "@/lib/instruments/schema";
import { KEY_PATTERN } from "@/lib/round/codes";
import { MAX_ANSWERS, MIN_ANSWERS, OBSERVED } from "@/lib/round/rules";

const HERE = ["localhost", "127.0.0.1", "[::1]"];

async function main() {
  const [address = "", wanted = String(MIN_ANSWERS)] = process.argv.slice(2);
  const link = URL.parse(address);
  const key = link?.hash.slice(1) ?? "";
  if (!link || !KEY_PATTERN.test(key)) {
    throw new Error('Pass the link from the app: npm run db:seed -- "http://localhost:3000/rate#…"');
  }
  if (!HERE.includes(link.hostname)) throw new Error("This only works with an app on this computer.");
  const people = Number(wanted);
  if (!Number.isInteger(people) || people < 1 || people > MAX_ANSWERS) {
    throw new Error(`Choose between 1 and ${MAX_ANSWERS} people.`);
  }

  const { responseScale, subscales } = instrumentSchema.parse(
    JSON.parse(readFileSync(`data/instruments/${OBSERVED.live}.json`, "utf8")),
  );
  const answer = () =>
    responseScale.min + Math.floor(Math.random() * (responseScale.max - responseScale.min + 1));
  for (let person = 1; person <= people; person++) {
    const totals = Object.fromEntries(
      subscales.map(({ id, itemIds }) => [id, itemIds.reduce((sum) => sum + answer(), 0)]),
    );
    const response = await fetch(`${link.origin}/api/round/answers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ totals }),
    });
    if (!response.ok) {
      throw new Error(`Person ${person} was turned away: ${await response.text()}`);
    }
  }
  console.log(people === 1 ? "1 made-up person has answered." : `${people} made-up people have answered.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
