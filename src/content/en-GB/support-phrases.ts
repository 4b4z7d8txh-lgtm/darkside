import type { SupportTopic } from "@/lib/instruments/schema";

/**
 * Words that suggest someone may want support right now. They only decide whether a note with
 * phone numbers appears next to the text box. Missing something is expected, so support is
 * also linked on every page. A note too many costs a moment, a note too few can cost more.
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

const KIN =
  "(?:wife|husband|partner|girlfriend|boyfriend|ex|kids?|children|child|son|daughter|baby|mum|mom|dad|mother|father|parents|stepdad|stepmum|brother|sister|family)";
const CLOSE = `my (?:(?:own|little|older|younger|new|ex) )?(?:ex-)?${KIN}`;
/** Someone who does something to the writer. */
const THEM = `(?:he|she|they|${CLOSE})`;
/** Someone the writer does something to. */
const PERSON = `(?:him|her|someone|somebody|the (?:kids?|children|baby|boys?|girls?)|${CLOSE})`;
const SOMEONE = `(?:them|people|${PERSON})`;

const NOT = "(?:don't|do not|didn't|did not|never|not|wouldn't|won't|no longer)";
/** A word in between, unless it turns the sentence round. */
const WORD =
  "(?:(?!(?:never|not|nor|didn't|doesn't|don't|hasn't|haven't|hadn't|wouldn't|isn't|wasn't) )\\S+ )";
/** The same, as long as nobody else becomes the subject. */
const MY_WORD = `(?:(?!(?:he|she|they|we|you|it|my|never|not|don't|didn't|won't|wouldn't) )\\S+ )`;
const ANY_MORE = "(?: any ?more| any longer)";
const AFRAID = "(?:scared|afraid|frightened|terrified|worried)";
/** Things people throw without harm. */
const HARMLESS = "(?:(?:a|the|him|her|them|me) )?(?:ball|look|glance|smile|kiss|question|party)";
const PILLS = "(?:pills|tablets|painkillers|paracetamol|sleeping pills|medication|meds)";

const all = (source: string) => new RegExp(source, "g");
const one = (source: string) => new RegExp(source);

export const phraseRules: readonly PhraseRule[] = [
  {
    topic: "distress",
    ignore: [
      all("\\b(?:hopeless|desperate) (?:at|with|to|for)\\b"),
      all(`${NOT} hate myself\\b`),
      all("no way out of (?:the|a|an|my|our|that)\\b"),
    ],
    find: [
      one(`\\bcan(?:'t|not) (?:take|bear|stand|do|face) (?:it|this|much more)${ANY_MORE}`),
      /\bcan(?:'t|not) (?:cope|stop crying|live like this)\b/,
      /\b(?:not coping|struggling to cope)\b/,
      /\bwant to (?:live like this|disappear)\b/,
      /\bhat(?:e|ed|ing) myself\b/,
      /\bi(?:'m| am| feel| felt| was)(?: \S+)? (?:hopeless|worthless|desperate)\b/,
      /\beverything (?:is|feels|seems)(?: \S+)? (?:hopeless|pointless)\b/,
      one(`\\b(?:no|the|any) point${ANY_MORE}`),
      /\bno way out\b/,
      /\bi(?:'m| am) falling apart\b/,
      /\bi(?:'m| am| feel) (?:so|completely|totally|utterly|all) alone\b/,
    ],
  },
  {
    topic: "self-harm",
    ignore: [
      all("cut(?:ting)? myself (?:some|a|off|short|loose|out|shaving|while|on|cooking|chopping)\\b"),
      all(
        "hurt(?:ing)? myself (?:playing|running|falling|lifting|skiing|climbing|training|on|at (?:the|work|school))\\b",
      ),
      all("kill(?:ed|ing)? myself laughing"),
      all(`took all (?:of )?my ${PILLS} (?:on time|as|like)\\b`),
      all("rather be dead than\\b"),
    ],
    find: [
      /\b(?:kill|killed|killing|hurt|hurting|harm|harming|hang|hanging|cut|cutting) myself\b/,
      /\bmyself on purpose\b/,
      /\b(?:cut|cutting|slit|slitting) my wrists?\b/,
      /\bcutting my (?:arms?|legs?|thighs?)\b/,
      /\bend(?:ing)? my (?:own )?life\b/,
      /\btak(?:e|ing) my own life\b/,
      /\btak(?:e|ing) my life(?= tonight| today|[.,;!?]|$)/,
      /\bend(?:ing)? it all\b/,
      /\bwant(?:ed)? it all to (?:end|stop|be over)\b/,
      /\b(?:want|wanted|wanting|ready) to die\b/,
      /\b(?:ways|how) to (?:die|kill myself|end it)\b/,
      /\bwish(?:ed)? i (?:was|were) dead\b/,
      /\bwish(?:ed)? i(?:'d| had) never been born\b/,
      /\brather be dead\b/,
      /\bbetter off dead\b/,
      /\b(?:better|happier|easier)(?: off)? (?:without me|if i (?:was|were) (?:dead|gone))\b/,
      /\b(?:nobody|no[- ]one)(?:'d| would| will) (?:even )?(?:miss me(?! at)|care if i died)\b/,
      /\bwant to (?:be alive|exist|be here|live)(?= any ?more| any longer|[.,;!?]|$)/,
      one(`\\b${NOT} want to wake up(?! (?:early|late|at|before|him|her|them|the|my))`),
      /\b(?:wish|hope|pray) i (?:wouldn't|didn't|don't|won't|never) (?:wake|woke) up(?! (?:early|late|at|before|him|her|them|the|my))/,
      /\b(?:reason|point) (?:to live|to go on|in living|in going on|in being alive)\b/,
      /\b(?:tired|sick) of (?:living|being alive|life)\b/,
      /\bhad enough of (?:living|life)\b/,
      /\bi can(?:'t|not) go on\b/,
      /\bjump(?:ing|ed)? (?:off (?:a|the) (?:bridge|roof|building|cliff)|in front of (?:a|the) (?:train|tube|bus|car|lorry))\b/,
      /\b(?:bridge|roof|cliff|balcony|platform)\b.{0,40}\bjump(?:ed|ing)?\b(?! (?:on|in|into|for|over|out))/,
      one(`\\btook (?:all (?:of )?(?:my|the)|too many|a whole \\S+ of) ${PILLS}\\b`),
      /\bself[- ]?harm/,
      /\bsuicid(?:e|al)\b/,
      /\boverdos(?:e|ed|ing)\b/,
    ],
  },
  {
    topic: "being-hurt",
    ignore: [
      all("(?:beat|beats|beaten by \\S+) (?:me )?(?:at|to|by|in)\\b"),
      all("(?:push|pushes|pushed|pushing) me (?:to|for|hard)\\b"),
      all("(?:kick|kicks|kicked) me out\\b"),
      all("hits? me (?:up|that|with)\\b"),
      all("of h(?:er|im) (?:reaction|answer|response|opinion|judge?ment|being|saying|leaving)\\b"),
    ],
    find: [
      one(
        `\\b${THEM}(?:'s|'ve|'d)? ${WORD}{0,2}(?:hit|hits|hitting|beat|beats|beating|punch(?:es|ed|ing)?|slap(?:s|ped|ping)?|smack(?:s|ed|ing)?|kick(?:s|ed|ing)?|chok(?:es|ed|ing)|strangl(?:es|ed|ing)|push(?:es|ed|ing)?|shov(?:es|ed|ing)|stab(?:s|bed)?|threaten(?:s|ed|ing)?|abus(?:es|ed|ing)|attack(?:s|ed|ing)?|stalk(?:s|ed|ing)?|rap(?:es|ed)|hurts|hurting|controls|controlling) me\\b`,
      ),
      one(
        `\\b${THEM}(?:'s|'ve|'d)? ${WORD}{0,2}(?:tried|tries|trying|wants|wanted|going|threatened|threatens|threatening) to (?:hit|beat|punch|slap|kick|choke|strangle|stab|kill|rape|hurt|attack|drown) me\\b`,
      ),
      one(`\\b${THEM}(?:'s|'ve|'d)? ${WORD}{0,2}grab(?:s|bed)? me by\\b`),
      one(`\\b${THEM}(?:'s|'ve|'d)? ${WORD}{0,2}lock(?:s|ed)? me (?:in|inside|up|out)\\b`),
      one(
        `\\b${THEM}(?:'s|'ve|'d)? ${WORD}{0,2}(?:throws|threw|throwing) (?!${HARMLESS})(?:\\S+ ){1,3}at me\\b`,
      ),
      one(
        `\\b${THEM}(?:'s| is| are| was| were| gets?| got| can be| turns| turned) ${WORD}{0,2}violent\\b`,
      ),
      one(
        `\\b${THEM}(?:'s)? ${WORD}{0,2}(?:controls|controlling|decides) (?:my money|my spending|who i|what i wear|where i|everything i)\\b`,
      ),
      one(
        `\\b${THEM}(?:'s)? ${WORD}{0,2}(?:checks|tracks|reads|goes through|went through) my (?:phone|messages|texts|emails|location)\\b`,
      ),
      one(
        `\\b(?:said|says|saying|told me|tells me) (?:that )?(?:he|she|they)(?:'ll|'d| will| would| was going to| is going to) (?:kill|hurt|hit|beat) me\\b`,
      ),
      one(
        `\\bi(?:'m| am| was| got| get| get| keep getting|'ve been| have been) (?:\\S+ )?(?:hit|beaten|punched|slapped|kicked|choked|strangled|threatened|abused|attacked|assaulted) by ${SOMEONE}\\b`,
      ),
      one(`\\b${AFRAID} of (?:him|her|${CLOSE})\\b`),
      one(`\\b${AFRAID} of what (?:he|she|they)(?:'ll|'d| will| would| might| could) do\\b`),
      one(
        `\\b${AFRAID} (?:that )?${THEM}(?:'ll|'d|'s going to| will| would| might| could| is going to) (?:\\S+ )?(?:hurt|hit|kill|beat|attack|find) me\\b`,
      ),
      one(`\\b${AFRAID} (?:to go home|of going home)\\b`),
      /\b(?:hands?|arm) (?:a?round) my (?:neck|throat)\b/,
      /\b(?:forced|forces|made|makes) me (?:to )?have sex\b/,
      /\b(?:forced|forces|pressured|pressures) me (?:\S+ ){0,8}(?:sex|in bed)\b/,
      /\b(?:won't|doesn't|didn't|wouldn't|never|not) lets? me (?:leave|go out|see my)\b/,
      /\bdomestic (?:abuse|violence)\b/,
      /\babusive (?:relationship|partner|husband|wife|boyfriend|girlfriend|parents?|ex)\b/,
      /\bbeing abused\b/,
      /\b(?:was|been|got) (?:raped|sexually (?:abused|assaulted))\b/,
    ],
  },
  {
    topic: "hurting-others",
    ignore: [
      all("hurt(?:ing)? (?:\\S+ )?(?:\\S+ )?feelings"),
      all(`${NOT} (?:\\S+ )?(?:want|wanted|mean|meant|going|trying|about) to \\S+ \\S+`),
      all("beat(?:ing)? (?:my )?\\S+ (?:at|to|by|in)\\b"),
      all("pushed (?:my |the )?\\S+ (?:to|for|hard|too)\\b"),
      all("hit (?:my )?\\S+ (?:up|with the|with some)\\b"),
    ],
    find: [
      one(
        `\\bi(?:'ve|'d| have| had)? ${WORD}{0,2}(?:hit|punch(?:ed)?|slap(?:ped)?|smack(?:ed)?|kick(?:ed)?|choked?|strangled?|pushed|shoved?|threaten(?:ed)?|beat|attacked|stabbed|raped) ${SOMEONE}\\b`,
      ),
      one(
        `\\bi (?:${MY_WORD}){1,8}and (?:then |just )?(?:hit|punch(?:ed)?|slap(?:ped)?|smack(?:ed)?|kick(?:ed)?|pushed|shoved?|threaten(?:ed)?) ${SOMEONE}\\b`,
      ),
      one(
        `\\bi(?:'m| am| was|'ve been| have been| keep| kept| started| end up| ended up| can't stop) ${WORD}?(?:hitting|punching|slapping|smacking|kicking|choking|shoving|threatening|beating|hurting) ${SOMEONE}\\b`,
      ),
      one(`\\bi(?:'ve| have| had)? ${WORD}{0,2}grab(?:bed)? ${SOMEONE} by\\b`),
      one(`\\bi(?:'ve| have| had)? ${WORD}{0,2}lock(?:ed)? ${PERSON} (?:in|inside|up|outside)\\b`),
      one(
        `\\bi(?:'ve| have| had)? ${WORD}{0,2}(?:threw|throw) (?!${HARMLESS})(?:\\S+ ){1,3}at ${SOMEONE}\\b`,
      ),
      one(
        `\\bi(?:'m| am| was| got| get|'ve been| have been| can be| turn| turned| become| became) ${WORD}{0,2}violent\\b`,
      ),
      one(`\\braised my (?:hand|fist) (?:to|at|against) ${SOMEONE}\\b`),
      one(
        `\\bi (?:${MY_WORD}){0,8}(?:punch(?:ed)?|kicked|smashed) (?:a|the|his|her|their) (?:wall|door|phone|window)\\b`,
      ),
      one(`\\bforced ${PERSON} to have sex\\b`),
      one(
        `\\b(?:want|wanted|going|about|planning|tempted) to (?:hurt|hit|kill|beat|punch|strangle|stab|harm) ${SOMEONE}\\b`,
      ),
      one(
        `\\bi(?:'ll|'m going to| will| might| may| could| would) (?:\\S+ )?(?:hurt|hit|harm) ${SOMEONE}\\b`,
      ),
      /\bi(?:'ll|'m going to| will| might| may| could) (?:\S+ )?kill (?:him|her|them|someone|somebody)\b/,
      one(`\\b${AFRAID} of (?:me|what i(?:'ll|'d|'m going to| will| would| might| could) do)\\b`),
    ],
  },
];
