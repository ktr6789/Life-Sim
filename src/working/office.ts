import type { Story } from "./events";
import { part, strain } from "./state";
import { money } from "../relationships/shared";

const half = (n: number) => Math.round(n / 500) * 500;

// Things that happen in every kind of workplace.
export const officeStories: Record<string, Story> = {
  party: {
    odds: 0.75,
    scene: ({ boss, mate, rival, liked }) => ({
      title: "The Christmas party",
      text: `It’s in a bowling alley. ${boss} has a microphone. ${rival} is dancing with the photocopier man, and ${mate} has just handed you a third drink that’s blue. ${boss} asks if anybody has something they’d like to say.`,
      answers: {
        sing: [
          "Take the microphone and sing",
          liked(60),
          {
            say: `You sang a power ballad to ${boss} on one knee. Three departments joined in. People you’d never met called you “the voice” until about March.`,
            mood: 14,
            standing: 7,
            boss: 6,
            did: "party:sang",
          },
          {
            say: `You sang a power ballad to ${boss} on one knee, and then couldn’t get up. An ambulance was mentioned. There’s a film.`,
            mood: -3,
            standing: -5,
            did: "party:sang",
          },
        ],
        say: [
          "Take the microphone and say something",
          {
            say: `You said all of it. The parking, the mugs, what ${boss} does to the word “team”. There was silence, and then a strike, on lane nine. On Monday two people shook your hand in the lift. ${boss} took the stairs.`,
            mood: 12,
            boss: -22,
            mate: 8,
            standing: -6,
            did: "party:said",
          },
        ],
        home: [
          "Get your coat",
          {
            say: `You were home by nine. On Monday nobody would tell you what had happened, and ${mate} had one eyebrow.`,
            mood: 2,
            energy: 5,
          },
        ],
      },
    }),
  },
  axe: {
    odds: 0.5,
    yearly: 0.07,
    when: ({ w, s }) => w.served >= 4 && s.age < 63,
    scene: ({ s, boss, liked }) => ({
      title: "Have you got five minutes?",
      text: `${boss} has booked the small room, the one with the tissues. There’s somebody from upstairs with a folder. “This isn’t about you,” ${boss} says. It’s got your name on it.`,
      answers: {
        go: [
          "Sign, take the money and go",
          {
            say: `You signed. They gave you ${money(half(4 * s.pay))} and a box. The box was too big. You walked through everybody carrying a box with one plant in it.`,
            cash: half(4 * s.pay),
            mood: -14,
            spark: -4,
            out: "laidoff",
            did: "axed",
          },
        ],
        fight: [
          "Ask what the rule is, and read it to them",
          liked(42),
          {
            say: `You read them their own rule. The person from upstairs closed the folder. Nobody has ever mentioned it again, and ${boss} now says hello as if you’d been ill.`,
            boss: -8,
            standing: 4,
            mood: 6,
            did: "axe:beat",
          },
          {
            say: "You read them their own rule. They had a newer one. You left the same afternoon, with a month’s money and somebody walking next to you.",
            cash: half(s.pay),
            mood: -16,
            out: "sacked",
            did: "axed",
          },
        ],
      },
    }),
  },
  doing: {
    odds: 0.7,
    rank: 2,
    scene: ({ mate, boss }) => ({
      title: "Howard’s got a new briefcase",
      text: `${boss} says somebody has to go by Friday, and that it’s your turn to do it. It’s Howard. He’s fifty-eight. He’s brought in a cake, because it’s been thirty years on Thursday. He’s bought himself a briefcase.`,
      answers: {
        plain: [
          "Do it plainly, and before the cake",
          {
            say: "You told him in one sentence. He said, “Right.” Then he asked if you were all right, because you looked awful. You carried the briefcase to his car. It was empty.",
            standing: 6,
            mood: -14,
            spark: -3,
            did: ["sacked", "Howard"],
            next: ["n:howard", 3],
          },
        ],
        letter: [
          "Do it by letter, on Friday, from the car",
          {
            say: `You did it by letter. He read it at his desk and then washed up all the plates. ${mate} hasn’t sat with you since. You had a slice of the cake. It was lemon.`,
            standing: 5,
            mood: -10,
            spark: -14,
            mate: -18,
            did: ["sacked", "Howard"],
            next: ["n:howard", 3],
          },
        ],
        refuse: [
          "Say that if it’s Howard, it’s you",
          40,
          {
            say: `${boss} looked at you for a long time and found the money in the plant budget. There are no plants now. Howard thinks it’s to do with allergies.`,
            spark: 14,
            mood: 10,
            mate: 10,
            did: ["saved", "Howard"],
          },
          {
            say: `${boss} said that was very moving, and accepted. Howard retired at sixty-five. He gave you a mention in the speech, but got your name wrong.`,
            out: "laidoff",
            cash: 6000,
            spark: 10,
            did: ["saved", "Howard"],
          },
        ],
      },
    }),
  },
  strike: {
    odds: 0.65,
    when: ({ w }) => w.served >= 2,
    scene: ({ w, mate, boss, rival, liked }) => ({
      title: "Everybody out",
      text: `They’ve cut the sick pay, and there’s a vote. By lunchtime there’s a fire in an oil drum and ${mate} is holding a sign with a spelling mistake in it. ${boss} is at the window. ${rival} has gone in through the bins. ${
        w.way === "union"
          ? "They’re all looking at you, because you’re the rep."
          : "It isn’t your fight, exactly."
      }`,
      answers: {
        out: [
          "Stand by the drum",
          w.way === "union" ? 65 : 45,
          {
            say: `Nine weeks. You learned four songs and how to toast bread on a shovel. They gave the sick pay back on a Tuesday, in the rain, and ${mate} kissed a policeman.`,
            cash: -1500,
            mood: 12,
            spark: 10,
            mate: 12,
            boss: -8,
            did: "strike:won",
          },
          {
            say: `Nine weeks. People went back in ones and twos, looking at the ground. You and ${mate} were the last two at the drum. You’ve still got the shovel.`,
            cash: -3000,
            mood: -8,
            mate: 14,
            boss: -12,
            standing: -6,
            did: "strike:lost",
          },
        ],
        in: [
          "Go in through the bins",
          {
            say: `You went in through the bins. You had a whole canteen to yourself and ${rival}. ${mate} watched you come out at five and didn’t say the word. It would have been easier.`,
            cash: 1500,
            boss: 12,
            standing: 6,
            mate: -28,
            spark: -12,
            did: "strike:crossed",
          },
        ],
        talk: [
          "Go up and talk to the window",
          liked(w.way === "union" ? 60 : 35),
          {
            say: `It took you eleven hours, two sandwiches and one bluff about the lorry drivers. ${boss} blinked. You came down with it in writing and they carried you as far as the bus stop.`,
            standing: 12,
            spark: 10,
            mate: 10,
            did: "strike:won",
          },
          {
            say: `${boss} listened, nodded, thanked you, and used everything you’d said. Both sides now think you work for the other one.`,
            standing: -8,
            mate: -10,
            mood: -8,
          },
        ],
      },
    }),
  },
  whistle: {
    odds: 0.6,
    when: ({ s }) => !s.shadow?.work,
    scene: ({ s, mate, boss, liked }) => ({
      title: `${mate} has kept copies`,
      text: `${mate} has worked out where the training money goes. It goes to a villa. ${mate} is going to the police at nine tomorrow, and is asking you to come too, because nobody believes one person. ${boss} has just invited you both to the villa.`,
      answers: {
        go: [
          "Be there at nine",
          liked(55),
          {
            say: `You were there at nine. ${boss} was led out past the training posters. You and ${mate} were thanked in a very small meeting, and nobody has wanted to share a lift with either of you since.`,
            spark: 14,
            mate: 20,
            mood: 6,
            did: ["whistle", "MATE"],
            then: () => part(s, "boss", "sacked"),
          },
          {
            say: `You were there at nine. The villa turned out to be the policeman’s as well. You were both out by Friday. ${mate} says at least you’ve got each other’s number.`,
            mate: 20,
            spark: 10,
            out: "sacked",
            shunned: 2,
            did: ["whistle", "MATE"],
          },
        ],
        wish: [
          `Wish ${mate} luck`,
          {
            say: `You said you’d think about it. ${mate} went on their own. Nobody believed one person. You’ve got ${mate}’s stapler. It was in the drawer when they cleared it.`,
            mood: -16,
            spark: -14,
            did: ["let down", "MATE"],
            next: ["n:stapler", 6],
            then: () => part(s, "mate", "sacked"),
          },
        ],
        villa: [
          `Warn ${boss}`,
          {
            say: `${boss} was very grateful. ${mate} was gone by ten to nine. The villa has a pool. You swam in it. It was cold.`,
            cash: 5000,
            boss: 25,
            nod: true,
            spark: -28,
            mood: -10,
            did: ["sold out", "MATE"],
            next: ["framed", 7],
            then: () => part(s, "mate", "sacked"),
          },
        ],
      },
    }),
  },
  offer: {
    odds: 0.7,
    rank: 1,
    when: ({ s }) => s.age >= 25 && s.age <= 58,
    scene: ({ partner, boss, liked, friend }) => ({
      title: "Nine hours by train",
      text: `Somebody you’ve never met has heard you’re good. There’s a job, with your name spelled right, nine hours away by train. ${
        partner
          ? `${partner} has just finished painting the kitchen.`
          : `${friend} has asked twice what you’re smiling at.`
      } They’d like to know by Monday.`,
      answers: {
        go: [
          partner ? "Take it, and come home at weekends" : "Take it",
          {
            say: partner
              ? `You took it. You rented a room with a sink in the wardrobe and knew every sheep on the line. ${partner} got used to the quiet, which wasn’t what you’d hoped.`
              : "You took it. You rented a room with a sink in the wardrobe. On the first morning nobody knew a single thing about you, and you walked in taller.",
            cash: 5000,
            standing: 12,
            spark: 10,
            partner: -16,
            friend: -6,
            nod: true,
            did: "moved:job",
          },
        ],
        use: [
          `Leave the letter where ${boss} will see it`,
          liked(50),
          {
            say: `${boss} saw it. There was a sudden bonus and a chair with arms. The people nine hours away were very nice about it.`,
            cash: 4000,
            standing: 6,
            boss: -4,
            mood: 5,
            did: "offer:used",
          },
          {
            say: `${boss} saw it, congratulated you warmly and asked when your last day was. It took you a week to explain.`,
            standing: -10,
            boss: -8,
            mood: -6,
          },
        ],
        stay: [
          "Say no",
          {
            say: partner
              ? `You said no. The kitchen’s yellow. ${partner} found the letter a year later, in a cookbook, and didn’t say anything, and made your favourite.`
              : "You said no. You looked up the town once. It has a clock and a river. You closed the page.",
            partner: 10,
            mood: -3,
            did: "offer:refused",
          },
        ],
      },
    }),
  },
  box: {
    odds: 0.65,
    when: ({ s }) => s.age >= 32 && s.age <= 62,
    scene: ({ boss, mate, able }) => ({
      title: "Meet the box",
      text: `${boss} has bought a box. It’s grey, with a light on it, and it does about two thirds of what you do. It doesn’t need lunch. You’ve been asked to spend the year teaching it. ${mate} has already put a hat on it.`,
      answers: {
        teach: [
          "Teach it well",
          {
            say: `You taught it everything. It says “no worries” the way you do. Eleven people have gone. You’re Head of the Box, and it’s started finishing your sentences.`,
            standing: 9,
            cash: 2500,
            spark: -12,
            did: "box:taught",
          },
        ],
        wrong: [
          "Teach it nearly everything",
          60,
          {
            say: "You left out one thing. Every Thursday at four it stops dead, and somebody has to come and get you. You bring a biscuit. You take your time.",
            mood: 12,
            standing: 5,
            did: "box:thursday",
          },
          {
            say: `You left out one thing. The box reported it. “Your colleague appears to be holding something back,” it told ${boss}. “No worries.”`,
            standing: -12,
            boss: -8,
            mood: -4,
            did: "box:told",
          },
        ],
        learn: [
          "Learn the third it can’t do",
          able(55),
          {
            say: "It can’t tell when somebody’s lying, crying or about to be sick. You got extremely good at those. There’s a queue for you now and none for the box.",
            skill: 8,
            spark: 8,
            did: "box:third",
          },
          {
            say: "You found the third that it couldn’t do. There was an update in June.",
            mood: -8,
            skill: 3,
          },
        ],
      },
    }),
  },
  copies: {
    odds: 0.6,
    when: ({ w }) => w.served >= 8,
    scene: ({ mate }) => ({
      title: "The pink copy",
      text: "Every Friday for years you’ve filled in the long form, in triplicate, and sent the pink copy to Room 6. Today you had to go to Room 6. It’s a stairwell. It’s been a stairwell since before you started. There’s a drift of pink against the door.",
      answers: {
        stop: [
          "Stop doing it and tell nobody",
          70,
          {
            say: "You stopped. Nothing happened. You’ve got three hours back every Friday, and you spend them in the stairwell with a book, on a very comfortable heap.",
            mood: 14,
            energy: 10,
            did: "pink",
          },
          {
            say: "You stopped. A fortnight later a man you’d never seen knocked and asked, quite upset, where his pink ones were. He won’t say what he does with them.",
            mood: 8,
            did: "pink",
          },
        ],
        report: [
          "Report it as a saving",
          {
            say: `You were given an award for efficiency. They worked out what the pink copies had cost and it was four jobs. ${mate} said maybe don’t mention the blue ones.`,
            standing: 10,
            spark: -3,
            did: "pink",
          },
        ],
        read: [
          "Sit down and read them all",
          {
            say: "They were your whole working life, in order. Your handwriting got smaller. In one of them, eight years back, you’d written “is anybody reading this?” You got a pen and wrote “yes”.",
            spark: 8,
            mood: 3,
            did: "pink",
          },
        ],
      },
    }),
  },
  idea: {
    odds: 0.65,
    scene: ({ boss, liked, mate }) => ({
      title: "I had a thought in the bath",
      text: `${boss} is presenting your idea to the whole company. It’s on slide four. It’s got your spelling mistake in it. “It came to me in the bath,” ${boss} says, and ${mate} turns round in the front row to look at you.`,
      answers: {
        ask: [
          "Put your hand up and ask a very detailed question",
          liked(55),
          {
            say: `You asked about slide six. ${boss} didn’t know there was a slide six. Somebody very senior asked who’d really written it, and the front row pointed.`,
            standing: 12,
            boss: -12,
            mood: 10,
            did: ["idea:won", "BOSS"],
          },
          {
            say: `You asked about slide six. ${boss} said, “Great question. Perhaps you’d like to go away and work on that.” So you had to do slide six as well.`,
            mood: -8,
            standing: -3,
          },
        ],
        let: [
          "Let it go, and mention it at your next review",
          {
            say: `You brought it up very gently in the spring. ${boss} remembered the bath with real affection. But there was a look, and you think it was a debt.`,
            boss: 10,
            nod: true,
            spark: -5,
            did: ["idea:lent", "BOSS"],
          },
        ],
        bath: [
          "Send a rubber duck to every desk, from nobody",
          {
            say: `Two hundred ducks. ${boss} has never found out who. People squeeze one, softly, whenever the word “vision” is used.`,
            cash: -180,
            mood: 14,
            mate: 6,
            did: "ducks",
          },
        ],
      },
    }),
  },
  award: {
    odds: 0.55,
    when: ({ w }) => w.served >= 3,
    scene: ({ rival }) => ({
      title: "The wrong name in the envelope",
      text: `You’ve won Colleague of the Year for something ${rival} did. They’ve muddled up the two of you. ${rival} is standing next to you, clapping, with their whole face shut. There’s a glass pyramid and ${money(2000)}. They’re holding out the microphone.`,
      answers: {
        give: [
          `Give it to ${rival}, out loud`,
          {
            say: `You said there’d been a mistake and handed it over. ${rival} couldn’t speak. It’s the only time you’ve ever been cheered. The pyramid’s on ${rival}’s desk, turned slightly towards yours.`,
            rival: 30,
            standing: 8,
            spark: 8,
            did: ["award:gave", "RIVAL"],
          },
        ],
        keep: [
          "Say how much it means to you",
          {
            say: `You thanked your parents. ${rival} went on clapping for slightly too long. The pyramid catches the sun at about three in the afternoon and gets you in the eye.`,
            cash: 2000,
            standing: 6,
            rival: -25,
            spark: -8,
            did: ["award:kept", "RIVAL"],
          },
        ],
        split: [
          "Take the money, give back the pyramid",
          {
            say: `You kept the ${money(2000)} and gave ${rival} the pyramid. “Fair,” said ${rival}, and it nearly was.`,
            cash: 2000,
            rival: 6,
            mood: 5,
          },
        ],
      },
    }),
  },
  replyall: {
    odds: 0.65,
    scene: ({ boss, mate, liked }) => ({
      title: "You pressed the other button",
      text: `You wrote to ${mate} that ${boss} has the leadership qualities of a wet tent. You didn’t write it to ${mate}. You wrote it to everyone, including Singapore. You can hear it arriving, desk by desk.`,
      answers: {
        tent: [
          "Walk into the office and own the tent",
          liked(55),
          {
            say: `You stood there. ${boss} read it twice and said, “Wet.” Then something happened to ${boss}’s mouth. There’s a small tent on the filing cabinet now, and you’ve been told what it cost.`,
            boss: 16,
            mood: 8,
            did: "tent",
          },
          {
            say: `You stood there. ${boss} asked you to define “qualities”. It took forty minutes. Singapore sent a card.`,
            boss: -14,
            standing: -8,
            did: "tent",
          },
        ],
        hack: [
          "Say your computer has been hacked",
          40,
          {
            say: "They believed you. The whole company had to change its passwords and do a course, and at the end of the course there’s a picture of a tent.",
            mood: 8,
            did: "tent",
          },
          {
            say: `They sent a man to look at your computer. He found eleven more, about ${boss}, going back years. Some of them rhymed.`,
            boss: -22,
            standing: -12,
            did: "tent",
          },
        ],
        recall: [
          "Try to recall the message",
          {
            say: "Everyone got a second email, saying that you’d like to recall the first one. People who hadn’t opened it then opened it.",
            boss: -10,
            mood: -6,
            did: "tent",
          },
        ],
      },
    }),
  },
  raft: {
    odds: 0.6,
    scene: ({ boss, rival, mate, able }) => ({
      title: "Building trust, in a reservoir",
      text: `It’s a team day. You’ve got four barrels, some rope and ${rival}. ${boss} is in a wetsuit that nobody asked for, and says the raft is a metaphor. It’s nine degrees.`,
      answers: {
        build: [
          `Build it properly with ${rival}`,
          able(50),
          {
            say: `It turned out ${rival} could tie knots. You won by two hundred metres. You looked at each other across the finishing line and then both remembered.`,
            rival: 14,
            standing: 5,
            mood: 8,
            did: "raft",
          },
          {
            say: `It lasted for eleven metres. You and ${rival} held on to the same barrel for twenty minutes. ${rival} told you about a brother. You’ve never mentioned it.`,
            rival: 18,
            body: -3,
            did: "raft",
          },
        ],
        push: [
          `Push ${boss} in`,
          {
            say: `${boss} went in backwards, still explaining. Everyone’s memory of it is slightly different, and nobody can say who was standing where. ${mate} bought you a drink every Friday until Easter.`,
            mood: 16,
            boss: -8,
            mate: 10,
            did: "raft",
          },
        ],
        sit: [
          "Sit in the coach with your shoes on",
          {
            say: "You sat in the coach. The driver was called Reg, and had a flask. He’d seen four hundred companies build a raft. None of them had been any drier afterwards, or any closer.",
            mood: 5,
            standing: -4,
          },
        ],
      },
    }),
  },
  sickday: {
    odds: 0.6,
    scene: ({ boss, mate }) => ({
      title: "You’re both very ill",
      text: `You rang in sick, croaking, and went to the beach. It was twenty-nine degrees. You bought an ice cream, turned round, and there was ${boss}, who’s also off sick, in small orange trunks. Neither of you has any pockets.`,
      answers: {
        nod: [
          "Nod, and walk into the sea",
          {
            say: `You both walked into the sea, in different directions. The next day ${boss} said you were looking better. You said it was going round.`,
            boss: 12,
            mood: 12,
            did: "beach",
          },
        ],
        cough: [
          "Cough",
          {
            say: `You coughed. ${boss} coughed back. A child asked if you were seals.`,
            boss: 6,
            mood: 9,
            did: "beach",
          },
        ],
        photo: [
          "Take a photo",
          {
            say: `You took a photo. You’ve never used it. You’ve just made sure ${boss} knows it’s well looked after. You get Fridays off now. ${mate} would love to know how.`,
            boss: -12,
            nod: true,
            energy: 8,
            spark: -5,
            did: ["photo", "BOSS"],
          },
        ],
      },
    }),
  },
  hands: {
    odds: 0.55,
    rank: 1,
    when: ({ has }) => has("kid"),
    scene: ({ s, kid, boss, liked }) => ({
      title: "The biggest client you’ve got",
      text: `Mr Corlett is worth a third of everything that comes in. ${kid} has come out of a meeting with him and is washing one arm at the kitchen sink, up to the elbow, over and over. “It’s fine,” says ${kid}. ${boss} says he’s “old school”, and that he’s asked for ${kid} again.`,
      answers: {
        out: [
          "Go in there and show Mr Corlett the lift",
          liked(50),
          {
            say: `You held the lift for him. He took his third with him. There was a bad year, and nobody was paid a bonus, and ${boss} says it was the best meeting that ever took place in that building. ${boss} wasn’t there.`,
            spark: 14,
            kid: 25,
            standing: 6,
            did: ["corlett", "KID"],
          },
          {
            say: `You held the lift for him. He was back on Thursday. You weren’t. ${kid} left the same day and rang you from the bus.`,
            out: "sacked",
            spark: 12,
            kid: 30,
            did: ["corlett", "KID"],
          },
        ],
        swap: [
          `Take the meetings yourself from now on`,
          {
            say: `You took the meetings. He was a different man with you, and you hated how charming he was. ${kid} said thank you. Somewhere there’s another client, and another sink.`,
            kid: 12,
            mood: -6,
            standing: 3,
          },
        ],
        fine: [
          `${kid} said it’s fine`,
          {
            say: `${kid} went back in. ${kid} left in the autumn, without a party. You found out where Mr Corlett’s birthday card had been going round, and you’d signed it.`,
            mood: -16,
            spark: -18,
            kid: -40,
            did: ["corlett silent", "KID"],
            next: ["sued", 4],
            then: () => part(s, "kid", "moved"),
          },
        ],
      },
    }),
  },
  unpaid: {
    odds: 0.45,
    scene: ({ s, boss, mate }) => ({
      title: "Nobody was paid on Friday",
      text: `${boss} says it’s the bank. The plant man has taken the plants. The coffee machine went at eleven, with somebody’s cup still in it. If everyone could “hold tight” for a few weeks, it’ll all be fine. ${mate} is unscrewing a door.`,
      answers: {
        stay: [
          "Hold tight",
          50,
          {
            say: `It took nine weeks. ${boss} had sold the house to pay you. You found that out from the postman. Everybody got it all, and a plant.`,
            boss: 16,
            spark: 9,
            standing: 10,
            did: "held tight",
          },
          {
            say: `You held tight for nine weeks. ${boss} had gone on the second day. You turned the lights off yourself, and the last thing you saw was the sign that says how many days it’s been since an accident.`,
            cash: -2500,
            mood: -14,
            out: "laidoff",
            did: "went bust",
          },
        ],
        door: [
          "Take the other door",
          {
            say: `You took a door, two chairs and the good stapler, which came to about what you were owed. ${mate} helped you get it on the bus. They paid everybody in the end. You’ve kept the door.`,
            cash: 600,
            mood: 8,
            mate: 6,
            standing: -5,
            did: "door",
          },
        ],
        late: s.living
          ? [
              "Agree to less for two years",
              {
                say: `You all agreed to take less for two years. ${boss} cried, and shook hands with every one of you, and got your name right for the first time.`,
                standing: 10,
                boss: 12,
                did: "less",
                then: () => {
                  s.living!.cut = { until: s.age + 2 };
                },
              },
            ]
          : [null, { say: "" }],
      },
    }),
  },
  dinner: {
    odds: 0.7,
    yearly: 0.2,
    when: ({ s, w }) =>
      s.dating && (w.way === "workaholic" || w.way === "climber"),
    scene: ({ partner, boss, rival }) => ({
      title: "The table’s for eight o’clock",
      text: `It’s ten to eight. It’s your anniversary, and ${partner} is already there, because ${partner} is always already there. ${boss} has just put a thing on your desk that needs doing tonight. ${rival} has taken off a jacket and rolled up both sleeves.`,
      answers: {
        go: [
          "Go to dinner",
          {
            say: `You got there at five past. ${partner} had ordered for one, and quietly changed it. ${rival} did the thing. You heard about the thing for a year.`,
            partner: 16,
            standing: -8,
            mood: 10,
            did: "dinner:went",
          },
        ],
        stay: [
          "Ring and say you’ll be an hour",
          {
            say: `You were four hours. ${partner} had brought you home the bread roll. It was on your pillow. You ate it in the dark.`,
            partner: -20,
            standing: 9,
            nod: true,
            spark: -6,
            did: "dinner:missed",
          },
        ],
        bring: [
          `Ask ${partner} to come to you`,
          45,
          {
            say: `${partner} came up in the lift in the good shoes with two pizzas, moved ${rival}’s chair and sat in it. You finished the thing at one. It’s the anniversary you both talk about.`,
            partner: 14,
            mood: 12,
            standing: 5,
            did: "dinner:pizza",
          },
          {
            say: `${partner} came up in the lift, looked at you, looked at the desk, and said, “Oh. I see. This is where you live.”`,
            partner: -26,
            mood: -12,
            did: "dinner:missed",
          },
        ],
      },
    }),
  },
  consultant: {
    odds: 0.8,
    yearly: 0.2,
    when: ({ w }) => w.served >= 5,
    scene: ({ w, able, boss }) => {
      const lazy = w.way === "coaster";
      return {
        title: "What would you say you do here?",
        text: `A consultant has come. He’s twenty-four, with very clean shoes, and he’s asking everybody the same question. ${
          lazy
            ? "You’ve been dreading that question for some time."
            : "You open your mouth, and find that you’re also interested in the answer."
        }`,
        answers: {
          fog: [
            "Say “I sit across the workstreams”",
            lazy ? 60 : 70,
            {
              say: "He wrote down “sits across” and underlined it. When the report came out there was a diagram of the whole company, and you were the circle in the middle.",
              standing: 8,
              mood: 10,
              did: "circle",
            },
            {
              say: "He asked which ones. You said, “Mostly the main one.” He put his pen down.",
              standing: -14,
              mood: -4,
              ...(lazy && { out: "laidoff" as const, cash: 7000 }),
            },
          ],
          honest: [
            "Tell him the truth",
            able(50),
            {
              say: lazy
                ? "You said about nine hours a week. He laughed so much that he got hiccups. He thinks you’re the funniest person in the building, and has recommended you for something."
                : "You told him about the worst Tuesday you’d ever had and what you did about it. He stopped writing. He put you down as “essential”.",
              standing: 10,
              spark: 4,
            },
            {
              say: `You told him. He thanked you. ${boss} got a pie chart, and you were the thin slice.`,
              standing: -8,
              mood: -4,
            },
          ],
          ask: [
            "Ask him what he does",
            {
              say: "He looked at you for a long time. He asked if he could sit down. He’s a gardener now. He sends you beans.",
              mood: 12,
              did: "beans",
            },
          ],
        },
      };
    },
  },
  worse: {
    odds: 0.8,
    yearly: 0.2,
    when: ({ w }) => w.way === "craft",
    scene: ({ boss, liked, rival }) => ({
      title: "Four per cent worse",
      text: `${boss} has a cheaper way of doing it. It’s four per cent worse. Nobody would ever be able to tell. ${rival} already does it like that. You can tell. You could tell from across a road.`,
      answers: {
        no: [
          "Do it your way, in your own time",
          {
            say: "You did it your way until eight every night. An old man you’d never seen before stopped in front of one, put on his glasses and said, “Ah.” Then he went away again. It was enough for years.",
            energy: -15,
            spark: 16,
            skill: 5,
            did: "ah",
          },
        ],
        show: [
          `Put the two side by side for ${boss}`,
          liked(45),
          {
            say: `${boss} looked at one, and then the other, and then sat down. “Oh, that’s annoying,” ${boss} said. They charge four per cent more now.`,
            standing: 8,
            boss: 8,
            spark: 8,
            did: "side by side",
          },
          {
            say: `${boss} picked the worse one. ${boss} said it had “more life in it”.`,
            mood: -10,
            spark: -8,
          },
        ],
        yes: [
          "Four per cent’s nothing",
          {
            say: "It’s nothing. The year after there was another four. You’ve stopped putting your name on the back.",
            cash: 1500,
            standing: 4,
            spark: -18,
            did: "four per cent",
          },
        ],
      },
    }),
  },
  favours: {
    odds: 0.8,
    yearly: 0.2,
    when: ({ w }) => w.way === "saint",
    scene: ({ mate, rival, boss }) => ({
      title: "You’re so good at this",
      text: `Today you’ve covered ${mate}’s shift, bought a card for a man you’ve never met, taken a cat to be weighed and listened to ${rival} for an hour. It’s your birthday. Nobody has said anything, because you’re the one who does the birthdays.`,
      answers: {
        no: [
          "Say no to the next person who asks",
          {
            say: `It was ${boss}. You said “no”. It came out quite loud. ${boss} said “of course”, and went and did it. You’ve been frightened and delighted ever since.`,
            boss: 4,
            spark: 10,
            energy: 10,
            did: "said no",
          },
        ],
        card: [
          "Buy yourself a card and pass it round",
          {
            say: `Everybody signed it. ${mate} got as far as “Happy” and saw the name, and there was a scream. By four o’clock there was a cake the size of a door. ${rival} does the birthdays now.`,
            mood: 18,
            mate: 14,
            rival: 10,
            did: "own card",
          },
        ],
        carry: [
          "Go and collect the cat",
          {
            say: "You collected the cat. It sat on your knee on the bus and looked out of the window. It was the best bit of the day, and you weren’t going to tell anyone.",
            mood: -4,
            spark: -6,
            mate: 4,
          },
        ],
      },
    }),
  },
  notes: {
    odds: 0.95,
    yearly: 0.3,
    when: ({ w, s }) => w.way === "snake" && s.age - (w.since ?? s.age) >= 3,
    scene: ({ s, mate, rival, boss, able }) => ({
      title: "They’ve compared notes",
      text: `${mate} and ${rival} have had lunch. You told ${mate} one thing and ${rival} the other, and you told ${boss} it was both of them. There are three printed emails on your chair, in date order, with the times circled.`,
      answers: {
        deny: [
          "Say all three were taken out of context",
          able(38),
          {
            say: `You explained the context. It took an hour and a flip chart. By the end ${rival} had apologised to ${mate}. You had to go and sit in a toilet and admire yourself.`,
            spark: -12,
            standing: 5,
            did: "slithered",
          },
          {
            say: `${boss} came in halfway through the context with a fourth email. Nobody’s eaten lunch with you since. They don’t stop talking when you come in. They do something worse, which is carry on.`,
            standing: -22,
            boss: -14,
            mate: -30,
            rival: -20,
            mood: -14,
            did: "caught out",
          },
        ],
        sorry: [
          "Say sorry, to each of them, separately, with dates",
          {
            say: `You did it with dates. ${mate} said, “I did think you liked me.” That was worse than the flip chart would have been. You’re trying something new.`,
            standing: -10,
            spark: 16,
            mate: -8,
            rival: 6,
            did: "came clean",
          },
        ],
        attack: [
          `Get ${rival} sacked before lunch is over`,
          45,
          {
            say: `You’d been saving something. ${rival} was out by three. ${mate} has moved desks, to face you.`,
            spark: -18,
            standing: 6,
            mate: -30,
            did: ["did for", "RIVAL"],
            next: ["sued", 3],
            then: () => part(s, "rival", "sacked"),
          },
          {
            say: `You’d been saving something. So had ${rival}. Yours was a photo. Theirs was a folder.`,
            out: "sacked",
            shunned: 4,
            mood: -14,
            did: "caught out",
          },
        ],
      },
    }),
  },
  familiar: {
    odds: 0.8,
    yearly: 0.2,
    when: ({ w }) => w.way === "hopper" && w.people.length >= 7,
    scene: ({ boss, w }) => {
      const old =
        w.people.find((p) => p.role === "boss" && p.now !== "here")?.name ??
        "Gwen Pollard";
      return {
        title: "Haven’t we met?",
        text: `It’s your first morning. You know where the kitchen is without asking. You know the crack in the ceiling. ${old} comes round the corner with a mug and stops. You haven’t joined a new company. You’ve come back to an old one. They’ve changed the sign.`,
        answers: {
          brazen: [
            "“Lovely to meet you”",
            {
              say: `“Lovely to meet you too,” said ${old}. They’d changed their name as well, for reasons of their own. ${boss} says you’ve settled in remarkably fast.`,
              mood: 12,
              standing: 4,
              did: "same place",
            },
          ],
          mug: [
            "Go to the cupboard and look for your mug",
            {
              say: "It was at the back. Somebody had been keeping pens in it. You washed it out. It’s the only thing you’ve ever gone back for.",
              spark: 10,
              mood: 6,
              did: "same place",
            },
          ],
        },
      };
    },
  },
  carpark: {
    odds: 0.9,
    yearly: 0.35,
    when: ({ w }) => w.spark < 32,
    scene: ({ s, partner, friend, mate }) => ({
      title: "Forty minutes in the car",
      text: `You’ve been parked outside work for forty minutes with the engine off. You’re not ill. You’ve got both hands on the wheel. ${mate} has walked past, seen you, and pretended to look for something in a bush.`,
      answers: {
        drive: [
          "Start the engine and drive away",
          {
            say: `You drove until there was sea. You sent one line from a wall outside a fish shop. It said, “I’ve finished.” You had the large chips.`,
            spark: 30,
            mood: 16,
            out: "quit",
            did: "drove away",
          },
        ],
        in: [
          "Go in",
          {
            say: "You went in. You said “morning” eleven times. You’ve moved the car round the back, where there aren’t any windows.",
            mood: -8,
            stress: 2,
            did: "went in",
          },
        ],
        tell: [
          `Ring ${partner ?? friend} from the car`,
          {
            say: `${partner ?? friend} said, “Stay there.” They came and got in the other side, and you both looked at the building for a bit. “It’s quite an ugly building,” they said. That helped more than you’d think.`,
            spark: 16,
            mood: 8,
            partner: 8,
            friend: s.dating ? 0 : 8,
            stress: -2,
            did: "rang",
          },
        ],
      },
    }),
  },
  carpet: {
    soon: true,
    odds: 0.95,
    yearly: 0.5,
    when: ({ s, w }) =>
      !!s.workload?.burned ||
      (s.mind?.stress ?? 0) >= 7 ||
      (w.way === "workaholic" && (w.years.workaholic ?? 0) >= 5),
    scene: ({ s, boss, mate, able }) => {
      const rest = () => {
        strain(s, -5);
        if (s.workload) {
          s.workload.strain = 0;
          s.workload.burned = false;
          s.workload.hours = 40;
          if (
            s.memories.includes("work:burnout") &&
            !s.memories.includes("work:recovered")
          )
            s.memories.push("work:recovered");
        }
      };
      return {
        title: "The carpet’s very interesting",
        text: `You sat down on the floor of the stationery cupboard to look for envelopes, and that was an hour ago. You can’t remember the word for envelopes. Your heart’s going like somebody running for a bus. ${mate} has opened the door, looked at you, and shut it again gently from the inside.`,
        answers: {
          leave: [
            "Take three months off",
            {
              say: `You slept for eleven days. Then you painted a fence, badly, and somebody else’s fence. ${boss} rang in the ninth week to ask where the envelopes were. You remembered the word, and laughed until you had to sit down.`,
              cash: -Math.min(6000, Math.round(s.pay / 100) * 100),
              spark: 25,
              mood: 16,
              standing: -5,
              did: "burnt out",
              then: rest,
            },
          ],
          push: [
            "Find the envelopes and get back to work",
            able(30),
            {
              say: "You found the envelopes. You got to the end of the year. You don’t remember it. You’ve seen photos.",
              standing: 10,
              cash: 2000,
              mood: -8,
              spark: -10,
              did: "pushed on",
            },
            {
              say: "You got as far as the lift. They let you keep the little plastic thing from your finger. The doctor drew you a picture of your heart, and then a smaller picture of a holiday.",
              body: -18,
              mood: -12,
              cash: -3000,
              did: "heart",
              then: rest,
            },
          ],
          quit: [
            "Resign from the cupboard",
            {
              say: `You wrote it on an envelope. ${mate} took it to ${boss} for you. You went home at two in the afternoon and there was sun all down one side of the street. You’d had no idea.`,
              spark: 28,
              mood: 14,
              out: "quit",
              did: "burnt out",
              then: rest,
            },
          ],
        },
      };
    },
  },
  scheme: {
    odds: 0.9,
    yearly: 0.35,
    when: ({ s }) => !!s.crime?.scheme,
    scene: ({ s, rival }) => {
      const taken = s.crime?.scheme?.taken ?? 0;
      const suspect = (by: number) => {
        const x = s.crime?.scheme;
        if (x) x.doubt = Math.min(100, Math.max(0, x.doubt + by));
      };
      return {
        title: `${rival} can add up`,
        text: `${rival} has sat down on the edge of your desk and written a number on a sticky note. It’s ${money(taken)}. It’s exactly right. “I’m not a monster,” ${rival} says. “I’d just like some of it.”`,
        answers: {
          pay: [
            "Pay for the sticky note",
            {
              say: `${rival} counted it in front of you and then ate the sticky note. There’ll be another. You’ve started noticing how many come in a pack.`,
              cash: -6000,
              rival: 10,
              stress: 1,
              did: ["hush", "RIVAL"],
            },
          ],
          stop: [
            "Stop taking it, tonight, and say you’ve no idea what that number is",
            {
              say: `You closed it all down by midnight. ${rival} came back with a second sticky note and nothing to point it at. You haven’t slept as well in years.`,
              rival: -15,
              did: ["stopped", "RIVAL"],
              then: () => {
                if (s.crime) delete s.crime.scheme;
              },
            },
          ],
          both: [
            `Mention what ${rival} does with the petty cash`,
            55,
            {
              say: `${rival} folded the sticky note up very small. You’re both extremely polite now. It’s the most honest relationship you’ve got.`,
              rival: 8,
              mood: 6,
              did: ["even", "RIVAL"],
            },
            {
              say: `It turned out ${rival} had never touched the petty cash. ${rival} went a bit pale at being asked, and then went upstairs.`,
              rival: -25,
              stress: 2,
              did: ["even", "RIVAL"],
              then: () => suspect(35),
            },
          ],
        },
      };
    },
  },
  leaflet: {
    odds: 0.75,
    yearly: 0.2,
    when: ({ s }) => (s.politics?.party ?? "none") !== "none",
    scene: ({ s, boss, liked }) => {
      const loud = (by: number) => {
        const p = s.politics;
        if (p) p.voice = Math.max(0, Math.min(100, p.voice + by));
      };
      return {
        title: "Not on company time",
        text: `${boss} has found your face on a leaflet. It was on the floor of the lift, with a footprint on it. ${boss} asks if you’d consider being “a bit less” in public, and looks as if there’s a list of other words as well.`,
        answers: {
          stand: [
            "Give a speech in the canteen",
            liked(50),
            {
              say: `You stood on a chair by the salad. Sixty people joined, two walked out, and ${boss} asked a surprisingly good question about buses.`,
              standing: 5,
              spark: 10,
              mood: 8,
              did: "canteen",
              then: () => loud(6),
            },
            {
              say: `You stood on a chair by the salad. It was a wheeled chair. The papers used the photo for years.`,
              standing: -10,
              mood: -4,
              did: "canteen",
              then: () => loud(-3),
            },
          ],
          quiet: [
            "Be a bit less",
            {
              say: `You did your leaflets after dark, like a burglar. ${boss} was so relieved that you got the good parking space.`,
              boss: 12,
              standing: 5,
              spark: -5,
            },
          ],
        },
      };
    },
  },
  heavy: {
    odds: 0.75,
    yearly: 0.18,
    when: ({ s }) => !!s.service && s.service.left !== undefined,
    scene: ({ boss, mate }) => ({
      title: "You’ve done this sort of thing",
      text: `${boss} has remembered that you used to wear a uniform. There’s a man in reception who won’t leave. He used to work here. He’s got a carrier bag, and he keeps putting his hand in it. “You’ve done this sort of thing,” ${boss} says, from behind ${mate}.`,
      answers: {
        sit: [
          "Go and sit down next to him",
          {
            say: "It was a sandwich. He’d come in for his lunch, because it was Tuesday, and he always had. You ate half each. You could feel your old heart going the whole time, waiting for the bag.",
            spark: 8,
            mood: 4,
            standing: 8,
            did: "carrier bag",
          },
        ],
        floor: [
          "Put him on the floor",
          {
            say: "You had him on the floor in a second and a half. The sandwich went under the desk. You’d forgotten you could do that. Everybody else has remembered it ever since.",
            standing: -6,
            mood: -14,
            stress: 2,
            did: "carrier bag",
          },
        ],
      },
    }),
  },
};
