import type { Level } from "@/lib/instruments/interpret";

/** One thing research has found, with the source it comes from (a key in data/references.json). */
export interface Finding {
  text: string;
  source: string;
}

export interface LevelText {
  /** How this can look in daily life. */
  daily: string;
  /** What it can give you or other people. */
  upside: string;
  /** What it can cost you or other people. */
  risk: string;
}

/**
 * Plain-language text for every scale. The everyday title comes first, the research term second.
 *
 * `levels` is our own reading of what the scale's statements ask about. It isn't quoted from a
 * paper, and the Methods page says so. Anything research has shown goes in `findings`, with its
 * source.
 */
export interface ConstructText {
  title: string;
  term: string;
  /** What the scale counts up towards, in one or two sentences. */
  summary: string;
  levels: Record<Level, LevelText>;
  findings: Finding[];
  questions: string[];
}

export const constructs = {
  "dark-core": {
    title: "Putting yourself first at others’ cost",
    term: "Dark Factor of Personality, or D",
    summary:
      "How readily someone puts their own gain first when it harms or ignores other people, and how readily they find reasons why that is fine.",
    levels: {
      lower: {
        daily:
          "You tend to think about what a choice does to other people, and you find it hard to justify getting ahead at their expense.",
        upside: "People can take you at your word, and that makes trust easier to build.",
        risk: "You may give way too often, or expect others to play as fairly as you do. Your own needs count too.",
      },
      typical: {
        daily:
          "You mostly take other people into account. Under pressure, or when you feel wronged, you may put yourself first and explain it afterwards.",
        upside: "You can stand up for your own interests without that being your only aim.",
        risk: "The slips often come with a ready reason: they deserved it, everyone does it, nobody got hurt. Those reasons are worth a second look.",
      },
      higher: {
        daily:
          "You may often see dealings with people as win or lose, and feel justified in taking the win when someone else pays for it.",
        upside: "You go after what you want, and you’re unlikely to let others walk over you.",
        risk: "People may trust you less, share less with you or keep their distance, often without telling you why.",
      },
    },
    findings: [
      {
        text: "D is what separate dark traits have in common. Someone with a high D score may show it through manipulation, spite, entitlement or something else.",
        source: "moshagen-2018",
      },
      {
        text: "Over four years, people’s D scores stayed fairly stable compared with other people’s. On average, D went down a little with age.",
        source: "zettler-2021",
      },
      {
        text: "Average scores were higher in countries and US states that had more corruption, inequality, poverty and violence two decades earlier. Surroundings play a part, not only character.",
        source: "zettler-2025",
      },
      {
        text: "Researchers still disagree about whether D is anything more than very low agreeableness, a broad trait about warmth and fairness.",
        source: "vize-lynam-2021",
      },
    ],
    questions: [
      "When did you last get something at someone else’s expense? What did you tell yourself about it?",
      "Which reason do you reach for most: they deserved it, everyone does it, or nobody got hurt?",
      "Whose trust matters most to you? What would help them trust you more?",
    ],
  },
  machiavellianism: {
    title: "Strategic influence",
    term: "Machiavellianism",
    summary:
      "How much someone plans ahead with people: keeping information back, building useful alliances and steering others to get a result.",
    levels: {
      lower: {
        daily:
          "You say what you think and seldom plan how to steer people. Strategy and flattery don’t come easily, or don’t appeal to you.",
        upside: "People usually know where they stand with you.",
        risk: "You may miss what’s going on behind the scenes, or share something before thinking about how it could be used.",
      },
      typical: {
        daily:
          "You choose your moment. You hold some things back and think about who to involve, and you still see people as more than useful contacts.",
        upside: "Planning ahead and reading a situation can help in negotiation and teamwork.",
        risk: "Tact can slide into steering. Notice when you leave out something the other person would want to know.",
      },
      higher: {
        daily:
          "You plan several steps ahead with people, keep useful information to yourself and think about who can help you.",
        upside: "You may be patient, strategic and good at getting things done through others.",
        risk: "If people find out they’ve been steered, trust can go quickly. You may also find it hard to believe that others are being straight with you.",
      },
    },
    findings: [
      {
        text: "In a study of nearly 800 people early in their careers in Germany, higher scorers more often held a leadership position and were more satisfied with their career.",
        source: "spurk-2016",
      },
      {
        text: "This trait has surprisingly little to do with open aggression, compared with the other dark traits.",
        source: "jones-paulhus-2010",
      },
      {
        text: "Across 15 studies, it had no clear link with mental toughness, the ability to perform well under pressure.",
        source: "liang-2024",
      },
    ],
    questions: [
      "Think of someone you steered recently. What might have happened if you’d asked them directly?",
      "What do you usually keep back, and who would want to know it?",
    ],
  },
  narcissism: {
    title: "Self-regard",
    term: "narcissism",
    summary:
      "How much someone sees themselves as special or a natural leader, and enjoys attention and admiration.",
    levels: {
      lower: {
        daily:
          "You’d rather not be the centre of attention, and you may play down what you’re good at.",
        upside: "You leave room for other people to speak and to be noticed.",
        risk: "Good work can go unnoticed if you never mention it, and you may turn down chances that would suit you.",
      },
      typical: {
        daily: "You enjoy recognition when it comes, and you can share it.",
        upside: "Healthy confidence helps you speak up and take on new things.",
        risk: "Criticism can still sting. Notice whether you’re defending the idea or yourself.",
      },
      higher: {
        daily:
          "You see yourself as a natural leader, enjoy attention and expect to be recognised for what you do.",
        upside: "Confidence can make a strong first impression, and you put yourself forward.",
        risk: "It can be hard to hear criticism, share credit, or stay interested in people who don’t admire you.",
      },
    },
    findings: [
      {
        text: "People who score higher are more likely to become leaders. They rate themselves as better leaders, but the people around them don’t.",
        source: "grijalva-2015",
      },
      {
        text: "Seeing yourself in a very positive light goes with feeling good about your life. It also goes with being liked by people who have just met you, but not by people who know you well.",
        source: "dufner-2019",
      },
      {
        text: "Across 15 studies, people who scored higher also rated their own mental toughness higher. That is the ability to perform well under pressure.",
        source: "liang-2024",
      },
    ],
    questions: [
      "When did you last change your mind because of criticism?",
      "Who helped with something you got credit for? Do they know you noticed?",
    ],
  },
  psychopathy: {
    title: "Impulsive boldness",
    term: "psychopathy",
    summary:
      "How much someone acts on impulse, takes risks, breaks rules and hits back, without much worry about the effect on others.",
    levels: {
      lower: {
        daily: "You think before you act, keep to rules and feel it when you’ve hurt someone.",
        upside: "People can rely on you to stay steady and keep your word.",
        risk: "You may avoid risks that are worth taking, or hold on to guilt for longer than it helps.",
      },
      typical: {
        daily:
          "You can be spontaneous or push back against a rule now and then, and you usually think about what happens next.",
        upside: "Some boldness helps you act when others hesitate.",
        risk: "Stress or anger can shorten the gap between feeling something and doing it.",
      },
      higher: {
        daily:
          "You act fast, like a thrill, dislike being told what to do and hit back when pushed. You may not think much about how others felt.",
        upside: "You may act when others freeze, and you don’t get stuck in worry.",
        risk: "Quick reactions can lead to fights, broken promises or trouble with rules. People close to you may be hurt more often than you notice.",
      },
    },
    findings: [
      {
        text: "In a study of nearly 800 people early in their careers in Germany, higher scorers earned less, led others less often and were less satisfied with their career.",
        source: "spurk-2016",
      },
      {
        text: "Lab research suggests that different things set off aggression: a physical threat for people higher in this trait, and an insult for people higher in narcissism.",
        source: "jones-paulhus-2010",
      },
      {
        text: "Across 15 studies, it had no clear link with mental toughness, the ability to perform well under pressure.",
        source: "liang-2024",
      },
    ],
    questions: [
      "What usually happens in the minute before you do something you regret?",
      "When you act on impulse, who ends up dealing with what follows?",
    ],
  },
  sadism: {
    title: "Taste for harshness",
    term: "everyday sadism",
    summary:
      "How much someone enjoys watching aggression, or hurting and embarrassing other people, in everyday life.",
    levels: {
      lower: {
        daily:
          "Seeing people fight, get hurt or be humiliated puts you off, on screen as well as in life.",
        upside: "You’re likely to step in, or step away, when a joke turns cruel.",
        risk: "You may find sharp humour or a heated argument harder to sit through than others do.",
      },
      typical: {
        daily:
          "You might enjoy a violent film, a rough sport or sharp humour, without wanting anyone to be hurt for real.",
        upside: "Dark humour and competition can be fun when everyone is in on it.",
        risk: "Teasing is easy to misjudge. The person on the receiving end decides whether it was a joke.",
      },
      higher: {
        daily:
          "You may enjoy watching fights, winding people up or having power over someone, at least now and then.",
        upside:
          "Being open with yourself about this is useful. A high score can also come mainly from a taste for violent films, games or sport.",
        risk: "When someone else’s discomfort is part of the fun, they carry the cost. People can laugh along and still feel hurt.",
      },
    },
    findings: [
      {
        text: "In an experiment, people who scored higher were more willing than others to work for the chance to hurt someone who had done nothing to them.",
        source: "buckels-2013",
      },
      {
        text: "In two surveys with 1,215 people, it was the trait most closely linked with enjoying online trolling.",
        source: "buckels-2014",
      },
    ],
    questions: [
      "When you tease someone, how do you know whether they’re enjoying it?",
      "What is different on the days when you don’t feel like winding anyone up?",
    ],
  },
  morality: {
    title: "Playing fair",
    term: "Morality",
    summary: "How far someone avoids using people, cheating or getting in the way of others’ plans.",
    levels: {
      lower: {
        daily: "You may bend rules or steer people when there’s something to gain.",
        upside: "You may be quick to spot an opening, and ready to bargain hard.",
        risk: "People who feel used tend to remember it, even when nobody says anything.",
      },
      typical: {
        daily: "You mostly play straight, with the odd shortcut when a lot is at stake.",
        upside: "Others can see you as fair, and you still look after yourself.",
        risk: "Small shortcuts can add up in someone else’s eyes.",
      },
      higher: {
        daily:
          "You avoid cheating, using people or standing in their way, even when you could get away with it.",
        upside: "People can trust you with things that matter to them.",
        risk: "You may lose out to people who play rougher, or judge them quickly for it.",
      },
    },
    findings: [],
    questions: [
      "Is there a deal or a favour where the other person doesn’t know the full story?",
      "What would you do differently if they could see your reasons?",
    ],
  },
  altruism: {
    title: "Helping and concern",
    term: "Altruism",
    summary: "How far someone notices other people’s needs, and makes time to help.",
    levels: {
      lower: {
        daily:
          "You tend to get on with your own things. You may not notice when someone needs a hand, or feel it isn’t yours to give.",
        upside: "You protect your own time and energy.",
        risk: "People close to you can feel overlooked, even when you do care.",
      },
      typical: {
        daily: "You help when you see the need and have room for it.",
        upside: "You can give without wearing yourself out.",
        risk: "When you’re busy, other people’s needs can slip your notice.",
      },
      higher: {
        daily: "You notice when people need something and make time, often without being asked.",
        upside: "People feel looked after, and they know they can come to you.",
        risk: "You may take on too much, or say yes when you mean no.",
      },
    },
    findings: [],
    questions: [
      "Who around you is having a hard time at the moment? What would help them this week?",
      "When someone helped you recently, what made it feel like real help?",
    ],
  },
  cooperation: {
    title: "Keeping the peace",
    term: "Cooperation",
    summary: "How far someone avoids fights, insults, shouting and getting even.",
    levels: {
      lower: {
        daily:
          "You don’t avoid an argument. You may raise your voice, say something cutting or want to get even.",
        upside: "You say what’s wrong, so it doesn’t build up in silence.",
        risk: "Shouting and insults can make people afraid to be open with you.",
      },
      typical: {
        daily: "You prefer calm. Now and then you snap or hold a grudge.",
        upside: "You can disagree without it always turning into a fight.",
        risk: "What you say in anger can stay with someone longer than it stays with you.",
      },
      higher: {
        daily: "You avoid rows and insults, and you let things go instead of getting even.",
        upside: "People can raise a problem with you without fear of a scene.",
        risk: "You may keep quiet about things that need saying. Silence isn’t the same as agreement.",
      },
    },
    findings: [],
    questions: [
      "How do you come across when you’re angry? Who could you ask?",
      "When you feel like getting even, what do you want most: to be heard, to be safe, or for them to hurt too?",
    ],
  },
  modesty: {
    title: "Modesty",
    term: "Modesty",
    summary: "How far someone avoids boasting or seeing themselves as better than other people.",
    levels: {
      lower: {
        daily: "You think highly of yourself, and you’re comfortable saying so.",
        upside: "You back yourself, and you find it easy to put yourself forward.",
        risk: "Others can feel talked down to, or stop offering useful criticism.",
      },
      typical: {
        daily: "You know what you’re good at and don’t need to announce it.",
        upside: "You can take a compliment and give one.",
        risk: "You may still compare yourself with other people more than you’d like.",
      },
      higher: {
        daily: "You rarely mention what you do well, and you don’t see yourself as above others.",
        upside: "You leave room for other people to shine.",
        risk: "If this comes from low confidence, it can hold you back.",
      },
    },
    findings: [
      {
        text: "Two of the four statements are about thinking well of yourself. They seem to measure healthy confidence as much as modesty, so a low score here isn’t bad news by itself.",
        source: "titz-2025",
      },
    ],
    questions: [
      "What would you like to be recognised for? Does anyone know that?",
      "When did you last ask someone what it’s like to work or live with you?",
    ],
  },
  sympathy: {
    title: "Sympathy",
    term: "Sympathy",
    summary: "How far someone feels for people who are having a hard time.",
    levels: {
      lower: {
        daily:
          "Other people’s troubles don’t weigh on you much. You may see hardship as something people need to sort out themselves.",
        upside: "You can stay practical when others are overwhelmed.",
        risk: "Someone who wants comfort may get advice, or a shrug.",
      },
      typical: {
        daily: "You feel for people who are struggling, especially the ones you know.",
        upside: "You can care without being swept along by it.",
        risk: "People you don’t know, or don’t like, may get less of your concern than they need.",
      },
      higher: {
        daily: "Other people’s hardship moves you, including people you’ve never met.",
        upside: "People may feel understood when they talk to you.",
        risk: "Taking on other people’s pain can wear you out.",
      },
    },
    findings: [],
    questions: [
      "Whose situation do you find hardest to feel for? What might you not know about it?",
      "When people tell you about a problem, how do you find out whether they want advice or company?",
    ],
  },
  "pressure-tactics": {
    title: "Using bad feelings as pressure",
    term: "the Worsen scale",
    summary:
      "How readily someone makes others feel bad, through anger, criticism, shame or worry, to change what they do.",
    levels: {
      lower: {
        daily:
          "You rarely use anger, criticism or shame to get people to change. When something bothers you, you probably raise it another way or let it go.",
        upside: "People can make a mistake around you without bracing themselves.",
        risk: "If letting it go is a habit, others may not know when they’ve crossed a line.",
      },
      typical: {
        daily:
          "Now and then you use a sharp word, a telling-off or a cold mood to get your point across, perhaps when you’re stressed or feel unheard.",
        upside: "People can tell when something matters to you.",
        risk: "What feels like a small push to you can land much harder on the other person.",
      },
      higher: {
        daily:
          "You may often use anger, criticism or embarrassment to get people to do something, or to stop them doing it.",
        upside: "It can get quick results, and people rarely wonder where you stand.",
        risk: "People may go along with you because they’re wary of you, and hide mistakes instead of telling you about them.",
      },
    },
    findings: [
      {
        text: "In a UK study with more than 220 students, people who scored higher here scored lower on empathy, on agreeableness and on honesty-humility, a trait about fairness and modesty.",
        source: "austin-2018",
      },
      {
        text: "Men scored higher than women on this scale, among both UK and Canadian students.",
        source: "austin-2018",
      },
    ],
    questions: [
      "When did you last raise your voice or criticise someone to get something done? What did you want from them?",
      "How could you have asked for it directly?",
      "Who goes quiet around you when you’re annoyed?",
    ],
  },
  "insincere-tactics": {
    title: "Guilt, sulking and flattery",
    term: "the Inauthentic scale",
    summary:
      "How often someone uses sulking, guilt, sympathy or flattery to get a result, without asking for it outright.",
    levels: {
      lower: {
        daily:
          "You tend to say what you want instead of hinting, sulking or buttering people up.",
        upside: "People don’t have to guess what you mean or what you’re after.",
        risk: "Being direct can come across as blunt. A little charm does no harm.",
      },
      typical: {
        daily:
          "You sometimes sulk, play for sympathy or pay a compliment with a purpose, about as often as most people.",
        upside: "You can smooth things over, and you notice what moves people.",
        risk: "Hints and moods are easy to misread. The other person may feel blamed without knowing what for.",
      },
      higher: {
        daily:
          "You may often lean on guilt, sulking, sympathy or flattery to get someone to do what you’d like.",
        upside: "It can work in the short run, and it spares you an awkward conversation.",
        risk: "When people notice, they may stop believing your compliments, or feel that they’re always making something up to you.",
      },
    },
    findings: [
      {
        text: "In a UK study with more than 220 students, people who scored higher here scored lower on honesty-humility, a trait about fairness and modesty, and a little lower on empathy.",
        source: "austin-2018",
      },
    ],
    questions: [
      "When did you last go quiet or sulk? What were you hoping the other person would do?",
      "Which request do you find hard to say out loud?",
      "When has someone made you feel guilty on purpose? What did that do to the two of you?",
    ],
  },
  comforting: {
    title: "Comforting people",
    term: "the Enhance scale",
    summary:
      "How readily someone reassures, listens and helps when another person is worried or upset.",
    levels: {
      lower: {
        daily:
          "When someone is upset, you may not know what to say, or you may prefer to give them space.",
        upside: "You’re unlikely to take over other people’s problems.",
        risk: "People may think you haven’t noticed or don’t mind, even when you do.",
      },
      typical: {
        daily:
          "You usually try to reassure or help when someone is worried, though not always and not with everyone.",
        upside: "People can find some comfort with you without feeling crowded.",
        risk: "When you’re busy or tired, you may offer a quick fix when they wanted you to listen.",
      },
      higher: {
        daily:
          "You tend to step in with calm, understanding and practical help when someone is struggling.",
        upside: "People are likely to come to you when something is wrong.",
        risk: "You may carry more than your share, or jump to solutions before the other person is ready.",
      },
    },
    findings: [
      {
        text: "In a UK study with more than 220 students, people who scored higher here also scored higher on empathy.",
        source: "austin-2018",
      },
    ],
    questions: [
      "When someone close to you is upset, what do you do first?",
      "How do you find out whether they want comfort, advice or company?",
      "Who comforts you?",
    ],
  },
  "cheering-up": {
    title: "Cheering people up",
    term: "the Divert scale",
    summary:
      "How often someone uses humour, cheerfulness or a change of subject to lift another person’s mood.",
    levels: {
      lower: {
        daily: "You rarely joke or change the subject to lift someone’s mood.",
        upside: "People can be sad or angry around you without being hurried out of it.",
        risk: "A tense moment may last longer than it needs to.",
      },
      typical: {
        daily: "You sometimes use a joke or a cheerful word to lighten the mood, if the moment allows it.",
        upside: "You can take the edge off a tense situation.",
        risk: "You may not always notice when someone would rather be heard than cheered up.",
      },
      higher: {
        daily: "You often reach for humour or cheerfulness when someone is low, angry or awkward.",
        upside: "People may feel lighter after spending time with you.",
        risk: "Someone who is really struggling may feel brushed aside.",
      },
    },
    findings: [
      {
        text: "Among both UK and Canadian students, people who scored higher here said they were in a better mood themselves.",
        source: "austin-2018",
      },
    ],
    questions: [
      "When you make a joke in a tense moment, who is it for: them or you?",
      "How can you tell whether someone wants to be cheered up?",
    ],
  },
  "hiding-feelings": {
    title: "Hiding your own feelings",
    term: "the Conceal scale",
    summary: "How much someone keeps their own hurt, anger or worry from other people.",
    levels: {
      lower: {
        daily: "When you’re hurt or angry, the people around you usually find out.",
        upside: "Others know how you are, and that gives them the chance to help.",
        risk: "A strong reaction in the moment may say more than you meant to.",
      },
      typical: {
        daily:
          "You share some feelings and keep others to yourself, depending on who you’re with.",
        upside: "You can choose your moment.",
        risk: "What you keep back may come out later as irritation or distance.",
      },
      higher: {
        daily:
          "You tend to play down hurt, anger or low moods, and to deal with problems on your own.",
        upside: "You can stay composed when other people need you to.",
        risk: "People can’t respond to something they don’t know about, and carrying it alone can be lonely.",
      },
    },
    findings: [
      {
        text: "Among both UK and Canadian students, people who hid their feelings more were a little less satisfied with their lives.",
        source: "austin-2018",
      },
    ],
    questions: [
      "Who knows when you’re having a hard time? How would they know?",
      "What do you expect would happen if you told someone?",
    ],
  },
  "wanting-to-help": {
    title: "Wanting to help",
    term: "affective drive",
    summary:
      "How much someone wants to help other people and to take their feelings into account.",
    levels: {
      lower: {
        daily:
          "Helping may not be the first thing on your mind, and you may act before you think about how others will take it.",
        upside: "You’re clear about your own priorities, and you don’t get drawn into every problem.",
        risk: "People may feel that they can’t turn to you, or that their feelings come second.",
      },
      typical: {
        daily:
          "You like to help and you think about people’s feelings, as long as it doesn’t cost you too much.",
        upside: "You can be kind without wearing yourself out.",
        risk: "When you’re under pressure, other people’s feelings may slip off your list.",
      },
      higher: {
        daily: "You want to help, and you usually think about how your actions will affect people.",
        upside: "People are likely to feel looked after around you.",
        risk: "You may help before anyone has asked, or give more than you can spare.",
      },
    },
    findings: [
      {
        text: "Of the five parts of empathy in this questionnaire, this one was the best guide to how much people wanted to be social, measured with a separate questionnaire.",
        source: "batchelder-2017",
      },
    ],
    questions: [
      "Whose feelings did you take into account in your last big decision? Whose did you forget?",
      "When do you help because you want to, and when because you feel you should?",
    ],
  },
  "taking-their-view": {
    title: "Wanting to see their side",
    term: "cognitive drive",
    summary:
      "How much someone wants to know what other people think and how things look from where they stand.",
    levels: {
      lower: {
        daily:
          "In a disagreement you may stay with your own view, and what the other person thinks may not interest you much.",
        upside: "You don’t lose yourself in other people’s opinions.",
        risk: "You may miss something that would change your mind, and the other person may feel unheard.",
      },
      typical: {
        daily:
          "You’re often curious about how others see things, though perhaps less so when you’re upset with them.",
        upside: "You can weigh another view without dropping your own.",
        risk: "Your curiosity may stop just when it would help most, in the middle of an argument.",
      },
      higher: {
        daily:
          "You like to understand what people think, and you try to see their side before you judge them.",
        upside: "It can help you settle disagreements and spot misunderstandings early.",
        risk: "You may think so hard about their side that you forget to say yours.",
      },
    },
    findings: [
      {
        text: "Imagining someone’s point of view didn’t make people any better at guessing it. In 25 experiments, what helped was asking them.",
        source: "eyal-2018",
      },
    ],
    questions: [
      "Think of your last argument. Could you explain the other person’s view in words they’d agree with?",
      "What could you have asked them?",
    ],
  },
  "reading-people": {
    title: "Reading people",
    term: "cognitive ability",
    summary: "How well someone feels they pick up what other people are thinking or feeling.",
    levels: {
      lower: {
        daily:
          "You may find it hard to tell what people mean or feel, and their reactions can surprise you.",
        upside: "You may be more likely to ask than to assume.",
        risk: "You may miss a hint that someone is uncomfortable, without meaning to.",
      },
      typical: {
        daily:
          "You usually notice when someone is uncomfortable, and you sometimes misread a person or a mood.",
        upside: "You pick up enough to get along with most people.",
        risk: "It’s easy to be sure and wrong. Checking costs little.",
      },
      higher: {
        daily:
          "You feel you’re quick to notice when someone is uncomfortable, or says one thing and means another.",
        upside: "You can respond before a small problem grows.",
        risk: "Reading people well can be used to look after them or to steer them. And feeling sure isn’t the same as being right.",
      },
    },
    findings: [
      {
        text: "On a similar questionnaire, autistic people scored lower on average, and they differed from one another more than other people did. The average says little about any one person.",
        source: "brett-2025",
      },
    ],
    questions: [
      "How do you check whether you’ve read someone correctly?",
      "When did you last get someone’s feelings wrong? How did you find out?",
    ],
  },
  "responding-to-feelings": {
    title: "Responding to feelings",
    term: "affective ability",
    summary: "How well someone feels they respond when another person shares their feelings.",
    levels: {
      lower: {
        daily: "When someone opens up, you may feel unsure what to do or say.",
        upside: "You’re unlikely to pretend that you understand when you don’t.",
        risk: "People may share less with you, and you may not know why.",
      },
      typical: {
        daily: "You can usually respond to someone’s feelings, though some moments leave you stuck.",
        upside: "People can talk to you about feelings, and about everything else.",
        risk: "When you don’t know what to say, your silence may look like not caring.",
      },
      higher: {
        daily: "You feel at ease with other people’s feelings, and friends may often confide in you.",
        upside: "People are likely to feel understood around you.",
        risk: "You may end up as everyone’s listener. Your own feelings need room too.",
      },
    },
    findings: [
      {
        text: "In a study with 115 students, people felt more understood by someone who listened actively than by someone who gave advice. The difference was small.",
        source: "weger-2014",
      },
    ],
    questions: [
      "What do you usually say when someone tells you about a hard day?",
      "What helps you when you’re the one who is upset?",
    ],
  },
  "feeling-with-others": {
    title: "Feeling with others",
    term: "affective reactivity",
    summary: "How strongly other people’s feelings rub off on someone.",
    levels: {
      lower: {
        daily:
          "Other people’s moods may not affect you much, and you tend to keep out of their emotional problems.",
        upside: "You can stay calm when others are upset, and that can help in a crisis.",
        risk: "You may come across as cold, even when you do care.",
      },
      typical: {
        daily: "Other people’s feelings reach you, but they don’t usually take over.",
        upside: "You can share someone’s joy or worry and still think clearly.",
        risk: "You may switch off when there’s a lot going on, just when someone needs you.",
      },
      higher: {
        daily:
          "You feel other people’s joy and pain strongly. When someone cries, you may be close to tears too.",
        upside: "People can sense that what happens to them matters to you.",
        risk: "Strong feelings can wear you out, or make you pull back to protect yourself.",
      },
    },
    findings: [
      {
        text: "Of the five parts of empathy in this questionnaire, this one showed the largest difference between women and men. Women scored about two points higher, on a scale from 7 to 28.",
        source: "batchelder-2017",
      },
    ],
    questions: [
      "Whose feelings affect you most? Whose barely reach you?",
      "What do you do when someone’s distress becomes too much for you?",
    ],
  },
  extraversion: {
    title: "Outgoingness",
    term: "Extraversion",
    summary: "How much someone enjoys company, talking and being noticed.",
    levels: {
      lower: {
        daily: "You’d rather listen than hold the floor, and a crowd can tire you.",
        upside: "You leave other people space to talk.",
        risk: "People can mistake quiet for coldness.",
      },
      typical: {
        daily: "You enjoy company and quiet by turns.",
        upside: "You can fit in with lively groups and calm ones.",
        risk: "People may not know which of the two you want, unless you say.",
      },
      higher: {
        daily: "You enjoy company, talk easily and don’t mind being noticed.",
        upside: "You find it easy to start a conversation.",
        risk: "Quieter people can struggle to get a word in.",
      },
    },
    findings: [],
    questions: ["In your last group conversation, who spoke least? Did anyone ask them?"],
  },
  agreeableness: {
    title: "Warmth",
    term: "Agreeableness",
    summary: "How much someone feels for other people and takes an interest in them.",
    levels: {
      lower: {
        daily: "Other people’s feelings aren’t usually your first thought.",
        upside: "You can make an unpopular decision without agonising over it.",
        risk: "People may think you don’t care, even when you do.",
      },
      typical: {
        daily: "You take an interest in people, within limits.",
        upside: "You can be kind and still say no.",
        risk: "On a bad day, interest in others may be the first thing to go.",
      },
      higher: {
        daily: "You pick up on people’s feelings and want to know how they’re doing.",
        upside: "People may feel heard and at ease with you.",
        risk: "You may put others first until there’s little left for you.",
      },
    },
    findings: [],
    questions: ["Who did you last ask how they were, and then wait for the real answer?"],
  },
  conscientiousness: {
    title: "Orderliness",
    term: "Conscientiousness",
    summary: "How much someone likes order and gets things done on time.",
    levels: {
      lower: {
        daily: "You’re relaxed about mess and deadlines.",
        upside: "You can stay flexible when plans change.",
        risk: "Other people may end up picking up what you forget.",
      },
      typical: {
        daily: "You keep things in order when it matters.",
        upside: "You can be organised without being rigid.",
        risk: "Under pressure, small jobs may slip.",
      },
      higher: {
        daily: "You like order and get things done straight away.",
        upside: "People can count on you.",
        risk: "You may lose patience with people who work differently.",
      },
    },
    findings: [],
    questions: ["Is there a promise you’ve made that someone is still waiting for?"],
  },
  neuroticism: {
    title: "Emotional ups and downs",
    term: "Neuroticism",
    summary: "How often someone’s mood swings, or they get upset.",
    levels: {
      lower: {
        daily: "You’re relaxed most of the time and seldom feel low.",
        upside: "You may stay calm when things go wrong.",
        risk: "You may underestimate how upset someone else is.",
      },
      typical: {
        daily: "Your mood moves with what happens, and it usually settles again.",
        upside: "Your feelings tell you something useful about what matters to you.",
        risk: "A bad week can change how you read other people.",
      },
      higher: {
        daily: "Your mood changes often, and things upset you easily.",
        upside: "You may notice early when something is wrong.",
        risk: "Strong feelings are tiring, and they can spill over onto people near you. If this is wearing you down, a GP or counsellor can help.",
      },
    },
    findings: [],
    questions: ["What helps you settle after something upsets you? Do the people close to you know?"],
  },
  intellect: {
    title: "Imagination and ideas",
    term: "Intellect or Imagination",
    summary: "How much someone enjoys imagination and abstract ideas.",
    levels: {
      lower: {
        daily: "You prefer practical things to abstract ideas.",
        upside: "You keep plans down to earth.",
        risk: "You may dismiss an idea before its use is clear.",
      },
      typical: {
        daily: "You enjoy ideas when they lead somewhere.",
        upside: "You can move between the big picture and the details.",
        risk: "You may stick with what you know when something new would serve you better.",
      },
      higher: {
        daily: "You have a vivid imagination and like abstract ideas.",
        upside: "You may see possibilities that others miss.",
        risk: "You may lose sight of practical details, or of people who don’t share your interest.",
      },
    },
    findings: [],
    questions: ["When did someone last change how you see something?"],
  },
} as const satisfies Record<string, ConstructText>;

export type ConstructId = keyof typeof constructs;

/** Findings about a questionnaire as a whole, shown once per result page. Keyed by its id. */
const darkTraits: Finding[] = [
  {
    text: "These traits overlap a lot, and all of them go with lower agreeableness, a broad trait about warmth and fairness.",
    source: "muris-2017",
  },
  {
    text: "They can change. In a 16-week study with 467 students, weekly challenges that practised kindness lowered scores on Machiavellianism, narcissism and psychopathy.",
    source: "hudson-2022",
  },
];

export const instrumentFindings: Record<string, Finding[]> = {
  sd3: darkTraits,
  sd4: darkTraits,
  "ipip-impact": [
    {
      text: "All five scales are parts of agreeableness. Across 142 meta-analyses, higher agreeableness went with better outcomes for 93% of the things researchers measured. Most of the links were modest.",
      source: "wilmot-ones-2022",
    },
    {
      text: "There can be a price. In four studies, more agreeable people earned less on average, and the gap was larger for men.",
      source: "judge-2012",
    },
  ],
  ecq: [
    {
      text: "Empathy can grow with practice. Across 18 randomised trials, people who were trained in it scored higher afterwards than people who weren’t.",
      source: "teding-2016",
    },
  ],
  "mini-ipip": [
    {
      text: "When 78 published links between these broad traits and life outcomes were tested again, 87% held up. The links were usually a little weaker than first reported.",
      source: "soto-2019",
    },
  ],
};
