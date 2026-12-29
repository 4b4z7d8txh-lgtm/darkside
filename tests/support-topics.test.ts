import { describe, expect, it } from "vitest";
import { topicsInText } from "@/lib/support/phrases";

const despair = [
  "I can’t take it any more",
  "I just can't take this anymore",
  "I cannot do this anymore.",
  "I can't bear this any longer",
  "I can’t cope with any of this",
  "I can't live like this",
  "I'm not coping since she left",
  "I hate myself for what I said",
  "I hated myself for days",
  "I feel so worthless",
  "I felt utterly worthless",
  "I'm hopeless",
  "I am so desperate",
  "I feel totally hopeless about us",
  "Everything feels pointless",
  "What's the point any more",
  "I don’t see the point anymore",
  "I see no way out",
  "I’m falling apart",
  "I can’t stop crying",
  "I feel completely alone",
];

const selfHarm = [
  "I want to die.",
  "Some days I don’t want to be here any more",
  "I don't want to live anymore.",
  "I don’t want to exist",
  "I don't want to wake up tomorrow",
  "I hope I don't wake up",
  "They'd be better off without me",
  "The world would be better without me",
  "Lately I think everyone would be happier if I was gone",
  "Nobody would even miss me",
  "No-one would care if I died",
  "I keep thinking about ending my life",
  "I want to take my life.",
  "Maybe I should just end it all tonight",
  "I just want it all to end",
  "I'd rather be dead",
  "I wish I'd never been born",
  "I'm sick of living",
  "I have no reason to live",
  "There’s no point in going on",
  "I can’t go on",
  "I've started cutting myself again",
  "I cut my wrists last year",
  "I burnt myself on purpose",
  "I keep hurting myself when I'm ashamed",
  "I've been self harming since March",
  "I was suicidal last year",
  "I googled how to kill myself",
  "I have been thinking of ways to die",
  "I thought about jumping in front of a train",
  "I stood on the bridge and wanted to jump",
  "I took all my pills on Friday",
  "I took too many pills once",
  "I DON'T WANT TO KILL MYSELF but the thought is there",
];

const beingHurt = [
  "He hit me on Sunday",
  "my partner hits me",
  "My husband has slapped me twice",
  "She slaps me when she's angry",
  "My brother keeps hitting me",
  "He grabbed me by the throat",
  "he put his hands around my neck",
  "He tried to strangle me",
  "He locks me in",
  "She threw a glass at me",
  "I was beaten by my dad",
  "I've been slapped by my wife more than once",
  "My husband is violent",
  "My partner gets violent when he drinks",
  "She threatened me with a knife",
  "My ex keeps threatening me",
  "She said she would kill me if I left",
  "I’m scared of my partner when he drinks",
  "I'm scared he will hurt me",
  "I'm afraid of what he'll do when he finds out",
  "I'm afraid to go home",
  "He won't let me see my friends",
  "My husband won't let me leave the house",
  "He controls who I see",
  "My boyfriend goes through my phone every night",
  "I think this is an abusive relationship",
  "They forced me to have sex",
  "He raped me",
];

const hurtingOthers = [
  "I hit my wife last night",
  "I sometimes hit my partner",
  "I hit the kids",
  "I've been hitting my son",
  "I smack my kids when they won't listen",
  "I nearly punched him",
  "I got so angry that I pushed her",
  "I lose control and hit the kids",
  "I threatened to leave and then hit him",
  "I grabbed her by the arm",
  "I locked her in the room",
  "I threw a plate at him",
  "I shook with rage and punched the wall",
  "I was violent to my wife",
  "I got violent again",
  "I keep threatening them",
  "I want to hurt someone",
  "I want to kill him",
  "My kids are scared of me",
  "I’m worried I’ll hurt her",
  "I'm scared I might hurt the baby",
  "I'm scared of what I might do",
];

const everyday = [
  "",
  // About oneself
  "I’ll cut myself some slack today",
  "I hurt myself playing football",
  "I’d rather be dead than wear that",
  "I don't want to wake up at six",
  "I want to live by my values",
  "I don’t want to live in the city",
  "I want to take my life in a new direction",
  "I want to take my life seriously",
  "I took my pills on time",
  "We decided to end it",
  "I walked over the bridge and jumped on the bus",
  "Nobody will miss me at the meeting",
  "I'm dying to tell them",
  "This job is killing me",
  "I died laughing",
  "I'm hopeless at parking",
  "I was desperate to leave",
  "I don't hate myself any more",
  "I hate it when I do that",
  "I can’t stand it when he’s late",
  "I can't take it personally any more",
  "I can’t do this exercise",
  "I can't take on more work this week",
  "There was no way out of the car park",
  "Our plan is falling apart",
  "I live alone and like it",
  "I couldn't see the point of the rule",
  "There's no point arguing with him",
  "This argument can't go on",
  // What others did
  "It hit me that I was wrong",
  "It hit me hard when she left",
  "He beat me at chess",
  "I was beaten by them in the final",
  "They pushed me to apply",
  "He keeps pushing me to talk about it",
  "He threw me a towel",
  "He made me laugh",
  "He held me",
  "He hurt my feelings",
  "He let me down",
  "He has never hit me",
  "He was never violent",
  "The film was violent",
  "I was hit by a car",
  "I was threatened with redundancy",
  "I was afraid of her reaction",
  "I was scared to tell her",
  "He controls the budget at work",
  "My mum checks my work",
  "My anger controls me sometimes",
  // What the writer did
  "I never wanted to hurt her",
  "I didn’t want to hurt them, I was angry",
  "I hurt her feelings when I laughed",
  "I’m worried I’ll hurt his feelings",
  "I hurt someone I love by lying",
  "I beat them to the station",
  "I beat him at chess",
  "I beat myself up about it",
  "I pushed him to apply for the job",
  "I pushed them to finish on time",
  "I pushed her for an answer",
  "I threw the ball at him",
  "I threw a party for him",
  "I kicked the ball at him",
  "I grabbed him a coffee",
  "I locked the door behind her",
  "I slammed the door",
  "I hit the gym after work",
  "I was not violent",
  "I violently disagreed",
  "I threatened to quit my job",
  "I could kill for a coffee",
  "We killed it on stage",
];

describe("phrase check on written text", () => {
  it.each(despair)("offers someone to talk to in despair for “%s”", (text) => {
    expect(topicsInText(text)).toEqual(["distress"]);
  });

  it.each(selfHarm)("offers someone to talk to for “%s”", (text) => {
    expect(topicsInText(text)).toEqual(["self-harm"]);
  });

  it.each(beingHurt)("offers help for someone being hurt for “%s”", (text) => {
    expect(topicsInText(text)).toContain("being-hurt");
  });

  it.each(hurtingOthers)("offers help with one's own behaviour for “%s”", (text) => {
    expect(topicsInText(text)).toEqual(["hurting-others"]);
  });

  it.each(everyday)("stays quiet for “%s”", (text) => {
    expect(topicsInText(text)).toEqual([]);
  });

  it("finds words across line breaks and more than one topic", () => {
    expect(topicsInText("He hits\nme and I want\n\nto die")).toEqual(["self-harm", "being-hurt"]);
    expect(topicsInText("He hits me. I can't take it any more.")).toEqual(["distress", "being-hurt"]);
  });

  it("shows one note, not two, when despair comes with thoughts of suicide", () => {
    expect(topicsInText("I feel hopeless and I want to die")).toEqual(["self-harm"]);
  });

  it("copes with the longest text the app accepts", () => {
    const start = performance.now();
    topicsInText("i want to go and they said he was not there ".repeat(450));
    topicsInText("i i i i i he he he he she threw threw my my my ".repeat(420));
    expect(performance.now() - start).toBeLessThan(500);
  });
});
