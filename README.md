# Mirror

A private web app for adults who want to look honestly at how they treat other people.

- **Questionnaires** about dark traits, empathy and everyday behaviour, all from published research
- **Impact on others:** your scores next to four patterns of behaviour, with questions about real
  moments
- **Growth:** 18 short exercises with their sources, a weekly check-in, a journal and experiments
- **360° mirror:** three to five people rate how you treat others, and you compare their average
  with your own answers

Answers are scored in the browser and stay there. There are no accounts, no cookies and no trackers.
Only the 360° mirror stores anything on a server, and only until a round ends.

Mirror is for reflection and education. It doesn't diagnose anything and it doesn't replace
professional help. **Before you let other people use it, read
[what still needs checking](#before-other-people-use-it).**

## Run it

You need [Node.js](https://nodejs.org) 24, or 22 from 22.12 on.

```bash
npm ci
cp .env.example .env
npm run db:migrate
npm run build
npm run start
```

Then open <http://localhost:3000> in Chrome or Edge 111, Safari 16.4, Firefox 128, or anything
newer. To work on the code, run `npm run dev` instead of the last two commands.

### Look around with made-up data

Open <http://localhost:3000/demo> and choose "Start the demo". You get results over three months, a
journal, check-ins and a finished 360° round. The demo questionnaires are obviously fake. Sample data
lives in that one tab and never mixes with your own.

To see a real 360° round without asking anyone, take "How you treat people", create a link on the
360° page, and let three made-up people answer it:

```bash
npm run db:seed -- "http://localhost:3000/rate#…"
```

Then reload the page and close the round. The command only talks to an app on your own computer.

## Settings

They go in `.env`, which git ignores.

| Setting | What it's for | Without it |
| --- | --- | --- |
| `DATABASE_URL` | Database for the 360° mirror: `file:./data.db` or `postgresql://…` | The 360° mirror is switched off. Everything else works. |
| `OPERATOR_NAME`, `OPERATOR_EMAIL` | Who is responsible for people's data. Shown on the privacy page. | The page says that nobody has been named yet. |
| `SITE_PASSWORD` | Everyone needs it to open the site. At least 12 characters. | The site is open. On Vercel it stays shut. |
| `SITE_PUBLIC` | `yes` opens the site to everyone on Vercel when there's no password. | On Vercel the site stays shut. |

Phone numbers for support are in `data/support/regions.json`. Its `default` is the country a new
visitor sees first, and it's set to the United Kingdom.

Next.js and Prisma report usage to their makers when you run their commands. Set
`NEXT_TELEMETRY_DISABLED=1` and `CHECKPOINT_DISABLE=1` in your shell to stop that. It never concerns
the people who visit the app.

## Tests

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium   # only once
npm run e2e
```

`npm run e2e` builds the app, starts it on port 3100 with its own database file and tests it in a
desktop and a phone browser. If an app already answers on that port, the tests use that one. Choose
another port with `E2E_PORT`.

To run the database tests on PostgreSQL, point both commands at an empty database that you can throw
away. The tests delete the rounds in it.

```bash
export DATABASE_URL=postgresql://… TEST_DATABASE_URL=postgresql://…
npm run db:migrate && npx prisma generate
npm test
npm run e2e -- round
```

The database code is generated for one kind of database. After switching between SQLite and
PostgreSQL, run `npm run build` again.

## Run it for other people

1. Set `OPERATOR_NAME` and `OPERATOR_EMAIL`. For the 360° mirror, set `DATABASE_URL` to a PostgreSQL
   database. SQLite is fine for a single small server.
2. Build and start it:

   ```bash
   npm ci --include=dev
   npm run db:migrate
   npm run build
   npm run start
   ```

3. Put a web server with HTTPS in front. It has to add the visitor's address to the end of
   `X-Forwarded-For`, as nginx, Caddy and most hosts do. Mirror uses the last entry to limit how
   often one address can ask, so there should be exactly one such server.
4. Switch off access logs or keep them for a few days only. They hold internet addresses and show who
   opened which questionnaire.
5. Run `npm run db:purge` once a day. It deletes 360° rounds that are over. The app does this itself,
   but only while someone uses it.
6. Leave the 360° database out of your backups, or keep them for less than 30 days. The privacy page
   promises that a round is gone after 30 days, and there's nothing in it worth restoring.

Mirror sends no error reports anywhere. Problems on the server appear in its log. Problems in
someone's browser reach you only if they tell you.

### A private test version on Vercel

1. On [vercel.com/new](https://vercel.com/new), import this repository. Leave the build settings as
   they are.
2. Add `SITE_PASSWORD` (at least 12 characters), `OPERATOR_NAME` and `OPERATOR_EMAIL` as environment
   variables. Leave `DATABASE_URL` out. Only the 360° mirror needs it.
3. Deploy. The browser asks for a user name and a password. The user name can be anything.

Without `SITE_PASSWORD` the site stays shut on Vercel, so a forgotten setting can't open it to
everyone. To open it for good, remove `SITE_PASSWORD`, set `SITE_PUBLIC` to `yes` and deploy again.
Pages are served from London (`vercel.json`). The password doesn't cover the program files of the
pages, the icon and the API of the 360° mirror, which has its own keys.

### Before other people use it

- [Final report](docs/FINAL_REPORT.md): what you have to check by hand, above all item wording and
  licences
- [Ethics](docs/ETHICS.md#before-real-people-use-it): who should read and test it first
- [Known issues](docs/KNOWN_ISSUES.md)

## Questionnaires

Each one is a file in `data/instruments/` with its wording, scoring, averages, sources and licence.

| File | Questionnaire | Statements | Compared with others | Licence |
| --- | --- | --- | --- | --- |
| `d16` | Dark Factor, short form | 16 | yes | Non-commercial only |
| `d35` | Dark Factor, medium form | 35 | locked | Non-commercial only |
| `d70` | Dark Factor, full form | 70 | no published averages found | Non-commercial only |
| `sd3` | Short Dark Triad | 27 | yes | Unclear, ask before launch |
| `sd4` | Short Dark Tetrad | 28 | yes | Free to use, check before launch |
| `ipip-impact` | How you treat people (IPIP facets) | 20 | yes | Public domain |
| `meos-sf` | How you handle other people's feelings | 30 | yes | CC BY 4.0 |
| `ecq` | Empathy | 27 | yes | CC BY 4.0 |
| `mini-ipip` | Big Five, short form | 20 | yes | Public domain |

A questionnaire only runs when every statement has confirmed wording, a citation and a licence note.
Placeholders lock it.

### Check the wording against a paper

```bash
pdftotext -layout paper.pdf paper.txt
npm run verify:items -- sd4 paper.txt
```

This lists every statement that isn't in the paper word for word, and prints the scoring key so you
can compare it.

### Close a questionnaire

If a licence isn't settled yet, close that questionnaire and launch with the others. In its file,
set `licence.status` to `no-permission` and say why in `licence.note`, because visitors can read
that. Then build the app again. Results that people already have stay readable. Some tests expect
the questionnaire to be open, so change those.

### Unlock the medium Dark Factor form

Two of its 35 statements are missing, because we couldn't confirm which ones they are. Both are
scored in reverse, and both are among the 70 of the full form.

1. Get the official list from the authors of the scale.
2. In `data/instruments/d35.json`, replace both `ITEM_TEXT_REQUIRED` entries with the exact wording
   from `d70.json`.
3. Set `itemTextSource.status` to `verified`, and update the sources and the summary next to it.
4. Run `npm test`. The tests that expect this form to be locked now fail, so change those.

## Documentation

| Document | What's in it |
| --- | --- |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | How the app is built, and how to add things |
| [DECISIONS](docs/DECISIONS.md) | Every choice, with the options and the reasons |
| [instrument-research](docs/instrument-research.md) | Which questionnaires we looked at for impact on others |
| [CITATIONS](docs/CITATIONS.md) | Every source, and how much of it we read. Made by `npm run docs:citations`. |
| [ETHICS](docs/ETHICS.md) | What could go wrong for people, and what we do about it |
| [KNOWN_ISSUES](docs/KNOWN_ISSUES.md) | What doesn't work or isn't certain |
| [FINAL_REPORT](docs/FINAL_REPORT.md) | What was built and what you have to check |
