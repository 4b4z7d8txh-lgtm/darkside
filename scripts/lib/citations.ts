import { globSync, readFileSync } from "node:fs";
import { referenceUrl } from "@/lib/instruments/citation";
import {
  instrumentSchema,
  referencesSchema,
  type ReadLevel,
  type Reference,
} from "@/lib/instruments/schema";
import { supportSchema } from "@/lib/support/regions";

const read = (file: string) => readFileSync(file, "utf8");
const json = (file: string): unknown => JSON.parse(read(file));

/** What a file is about, in the words of the list. The first match counts. */
const PLACES: [pattern: string, use: string][] = [
  ["data/norm-sources/*.json", "averages we worked out from published data"],
  ["src/content/en-GB/constructs.ts", "explaining the scales"],
  ["src/content/en-GB/impact.ts", "impact on others"],
  ["src/content/en-GB/growth.ts", "growth program"],
  ["src/content/en-GB/round.ts", "360° mirror"],
  ["src/content/en-GB/methods.ts", "methods page"],
  ["src/{app,components,lib}/**/*.{ts,tsx}", "how the app works out and shows scores"],
];

const READ: Record<ReadLevel, string> = {
  "full-text": "full text",
  abstract: "abstract only",
  "search-summary": "only seen in search results",
  "web-page": "official web page",
};

function entry(reference: Reference, uses: string[]): string {
  const { authors, year, title, container, licence, note } = reference;
  const details = [
    `Read: ${READ[reference.read]}.`,
    uses.length > 0 ? `Used for: ${uses.join("; ")}.` : "",
    licence ? `Licence: ${licence}.` : "",
    note ?? "",
  ].filter(Boolean);
  return `- ${authors} (${year}). *${title}*. ${container}. <${referenceUrl(reference)}>\n  ${details.join(" ")}`;
}

/** The text of docs/CITATIONS.md. Everything in it comes from the data the app itself uses. */
export function citationsPage(): string {
  const references = Object.entries(referencesSchema.parse(json("data/references.json"))).sort(
    ([, a], [, b]) => a.authors.localeCompare(b.authors, "en") || a.year - b.year,
  );
  const instruments = globSync("data/instruments/*.json")
    .sort()
    .map((file) => ({ text: read(file), name: instrumentSchema.parse(json(file)).name }));
  const places = PLACES.map(([pattern, use]) => ({
    use,
    text: globSync(pattern).map(read).join("\n"),
  }));

  const sections = { questionnaires: [], app: [], notes: [] } as Record<string, string[]>;
  for (const [id, reference] of references) {
    const cites = ({ text }: { text: string }) => text.includes(`"${id}"`);
    const names = instruments.filter(cites).map(({ name }) => `“${name}”`);
    const uses = places.filter(cites).map(({ use }) => use);
    const section = reference.scope ? "notes" : names.length > 0 ? "questionnaires" : "app";
    sections[section]?.push(entry(reference, [...names, ...uses]));
  }

  const { regions } = supportSchema.parse(json("data/support/regions.json"));
  const helplines = regions.map(({ name, emergency, contacts, firstSteps }) => {
    const lines = [
      `- Emergency number: ${emergency.sources.map((url) => `<${url}>`).join(", ")}`,
      ...contacts.map(
        (contact) =>
          `- ${contact.name} (checked ${contact.checked}): ${contact.sources.map((url) => `<${url}>`).join(", ")}`,
      ),
      ...(firstSteps ?? []).flatMap(({ link }) => (link ? [`- ${link.label}: <${link.url}>`] : [])),
    ];
    return `### ${name}\n\n${lines.join("\n")}`;
  });

  const levels = Object.entries(READ).flatMap(([level, label]) => {
    const count = references.filter(([, reference]) => reference.read === level).length;
    return count > 0 ? [`- ${label}: ${count}`] : [];
  });

  return `# Sources

\`npm run docs:citations\` writes this list from \`data/references.json\` and
\`data/support/regions.json\`, so edit those files and not this one.

There are ${references.length} publications. How much of each one was read while building Mirror:

${levels.join("\n")}

The ones only seen in search results are the weakest. Open them before you rely on them.

## Questionnaires and their averages

${sections.questionnaires?.join("\n")}

## Everything else the app cites

${sections.app?.join("\n")}

## Only cited in the research notes

These are about scales that were considered and mostly left out. See
[instrument-research.md](instrument-research.md).

${sections.notes?.join("\n")}

## Helplines

The official pages that give each number and its hours. Nobody could open them while building
Mirror, so the details come from search results that quote them. Check every page before launch.

${helplines.join("\n\n")}
`;
}
