import { vary } from "../wording";
import type { Ctx, Opt } from "./context";
import type { Post } from "./state";

export type Job = {
  title: string;
  text: (c: Ctx) => string;
  options: (c: Ctx) => Opt[];
};
const job = (
  title: string,
  text: (c: Ctx) => string,
  ...options: ((c: Ctx) => Opt)[]
): Job => ({ title, text, options: (c) => options.map((o) => o(c)) });
const skilled = (c: Ctx, base: number) =>
  Math.round(Math.min(90, Math.max(15, base + (c.m.craft - 40) / 2)));

// One assignment a year. Each comes up once in a life, in an order of its own.
export const jobs: Record<Post, Job[]> = {
  runner: [
    job(
      "The wrong sandwich",
      (c) =>
        `${c.boss} runs the station. They asked for no egg. There is egg. You’re on in ninety seconds, holding the other sandwich, and it’s yours.`,
      () => ({
        label: "Hand over your own",
        line: "You went hungry. By Friday you were being asked for by name, mostly about sandwiches.",
        fx: { craft: 6, crew: 6 },
      }),
      () => ({
        label: "Say egg is good for the voice",
        line: "It went round the building as medical advice. Three presenters now eat eggs.",
        fx: { craft: 4, name: 3 },
      }),
    ),
    job(
      "Autocue",
      () =>
        "The autocue operator has fainted. You know how to scroll. The newsreader reads whatever you put in front of them, including, last year, “pause for effect”.",
      (c) => ({
        label: "Take over the scroll",
        odds: skilled(c, 70),
        line: "You matched the breathing. Nobody noticed, which is the highest praise the job has.",
        fx: { craft: 12, crew: 6 },
        miss: [
          "You scrolled the whole bulletin in forty seconds. The newsreader kept up, and had to lie down.",
          { craft: 5, name: 2 },
        ],
      }),
      () => ({
        label: "Fetch a doctor",
        line: "The operator had skipped lunch. They taught you the machine afterwards, one chip at a time.",
        fx: { craft: 6, crew: 10 },
      }),
    ),
    job(
      "A spare microphone",
      (c) =>
        `A water main has burst outside the building and every reporter is at a wedding. ${c.camera} is on camera. They look you up and down. “You’ll do from the waist up.”`,
      () => ({
        label: "Go on air",
        line: "You said “water” eleven times in a minute. They used thirty seconds of it.",
        fx: { craft: 10, name: 4 },
      }),
      () => ({
        label: "Find the plumber instead",
        line: "The plumber explained it better than any reporter could. You got a credit, spelled wrong.",
        fx: { craft: 7, crew: 8 },
      }),
    ),
    job(
      "What the car heard",
      (c) =>
        `You drive ${c.Rival}, a young reporter, home from a shoot. They spend it on the phone, dictating a story you found. They say “I” a lot.`,
      () => ({
        label: "Say it was your story",
        line: "There was a long silence, and then a small correction. You were named fourth.",
        fx: { craft: 6, rival: -6, trust: 3 },
      }),
      (c) => ({
        label: "Keep driving",
        line: `${c.Rival} tipped you. You’ve kept the coin, and you know exactly where it is.`,
        fx: { craft: 4, rival: 8 },
      }),
    ),
  ],
  weather: [
    job(
      "Eighty per cent",
      () =>
        "The computer says eighty per cent chance of rain on carnival day. The mayor has rung to ask if it could be a different number.",
      () => ({
        label: "Say eighty",
        line: "Nobody came, and it rained. You’ve never been so pleased to be wet.",
        fx: { trust: 9, ratings: -3, craft: 3 },
      }),
      () => ({
        label: "Say “a chance of magic”",
        line: "Four thousand people got soaked. The brass band had to be tipped out.",
        fx: { name: 8, trust: -9 },
      }),
    ),
    job(
      "The green dress code",
      () =>
        "You’ve worn green in front of the green screen. For two minutes you were a head and hands, floating over the sea.",
      () => ({
        label: "Carry on, and wave",
        line: "It’s been watched nine million times. A child came to a party dressed as your hands.",
        fx: { name: 14, mood: 3 },
      }),
      () => ({
        label: "Ask for it to be taken down",
        line: "That made the other station show it.",
        fx: { name: 6, trust: 2, mood: -3 },
      }),
    ),
    job(
      "Cyclone",
      (c) =>
        `A cyclone is four hours out. ${c.Boss}, who runs the station, would like you to stand in it. They’ve found a lamp post for you to hold.`,
      (c) => ({
        label: "Hold the lamp post",
        odds: skilled(c, 65),
        line: "You stayed upright, just. A wheelie bin passed you twice.",
        fx: { name: 12, craft: 5, fitness: -2 },
        miss: [
          "The lamp post went. You were found in a hedge, still reading out the pressure.",
          { name: 9, fitness: -10, mood: -4 },
        ],
      }),
      () => ({
        label: "Stay in and read the shelter list",
        line: "You read it every ten minutes until dawn. An old man wrote to say he’d been on the wrong side of the river until the fourth time.",
        fx: { trust: 14, craft: 4 },
      }),
    ),
    job(
      "Thirty years of Julys",
      () =>
        "You’ve found a box of old forecasts. Every July is hotter than the last. It makes one very plain line on a chart.",
      () => ({
        label: "Show the line",
        line: "You got a sack of letters. Half said thank you. The rest used capitals.",
        fx: { trust: 10, craft: 6, name: 4, ratings: -2 },
      }),
      () => ({
        label: "Do the barbecue forecast",
        line: "It was a lovely barbecue forecast. You put the box back where it was.",
        fx: { mood: -3, name: 4 },
      }),
    ),
  ],
  reporter: [
    job(
      "The doorstep",
      (c) =>
        `A boy has drowned. ${c.Boss}, who runs the station, wants his mother on camera by six. She’s at the window. She has seen the van.`,
      () => ({
        label: "Knock, and ask",
        line: "His mother wanted to talk about him, as it happens. She talked for an hour. You used eleven seconds and have never felt good about it.",
        fx: { craft: 6, name: 6, mood: -5, trust: 2 },
      }),
      () => ({
        label: "Put a note through and leave",
        line: "You had nothing at six. His mother rang on the Sunday, and asked for you.",
        fx: { trust: 10, mood: 1, craft: 3 },
      }),
    ),
    job(
      "The councillor’s garage",
      (c) =>
        `A councillor has forty council laptops in the garage. ${c.Rival} has the story too. They’d go tonight. You still need a second source.`,
      (c) => ({
        label: "Go tonight",
        odds: skilled(c, 55),
        line: "It was true. You beat everyone by twelve hours. The garage door did most of the work.",
        fx: { name: 10, craft: 5, rival: -6 },
        miss: [
          "They were forty empty boxes, for a school play about robots. You apologised to a cast of nine-year-olds.",
          { trust: -12, name: 4, rival: 4 },
        ],
      }),
      (c) => ({
        label: "Wait for the second source",
        line: `${c.Rival} ran it first and got the number wrong. You ran it second and got the councillor.`,
        fx: { trust: 9, craft: 7 },
      }),
    ),
    job(
      "Strike a light",
      () =>
        "The factory walkout was over before you arrived. The pickets are willing to do it again for the camera. They’ve kept the brazier going.",
      () => ({
        label: "Have them march again",
        line: "It looked marvellous. One of them had been practising. You told nobody, and the tape went in the library.",
        fx: { name: 8, ratings: 6, dirt: "faked" },
      }),
      () => ({
        label: "Film the empty gate",
        line: "You filmed a cold brazier and a glove. People said it was the saddest thing on all week.",
        fx: { craft: 8, trust: 6 },
      }),
    ),
    job(
      "Live from the duck",
      () =>
        "A duck has adopted a zebra crossing. It is the slowest news day since records began. You have four minutes, live, and the duck has left.",
      (c) => ({
        label: "Interview the crossing",
        odds: skilled(c, 60),
        line: "You filled four minutes with a lollipop lady and a feather. It’s shown to students.",
        fx: { craft: 9, name: 9 },
        miss: [
          "You said “well” and looked at a road. People still shout “well” at you from cars.",
          { name: 8, mood: -5 },
        ],
      }),
      () => ({
        label: "Hand back to the studio",
        line: "They showed the duck from yesterday. You had a pie.",
        fx: { craft: 2, mood: 3 },
      }),
    ),
    job(
      "Off the record",
      (c) =>
        `A nurse shows you the real waiting list, in confidence. Her hospital will know who talked. ${c.Cam}, on camera, has already stopped filming. They’re waiting for you.`,
      () => ({
        label: "Run it without a hint of who",
        line: "The hospital denied it, then hired forty people. The nurse sends a card each year, unsigned.",
        fx: { trust: 12, crew: 6, craft: 4 },
      }),
      () => ({
        label: "Run it with the nurse’s voice",
        line: "You disguised the voice. Her matron recognised the cough. She lost her job by Friday.",
        fx: { name: 11, trust: -8, crew: -14, mood: -6 },
      }),
    ),
  ],
  foreign: [
    job(
      "Consul, unwell",
      () =>
        "An ambassador has died in bed in a quiet capital. It isn’t his bed. Both governments have asked you, separately, to say he was alone.",
      () => ({
        label: "Report the bed",
        line: "You were asked to leave two countries on the same day, which the desk had framed.",
        fx: { name: 9, trust: 6, craft: 4 },
      }),
      () => ({
        label: "Report the illness",
        line: "Both governments sent hampers. You ate the evidence.",
        fx: { trust: -5, mood: 3, cash: 800, dirt: "freebie" },
      }),
    ),
    job(
      "Grain",
      () =>
        "There’s no war here, so there’s no slot. There is only a harvest that didn’t come up, for the third year, and a clinic that weighs babies.",
      (c) => ({
        label: "Fight for the slot",
        odds: skilled(c, 50),
        line: "You got six minutes after the sport. It raised enough for two years of grain. Nobody gives a prize for grain.",
        fx: { trust: 14, craft: 6, strain: 5 },
        miss: [
          "They gave you forty seconds, and cut it for a royal dog. You rang in some of your own money.",
          { trust: 4, mood: -8, strain: 6 },
        ],
      }),
      () => ({
        label: "Pitch something they’ll run",
        line: "They ran the one about the hotel for cats. It won the night.",
        fx: { ratings: 8, name: 6, mood: -4 },
      }),
    ),
    job(
      "The election observers",
      (c) =>
        `The president has won with a hundred and four per cent. Your visa is up tomorrow. ${c.Cam}, your camera operator, has the ballot boxes on film, in their sock.`,
      () => ({
        label: "Carry the card out yourself",
        line: "Nobody searched your shoe. The extra four per cent resigned within the month.",
        fx: { name: 10, trust: 8, crew: 8, strain: 4 },
      }),
      (c) => ({
        label: `Let ${c.Cam} carry it`,
        line: `They held ${c.camera} at the airport for nine hours. You were already on the plane. ${c.Cam} has never mentioned it, and has never sat next to you since.`,
        fx: { name: 10, trust: 6, crew: -16, mood: -4 },
      }),
    ),
    job(
      "Bureau",
      () =>
        "Head office wants to close your bureau and send you abroad only when there’s something on fire. They’ve asked you to write the memo.",
      () => ({
        label: "Write a different memo",
        line: "You listed every story that had started quietly. They closed half of it. It was a good memo.",
        fx: { trust: 6, craft: 5, crew: 10 },
      }),
      () => ({
        label: "Write theirs",
        line: "You got a better chair. The translator got four weeks’ pay and a mug.",
        fx: { cash: 4000, crew: -12, mood: -3 },
      }),
    ),
  ],
  sofa: [
    job(
      "The llama",
      (c) =>
        `The llama is meant to be calm. ${c.Rival} is on the sofa with you this week. They’ve told the llama you’re the one with the carrot. You are four minutes from the finance minister.`,
      () => ({
        label: "Ask the llama about the budget",
        line: "It gave the clearest answer of the morning. The minister refused to follow it.",
        fx: { ratings: 15, name: 8, trust: -2 },
      }),
      () => ({
        label: "Have it taken out",
        line: "It left in its own time, by way of the cake.",
        fx: { ratings: 4, trust: 3 },
      }),
    ),
    job(
      "Ten past eight",
      () =>
        "A guest here to talk about jam has started talking about her husband instead. She’s rolled up a sleeve. The jam people are in your ear.",
      () => ({
        label: "Put down the jam",
        line: "You gave her the whole half hour. The helpline took six hundred calls before nine. One of them was from somebody you work with.",
        fx: { trust: 15, ratings: 6, mood: 2 },
      }),
      () => ({
        label: "Go to the break",
        line: "When you came back there was a man with a spoon. You asked him about pectin.",
        fx: { cash: 1500, trust: -10, mood: -8 },
      }),
    ),
    job(
      "Three in the morning",
      () =>
        "You get up at ten to three. You had a dream in which you were asleep. The make-up artist has started using the word “structural”.",
      () => ({
        label: "Tell viewers how tired you are",
        line: "Shift workers wrote in from everywhere. Somebody knitted you a pillow with your own face on it.",
        fx: { trust: 8, ratings: 6, mood: 3 },
      }),
      () => ({
        label: "More coffee, more teeth",
        line: "You beamed for two hours and then tried to unlock your house with a spoon.",
        fx: { ratings: 9, mood: -7, fitness: -4 },
      }),
    ),
    job(
      "Miracle tablets",
      (c) =>
        `A guest sells seaweed tablets that cure “most things, and sorrow”. ${c.Boss}, who runs the station, has shares. They’d like you to take one on air.`,
      () => ({
        label: "Take it, and smile",
        line: "You burped for a week. A woman in Newcastle stopped her real tablets. You got the letter from her sister.",
        fx: { cash: 6000, ratings: 6, trust: -14, mood: -5, dirt: "freebie" },
      }),
      (c) => ({
        label: "Ask what’s in them",
        line: `The guest said “the sea”. ${c.Boss} had you doing the traffic for a month.`,
        fx: { trust: 13, ratings: 3 },
      }),
    ),
  ],
  anchor: [
    job(
      "Dead air",
      () =>
        "The autocue has gone. So have the lights, and the clock. Somewhere beyond the desk two million people are looking at you, and you are looking at a blank page.",
      (c) => ({
        label: "Talk to them",
        odds: skilled(c, 55),
        line: "You told them what you knew, in order, for eleven minutes. When the lights came back, the floor crew were sitting down listening.",
        fx: { trust: 14, name: 8, ratings: 8, craft: 4 },
        miss: [
          "You told them about a dog you’d once had. Then you said the dog’s name again. Then the lights came back.",
          { name: 7, ratings: 4, trust: -4, mood: -6 },
        ],
      }),
      () => ({
        label: "Sit still until it’s fixed",
        line: "You didn’t blink for six minutes. People thought it was a tribute, and weren’t sure to whom.",
        fx: { name: 3, ratings: -3 },
      }),
    ),
    job(
      "The minister’s three answers",
      () =>
        "The minister has answered a different question three times. You can ask it again. The producer says you have forty seconds and a story about otters.",
      () => ({
        label: "Ask it a fourth time",
        line: "And a fifth, and a ninth. On the eleventh the minister said “yes”, very quietly. They show it in schools.",
        fx: { trust: 12, name: 9, ratings: 5 },
      }),
      () => ({
        label: "Go to the otters",
        line: "The minister sent you a card. The otters did very well.",
        fx: { ratings: 7, trust: -8 },
      }),
    ),
    job(
      "Breaking",
      (c) =>
        `A bridge has come down in the rush hour. ${c.Rival}’s channel is already saying forty dead. You have one source, who can’t see the whole bridge.`,
      () => ({
        label: "Say only what you know",
        line: "It was six. Six families heard it from a police officer and not from you. You finished third that night.",
        fx: { trust: 16, ratings: -8 },
      }),
      (c) => ({
        label: "Match the forty",
        odds: 30,
        line: "It was forty-one. You’ve never been less pleased to be right.",
        fx: { ratings: 14, name: 6, mood: -6 },
        miss: [
          `It was six. You’d told thirty-four families the wrong thing. ${c.Rival} blamed the same source and got away with it.`,
          { trust: -18, ratings: 5, mood: -9 },
        ],
      }),
    ),
    job(
      "The giggles",
      () =>
        "You are reading the death of a cheesemaker. The cheesemaker’s name is Mr Brie. You have felt something begin, low down, and there are two paragraphs left.",
      () => ({
        label: "Bite your own hand",
        line: "You finished with tears on your face. His widow wrote to say nobody else had seemed so moved.",
        fx: { trust: 6, name: 4, mood: 4 },
      }),
      () => ({
        label: "Let it out",
        line: "You had to be replaced by a picture of a harbour. His widow wrote. She said he’d waited his whole life for somebody to laugh.",
        fx: { name: 12, ratings: 8, trust: -3, mood: 6 },
      }),
    ),
    job(
      "An owner’s note",
      (c) =>
        `There’s a story about a factory that leaks. ${c.Channel} is owned by the people who own the factory. ${c.boss} has left your script on the desk with a page missing.`,
      () => ({
        label: "Read the missing page",
        line: "You knew it by heart. The line from the gallery went quiet, and stayed quiet until the weather.",
        fx: { trust: 15, name: 6, crew: 6, ratings: -4 },
      }),
      () => ({
        label: "Read what’s there",
        line: "It was smooth. The river wasn’t mentioned. There was something in your pigeonhole at Christmas.",
        fx: { cash: 9000, trust: -9, mood: -4 },
      }),
    ),
  ],
  chat: [
    job(
      "The guest who won’t talk",
      () =>
        "Tonight’s film star answers everything with “no”. You’re nine minutes in. The band has started looking for its coats.",
      (c) => ({
        label: "Stop talking too",
        odds: skilled(c, 55),
        line: "You both sat there for two whole minutes. Then the star laughed, and told you about the house fire.",
        fx: { ratings: 15, name: 8, trust: 6 },
        miss: [
          "You both sat there for two whole minutes. Then the star left. The band played something for the chair.",
          { ratings: 5, name: 5, mood: -4 },
        ],
      }),
      () => ({
        label: "Do a card trick",
        line: "You know one trick. It went wrong. The star said “no” with real feeling.",
        fx: { ratings: 3, mood: 1 },
      }),
    ),
    job(
      "The surprise",
      (c) =>
        `${c.Boss}, who runs the station, has found a singer’s father, who left when she was four. She doesn’t know he’s behind the curtain. He’s combing his hair.`,
      () => ({
        label: "Open the curtain",
        line: "The singer stood up, took off the microphone and walked out through the kitchen. It was the most watched hour of the year.",
        fx: { ratings: 20, name: 9, trust: -14, mood: -5, dirt: "cruel" },
      }),
      () => ({
        label: "Tell her first, in the corridor",
        line: "The singer asked for five minutes, and then for his number. She sang twice. Nobody at home ever knew why it was so good.",
        fx: { trust: 9, ratings: 5, mood: 5 },
      }),
    ),
    job(
      "Your monologue",
      () =>
        "The writers have a joke about a politician’s daughter. It’s a good one. She’s fifteen. You’ve heard the audience tonight, and they’re in the mood.",
      () => ({
        label: "Tell it",
        line: "It brought the house down. Somebody wrote it on her locker.",
        fx: { ratings: 10, trust: -11, mood: -4, dirt: "cruel" },
      }),
      () => ({
        label: "Tell one about yourself",
        line: "It was about your knees. It got a smaller laugh, and everyone went home friends.",
        fx: { ratings: 4, trust: 7 },
      }),
    ),
    job(
      "The last guest",
      (c) =>
        `An old comic is dying, and wants to do his act once more. ${c.Cam}, on camera one, learnt the trade from him. The insurers have asked what happens if it’s tonight.`,
      () => ({
        label: "Put him on last",
        line: "He did eight minutes, sitting down, and every one landed. He died on the Thursday. You still have the chair.",
        fx: { trust: 12, ratings: 8, crew: 15, mood: 3 },
      }),
      (c) => ({
        label: "Send flowers",
        line: `He sent the flowers back with a joke on the card. It was filthy, and very good. ${c.Cam} read it out to everybody but you.`,
        fx: { crew: -12, mood: -5 },
      }),
    ),
  ],
  quiz: [
    job(
      "The right wrong answer",
      () =>
        "A contestant said “Paris”. The card says “Lyon”. You happen to know the card is wrong, and that this is for ninety thousand dollars.",
      () => ({
        label: "Stop the show",
        line: "You stopped it, live, and sent for an atlas. They paid out. The question writer now does crosswords.",
        fx: { trust: 14, ratings: 5 },
      }),
      () => ({
        label: "Read the card",
        line: "The contestant went home with a pen. An atlas arrived at the station every day for a month.",
        fx: { trust: -10, ratings: 4, mood: -4, dirt: "cruel" },
      }),
    ),
    job(
      "The big wheel",
      (c) =>
        `The wheel has a pedal under your podium. ${c.boss} has never mentioned it. They only asked whether the single mother from Dubbo could perhaps come back tomorrow, for the numbers.`,
      () => ({
        label: "Leave the pedal alone",
        line: "The single mother won the caravan on the spot. She screamed so loudly that a light came down.",
        fx: { trust: 8, ratings: 6, mood: 4 },
      }),
      () => ({
        label: "Press it",
        line: "The single mother came back four nights running. She won a toaster. Somebody in props saw your foot.",
        fx: { ratings: 15, trust: -3, dirt: "faked" },
      }),
    ),
    job(
      "Catchphrase",
      () =>
        "You said “well, butter my bus” once, by accident. It’s on mugs now. People shout it at you at funerals.",
      () => ({
        label: "Say it every night",
        line: "You’ve said it four thousand times. You’ve stopped being sure which word is which.",
        fx: { name: 15, ratings: 8, mood: -5, cash: 3000 },
      }),
      () => ({
        label: "Never say it again",
        line: "It became a national mystery. That did even better, and you didn’t have to say it.",
        fx: { name: 8, trust: 5, mood: 3 },
      }),
    ),
    job(
      "The professional",
      (c) =>
        `Somebody has won eleven nights in a row. ${c.Junior}, a junior researcher, thinks they’ve been coughing in a pattern. They’ve drawn a chart of the coughs.`,
      (c) => ({
        label: `Back ${c.Junior} on air`,
        odds: 65,
        line: "You read out the chart. The winner coughed twice, for “run”.",
        fx: { ratings: 12, trust: 8, junior: 12 },
        miss: [
          "It was asthma. There was a statement from the asthma people.",
          { ratings: 8, trust: -9, junior: 5, mood: -4 },
        ],
      }),
      () => ({
        label: "Give the winner a lozenge",
        line: "They lost that night, in total silence.",
        fx: { ratings: 5, junior: 3, mood: 3 },
      }),
    ),
  ],
  maker: [
    job(
      "Eleven people on a raft",
      () =>
        "Pitch one. Eleven strangers, one raft, no paddles. The network loves it. The lawyers have asked for a smaller body of water.",
      (c) => ({
        label: "Make it",
        odds: skilled(c, 45),
        line: "It sold to nineteen countries. In one they use a much bigger raft.",
        fx: { till: 70, hits: 1, trust: -4 },
        miss: [
          "They got along beautifully and paddled ashore with their hands. It ran for one week.",
          { till: -12 },
        ],
      }),
      () => ({
        label: "Make the one about hedges",
        line: "Six hours on hedges. It broke even, and will be repeated until the sun goes out.",
        fx: { till: 16, trust: 4 },
      }),
    ),
    job(
      "The long investigation",
      () =>
        "Two years, one film, about a care home chain. It may never air. Your accountant has written the figure down and turned the paper over.",
      (c) => ({
        label: "Make it",
        odds: skilled(c, 45),
        line: "It went out on a Tuesday. By the Friday there were arrests. You’d been in to look at the cot sides yourself.",
        fx: { till: 30, hits: 1, trust: 15, name: 6 },
        miss: [
          "The chain’s lawyers got there first. The film is in a tin. You show it to people who come to dinner.",
          { till: -18, trust: 5, mood: -6 },
        ],
      }),
      () => ({
        label: "Make adverts for a year",
        line: "You made a mattress look like freedom. Everybody got paid.",
        fx: { till: 24, mood: -3 },
      }),
    ),
    job(
      "Somebody younger",
      (c) =>
        `You need a face for a new show. ${c.junior} is the obvious one. ${c.Rival} has rung, older than you remember, and asked you to lunch. They brought their own showreel.`,
      (c) => ({
        label: `Hire ${c.Junior}`,
        line: "It ran for three years. You got a thank-you in the small print, which is where you live now.",
        fx: { till: 32, hits: 1, junior: 15, rival: -12 },
      }),
      (c) => ({
        label: `Hire ${c.Rival}`,
        odds: 55,
        line: `It was the comeback of the year. ${c.Rival} thanked you on stage, and got your surname right.`,
        fx: { till: 38, hits: 1, rival: 25, junior: -8 },
        miss: [
          `${c.Rival} was magnificent, and nobody watched. You broke the news over lunch. ${c.Rival} took it better than you did.`,
          { till: -8, rival: 20, junior: -8 },
        ],
      }),
    ),
    job(
      "Payroll Friday",
      (c) =>
        `The network pays in ninety days. Your crew eat in seven. ${c.Cam}, who left the station to shoot for you, has said they can wait. They can’t.`,
      () => ({
        label: "Pay them yourself",
        line: "You sold the good car. Nobody knew until the Christmas party, and then everybody did.",
        fx: { cash: -6000, crew: 20, till: 10 },
      }),
      () => ({
        label: "Ask everybody to wait",
        line: "Two of them waited. One of them now runs the company across the road.",
        fx: { crew: -12, till: 6, mood: -3 },
      }),
    ),
  ],
};
// After that, a year is a year. What you decide is how to go about it.
export const ordinary = (c: Ctx): Job => {
  const { s, m } = c;
  const screen = m.post !== "runner" && m.post !== "maker";
  return {
    title: "Another year of it",
    text: () =>
      m.post === "maker"
        ? "A format, a favour and a film about a canal. The phones have to be answered by somebody, and so do the invoices."
        : vary(s, [
            "The diary is full and the kettle is broken. You can decide how hard to push this year.",
            `${c.Boss}, who runs the station, has a new chart. They’d like a year that goes up.`,
            `${c.Cam} has a new camera and your usual parking space. They ask what sort of year you’d like to have.`,
            "There’s a rota, a flu and an election somewhere. It’s only a question of how you play it.",
          ]),
    options: () =>
      m.post === "maker"
        ? [
            {
              label: "Steady work",
              line: vary(s, [
                "You made a series about bridges. It was a series about bridges.",
                "You made eight films for a museum. One is played on a loop beside the toilets.",
                "You filmed a cookery show in a real kitchen. The fire was small.",
              ]),
              fx: { till: 20 },
            },
            {
              label: "Bet on a big format",
              odds: 38,
              line: vary(s, [
                "It was about baking in the dark. Nobody can explain why it worked, including you.",
                "Twelve families swapped sheds. It ran in fourteen countries.",
                "It was a singing contest for people who’d been told to stop. It took over a whole spring.",
              ]),
              fx: { till: 62, hits: 1 },
              miss: [
                vary(s, [
                  "It was called Who’s In The Wall? Nobody wanted to know.",
                  "The pilot tested well with one man. You’ve since met his wife.",
                  "The network moved it to midnight, and then to a drawer.",
                ]),
                { till: -14 },
              ],
            },
          ]
        : [
            {
              label: "Check everything twice",
              line: vary(s, [
                "You rang people back. Nothing fell over. One viewer wrote to say nothing had fallen over.",
                "You cut a good line because it wasn’t quite true. Nobody will ever know, which is the point.",
                "You spent the year reading the footnotes. One of them resigned.",
                "You asked “how do you know?” until people stopped eating with you.",
              ]),
              fx: { craft: 4, trust: 5, ratings: -2 },
            },
            {
              label: screen ? "Make it louder" : "Put yourself forward",
              line: vary(s, [
                "You used the word “chaos” on a Tuesday. The numbers went up. It had been quite a calm Tuesday.",
                "You did a whole week from a helicopter. None of it needed a helicopter.",
                "You raised one eyebrow in March. It has its own following.",
                "You pointed at things. People like it when you point at things.",
              ]),
              fx: { ratings: 8, name: 4, trust: -4 },
            },
            {
              label: "Coast, and get home on time",
              line: vary(s, [
                "You were out by six. You’d forgotten there was a sunset.",
                "You did what was needed and not one sentence more.",
                "You learnt where your own plates are kept.",
              ]),
              fx: { mood: 5, peer: 4, kids: 4, ratings: -4, strain: -4 },
            },
          ],
  };
};
// Specials, for when the job has gone and the face is still known.
export const specials = [
  [
    "Election night",
    "They wanted somebody who remembered the last time this happened. You did. You corrected a graph.",
  ],
  [
    "The clip show",
    "You introduced ninety minutes of your own hair. It was a longer history than you’d thought.",
  ],
  [
    "A royal funeral",
    "You said very little, slowly, for six hours. It turns out that’s the whole skill.",
  ],
  [
    "The opening of the new studios",
    "They’d kept your old chair in a glass case. You sat in it anyway.",
  ],
  [
    "New Year’s Eve",
    "You counted backwards from ten. You’ve always been good live.",
  ],
] as const;
