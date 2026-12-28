/** Explanations on the Methods page. Numbers and rules here must match the code in src/lib. */
export interface MethodSection {
  id: string;
  title: string;
  paragraphs: { text: string; sources?: string[] }[];
  formula?: { label: string; text: string };
}

export const methodSections: MethodSection[] = [
  {
    id: "scoring",
    title: "How scores are worked out",
    paragraphs: [
      {
        text: "You rate how far you agree with each statement. Some statements are worded the other way round, so those answers are flipped first. Your score is the average or the sum of the answers that belong to a scale, whichever the authors use.",
      },
      {
        text: "If you skip a statement, its scale gets no score. None of the papers gives a rule for missing answers, so we don’t make one up.",
      },
      {
        text: "Scoring happens in your browser. Your answers are thrown away afterwards and only the scores are kept.",
      },
    ],
  },
  {
    id: "comparison",
    title: "How you’re compared with other people",
    paragraphs: [
      {
        text: "We use the average and the spread published for a group of people who took the same questionnaire. From those we work out how many in 100 people would score lower than you. This assumes that scores follow a bell curve. Real scores are often a bit lopsided, so treat the number as a rough guide.",
      },
      {
        text: "Where we found no published average that we could check, you see your score and no comparison.",
      },
      {
        text: "Most comparison groups are volunteers from the internet, students, or people in North America. None of them represents the UK public. Research with a large online personality questionnaire suggests that people in different countries answer more alike than you might expect.",
        sources: ["kajonius-mac-giolla-2017"],
      },
    ],
  },
  {
    id: "range",
    title: "What the likely range means",
    paragraphs: [
      {
        text: "No questionnaire is exact. If you took one again tomorrow, your score would move a little by chance. The likely range shows how much. If many people’s ranges were worked out this way, about 95 in 100 would include the score they’d get without that error.",
      },
      {
        text: "The range depends on how reliable a scale is. Where studies report different figures, we use the lowest one for that group, so the range is more likely to be too wide than too narrow.",
      },
    ],
    formula: {
      label: "Likely range",
      text: "score ± 1.96 × spread × √(1 − reliability)",
    },
  },
  {
    id: "levels",
    title: "What lower, typical and higher mean",
    paragraphs: [
      {
        text: "“Typical” means within one standard deviation of the group’s average, which covers about two thirds of people. “Lower” and “higher” are everything outside that. If your likely range crosses a line, we name both levels.",
      },
      {
        text: "This is a reading aid and nothing more. None of these questionnaires has a tested cut-off, and no level means that something is wrong with you.",
      },
    ],
  },
  {
    id: "change",
    title: "When two results differ",
    paragraphs: [
      {
        text: "Both results have some error in them, so small differences mean little. We only call it a change when the difference is bigger than error alone would produce in 95 out of 100 cases.",
        sources: ["jacobson-truax-1991"],
      },
      {
        text: "A real difference still doesn’t tell you why it happened. Mood, the setting and simply knowing the questions can all move a score.",
      },
    ],
    formula: {
      label: "Smallest difference we call a change",
      text: "1.96 × √2 × spread × √(1 − reliability)",
    },
  },
  {
    id: "quality",
    title: "Checks on how a questionnaire was answered",
    paragraphs: [
      {
        text: "We tell you when you took less than 3 seconds per statement, or gave every statement the same answer. The authors of the Dark Factor scales use both rules to set answers aside. We apply them to every questionnaire, and only as a note to you.",
        sources: ["zettler-2025"],
      },
      {
        text: "Each questionnaire also has one or two prompts that ask you to choose a particular answer. Researchers recommend prompts like these to spot careless answering. They never change a score.",
        sources: ["meade-craig-2012"],
      },
    ],
  },
  {
    id: "self-report",
    title: "What your own answers can’t show",
    paragraphs: [
      {
        text: "Everything here rests on how you see yourself. Many people answer in a way that looks good, often without noticing. On qualities that everyone would call good or bad, people who know you well can be more accurate than you are.",
        sources: ["vazire-2010"],
      },
    ],
  },
  {
    id: "ours",
    title: "What comes from research and what is ours",
    paragraphs: [
      {
        text: "The statements, the scoring and the averages come from published papers. Research findings always carry a link to their source.",
      },
      {
        text: "The everyday titles, the descriptions of lower, typical and higher scores, the questions to think about and the grouping on the impact page are ours. They follow what each scale’s statements ask about. They haven’t been tested, and they never change a score.",
      },
    ],
  },
];
