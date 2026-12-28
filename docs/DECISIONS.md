# Decisions

Each entry gives the choice, what else was considered, and why. The brief asked for the safest
reasonable default whenever something was unclear.

## Data and privacy

### 1. No accounts, and no self-assessment data on the server
- **Considered:** accounts with a database; an optional sync service; browser only.
- **Chosen:** browser only. An export file moves data between devices.
- **Why:** answers about dark traits are sensitive. Data that is never collected can't leak, be
  requested or be sold. The database exists only for the 360° mirror.

### 2. Answers are thrown away once scored
- **Considered:** keeping item answers so old results could be rescored.
- **Chosen:** keep scale scores, quality flags, version and date.
- **Why:** a saved "agree" next to "I would like to make some people suffer" could hurt someone
  if another person opened the browser. The scores are enough for every feature.

### 3. The person chooses how long data stays
- **Considered:** always `localStorage`; always `sessionStorage`.
- **Chosen:** a choice on the consent screen, "until I delete them" (default) or "until I close
  this tab".
- **Why:** history needs lasting storage, but a shared computer needs the opposite.

### 4. Damaged saved data is set aside, not dropped
- **Chosen:** a document that fails validation is kept under a second key and offered as a
  download.
- **Why:** losing someone's history silently is worse than showing an awkward message.

## Questionnaires

### 5. Only text from a published source counts as verified
- **Considered:** typing well-known items from memory; using npm or PyPI packages.
- **Chosen:** item text copied from open-access papers and supplements, with the source named in
  each file. Anything unconfirmed becomes `ITEM_TEXT_REQUIRED`.
- **Why:** the brief forbids reproducing items from memory, and community packages are not a
  primary source.

### 6. D35 ships blocked
- **Considered:** leaving it out; guessing the last two items.
- **Chosen:** include the 33 confirmed items with two placeholders. It is listed as unavailable
  and can't run.
- **Why:** the structure is ready the moment someone fills in the two items, and nobody can take
  an incomplete version by accident.

### 7. SD3 averages were recomputed
- **Considered:** using the published summary row; using one single sample.
- **Chosen:** pooled mean and standard deviation from the 13 samples in the same table.
- **Why:** the summary row divides two of the three scales by 591 people who never answered
  them. The recomputed narcissism value matches the published one exactly, which confirms the
  method. The samples are in `data/norm-sources/sd3-samples.json`.

### 8. The lowest published reliability sets the error band
- **Considered:** the average of the published range.
- **Chosen:** the lowest value for the SD3.
- **Why:** a band that is slightly too wide is safer than one that promises too much.

### 9. Levels are one standard deviation either side of the average
- **Considered:** clinical cut-offs; quintiles; percentile bands.
- **Chosen:** lower, typical and higher at ±1 SD, always with the error band. If the band crosses
  a boundary, the result says so.
- **Why:** none of these questionnaires has a validated cut-off. One standard deviation is a
  common reading aid, and the page says that is all it is.

### 10. A scale with a skipped statement isn't scored
- **Considered:** averaging the remaining items; filling in the person's average.
- **Chosen:** no score, with a clear message.
- **Why:** none of the sources gives a rule for missing answers, and inventing scoring is off
  the table. Skipping stays allowed because some statements are uncomfortable.

### 11. Attention checks are open about what they are
- **Considered:** hidden trick items.
- **Chosen:** "please choose 2" prompts, announced before the questionnaire and never scored.
- **Why:** trick items would sit badly in a tool about honesty, and they add doubt about what is
  part of the published scale.

### 12. Own wording where no source gave the instructions
- **Chosen:** SD4 and IPIP instructions are ours and marked `own-wording` in the data file.
- **Why:** we found the items but not the official instruction sentence.

## Words and tone

### 13. Everyday titles first, research terms second
- **Considered:** using "narcissism" and "psychopathy" as headings.
- **Chosen:** "Self-regard. Researchers call this narcissism."
- **Why:** the research words are easily read as labels or diagnoses. Hiding them would be
  dishonest, so they come second.

### 14. British English
- **Chosen:** locale `en-GB`, with UK dates and support lines as the default.
- **Why:** the brief sets the UK as the default region.

## Technology

### 15. Pinned versions
- **TypeScript 6.0** rather than 7, because `typescript-eslint` requires a version below 6.1.
- **ESLint 9** rather than 10, because the React, import and accessibility plugins don't support
  10 yet.
- **Prisma 7.10** for every Prisma package, because the newest `prisma` command-line tool has no
  matching client release.
- **Playwright 1.63** to match the browser used while building.

### 16. A strict content security policy, so pages render on request
- **Considered:** static pages with `unsafe-inline` scripts.
- **Chosen:** a fresh nonce per request, set in `src/proxy.ts`.
- **Why:** scores and journal entries sit in browser storage, so a script injection would be
  serious. The cost is that pages can't be served from a static cache.

### 17. Atkinson Hyperlegible Next, served from this site
- **Considered:** system fonts; Google Fonts.
- **Chosen:** a typeface designed for low vision, bundled from npm under the SIL Open Font
  Licence.
- **Why:** reading comfort matters here, and a font request to another company would reveal the
  visit.

### 18. The score chart is plain HTML, the rest is Recharts
- **Considered:** Recharts for every chart.
- **Chosen:** one score with its band is drawn with positioned elements. The overview, history
  and comparison charts use Recharts.
- **Why:** the single-score chart appears many times per page, needs no axes and must print and
  scale cleanly.

## Results and sources

### 19. Results and history share one page
- **Considered:** a separate history page.
- **Chosen:** `/results` lists every result by questionnaire, with the trend below it.
- **Why:** both answer "what have I got?", and one page is easier to find.

### 20. Differences are judged against measurement error
- **Considered:** showing the difference and leaving the reading to the person.
- **Chosen:** a difference counts as a change only when it beats 1.96 × √2 × SD × √(1 −
  reliability), after Jacobson and Truax (1991). Without published norms the page says it can't
  tell. Results from different versions of a questionnaire are never compared.
- **Why:** people read meaning into any movement. Most small movements are noise.

### 21. The overview uses one shared axis
- **Considered:** raw scores for every questionnaire.
- **Chosen:** "how many in 100 people scored lower" when every scale has norms, raw scores when
  one doesn't.
- **Why:** averages differ a lot between scales, so raw bars side by side would mislead.

### 22. Everyday descriptions are ours, findings are cited
- **Chosen:** the texts for lower, typical and higher scores follow what a scale's statements ask
  about. Research findings are kept apart from them, each with a source. The Methods page says so.
- **Why:** nobody has published plain-language texts for these scales. Mixing our wording with
  cited findings would lend it authority it doesn't have.

### 23. Each source says how closely we read it
- **Considered:** citing every source in the same way.
- **Chosen:** four levels, from "full text" to "only seen quoted in search results", shown on the
  Methods page.
- **Why:** many journals weren't reachable while building. A citation shouldn't suggest a reading
  that didn't happen.

### 24. Speed and same-answer checks apply to every questionnaire
- **Chosen:** under 3 seconds per statement, or one identical answer throughout, gives a note.
- **Why:** the authors of the Dark Factor scales publish these rules. The other scales have none,
  and the same thinking applies. The notes never change a score.

## Impact on others

### 25. Three openly licensed questionnaires carry this module
- **Considered:** the IRI, aggression questionnaires, emotional abuse measures, an entitlement
  scale. All are listed with reasons in [instrument-research.md](instrument-research.md).
- **Chosen:** the Agreeableness facets of the IPIP-NEO-120, the MEOS-SF and the Empathy Components
  Questionnaire.
- **Why:** their items, scoring and averages can be read in full, and their licences clearly allow
  use in an app. Most better-known scales fail on one of those.

### 26. No questionnaire about committing abuse
- **Considered:** the Multidimensional Measure of Emotional Abuse and the Conflict Tactics Scales.
- **Chosen:** none. The page and three MEOS-SF answers lead to support services instead.
- **Why:** besides licences, a score for "how abusive you are" could falsely reassure someone, be
  used against them, or put a partner at risk on a shared computer.

### 27. Four patterns, never scored
- **Considered:** a score for each pattern; ranking them; one overall number.
- **Chosen:** each pattern shows the matching scales one by one, with a phrase such as "may go with
  this pattern". The patterns keep a fixed order. The page says the grouping is ours and untested.
- **Why:** no published questionnaire covers these four patterns, and an untested total would be
  the "toxicity score" the brief rules out.

### 28. The newest score counts, unless only an older one has a comparison
- **Considered:** always the newest; asking the person.
- **Chosen:** when two questionnaires measure the same trait, the newest result wins. A result with
  published averages beats a newer one without.
- **Why:** a score without a comparison can't say anything about a pattern.

### 29. British students are the main comparison for the MEOS-SF
- **Considered:** the larger Canadian group; pooling both.
- **Chosen:** 226 UK students first, 394 Canadian students as a second group.
- **Why:** the averages differ by more than half a standard deviation on one scale, so pooling
  would describe nobody. The UK is this app's default region.

### 30. Empathy averages worked out from the authors' open data
- **Considered:** showing separate averages for women and men, as the article prints them.
- **Chosen:** one average for all 211 people, computed from the published data file. A test pools
  the printed averages and checks that they agree.
- **Why:** the app doesn't ask for anyone's sex and doesn't need to know it.

### 31. Added-up scores stay whole numbers
- **Chosen:** scales that add up answers show whole numbers, and their axes mark the points of the
  answer scale. Scales that average answers show one decimal.
- **Why:** it matches how each questionnaire's authors report it.

### 32. Support prompts look calm
- **Considered:** the warning colour.
- **Chosen:** the same green as other notes, a sentence about the answer, and one link.
- **Why:** a warning colour next to a painful answer reads as a verdict.
