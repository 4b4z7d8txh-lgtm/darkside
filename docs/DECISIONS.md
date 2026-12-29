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

## Growth program

### 33. Six modules of three exercises, in any order
- **Considered:** a fixed course over several weeks; a large library of exercises.
- **Chosen:** eighteen short exercises in six modules. Nothing is locked and nothing expires.
- **Why:** a review of empathy training found no part that clearly works better than another, so a
  fixed order would claim knowledge nobody has. Eighteen is few enough to look through.

### 34. No streaks, points or levels
- **Considered:** streaks, badges, a weekly target.
- **Chosen:** a round window with one pane per exercise. Panes fill once and stay filled. The page
  says when the last check-in was and never counts missed weeks.
- **Why:** the brief rules out streak shaming, and people who come back after a hard month
  shouldn't meet a reproach.

### 35. Our own steps, with the evidence next to them
- **Considered:** copying exercises from published manuals.
- **Chosen:** the steps are our wording of well-known techniques. Every module and exercise cites
  research, and every module says what that research can't promise.
- **Why:** manuals are copyrighted, and most studies tested group courses of several hours. Saying
  "evidence-based" without that would oversell a web page.

### 36. No advice to name the feeling first
- **Considered:** starting the emotion exercises with "name what you feel".
- **Chosen:** go straight to looking at the event again.
- **Why:** in two experiments, naming a feeling first made it harder to see things differently
  (Nook et al., 2021).

### 37. One disputed study left out
- **Considered:** citing Huang et al. (2017) on asking more questions.
- **Chosen:** the listening exercise rests on Weger et al. (2014) and Kluger et al. (2024).
- **Why:** the analysis in Huang et al. is disputed, and other work by one co-author is under
  question.

### 38. Suggestions from scores are marked as ours
- **Considered:** no suggestions; a full plan per result.
- **Chosen:** at most one exercise per pattern, shown when a score may go with that pattern, with
  a note that the match hasn't been tested.
- **Why:** eighteen exercises need a starting point, but no study links these scores to exercises.

### 39. Plans and experiments are one tool
- **Considered:** separate lists for if–then plans and behavioural experiments.
- **Chosen:** one form: situation, action, what I expect. Later: what happened and how it compared.
- **Why:** both start from the same sentence, and two lists would leave people wondering which one
  to use.

### 40. Our check-in questions are labelled and kept apart
- **Considered:** a validated wellbeing scale every week.
- **Chosen:** six questions of our own about habits, labelled "Experimental, unvalidated". They
  never appear next to questionnaire results. "No occasion" is an answer, separate from "not at all".
- **Why:** the questions are about practising the exercises, which no published scale covers. A
  weekly mood score would invite people to watch numbers and could be mistaken for screening.

### 41. How someone is doing isn't saved
- **Considered:** keeping the answer to follow it over time.
- **Chosen:** it opens a way to support and is forgotten when the page closes. The page says so.
- **Why:** it's the most sensitive answer on the page, and the app doesn't need it.

### 42. Reminders come from the person's own calendar
- **Considered:** e-mail; browser notifications.
- **Chosen:** a calendar file with a weekly event called "Weekly check-in", made in the browser.
- **Why:** e-mail needs an address, and notifications can appear on a shared screen. The event
  doesn't name the app, because other people may see the calendar.

### 43. Text is kept while someone types
- **Considered:** saving only on a button press.
- **Chosen:** unfinished text stays in this browser until it's saved or cleared. The consent text
  covers it. Reading exercises needs no consent; writing does.
- **Why:** losing a page of honest writing to a closed tab would be a bad reason to stop.

### 44. A no-contact warning on everything about apologies
- **Chosen:** the module and both exercises that lead to contact start with when to leave the
  other person alone, and say that an apology doesn't make a partner safe.
- **Why:** an apology can be used to get back to someone who left for their own safety.

### 45. Direct dependencies kept few, routes typed
- **Considered:** a form library, a date library, a state library.
- **Chosen:** none of them. Next.js checks links at build time (`typedRoutes`), and its option to
  write files for coding agents is off.
- **Why:** the platform covers what the app needs, and each package is one more thing to trust with
  sensitive data.

## Privacy and safety

### 46. Helplines in one data file, by country
- **Considered:** numbers in the texts; detecting the country from the IP address or the language.
- **Chosen:** `data/support/regions.json` with seven countries and "Another country". The UK is
  the default, and people can change it on the support page.
- **Why:** numbers change, so they need one place, a source and a check date. Guessing a country
  can be wrong exactly when it matters.

### 47. Numbers in the note itself
- **Considered:** a link to the support page only.
- **Chosen:** notes show names and numbers. With several topics at once, only the best fit for each.
- **Why:** one tap less for someone in a bad moment, without burying them in a list.

### 48. A small phrase check, in the browser
- **Considered:** no check; a language model; a server check.
- **Chosen:** a list of patterns for despair, self-harm, being hurt and hurting others, with tests for
  sentences it must and mustn't react to. The note says why it appeared and can be hidden. When in
  doubt, it appears.
- **Why:** the brief asks for resources when text suggests distress or abuse. Private writing must
  not leave the browser, and people should understand what happened.

### 49. A quick way out
- **Considered:** Escape as the shortcut; no shortcut.
- **Chosen:** a button on support pages that opens the BBC weather forecast, and Shift three times.
  The page says that the browser history stays.
- **Why:** GOV.UK tested this pattern. Escape gets in the way of screen readers. Pretending to
  clear the history would be dangerous.

### 50. One file to export, one click to delete
- **Considered:** merging an imported file with what is there; several formats.
- **Chosen:** one JSON file with everything. Import replaces, after a question. Delete removes real
  and demo data, settings and the agreement, after a question.
- **Why:** merging can double or lose entries in ways nobody can check. Taking back the agreement
  and deleting everything are the same act here.

### 51. No password on the saved data
- **Considered:** encrypting the journal with a passphrase.
- **Chosen:** no encryption. The terms, the journal and the privacy page say that anyone who uses
  the browser can read it. "Until I close this tab" is offered.
- **Why:** a forgotten passphrase would destroy the journal, and a password box suggests more
  protection than a web page can give against someone who controls the device.

### 52. Accessibility checks on every page
- **Chosen:** browser tests run the axe rules for WCAG 2.2 A and AA on every page and on open
  dialogs, menus and error states. They check colours in both themes, a 320 pixel wide screen,
  wider text spacing, and a full questionnaire with the keyboard only.
- **Why:** these checks catch regressions, but only people can say whether the app is pleasant to
  use with a screen reader. That is in ETHICS.md as a step before launch.

## 360° mirror

### 53. Observers answer the same statements
- **Considered:** a separate questionnaire for observers; statements of our own.
- **Chosen:** the 20 IPIP statements about how someone treats people, with "I" changed to "This
  person" by one fixed rule. Same scales, same keys, same scoring.
- **Why:** a gap only means something when both sides answer the same question. Simms et al. (2010)
  describe this as the usual way to build an observer form. Nobody has tested this exact form, so
  the page says so and shows no comparison group for others' ratings.

### 54. No 360° version of the dark trait questionnaires
- **Considered:** letting observers fill in the SD3, SD4 or a D scale.
- **Chosen:** only behaviour that other people can see.
- **Why:** many dark trait statements are about thoughts and motives. Asking friends to rate
  someone's "dark side" would also invite the labels this app wants to avoid.

### 55. The key sits behind the "#" in the link
- **Considered:** `/rate/<key>`; a key in the query.
- **Chosen:** `/rate#<key>`, and keys in a header for every request.
- **Why:** browsers never send that part of an address. The key stays out of access logs, link
  previews and the history of any proxy.

### 56. Five totals for each observer, and nothing else
- **Considered:** single answers; a date for each answer; a text box for comments.
- **Chosen:** the observer's browser adds up the answers and sends five totals.
- **Why:** single answers and dates make people easier to recognise, and so does the way someone
  writes. Comments can also hurt, with nobody there to help.

### 57. Averages once, from three people, then the answers are gone
- **Considered:** showing averages as soon as three people have answered and updating them; keeping
  answers so that a later version can recalculate.
- **Chosen:** the owner closes the round, sees one average for each habit, and the answers are
  deleted in the same step. A habit with fewer than three ratings has no average.
- **Why:** two averages with one answer in between give away that answer.

### 58. A gap counts when it's larger than the margin of error
- **Considered:** showing every difference; a fixed limit such as half a point; a statistical test.
- **Chosen:** a gap is named when the others' average lies outside the 95% range of the own score.
- **Why:** small differences are noise. The observer form has no published margin of error, so the
  page says that only one side of the comparison has one.

### 59. An honest warning instead of a promise of anonymity
- **Considered:** calling the answers anonymous, as many tools of this kind do.
- **Chosen:** the page says that people may guess, and that someone determined could work it out.
- **Why:** with three to five people it's true, and someone may decide what to say on that basis.

### 60. A code to take answers back
- **Considered:** no way back; a cookie that remembers the observer.
- **Chosen:** a code of 16 letters and digits. It works until the round is closed.
- **Why:** it needs no data about the person and leaves nothing on their device, which someone else
  might look at. Without a mark on the device, one person can answer twice. We accept that.

### 61. A promise by the owner
- **Considered:** a list of rules; no question at all.
- **Chosen:** one box to tick: only adults who can freely say no, and no attempts to find out who
  said what.
- **Why:** nobody can check it, but a promise made on purpose is remembered better than small print.

### 62. No database, no 360° mirror, everything else works
- **Considered:** requiring a database for the whole app.
- **Chosen:** without `DATABASE_URL` the links disappear, and the page says that this copy of Mirror
  doesn't offer it. SQLite for development, PostgreSQL for production, with one schema file each.
- **Why:** nothing else needs a server that remembers things. Someone can run Mirror without ever
  holding other people's data.

### 63. Request limits in memory
- **Considered:** a table with addresses; a service such as a captcha; none.
- **Chosen:** counters in memory with hashed addresses, forgotten after an hour at most.
- **Why:** it stops simple floods without writing addresses down or sending visitors to another
  company. It doesn't stop a large attack, which is a job for the host.

## Demo, first impression and states

### 64. The demo is a separate visit in one tab
- **Considered:** a switch in the header; sample data next to a person's own; a second address.
- **Chosen:** the demo has its own store that only lasts until the tab closes, even after someone
  reloads the page or deletes the sample data. A bar at the top of every page says "Demo: made-up
  data" and leads out. Deleting in the demo never touches a person's own data.
- **Why:** nobody should mistake made-up scores for their own, or lose their own by trying things
  out.

### 65. Sample data counts back from today
- **Considered:** fixed dates.
- **Chosen:** results from the last three months, the latest one a few days old. Everything written
  in them starts with "Demo:". The questionnaires are obviously fake: "Demo: I have raced a shopping
  trolley and won."
- **Why:** with fixed dates, the check-in and the history would look abandoned after a few weeks.

### 66. The first page shows the real thing
- **Considered:** drawings; photographs of people; quotes from users.
- **Chosen:** parts of the app itself, drawn by the same code as the real pages. One is a result,
  marked "Example result". Numbers such as "8 questionnaires" are counted from the data files.
- **Why:** people see what they'll get. We have no users yet, so quotes would be made up. Photographs
  would suggest what a person with these traits looks like.

### 67. A loading bar instead of loading pages
- **Considered:** a `loading.tsx` with grey boxes for the whole app.
- **Chosen:** a thin bar at the top when the next page takes longer than 0.3 seconds. Parts that read
  the browser's storage show a short text until they're ready.
- **Why:** Next.js swaps a loading page for the real one with a script. The support page has to work
  without scripts.

### 68. Error pages carry phone numbers and send nothing
- **Considered:** an error tracking service; a form to report the problem.
- **Chosen:** "Try again" and a way home. When the whole app fails, the page also shows the emergency
  number and helplines. It never mentions the person's data and sends nothing.
- **Why:** someone may have been on the way to the support page. Error reports from a browser can
  contain pages, addresses and text. The price is that nobody hears about such errors by itself.

### 69. Words for people without JavaScript
- **Considered:** leaving those pages empty; building the questionnaires on the server.
- **Chosen:** pages that need scripts say so and link to support, methods and privacy, which work
  without them.
- **Why:** scoring on the server would mean sending answers there.

### 70. Search engines stay out of personal pages
- **Considered:** nothing; blocking the whole site.
- **Chosen:** `robots.txt` leaves out results, the page for observers and the API.
- **Why:** those pages mean nothing without someone's browser or key. The rest may be found.

### 71. The list of sources is made by a script
- **Considered:** writing `CITATIONS.md` by hand.
- **Chosen:** `npm run docs:citations` builds it from the data files, and a test fails when the two
  differ. Each source says how much of it we read.
- **Why:** a hand-written list goes out of date with the first change. "Only seen in search results"
  is a warning that readers need.

### 72. A script compares wording with the paper
- **Considered:** asking the owner to compare 271 statements by eye.
- **Chosen:** `npm run verify:items` takes the text of a paper and lists every statement that isn't
  in it word for word. It prints the scoring key next to the statements for a check by hand.
- **Why:** wording is the most important thing to verify, and eyes skip small differences.

### 73. Made-up observers use the front door
- **Considered:** writing sample answers straight into the database.
- **Chosen:** `npm run db:seed` sends answers over the same requests as a browser, and only to an app
  on the same computer.
- **Why:** it tests the real path, limits included. A tool that fakes answers must not work on a
  round that somebody relies on.

## Final check

### 74. Which answers bring up the support note
- **Considered:** high scores; only the harshest statements.
- **Chosen:** single statements about wanting to hurt or torment others, shouting, insulting, or
  putting people under pressure. "Payback needs to be quick and nasty" and "Some people deserve to
  suffer" only count when someone strongly agrees.
- **Why:** a note for a high score would say that the score itself is dangerous. A statement can be a
  reason to offer help whatever the total is. The last two are common views, so they need a clearer
  answer.

### 75. One word closes a questionnaire
- **Considered:** deleting its file; a setting in `.env`.
- **Chosen:** `licence.status: "no-permission"` in the data file closes it through the same gate as
  missing wording. The page says that permission isn't settled and shows the licence note.
- **Why:** two licences are still open. This way an owner can launch without waiting for them.
  Deleting the file would make old results unreadable.

### 76. Saying that Safari clears data
- **Considered:** saying nothing; accounts; an app on the Home Screen, which Safari's rule leaves out;
  a saved copy on a server.
- **Chosen:** a plain warning where people choose how long data is kept, next to their results and the
  growth program, and on an open 360° round. It points to the download.
- **Why:** Safari deletes what a site has saved after seven days of use without a visit to it. "Until I
  delete it" would be a false promise. A Home Screen app would avoid that, but downloads may behave
  differently there, and we had no iPhone to test it.

### 77. Patched versions of two packages behind Prisma
- **Considered:** living with the warnings; moving to Prisma 8.
- **Chosen:** `overrides` in `package.json` set newer versions of `effect` and `mysql2`.
- **Why:** `npm audit` reported four serious warnings, all because of these two. Only Prisma's command
  line tool uses them, never the running app. With a clean audit the next warning stands out. Prisma 8
  is a big step and better taken on its own. The overrides can go then.

## Hosting

### 78. A password for test versions, built into the app
- **Considered:** the host's own protection; a login page with a cookie; the browser's own password
  window.
- **Chosen:** the browser's own window (HTTP Basic), switched on with `SITE_PASSWORD`. On Vercel the
  site stays shut until that is set or `SITE_PUBLIC` is `yes`.
- **Why:** Vercel's free plan leaves the main address open. A cookie would break the promise "no
  cookies" on the privacy page. Shut by default, because the licences aren't settled and forgetting a
  setting is easy. Nothing limits the number of guesses, so short passwords are refused.
