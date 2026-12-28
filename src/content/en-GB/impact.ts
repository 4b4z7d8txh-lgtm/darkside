import type { Pattern } from "@/lib/impact/patterns";
import type { Finding } from "./constructs";

/**
 * Text for the "Impact on others" page. The examples and the descriptions of how something can
 * feel are ours. What research has shown sits in `findings`, with its source.
 */
export interface PatternText {
  title: string;
  summary: string;
  /** Things people do, never things people are. */
  looksLike: string[];
  lands: string;
  findings: Finding[];
  questions: string[];
}

export const patterns: Record<Pattern, PatternText> = {
  manipulation: {
    title: "Manipulation",
    summary:
      "Getting someone to do what you want by working on their feelings or hiding your aim, so they can’t choose freely.",
    looksLike: [
      "Telling someone what they want to hear, then asking for something",
      "Sulking or going silent until the other person gives in",
      "Using anger, shame or worry to get your way",
      "Leaving out the part of the story that would change their answer",
    ],
    lands:
      "The other person may say yes and feel uneasy without knowing why. If it comes out later, they may go back over old conversations and wonder what else wasn’t true.",
    findings: [
      {
        text: "The most serious form is a partner who controls someone over time. Across 45 studies, people who lived with that had more symptoms of trauma and depression.",
        source: "lohmann-2024",
      },
    ],
    questions: [
      "What did you last want from someone without saying so?",
      "If they knew exactly what you were doing and why, would they still have said yes?",
      "What makes it feel risky to ask openly?",
    ],
  },
  entitlement: {
    title: "Entitlement",
    summary:
      "Expecting special treatment, credit or exceptions, and feeling wronged when they don’t come.",
    looksLike: [
      "Being late and expecting others to wait",
      "Taking someone’s help for granted",
      "Turning the conversation back to yourself",
      "Getting angry when a rule applies to you too",
    ],
    lands:
      "Other people may feel that their time, effort or opinion counts for less. They may stop offering help, or start keeping score.",
    findings: [
      {
        text: "In a study that followed 199 students for ten weeks, those who felt more entitled at the start put more effort into looking good. That went with more conflict and hostility in their relationships.",
        source: "moeller-2009",
      },
    ],
    questions: [
      "When did you last feel that someone owed you something? Did they know?",
      "Which rules do you expect other people to follow, but not yourself?",
      "Who has helped you lately without hearing a thank you?",
    ],
  },
  callousness: {
    title: "Callousness",
    summary: "Not noticing, or not minding, how someone else feels.",
    looksLike: [
      "Looking at your phone while someone tells you something hard",
      "Telling a person who is upset to get over it",
      "Joking about something that clearly hurts them",
      "Leaving a message about bad news unanswered",
    ],
    lands: "The other person may feel invisible, or embarrassed that they showed how they felt.",
    findings: [
      {
        text: "In 120 experiments with nearly 12,000 people, being left out of a short computer ball game was enough to hurt how people felt, for example their sense of belonging. The effect was large.",
        source: "hartgerink-2015",
      },
    ],
    questions: [
      "Who has told you something painful lately? What did you do next?",
      "When you don’t feel much for someone, what gets in the way: tiredness, anger, or not knowing what to do?",
      "When did you last need someone to notice how you were?",
    ],
  },
  spite: {
    title: "Spite",
    summary:
      "Wanting to hurt or annoy someone, or to get even, sometimes at a cost to yourself.",
    looksLike: [
      "Getting back at someone who crossed you",
      "Enjoying it when someone you dislike fails",
      "Saying the one thing you know will hurt",
      "Holding back help or information to punish someone",
    ],
    lands:
      "It can leave people on guard around you, and it can keep a quarrel going long after it started.",
    findings: [
      {
        text: "People who are bullied at work, for example through gossip, hostility or constant criticism, report more depression, anxiety and stress. The link runs both ways: people who are already struggling are also bullied more.",
        source: "verkuil-2015",
      },
      {
        text: "Insults and humiliation from a partner go with more trauma symptoms, depression and anxiety, in women and men. That comes from 194 studies, though the reviewers rate the certainty as low.",
        source: "dokkedahl-2022",
      },
    ],
    questions: [
      "When did you last want to get even? What had hurt you?",
      "What did getting even give you, and for how long?",
      "What would have to happen for you to let it go?",
    ],
  },
};

/** Said next to a scale that is easy to misread on this page. */
export const scaleNotes: Record<string, string> = {
  modesty: "A low score can also mean that you’re simply confident.",
  narcissism: "This trait also includes leadership and confidence, which can do others good.",
  psychopathy: "This trait also covers risk-taking, which needn’t harm anyone.",
};
