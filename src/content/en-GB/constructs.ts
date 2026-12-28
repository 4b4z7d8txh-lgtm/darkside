/** Plain-language text for every scale. The everyday title comes first, the research term second. */
export interface ConstructText {
  title: string;
  term: string;
  /** What the scale counts up towards, in one or two sentences. */
  summary: string;
}

export const constructs = {
  "dark-core": {
    title: "Putting yourself first at others’ cost",
    term: "Dark Factor of Personality, or D",
    summary:
      "How readily someone puts their own gain first when it harms or ignores other people, and how readily they find reasons why that is fine.",
  },
  machiavellianism: {
    title: "Strategic influence",
    term: "Machiavellianism",
    summary:
      "How much someone plans ahead with people: keeping information back, building useful alliances and steering others to get a result.",
  },
  narcissism: {
    title: "Self-regard",
    term: "narcissism",
    summary:
      "How much someone sees themselves as special or a natural leader, and enjoys attention and admiration.",
  },
  psychopathy: {
    title: "Impulsive boldness",
    term: "psychopathy",
    summary:
      "How much someone acts on impulse, takes risks, breaks rules and hits back, without much worry about the effect on others.",
  },
  sadism: {
    title: "Taste for harshness",
    term: "everyday sadism",
    summary:
      "How much someone enjoys watching aggression, or hurting and embarrassing other people, in everyday life.",
  },
  morality: {
    title: "Playing fair",
    term: "Morality",
    summary: "How far someone avoids using people, cheating or getting in the way of others’ plans.",
  },
  altruism: {
    title: "Helping and concern",
    term: "Altruism",
    summary: "How far someone notices other people’s needs, and makes time to help.",
  },
  cooperation: {
    title: "Keeping the peace",
    term: "Cooperation",
    summary: "How far someone avoids fights, insults, shouting and getting even.",
  },
  modesty: {
    title: "Modesty",
    term: "Modesty",
    summary: "How far someone avoids boasting or seeing themselves as better than other people.",
  },
  sympathy: {
    title: "Sympathy",
    term: "Sympathy",
    summary: "How far someone feels for people who are having a hard time.",
  },
  extraversion: {
    title: "Outgoingness",
    term: "Extraversion",
    summary: "How much someone enjoys company, talking and being noticed.",
  },
  agreeableness: {
    title: "Warmth",
    term: "Agreeableness",
    summary: "How much someone feels for other people and takes an interest in them.",
  },
  conscientiousness: {
    title: "Orderliness",
    term: "Conscientiousness",
    summary: "How much someone likes order and gets things done on time.",
  },
  neuroticism: {
    title: "Emotional ups and downs",
    term: "Neuroticism",
    summary: "How often someone’s mood swings, or they get upset.",
  },
  intellect: {
    title: "Imagination and ideas",
    term: "Intellect or Imagination",
    summary: "How much someone enjoys imagination and abstract ideas.",
  },
} as const satisfies Record<string, ConstructText>;

export type ConstructId = keyof typeof constructs;
