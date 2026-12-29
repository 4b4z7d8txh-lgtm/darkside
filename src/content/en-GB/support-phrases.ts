import type { SupportTopic } from "@/lib/instruments/schema";

/**
 * Words that suggest someone may want support right now. They only decide whether a note with
 * phone numbers appears next to the text box. Missing something is expected, so support is
 * also linked on every page.
 *
 * Patterns run on lower-case text with straight apostrophes and single spaces. Lookbehind is
 * avoided because older versions of Safari stop reading the whole file at it.
 */
export interface PhraseRule {
  topic: SupportTopic;
  /** Everyday sentences that look alike. They're taken out before the search. */
  ignore: readonly RegExp[];
  find: readonly RegExp[];
}

const CLOSE =
  "my (?:wife|husband|partner|girlfriend|boyfriend|ex|kids?|children|child|son|daughter|baby|mum|mom|dad|mother|father|brother|sister|family)";
const THEM = `(?:he|she|they|${CLOSE})`;
const SOMEONE = `(?:him|her|them|someone|somebody|people|${CLOSE})`;
/** Up to two words in between, unless they turn the sentence round. */
const LINK =
  "(?:(?!never |not |nor |didn't |doesn't |don't |hasn't |haven't |hadn't |wouldn't )\\S+ ){0,2}";
const NOT = "(?:don't|do not|didn't|did not|never|not|wouldn't|won't|no longer)";

const all = (source: string) => new RegExp(source, "g");

export const phraseRules: readonly PhraseRule[] = [
  {
    topic: "self-harm",
    ignore: [all("cut(?:ting)? myself (?:some|a|off|short|loose|out|shaving|while)\\b")],
    find: [
      /\b(?:kill|killing|hurt|hurting|harm|harming|hang|hanging|cut|cutting) myself\b/,
      /\bend(?:ing)? my (?:own )?life\b/,
      /\btak(?:e|ing) my own life\b/,
      /\bend(?:ing)? it all\b/,
      /\b(?:want|wanted|wanting|ready) to die\b/,
      /\bwish(?:ed)? i (?:was|were) dead\b/,
      /\bwish(?:ed)? i(?:'d| had) never been born\b/,
      /\bbetter off (?:dead|without me)\b/,
      /\bwant to (?:be alive|exist|be here|live)(?= any ?more| any longer|[.,;!?]|$)/,
      /\b(?:reason|point) (?:to live|to go on|in living|in going on|in being alive)\b/,
      /\bi can(?:'t|not) go on\b/,
      /\bself[- ]?harm/,
      /\bsuicid(?:e|al)\b/,
      /\boverdos(?:e|ed|ing)\b/,
    ],
  },
  {
    topic: "being-hurt",
    ignore: [
      all("(?:beat|beats) me (?:at|to|by|in)\\b"),
      all("(?:push|pushes|pushed) me to\\b"),
      all("(?:kick|kicks|kicked) me out\\b"),
      all("hits? me (?:up|that|with)\\b"),
      all("of h(?:er|im) (?:reaction|answer|response|opinion|judge?ment|being|saying|leaving)\\b"),
    ],
    find: [
      new RegExp(
        `\\b${THEM}(?:'s|'ve|'d)? ${LINK}(?:hit|hits|hitting|beat|beats|beating|punch(?:es|ed)?|slap(?:s|ped)?|kick(?:s|ed)?|chok(?:es|ed)|strangl(?:es|ed)|push(?:es|ed)?|shov(?:es|ed)|threaten(?:s|ed)?|abus(?:es|ed)|controls) me\\b`,
      ),
      new RegExp(`\\b${THEM}(?:'s)? ${LINK}(?:controls|controlling) my money\\b`),
      new RegExp(`\\b(?:scared|afraid|frightened|terrified) of (?:him|her|${CLOSE})\\b`),
      /\b(?:forced|forces|made|makes) me (?:to )?have sex\b/,
      /\b(?:won't|doesn't|didn't|wouldn't|never|not) lets? me (?:leave|go out|see my)\b/,
      /\bdomestic (?:abuse|violence)\b/,
      /\babusive relationship\b/,
      /\bbeing abused\b/,
      /\b(?:raped|sexually (?:abused|assaulted))\b/,
    ],
  },
  {
    topic: "hurting-others",
    ignore: [
      all("hurt(?:ing)? (?:\\S+ )?(?:\\S+ )?feelings"),
      all(`${NOT} (?:\\S+ )?(?:want|wanted|mean|meant|going|trying|about) to \\S+ \\S+`),
      all("beat \\S+ (?:at|to|by|in)\\b"),
      all("pushed (?:my )?\\S+ to\\b"),
    ],
    find: [
      new RegExp(
        `\\bi(?:'ve|'d| have| had)? ${LINK}(?:hit|punched|slapped|kicked|choked|strangled|pushed|shoved|threatened|beat) ${SOMEONE}\\b`,
      ),
      new RegExp(
        `\\b(?:want|wanted|going|about|planning|tempted) to (?:hurt|hit|kill|beat|punch|strangle|stab|harm) ${SOMEONE}\\b`,
      ),
      /\b(?:scared|afraid|frightened|terrified) of me\b/,
      /\bi(?:'ll|'m going to| will| might| may| could) (?:\S+ )?(?:hurt|kill|harm) (?:him|her|them|someone|somebody)\b/,
    ],
  },
];
