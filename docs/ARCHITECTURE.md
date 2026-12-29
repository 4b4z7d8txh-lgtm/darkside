# Architecture

Mirror is a self-reflection and education tool. It is not a clinical or diagnostic tool.
This document describes how it is built and why. Individual choices are logged in
[DECISIONS.md](./DECISIONS.md).

## 1. The shape of the system

```
Browser (all personal data lives here)          Server (Next.js)
┌───────────────────────────────────┐           ┌──────────────────────────────────┐
│ consent, drafts, results, growth  │           │ instrument registry              │
│ journal, check-ins, settings      │  pages    │   reads /data/instruments/*.json │
│                                   │ ◄──────── │   validates with zod             │
│ scoring engine (pure functions)   │           │   refuses placeholder items      │
│ quality flags                     │           │                                  │
│ safety checks on free text        │           │ 360° mirror API  ── Prisma ── DB │
│ charts                            │ ────────► │   five totals per observer       │
└───────────────────────────────────┘  360 only └──────────────────────────────────┘
```

**Self-assessment data never reaches the server.** Answers are scored in the browser and
the item-level answers are thrown away once scored; only scale scores are kept. The one
feature that needs a server is the 360° mirror, because other people have to be able to
answer. The database therefore holds what observers send and nothing else: five totals each, with
no names, emails, IP addresses or times. Without a database that feature is off and everything
else works.

## 2. Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 6 (strict) |
| Styling | Tailwind CSS 4 with CSS-variable design tokens |
| Validation | zod 4 at every boundary: data files, local storage, imports, API input |
| Database | Prisma 7. SQLite for local development, PostgreSQL in production |
| Charts | Recharts 3, always paired with a text or table equivalent |
| Text | next-intl messages plus locale-keyed content files; English first |
| Unit tests | Vitest |
| End-to-end tests | Playwright with axe-core for accessibility |

## 3. Folders

```
data/
  instruments/*.json        item text, keying, scoring, norms, licence note (live)
  instruments/demo/*.json   obviously fake questionnaires (demo mode only)
  support/regions.json      helplines per region, each with source and check date
  references.json           every publication cited, with links and how much of it we read
  norm-sources/             published tables that averages were worked out from
docs/                       this file, ethics, citations, decisions, research
prisma/                     schema and migrations for SQLite, and in postgres/ for PostgreSQL
scripts/                    wording check, list of sources, made-up 360° answers, clean-up
messages/en-GB.json         interface text
src/
  app/                      routes
  components/               UI
  content/en-GB/            long text: interpretations, growth modules, impact view, sample data
  lib/instruments/          schema, registry, scoring, norms, quality, change
  lib/results/ lib/impact/  reading saved scores, history, patterns of behaviour
  lib/growth/               exercises, progress, suggestions, calendar file
  lib/store/                browser data: schema, migrations, export, import, delete
  lib/support/              helplines by country, phrase check for the journal
  lib/round/                360° mirror: rules, keys, database, API client, comparison
tests/                      unit and integration tests
e2e/                        Playwright tests
```

## 4. Instruments

An instrument is a JSON file plus a shared scoring function. Nothing about a questionnaire
is hard-coded in the interface, so adding one means adding a file.

```ts
interface Instrument {
  id; name; shortName; version; language; mode;      // "live" | "demo"
  citation; licence; itemTextSource;                 // provenance is mandatory
  instructions; responseScale; itemOrder;
  items: { id; number; text; reverse }[];
  subscales: { id; name; construct; itemIds }[];
  scoring: { method: "mean" | "sum"; missing: "require-all" };
  norms: { subscaleId; mean; sd; n; reliability; sample; source }[];
  attentionChecks: { ... }[];
  score(responses): ScoredSubscale[];
}
```

### The live gate

`assertLiveReady()` is the single gate for running a questionnaire outside demo mode. It
rejects an instrument when any of these is true:

- any item text is, or contains, `ITEM_TEXT_REQUIRED`
- the file is marked `mode: "demo"`
- `itemTextSource.status` is not `verified`
- the citation or licence note is missing
- `licence.status` is `no-permission`, which lets an owner close a questionnaire

The gate runs on the server when the questionnaire page is requested and again in the
scoring function in the browser. A blocked instrument is listed with the reason it is
blocked, and its item list is never sent to the client.

### Scoring

1. Reverse-keyed answers become `max + min − answer`.
2. A subscale is the mean (or sum) of its items, as published.
3. A subscale with a skipped item is not scored. Nothing is imputed.
4. If a norm exists: `z = (score − M) / SD`, percentile from the normal curve, and a 95%
   band of `score ± 1.96 × SEM`, where `SEM = SD × √(1 − reliability)`.
5. If no norm exists: the raw score only, with a sentence saying so.

Levels (lower, typical, higher) are ±1 SD from the norm sample's mean. They describe
position in a sample. They are not clinical cut-offs. When the 95% band crosses a
boundary, the result says that it sits between two levels.

### Quality flags

Flags are advice about how much weight to give a result. They never change a score.

| Flag | Rule |
| --- | --- |
| Fast answers | under 3 seconds per item on average |
| Same answer throughout | no variance before reverse-keying |
| Attention check | a "please choose …" item was answered differently |
| Skipped items | at least one item skipped |

The first two are the published exclusion rules used by the authors of the D scales.

### Impact on others

`lib/impact/patterns.ts` maps scales to four patterns of behaviour and says which end of each
scale goes with the pattern. It works on constructs, not on questionnaires, so the SD3 and the
SD4 can both supply "machiavellianism". The page shows each scale on its own. There is no pattern
score and no total. [instrument-research.md](instrument-research.md) explains the choice of scales.

### Growth program

`lib/growth/modules.ts` lists the modules and exercises. The words, sources and warnings live in
`content/en-GB/growth.ts`. `lib/growth/actions.ts` holds pure functions that turn one saved document
into the next, so saving, editing and deleting can be tested without a browser. Finished exercises,
journal entries, experiments and check-ins are part of the browser document described below.
Unfinished text is kept there too, by form, until the person saves or clears it.

## 5. Browser data

One versioned document per mode, validated with zod on every read:

```
mirror:live   { consent, settings, drafts, results, growth, rounds }
mirror:demo   the same shape, never mixed with live data
```

- Storage is `localStorage` by default. A person can choose "forget when I close this
  tab", which uses `sessionStorage`.
- Export is one JSON file. Import accepts that file and replaces what is there. This is how
  data moves between devices, which is why there are no accounts (`lib/store/transfer.ts`).
- Delete removes both documents, the agreement included. It asks the server to delete an open 360°
  round first. If the server can't be reached, nothing is deleted, because the only key to the
  round is in the document. The page then offers to try again or to delete only what's here.
- Nothing is written before someone agrees to it. The one exception is the country for helplines,
  which then lasts until the tab closes.
- When the browser refuses to save, or can't read an older document, every page says so
  (`components/privacy/data-notices.tsx`).
- Parts added after the first version have a default, so older documents still open.
- A document that fails validation is set aside, not silently dropped, and the person is
  offered a download of it.

### Demo mode

`/demo` fills `mirror:demo` with sample data (`content/en-GB/demo.ts`), dated back from today, and
switches the tab to it. From then on every page shows demo questionnaires and sample data, under a bar
that leads out. The demo always stays in `sessionStorage`, whatever someone chose for their own data.
The live gate applies in both directions: a demo questionnaire can't run in a real visit, and a real
one can't run in the demo.

### When something doesn't work

| What | What people see |
| --- | --- |
| A page breaks | `app/error.tsx`: try again, or go to the home page. The header with "Get support" stays. |
| Everything breaks | `app/global-error.tsx`: the same, plus emergency number and helplines, without the header. |
| No page at that address | `app/not-found.tsx` |
| No JavaScript | `components/layout/no-script.tsx` on pages that need it |
| The next page is slow | `components/layout/page-progress.tsx`: a bar after 0.3 seconds |

There is no `loading.tsx` for the whole app. Next.js swaps such a page for the real one with a script,
and the support page has to work without.

## 6. 360° mirror

```
owner's browser                     server                         observer's browser
create round ─────────────────────► Round: two hashes, end date
  ◄── owner key, link key, last day
/rate#<link key> ─────────────── by chat or email ───────────────► answers 20 statements,
                                    Answer: five totals, hash ◄──── scores them itself
                                      code to take them back ─────►
close round (3 to 5 answers) ─────► averages, answers deleted
  ◄── averages, saved here
delete round ─────────────────────► nothing left
compares with the own scores
```

| Request | Key in the header | What it does |
| --- | --- | --- |
| `POST /api/round` | none | starts a round |
| `GET /api/round` | owner | how many have answered, and the averages once it's closed |
| `POST /api/round/close` | owner | closes the round and returns the averages |
| `DELETE /api/round` | owner | deletes the round with everything in it |
| `GET /api/round/invitation` | link | open, full or ended |
| `POST /api/round/answers` | link | adds five totals and returns the code |
| `DELETE /api/round/answers` | code | takes the answers back |

- **Form.** Observers answer the statements of `ipip-impact` with "I" changed to "This person"
  (`observerText` in the data file). Scales, keys and the scoring function are the same.
- **Keys.** The link carries its key behind the "#", which browsers never send, so it stays out of
  server logs and link previews. Requests carry keys in the `Authorization` header. The database
  holds SHA-256 hashes only. The owner's key exists in one browser.
- **Closing.** Averages appear once, after the owner closes the round, and closing needs at least
  three answers. Otherwise an owner could look at three answers, wait for a fourth and work out what
  the fourth person said. Closing, averaging and deleting the answers happen in one transaction.
  Asking again returns the same averages, in case the first reply got lost.
- **Counting.** One conditional update counts an answer and checks the limit of five, so a sixth
  can't slip in when two arrive at the same moment. The tests try it.
- **Comparison.** It's made in the owner's browser. A gap counts when the others' average lies
  outside the 95% range of the own score. The own result is the last one from before the round was
  closed, because later answers may be shaped by what others said.
- **End.** A round is deleted after 30 days. The app cleans up once an hour while it's in use, and
  `npm run db:purge` does it from a scheduler.
- **Wording changes.** A round remembers the version of the statements (`ipip-impact@1.0.0`). When
  that changes, open rounds take no more answers, so old and new wording never share an average.

There are two Prisma schemas, because a schema is tied to one kind of database. `prisma.config.ts`
picks one by the address in `DATABASE_URL`, and a test compares the two. The generated client
belongs to one of them, so run `npm run build` after switching.

## 7. Safety

- Consent and a plain-language disclaimer come before any questionnaire.
- Support is one tap away on every page, and its page works without scripts.
- Helplines live in `data/support/regions.json`: contacts by country, each with its needs, hours,
  sources and the day it was checked. `default` sets the country a new visitor sees. A broken file
  stops the build.
- Three triggers bring support forward: weekly check-in answers, a small on-device phrase
  check on everything people write, and strong agreement with items about enjoying others' suffering.
- Triggers show phone numbers. They never block, score, store text elsewhere or notify anyone.
- The phrase check is a list of patterns in `content/en-GB/support-phrases.ts`, next to the text
  box it belongs to. A new language needs its own list. Without one, nothing is checked.
- Support pages have a button that leaves at once. Shift three times does the same.

## 8. Security

- Security headers and a content security policy that only allows this origin.
- API input is validated with zod and limited to 2,000 bytes. Requests from other websites are
  turned away.
- Requests are counted in memory: 10 new rounds and 40 answers an hour from one address, 60 reads a
  minute, and an upper limit for everyone together. Addresses are hashed with a random salt that
  changes with every start, and forgotten when the window ends. Each server process counts for
  itself.
- The address comes from the last entry of `X-Forwarded-For`, which the proxy in front of the app
  adds. Behind two proxies all visitors look like one, so the limits have to be handled there.
- Keys are 256-bit random values, codes 80-bit. Only SHA-256 hashes are stored.
- A failed request logs the kind of error and nothing from the request.
- No analytics, no third-party scripts, no fonts or images from other hosts.
- Secrets only come from environment variables. `.env` is git-ignored.
- `src/proxy.ts` asks for `SITE_PASSWORD` before every page, prefetched data included. The API of the
  360° mirror is left out, because it needs the `Authorization` header for its own keys.

## 9. Testing

| Layer | What is covered |
| --- | --- |
| Unit | scoring against hand-calculated examples for every instrument, norms, quality flags, change over time, store migrations, safety checks, aggregation |
| Integration | API routes against a real SQLite database, and against PostgreSQL when `TEST_DATABASE_URL` is set |
| End to end | consent gate, taking a questionnaire, results, history, growth, export, delete, 360° round, demo mode, keyboard-only use |
| Accessibility | axe on every page, in light and dark themes, at phone and desktop widths |

## 10. Adding things

- **A questionnaire:** add a JSON file, run `npm test`. The schema test lists what is missing.
- **An exercise:** add it to `lib/growth/modules.ts` and `content/en-GB/growth.ts`. The tests ask for
  a source and check the ids.
- **Checked wording:** `npm run verify:items -- <id> paper.txt` compares a questionnaire with the
  text of its paper.
- **A source:** add it to `data/references.json` and run `npm run docs:citations`.
- **A language:** add `messages/<locale>.json` and `src/content/<locale>/`. Item text must come
  from a published, validated translation. It must never be machine-translated.
- **A region:** add an entry to `data/support/regions.json` with sources and a check date.
