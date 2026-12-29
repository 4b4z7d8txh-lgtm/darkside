# Final report

29 December 2026

Mirror is finished. All eight milestones are built, and every point on the final checklist passes.
You can run it now and look around with the made-up data at `/demo`.

**Don't open it to other people yet.** Two licences aren't settled, some wording has to be compared
with the original articles, and no professional has read the texts. The next section lists what only
a person can do.

## What you have to check

### 1. Licences

| Questionnaire | What we found | What to do |
| --- | --- | --- |
| Short Dark Triad (SD3) | **Unclear.** We found nothing that allows public use. | Ask the authors or the publisher, Sage. You can [close it](../README.md#close-a-questionnaire) until they answer. |
| Dark Factor (D16, D35, D70) | **Only for non-commercial, scientific or educational use**, according to a search excerpt of the authors' site. | Ask the authors, through darkfactor.org, whether a free app like this counts. Don't earn money with it before they agree. |
| Short Dark Tetrad (SD4) | Free to use without asking, according to a search excerpt of the first author's university page. | Open the page and keep a copy. |
| How you handle other people's feelings (MEOS-SF), Empathy (ECQ) | CC BY 4.0, as printed in both articles. | Nothing. Keep the credits on the Methods page. |
| How you treat people, Big Five (IPIP) | Public domain. | Nothing. |

The code of Mirror has no licence yet either, so nobody else may reuse it. That's for you to decide.

### 2. Wording and scoring

A script copied all 271 statements from published papers. None is made up or written from memory.
Some come from a later article that reprints them, because we couldn't open the original.

| Questionnaire | Where our wording comes from | Compare it with |
| --- | --- | --- |
| SD4 | **One** study from 2026 that reprints all 28 statements | [Paulhus et al., 2021](https://doi.org/10.1027/1015-5759/a000602) |
| SD3 | A study from 2021 that reprints all 27. Two others agree. | [Jones & Paulhus, 2014](https://doi.org/10.1177/1073191113514105) |
| How you treat people | Two open articles. We worked out from data and meaning which statements count in reverse. | The official key on ipip.ori.org |
| Big Five | An open article with the scoring key | The official key on ipip.ori.org |
| D16 and D70 | The authors' own list, in an article from 2025 | [Moshagen et al., 2020](https://doi.org/10.1037/pas0000778) |
| D35 | 33 of 35 statements, so it stays locked | The official list, from the authors |
| MEOS-SF | The authors' own article. Its answer scale comes from a later study. | The authors, for the answer scale |
| ECQ | The authors' own questionnaire and key | Nothing |

`npm run verify:items -- sd4 paper.txt` compares every statement with the text of a paper and prints
the scoring key. [How to use it](../README.md#check-the-wording-against-a-paper)

Some words are ours, because no source had them: the instructions above SD4, MEOS-SF, ECQ and both
IPIP questionnaires, the statements for observers in the 360° mirror, and every explanation of what
a score means.

### 3. Averages we worked out ourselves

- **SD3:** the published summary divides two of the three scales by 591 people who never took them.
  We recalculated from the 13 samples in the same table.
- **Empathy:** the article gives separate averages for women and men. We worked out one for everyone
  from the data that the authors published.

Ask someone who knows statistics to look at both. The numbers are in `data/norm-sources/`.

### 4. Phone numbers

Every number and opening time in `data/support/regions.json` comes from search results that quoted
official pages. Call each one or check its website before you launch, and again every six months.

### 5. People who should see it first

[Ethics](ETHICS.md#before-real-people-use-it) lists six steps. Above all, ask a clinical
psychologist, an organisation that works with domestic abuse, and someone who knows data protection
law. Then put your name and email address in `.env`, so that the privacy page says who is
responsible.

### 6. Sources we only saw in search results

That's 52 of 106. [CITATIONS.md](CITATIONS.md) marks each one.

If you use Claude Code for points 1 and 2, allow `ipip.ori.org`, `darkfactor.org` and
`www2.psych.ubc.ca` in the network settings of its environment. They were blocked during this build.

## What was built

- **Questionnaires:** nine, and eight of them can be taken. Each is one data file with its wording,
  scoring, averages, sources and licence.
- **Results:** a likely range around every score, a percentile only where published averages exist,
  and everyday descriptions at three levels. There are bars, a radar and a table, a history that
  tells change from chance, and a page with all methods and sources.
- **Impact on others:** four patterns of behaviour next to the matching scales, with questions about
  real moments.
- **Growth:** 18 short exercises in six modules, each with its sources. There's also a weekly
  check-in, a journal, experiments, and a page about professional help.
- **360° mirror:** three to five people rate how you treat others. You see their averages once, and
  then their answers are deleted.
- **Privacy:** no accounts, cookies or trackers. Everything about you stays in your browser. You can
  download it, load it again or delete it with one button.
- **Safety:** terms before the first questionnaire, helplines for six countries, a support note when
  answers or words are worrying, and a button to leave quickly.
- **Demo mode:** sample data and obviously fake statements, kept apart from real visits.

## Checklist

| Point | Result | How we checked |
| --- | --- | --- |
| All tests pass, lint and typecheck are clean | Passed | 498 unit tests, and 203 browser tests in a desktop and a phone window |
| Builds and runs from the README alone | Passed | A fresh copy of the repository and nothing but the commands in the README, with SQLite and with PostgreSQL 16 |
| No placeholder text in live mode | Passed | Tests, and a search through every page and script of the built app |
| Citation, licence note and tested scoring for every questionnaire | Passed | Hand-calculated examples for each one. A test fails if a citation or licence note is missing. |
| Terms, support and privacy controls work | Passed | Browser tests for each |
| Accessibility | Passed | An automatic check of every page in light and dark, on a phone and a desktop, and tests that only use the keyboard. Nobody has tried it with a screen reader yet. |
| Other browsers | Passed | The main paths and all 47 pages in Firefox 162 and in WebKit 2.52, the engine behind Safari |

## Decisions that shape the app

[DECISIONS.md](DECISIONS.md) has all 77, with the options and the reasons. These matter most:

- **Answers never leave the browser** (1, 2). There are no accounts, and single answers are thrown
  away once they're scored.
- **Only published wording counts** (5, 6). That's why the medium Dark Factor form is locked.
- **No number for how "toxic" someone is** (27). Published scales can't support one, so the patterns
  show each scale on its own.
- **No questionnaire about committing abuse** (26). A low score could wrongly reassure someone, and
  a high one could be used against them. Those answers lead to helplines.
- **Lower, typical and higher** (9) are one standard deviation either side of the average. None of
  the questionnaires has a tested cut-off.
- **Observers only rate behaviour they can see** (54). Asking friends about someone's "dark side"
  would invite the labels that the app avoids.
- **The 360° mirror shows averages once** (57). Two averages with one answer in between would give
  that answer away.
- **A note with phone numbers reacts to what people write** (48, 74). The check runs in the browser,
  and nothing about it is saved or sent.
- **No streaks or points** (34). Nothing counts missed weeks.

## Known issues

[KNOWN_ISSUES.md](KNOWN_ISSUES.md) has the full list. The ones you'll notice first:

- The medium Dark Factor form is locked, and the full form has no comparison.
- Safari clears saved data after a week without a visit. The app warns people about it.
- Whoever starts a 360° round can find out what one person said by filling in the form themselves.
  The form warns observers.
- Nobody has tried Mirror on a real phone or with a screen reader.
