# Known issues

None of this stops Mirror from running. This page lists what doesn't work, what isn't certain and
what hasn't been tested. What you have to check by hand is in the [final report](FINAL_REPORT.md).

Mirror was built on a machine that could only reach some websites. Several points are open for that
reason alone.

## Questionnaires

### The medium Dark Factor form is locked

Two of its 35 statements are missing, because we couldn't confirm which ones they are. We tried
three ways:

1. The authors' own list of all 70 statements. It doesn't say which ones belong to the medium form.
2. Two studies that name the statements they used. Together they confirm 33.
3. A search for a printed copy. The original article wasn't reachable, and the authors stopped
   offering this form on their site in 2023.

Both missing statements are scored in reverse, which leaves 20 candidates from the full form. The
README explains [how to unlock it](../README.md#unlock-the-medium-dark-factor-form).

### The full Dark Factor form has no comparison

We found no published averages that we could check. People see their score, but no percentile.

### Comparison groups aren't the general public

They are students, employees in Norway, or people who took a questionnaire online. Only two groups
are from the UK: 211 people for empathy and 226 students for handling other people's feelings. Every
result names its group.

### Two parts are our own, and nobody has tested them

- The wording for observers in the 360° mirror. "I" became "this person" by one fixed rule.
- The four patterns on "Impact on others". The scales are published, the grouping is ours.

The app says so in both places.

## 360° mirror

- **An owner can find out what one person said.** They only have to fill in the form twice
  themselves. In the same way, one observer can answer twice. Preventing it would mean collecting
  data about observers. The form warns them before they start.
- **Request limits are kept in memory.** They start again with every restart, and each server
  process counts for itself. Behind two proxies, all visitors look like one address.
- **Database backups can outlive the promise** that a round is gone after 30 days. See step 6 in
  [Run it for other people](../README.md#run-it-for-other-people).

## Safety

- **The check on what people write misses things.** It's a list of English phrases about despair,
  suicide and violence. It doesn't understand what someone means, and now and then it reacts to
  something harmless.
- **Helplines come from search results.** We couldn't open the official pages. Sources differ on the
  hours of Men's Advice Line (UK) and Are You OK (New Zealand), and on the number of MOVE Ireland.
  For Canada there are only links to lists of local domestic abuse services.

## Browsers

- **Nobody has tried it on a real phone, in Safari itself or with a screen reader.** The browser
  tests run in Chromium. Scripts also walked through the main paths in Firefox 162 and in WebKit
  2.52, the engine behind Safari, and everything worked.
- **Safari clears saved data** after seven days of use without a visit. The app says so where it
  matters and offers a download.
- **Browsers from before 2023 aren't supported.** Mirror needs Chrome or Edge 111, Safari 16.4,
  Firefox 128, or anything newer.

## Running it

- **Nobody hears about errors in someone's browser.** There's no error tracking, because it would
  send data about visitors somewhere else.
- **Two packages are held at patched versions** by `overrides` in `package.json`. Only the command
  line tool of Prisma uses them. Remove the overrides once Prisma brings patched versions itself.
- **It's in English only.** The app is ready for other languages, but a questionnaire needs a
  published translation. A translation by a machine would be a different questionnaire.

## Sources

We only saw 52 of the 106 publications in search results. [CITATIONS.md](CITATIONS.md) and the
Methods page mark each one. Open them before you rely on them.
