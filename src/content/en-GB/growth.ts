import type { ExerciseId, ModuleId } from "@/lib/growth/modules";
import type { Finding } from "./constructs";

/**
 * Text for the growth program. The steps are our own wording of well-known techniques. Anything
 * presented as a research result sits in `findings`, with its source.
 */
export interface ModuleText {
  title: string;
  summary: string;
  findings: Finding[];
  /** What the research can't promise. Shown next to the findings. */
  certainty: string;
  /** Read this before doing any exercise in the module. */
  safety?: string;
  prompts: { id: string; text: string }[];
  /** Statement in the weekly check-in. Ours, and untested. */
  habit: string;
}

export interface StepText {
  text: string;
  /** Show the breathing guide under this step. */
  breathing?: true;
  /** Something to write down at this step. The id is saved with the text, so keep it. */
  write?: { id: string; label: string };
}

export interface ExerciseText {
  title: string;
  intro: string;
  findings: Finding[];
  steps: StepText[];
  caution?: string;
  safety?: string;
}

/** Shown wherever someone might get in touch with a person they've hurt. */
const LEAVE_ALONE =
  "Leave the other person alone if they’ve asked you not to contact them, if they’re afraid of you, or if a court order says so. If you’ve hurt a partner or someone in your family, an apology won’t keep them safe. There are people who can help you change what you do.";

export const modules: Record<ModuleId, ModuleText> = {
  perspective: {
    title: "Seeing their side",
    summary:
      "Find out what something was like for another person. That takes asking and listening more than guessing.",
    findings: [
      {
        text: "Across 18 trials with about 1,000 people, training raised empathy scores by a medium amount.",
        source: "teding-2016",
      },
      {
        text: "In 25 experiments, imagining someone’s view didn’t make people any better at reading them. Asking them did.",
        source: "eyal-2018",
      },
    ],
    certainty:
      "Most training took several hours, in a group with a teacher, often for health staff. Nobody has tested these exercises on their own.",
    prompts: [
      { id: "surprised-by", text: "Who surprised you this week, and what did you learn about them?" },
      {
        id: "hard-for-them",
        text: "Think of someone you find difficult. What might be hard in their life right now?",
      },
    ],
    habit: "I asked someone how they saw things.",
  },
  emotions: {
    title: "Handling strong feelings",
    summary: "Calm down, look again at what happened, and choose what you do next.",
    findings: [
      {
        text: "Across 154 studies with more than 10,000 people, activities that calm the body made anger smaller. Activities that get the heart racing made no difference on average.",
        source: "kjaervik-bushman-2024",
      },
      {
        text: "In 14 of 15 studies, people handled emotions better after a skills group. Such groups teach things like relaxing, seeing an event in a new way and doing the opposite of an urge. They weren’t clearly better than other kinds of treatment.",
        source: "moore-2022",
      },
    ],
    certainty:
      "The groups met for weeks with a trained leader, mostly with people in treatment. Reading a page isn’t the same.",
    prompts: [
      { id: "angriest", text: "When were you angriest this week? What did you need just then?" },
      { id: "calmed-down", text: "What helped you calm down the last time you managed to?" },
    ],
    habit: "I calmed down before I reacted.",
  },
  repair: {
    title: "Putting things right",
    summary: "Own what you did, make up for it, and respect what the other person wants.",
    findings: [
      {
        text: "Written apologies worked better the more of these parts they had: regret, an explanation, taking responsibility, a promise to change, an offer to make up for it and asking for forgiveness. Taking responsibility mattered most.",
        source: "lewicki-2016",
      },
      {
        text: "In three studies with 1,000 people, those who’d apologised and weren’t forgiven tended to see themselves as the wronged one. If you notice that feeling, it’s common. It’s no reason to push.",
        source: "quinney-2025",
      },
    ],
    certainty:
      "These studies used written examples and people’s memories. How a real apology lands depends on the two of you.",
    safety: LEAVE_ALONE,
    prompts: [
      { id: "sorry-for", text: "Is there something you’ve been meaning to say sorry for?" },
      { id: "put-right", text: "Who has put something right with you? What did they do?" },
    ],
    habit: "I owned up to something, or put it right.",
  },
  communication: {
    title: "Speaking and listening",
    summary: "Listen so that people feel heard, and say what you want without pressure.",
    findings: [
      {
        text: "In an experiment, 115 students each had a short conversation. Those whose partner listened actively felt better understood than those who got advice or a simple “I see”.",
        source: "weger-2014",
      },
      {
        text: "A review of assertiveness training calls it an effective treatment that has been forgotten. It means saying what you think and want while respecting the other person. Most of the studies are decades old.",
        source: "speed-2018",
      },
    ],
    certainty:
      "The listening study looked at one short talk between strangers. The effects were small, and they may differ with people you know well.",
    prompts: [
      { id: "unsaid", text: "What did you want to say this week, but didn’t?" },
      { id: "listened-to", text: "When did someone really listen to you? What did they do?" },
    ],
    habit: "I said openly what I wanted.",
  },
  values: {
    title: "Acting on what matters",
    summary: "Decide how you want to treat people, and plan one small step towards it.",
    findings: [
      {
        text: "Working with values is part of acceptance and commitment therapy (ACT). A review of 20 meta-analyses with more than 12,000 people found that ACT works better than no treatment or usual care, and about as well as cognitive behavioural therapy.",
        source: "gloster-2020",
      },
      {
        text: "Plans that say “if this happens, I’ll do that” help people follow through. Across 642 tests, the effects were small to medium.",
        source: "sheeran-2024",
      },
    ],
    certainty: "The ACT research covers whole courses of therapy. It doesn’t show what one exercise does.",
    prompts: [
      { id: "liked-myself", text: "When were you the person you’d like to be this week?" },
      { id: "looked-good", text: "What did you do this week mainly because it looked good?" },
    ],
    habit: "I did something that fits the person I want to be.",
  },
  "self-compassion": {
    title: "Being fair to yourself",
    summary:
      "Face what you did without deciding that you’re a bad person. That makes it easier to put things right.",
    findings: [
      {
        text: "In four experiments, people who were encouraged to look at a mistake with kindness were more motivated to do better. After hurting someone, they wanted more to make amends and not do it again.",
        source: "breines-chen-2012",
      },
      {
        text: "Across 56 trials, self-compassion exercises eased low mood, anxiety and stress by a small to medium amount. The effects were smaller later on, and many trials had weaknesses.",
        source: "han-kim-2023",
      },
    ],
    certainty:
      "The experiments looked at the minutes after an exercise. We don’t know how long the effect lasts.",
    prompts: [
      { id: "still-blaming", text: "What are you still blaming yourself for?" },
      { id: "tell-a-friend", text: "What would you say to a friend who’d done the same thing?" },
    ],
    habit: "I was fair to myself after a mistake.",
  },
};

export const exercises: Record<ExerciseId, ExerciseText> = {
  "ask-them": {
    title: "Ask instead of guessing",
    intro: "Take a small disagreement, guess how the other person saw it, then find out.",
    findings: [
      {
        text: "In 25 experiments, putting yourself in someone’s place didn’t make guesses more accurate. Talking to them did.",
        source: "eyal-2018",
      },
    ],
    steps: [
      {
        text: "Think of a small disagreement from the past week, with someone you can talk to safely.",
        write: { id: "what-happened", label: "What happened" },
      },
      {
        text: "Write down what you believe they thought and felt.",
        write: { id: "my-guess", label: "My guess" },
      },
      {
        text: "Ask them. You could say: “I’ve been thinking about Tuesday. What was it like for you?” Listen until they’ve finished.",
      },
      {
        text: "Write down what they told you, in their words.",
        write: { id: "their-words", label: "What they said" },
      },
      {
        text: "Compare the two.",
        write: { id: "surprise", label: "What surprised me" },
      },
    ],
    caution: "This isn’t a way to win the argument. If they’d rather not talk about it, leave it there.",
  },
  "their-chair": {
    title: "Write it from their chair",
    intro: "Tell one scene twice: once as you, once as the other person.",
    findings: [
      {
        text: "Looking at things from someone else’s place is a common part of empathy training. A review found that training works on average, and that no part of it clearly works better than another.",
        source: "paulus-meinken-2022",
      },
    ],
    steps: [
      {
        text: "Pick a moment that went badly between you and someone else. Three or four sentences are enough.",
        write: { id: "my-version", label: "The moment as I saw it" },
      },
      {
        text: "Write the same moment as them, using “I”. Use only what they could see, hear and know.",
        write: { id: "their-version", label: "The same moment as them" },
      },
      {
        text: "Read the second version again. Which parts do you know, and which are guesses?",
        write: { id: "guesses", label: "What I’m only guessing" },
      },
      {
        text: "Choose one guess that you could check.",
        write: { id: "to-ask", label: "What I could ask them" },
      },
    ],
    caution: "This shows what you assume. It can’t show what they really thought.",
  },
  "notice-one": {
    title: "Notice one feeling a day",
    intro: "For three days, notice one feeling in someone else and check whether you read it right.",
    findings: [
      {
        text: "Across 26 trials with health staff and students, empathy training had a medium effect. Many of the courses trained people in how they talk and respond.",
        source: "winter-2020",
      },
    ],
    steps: [
      {
        text: "Once a day, look for a sign of how someone feels: their tone, their face, or what they leave out.",
      },
      { text: "Say what you notice and check it: “You sound tired. Is that right?”" },
      { text: "If they correct you, thank them. Don’t explain why you thought so." },
      {
        text: "After three days, look back.",
        write: { id: "noticed", label: "What I noticed, and where I was wrong" },
      },
    ],
  },
  "cool-down": {
    title: "Calm your body first",
    intro: "For when anger is running high. You’ll think more clearly once your body has settled.",
    findings: [
      {
        text: "Slow breathing, relaxation and taking a time-out all lowered anger across 154 studies. Letting off steam didn’t, and jogging made anger worse.",
        source: "kjaervik-bushman-2024",
      },
    ],
    steps: [
      {
        text: "Stop what you’re doing. If someone is with you, say when you’ll be back: “I need a break. Let’s talk at eight.”",
      },
      { text: "Go somewhere quiet and put your phone away." },
      {
        text: "Breathe in for a count of four and out for a count of six. Keep going for three minutes.",
        breathing: true,
      },
      { text: "Clench your fists and lift your shoulders for five seconds, then let go. Do it three times." },
      { text: "Go back when you said you would, even if it’s only to ask for more time." },
    ],
    caution: "Save the run or the punchbag for later. While you’re angry, they keep your body fired up.",
  },
  "second-look": {
    title: "Look at it again",
    intro: "Once you’re calmer, separate what happened from the story you told yourself about it.",
    findings: [
      {
        text: "In a review of 306 comparisons, seeing an event in a new light changed how people felt, and so did looking at it from outside. Pushing the feeling away didn’t.",
        source: "webb-2012",
      },
      {
        text: "You don’t have to name the feeling first. In two small experiments, that made it harder to see things differently.",
        source: "nook-2021",
      },
    ],
    steps: [
      {
        text: "Write down what a camera would have recorded. Leave out why they did it.",
        write: { id: "camera", label: "What happened" },
      },
      {
        text: "Now write what you told yourself about it.",
        write: { id: "story", label: "What I told myself" },
      },
      {
        text: "Find three other explanations, even if you don’t believe them yet.",
        write: { id: "other-explanations", label: "Other explanations" },
      },
      {
        text: "How would someone who likes you both describe it?",
        write: { id: "outsider", label: "How a fair outsider would see it" },
      },
      {
        text: "If the outsider is right, what would you do now?",
        write: { id: "next", label: "What I’d do" },
      },
    ],
    caution:
      "Some things are as bad as they felt. If someone is hurting you, the answer isn’t to see it differently.",
  },
  opposite: {
    title: "Do the opposite of the urge",
    intro: "Strong feelings push you to shout, hide or hit back. Here you pick another move and commit to it.",
    findings: [
      {
        text: "This skill comes from dialectical behaviour therapy (DBT). In a trial with 44 adults, a 16-week DBT skills group bottled up less anger than a support group did. Neither group became less likely to show anger.",
        source: "neacsiu-2018",
      },
    ],
    steps: [
      {
        text: "What does the feeling want you to do?",
        write: { id: "urge", label: "My urge" },
      },
      {
        text: "If you do that, will tomorrow be better or worse?",
        write: { id: "leads-to", label: "What it would lead to" },
      },
      {
        text: "Name the opposite. If you want to attack, step back and speak softly. If you want to hide, turn up.",
        write: { id: "opposite-move", label: "The opposite move" },
      },
      { text: "Do it all the way, with your voice, your face and your words." },
      {
        text: "Look back at it later.",
        write: { id: "happened", label: "What happened" },
      },
    ],
    caution:
      "If you’re afraid of someone because they hurt or threaten you, trust that fear. This exercise isn’t for that.",
  },
  "full-apology": {
    title: "Write a full apology",
    intro: "Build it part by part. You can decide afterwards whether to send it.",
    findings: [
      {
        text: "Taking responsibility mattered most in a study of written apologies, followed by offering to make up for it. Asking for forgiveness mattered least.",
        source: "lewicki-2016",
      },
      {
        text: "People often hold back because an apology feels like a threat to how they see themselves, or because they expect it won’t work.",
        source: "schumann-2018",
      },
    ],
    steps: [
      {
        text: "Say what you did, and that it was your doing. Leave out “if” and “but”.",
        write: { id: "what-i-did", label: "What I did" },
      },
      {
        text: "Say what you think it cost them.",
        write: { id: "cost", label: "What it was like for them" },
      },
      {
        text: "Say that you’re sorry, and for what.",
        write: { id: "sorry", label: "What I’m sorry for" },
      },
      {
        text: "Say how you’d like to make up for it.",
        write: { id: "make-up", label: "How I’ll make up for it" },
      },
      {
        text: "Say what you’ll do differently.",
        write: { id: "change", label: "What I’ll do differently" },
      },
      {
        text: "Read it as if you were them. Take out anything that asks them to comfort you or to forgive you now.",
      },
    ],
    caution: "Don’t send it to get something back. Nobody owes you an answer or forgiveness.",
    safety: LEAVE_ALONE,
  },
  "make-amends": {
    title: "Make up for it",
    intro: "Work out what something cost the other person, and offer to put part of it right.",
    findings: [
      {
        text: "Offering to repair the damage was the second most important part of an apology, after taking responsibility.",
        source: "lewicki-2016",
      },
    ],
    steps: [
      {
        text: "What did it cost them? Think of time, money, sleep, trust and what others think of them.",
        write: { id: "cost", label: "What it cost them" },
      },
      {
        text: "Which part of that could you give back or fix?",
        write: { id: "could-do", label: "What I could do" },
      },
      {
        text: "Ask before you act: “I’d like to make up for this. Would it help if I took over Thursdays?”",
      },
      { text: "Do it without expecting thanks, and don’t bring it up again." },
      {
        text: "What needs to change so that it doesn’t happen again?",
        write: { id: "change", label: "What I’ll change" },
      },
    ],
    safety: LEAVE_ALONE,
  },
  "easy-no": {
    title: "Make it easy to say no",
    intro: "Practise asking in a way that leaves people free, and take a no well.",
    findings: [
      {
        text: "People underestimate how hard it is to turn them down. In studies where more than 14,000 strangers were asked for something, far more said yes than the askers expected.",
        source: "bohns-2016",
      },
    ],
    steps: [
      {
        text: "Think of something you’d like to ask someone for this week.",
        write: { id: "want", label: "What I want to ask for" },
      },
      {
        text: "Write it so that no is an easy answer. Give them time, and leave out the reasons they should agree. For example: “Could you help me move on Saturday? No is fine. Tell me by Thursday.”",
        write: { id: "request", label: "How I’ll ask" },
      },
      {
        text: "Decide now what you’ll say to a no. “Thanks for telling me” is enough.",
        write: { id: "to-a-no", label: "What I’ll say to a no" },
      },
      { text: "Ask. If they hesitate, treat it as a no for now." },
      {
        text: "Look back at it later.",
        write: { id: "how-it-went", label: "How it went" },
      },
    ],
    caution:
      "A yes that someone feels they can’t refuse isn’t a yes. This matters most with sex, money and anyone who depends on you.",
  },
  listen: {
    title: "Listen to the end",
    intro: "Give someone ten minutes in which your only job is to understand.",
    findings: [
      {
        text: "At work, people who feel listened to also report better relationships. That comes from a review of 664 results. It can’t show which causes which.",
        source: "kluger-2024",
      },
    ],
    steps: [
      { text: "Ask someone about something that’s on their mind. Put your phone out of sight." },
      { text: "Let them finish. Count to three before you speak." },
      { text: "Say back what you heard in your own words, then ask: “Did I get that right?”" },
      { text: "Ask one more question about it. Give advice only if they ask for it." },
      {
        text: "Look back at it later.",
        write: { id: "learned", label: "What I didn’t know before" },
      },
    ],
  },
  "say-it-plainly": {
    title: "Say what happened and what you’d like",
    intro: "Turn a complaint into four short sentences that the other person can answer.",
    findings: [
      {
        text: "These are the four steps of nonviolent communication. In a trial with 312 medical students in Paris, a short course raised one of two empathy questionnaires by about one point. Three tests of empathy didn’t change.",
        source: "epinat-duclos-2021",
      },
      {
        text: "Research is still thin. A review of its use in health care found seven studies.",
        source: "adriani-2024",
      },
    ],
    steps: [
      {
        text: "Say what you saw or heard, without judging it: “Twice this month you told me on the day that you couldn’t come.”",
        write: { id: "saw", label: "What happened" },
      },
      {
        text: "Say how you felt. “I was hurt” is a feeling. “I felt ignored” is a guess about them.",
        write: { id: "felt", label: "How I felt" },
      },
      {
        text: "Say what matters to you about it.",
        write: { id: "matters", label: "What matters to me" },
      },
      {
        text: "Ask for one thing they could do, and mean it as a question.",
        write: { id: "ask", label: "What I’d like to ask" },
      },
      { text: "Read it aloud. Take out “always”, “never” and “you made me”." },
    ],
  },
  "ask-or-decline": {
    title: "Ask openly or say no",
    intro: "Say something directly that you’d normally hint at, sulk about or avoid.",
    findings: [
      {
        text: "Assertiveness training teaches people to speak up without pushing. A review calls it an effective treatment that has been forgotten. Most of the studies are decades old.",
        source: "speed-2018",
      },
    ],
    steps: [
      {
        text: "What have you been hinting at, or going along with when you didn’t want to?",
        write: { id: "unsaid", label: "What I haven’t said" },
      },
      {
        text: "Put it in one clear sentence. To ask: “I’d like us to split the cleaning.” To decline: “I can’t do that this week.”",
        write: { id: "sentence", label: "My sentence" },
      },
      { text: "Take out threats, guilt and long excuses. One reason is plenty." },
      {
        text: "Choose when and where you’ll say it.",
        write: { id: "when", label: "When and where" },
      },
      { text: "Say it once, calmly, and let them answer." },
      {
        text: "Look back at it later.",
        write: { id: "how-it-went", label: "How it went" },
      },
    ],
    caution: "If it isn’t safe to speak up to this person, don’t. Talk to someone you trust first.",
  },
  "what-matters": {
    title: "Choose what matters",
    intro: "Put into words how you want to treat people, so you have something to steer by.",
    findings: [
      {
        text: "Choosing values is one of the core steps of acceptance and commitment therapy (ACT), which has been tested in many trials.",
        source: "gloster-2020",
      },
    ],
    steps: [
      {
        text: "Picture someone close to you talking about you in ten years’ time. What would you like them to say about how you treated them?",
        write: { id: "ten-years", label: "What I’d like them to say" },
      },
      {
        text: "Pick two or three words from it, such as fair, patient or reliable.",
        write: { id: "words", label: "My words" },
      },
      {
        text: "Take one word. If you’d lived by it this week, what would people have seen you do?",
        write: { id: "seen", label: "What it looks like" },
      },
      {
        text: "What gets in the way most often?",
        write: { id: "in-the-way", label: "What gets in the way" },
      },
    ],
  },
  "if-then": {
    title: "Make an if–then plan",
    intro: "Decide in advance what you’ll do when a tricky moment comes.",
    findings: [
      {
        text: "An early review of 94 tests found that plans like this had a medium to large effect on reaching goals.",
        source: "gollwitzer-sheeran-2006",
      },
      {
        text: "A newer review with 642 tests found small to medium effects.",
        source: "sheeran-2024",
      },
    ],
    steps: [
      {
        text: "Think of a situation that often goes wrong. Be exact about who, where and when.",
        write: { id: "if", label: "If …" },
      },
      {
        text: "Choose one small thing you’ll do. “Then I’ll ask a question” works better as a plan than “then I won’t snap”.",
        write: { id: "then", label: "then I’ll …" },
      },
      { text: "Say it to yourself twice and picture the moment." },
    ],
  },
  "small-step": {
    title: "Take one small step",
    intro: "Do one thing today that fits what matters to you, even if it feels uncomfortable.",
    findings: [
      {
        text: "Keeping track helps people reach their goals, more so when they write it down. That comes from 138 studies with almost 20,000 people.",
        source: "harkin-2016",
      },
    ],
    steps: [
      {
        text: "Choose something that takes less than ten minutes: a message, a thank you, or a job you’ve put off.",
        write: { id: "step", label: "My step" },
      },
      {
        text: "Which thought or feeling might stop you?",
        write: { id: "might-stop", label: "What might stop me" },
      },
      { text: "You don’t need to get rid of it first. Let it come along, and take the step anyway." },
      {
        text: "Look back at it later.",
        write: { id: "how-it-went", label: "How it went" },
      },
    ],
  },
  "friend-letter": {
    title: "Write to yourself as a friend would",
    intro: "See something you regret through the eyes of someone who’s on your side and honest with you.",
    findings: [
      {
        text: "In four experiments, looking at a mistake with kindness made people more motivated to make amends, study harder or change.",
        source: "breines-chen-2012",
      },
    ],
    steps: [
      {
        text: "Think of something you did that you regret.",
        write: { id: "regret", label: "What I did" },
      },
      {
        text: "Picture a good friend who knows all of it. They don’t excuse it, and they don’t give up on you. What would they say?",
        write: { id: "friend-says", label: "What my friend would say" },
      },
      {
        text: "What would they tell you to do next?",
        write: { id: "next", label: "What comes next" },
      },
    ],
    caution: "If this brings up something too heavy to carry alone, stop here and talk to someone.",
  },
  "deed-not-self": {
    title: "Separate what you did from who you are",
    intro: "Turn a verdict about yourself into a sentence about one thing you did.",
    findings: [
      {
        text: "Guilt about something you did tends to go with wanting to put it right. Shame about who you are tends to go with hiding and blaming.",
        source: "tangney-2007",
      },
      {
        text: "In four groups of people, those prone to guilt were less aggressive. Those prone to shame blamed others more.",
        source: "stuewig-2010",
      },
    ],
    steps: [
      {
        text: "Write down the harshest thing you tell yourself about it.",
        write: { id: "verdict", label: "What I tell myself" },
      },
      {
        text: "Turn it into a sentence about what you did. “I’m a liar” becomes “I lied to Sam about the money”.",
        write: { id: "deed", label: "What I did" },
      },
      {
        text: "What does that sentence ask of you? Think of an apology, a repair or a change.",
        write: { id: "asks", label: "What it asks of me" },
      },
    ],
  },
  "kind-minute": {
    title: "Take a kind minute",
    intro: "Something short for the moment right after a mistake.",
    findings: [
      {
        text: "Across 56 trials, self-compassion exercises eased stress and low mood by a small to medium amount.",
        source: "han-kim-2023",
      },
      {
        text: "An earlier review of trials found that people became less critical of themselves, too.",
        source: "ferrari-2019",
      },
    ],
    steps: [
      { text: "Put both feet on the floor and breathe out slowly." },
      { text: "Say to yourself: “This is hard right now.”" },
      { text: "Say: “Other people get this wrong too.”" },
      {
        text: "Ask what would help now, for you and for the other person.",
        write: { id: "would-help", label: "What would help" },
      },
    ],
  },
};

/** Shown at the top of the growth page: can practice change anything? */
export const growthFindings: Finding[] = [
  {
    text: "In one study, 467 students practised small weekly tasks for 16 weeks. Those who worked on being warmer and more considerate also scored lower on dark traits afterwards.",
    source: "hudson-2022",
  },
  {
    text: "In a trial with 1,523 adults, three months with a coaching app moved the traits people had chosen to work on. The changes were still there three months later. Friends and family noticed them mostly when people had wanted more of a trait, not less.",
    source: "stieger-2021",
  },
];

export const experimentFinding: Finding = {
  text: "Trying something out and comparing it with what you expected is a core part of cognitive therapy. Therapists use it because experience often convinces people more than talking does.",
  source: "murray-el-leithy-2021",
};

export const checkInFinding: Finding = {
  text: "Keeping an eye on progress helps people reach their goals, more so when they write it down.",
  source: "harkin-2016",
};

export const journalFinding: Finding = {
  text: "Across 146 studies, writing about upsetting experiences helped a little on average.",
  source: "frattaroli-2006",
};
