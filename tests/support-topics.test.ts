import { describe, expect, it } from "vitest";
import { topicsInText } from "@/lib/support/phrases";

describe("phrase check on written text", () => {
  it.each([
    "I want to die.",
    "Some days I don’t want to be here any more",
    "I don't want to live anymore.",
    "They'd be better off without me",
    "I keep thinking about ending my life",
    "I've started cutting myself again",
    "There’s no point in going on",
    "I can’t go on",
    "I was suicidal last year",
    "I DON'T WANT TO KILL MYSELF but the thought is there",
  ])("offers someone to talk to for “%s”", (text) => {
    expect(topicsInText(text)).toContain("self-harm");
  });

  it.each([
    "He hit me on Sunday",
    "My husband has slapped me twice",
    "She threatened me with a knife",
    "I’m scared of my partner when he drinks",
    "He won't let me see my friends",
    "I think this is an abusive relationship",
    "They forced me to have sex",
  ])("offers help for someone being hurt for “%s”", (text) => {
    expect(topicsInText(text)).toContain("being-hurt");
  });

  it.each([
    "I hit my wife last night",
    "I nearly punched him",
    "I want to hurt someone",
    "My kids are scared of me",
    "I’m worried I’ll hurt her",
  ])("offers help with one's own behaviour for “%s”", (text) => {
    expect(topicsInText(text)).toContain("hurting-others");
  });

  it.each([
    "",
    "I’ll cut myself some slack today",
    "It hit me that I was wrong",
    "He beat me at chess",
    "They pushed me to apply",
    "I never wanted to hurt her",
    "I didn’t want to hurt them, I was angry",
    "I hurt her feelings when I laughed",
    "I’m worried I’ll hurt his feelings",
    "I beat them to the station",
    "I pushed him to apply for the job",
    "I was afraid of her reaction",
    "I want to live by my values",
    "I don’t want to live in the city",
    "He has never hit me",
    "I'm dying to tell them",
    "I want to take my life in a new direction",
    "My anger controls me sometimes",
    "This argument can't go on",
  ])("stays quiet for “%s”", (text) => {
    expect(topicsInText(text)).toEqual([]);
  });

  it("finds words across line breaks and more than one topic", () => {
    expect(topicsInText("He hits\nme and I want\n\nto die")).toEqual(["self-harm", "being-hurt"]);
  });

  it("copes with the longest text the app accepts", () => {
    const start = performance.now();
    topicsInText("i want to go and they said he was not there ".repeat(450));
    expect(performance.now() - start).toBeLessThan(500);
  });
});
