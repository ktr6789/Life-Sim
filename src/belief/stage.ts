import { arrest } from "../crime/law";
import { cast as streetCast } from "../crime/state";
import type { Life } from "../life";
import { money } from "../relationships/shared";
import type { Story } from "./events";
import {
  cast,
  cheer,
  deed,
  depart,
  did,
  first,
  gather,
  lucky,
  percent,
  shift,
  since,
  swindle,
} from "./state";

const faker = (s: Life) => !!s.belief!.fraud;
export const people = (n: number) => n.toLocaleString("en-AU");

// Healers, prophets and people with their own lighting. Some of them mean it.
export const stageStories: Record<string, Story> = {
  shoulder: {
    on: ["stage"],
    odds: 1,
    yearly: 0.8,
    when: (s) => !did(s, "believed") && !did(s, "worked it out"),
    scene: (s) => ({
      title: "The man with the shoulder",
      text: "A plasterer has come up in front of thirty people with an arm he hasn’t lifted since Easter. You put your hand on it, because you had to do something. There was a click. He’s waving both arms and shouting, and his wife is on the floor. You’ve got no idea what you did.",
      answers: {
        believe: [
          "Believe it",
          { faith: 16, cheer: 10, crowd: 0.5, deed: "believed" },
          () => {
            delete s.belief!.fraud;
            return "You looked at your hand all the way home on the bus. A woman across the aisle asked if it hurt. You said no. You said it was more that it was on.";
          },
        ],
        look: [
          "Look up shoulders when you get home",
          { faith: -8, deed: "worked it out", crowd: 0.3 },
          () => {
            s.belief!.fraud = true;
            return "Page 212. It goes back in by itself about half the time if somebody frightens it. By midnight you’d read about knees, necks and backs, and had underlined which ones you’d want to come up first.";
          },
        ],
        plate: [
          "Pass round a hat before anybody sits down",
          { cash: 640, crowd: 0.2, faith: -4, deed: "worked it out" },
          () => {
            s.belief!.fraud = true;
            return `There was ${money(640)} in it, a ring and a note with a phone number. You gave back the ring. You’ve thought about that a lot, because it means you knew.`;
          },
        ],
      },
    }),
  },
  earpiece: {
    on: ["stage"],
    odds: 0.85,
    yearly: 0.35,
    when: (s) => s.belief!.rank >= 1 && !did(s, "earpiece"),
    scene: (s) => {
      const { owed } = cast(s);
      return {
        title: "A very small earpiece",
        text: `${owed} fixes the sound, came to your first night and gave up a good job to follow you. ${first(owed)} has been chatting to people in the queue and writing things down. “Row F, sciatica, lost a dog called Bun,” says ${first(owed)}, and holds out a thing the size of a pea. “I just think it’d save them time.”`,
        answers: {
          wear: [
            "Put it in · from now on you’re a fraud",
            { crowd: 0.7, faith: -14, heat: 14, deed: "earpiece", name: owed },
            () => {
              s.belief!.fraud = true;
              return "You said, “There’s somebody here who’s missing a Bun.” The noise she made went through the whole tent. Nine hundred people saw a miracle. You heard a voice in your ear say, “Told you.”";
            },
          ],
          no: [
            "Give it back",
            { faith: 8, crowd: -0.05, deed: "no earpiece", name: owed },
            () => {
              delete s.belief!.fraud;
              return `You gave it back. That night you got everybody’s dog wrong. ${first(owed)} put the pea in a drawer with the tape. “Just say if you change your mind,” said ${first(owed)}. “It’s charged.”`;
            },
          ],
          sack: [
            `Sack ${first(owed)}`,
            {
              faith: 2,
              standing: -8,
              heat: 8,
              deed: "sacked",
              name: owed,
              due: ["expose", 3],
            },
            `${first(owed)} wound up all the cables first, properly, over and under. “I only did it because I thought you were real,” said ${first(owed)}. You’ve gone over that sentence. It doesn’t get any better.`,
          ],
        },
      };
    },
  },
  tablets: {
    on: ["stage"],
    odds: 0.9,
    yearly: 0.35,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const { saved } = cast(s);
      return {
        title: `${saved} has thrown away the tablets`,
        text: `${saved} came to your tent on Tuesday with a bad heart, felt wonderful and has put eleven boxes of tablets in the bin. The daughter’s on the phone. She isn’t shouting. “You tell them,” she says. “They won’t listen to me. I’m only a nurse.”`,
        answers: {
          drive: [
            "Drive there now and get the boxes out of the bin",
            {
              tire: 20,
              crowd: -0.1,
              faith: 6,
              cheer: 6,
              deed: "tablets",
              name: saved,
            },
            `You stood in the kitchen, next to the bin, and said it only worked if you took them. You’ve no idea if that was a lie. ${saved} took two in front of you, with squash, like a child. There’s a card every Christmas, in very strong handwriting.`,
          ],
          sign: [
            "Put up a sign about keeping your tablets",
            { crowd: -0.15, heat: -10, standing: 2 },
            () => {
              if (lucky(s, "sign", 25)) {
                deed(s, "died", saved);
                cheer(s, -12);
                return `You put up a very clear sign. ${saved} never saw it, having no reason to come back. The funeral was on the Friday. You were sent a photograph of the bin.`;
              }
              return "It’s a big sign. It says that nothing here replaces your doctor. Takings fell by a third. Somebody wrote “COWARD” on it, and somebody else wrote “thank you”.";
            },
          ],
          say: [
            `Say ${saved} has more faith than she does · 45% chance it kills them`,
            { faith: -4, heat: 12, crowd: 0.1 },
            () => {
              if (lucky(s, "pellow", 45)) {
                deed(s, "died", saved);
                cheer(s, -18);
                return `${saved} lasted until the August. It was quick. People told you what a beautiful thing it was, to die believing. The daughter didn’t say anything. She came to the front of the tent, looked at you for the length of a song and left.`;
              }
              return `${saved} is fine. ${saved} is, infuriatingly, better than fine, and goes swimming. You use the story every night. Every night, for a second, you see the bin.`;
            },
          ],
        },
      };
    },
  },
  daughter: {
    on: ["stage"],
    odds: 1,
    yearly: 0.5,
    when: (s) => since(s, "died") >= 2,
    scene: (s) => {
      const name = did(s, "died")!.name!;
      return {
        title: "Row A, seat nine",
        text: `The daughter’s here again. It’s the thirtieth night. She buys a ticket, sits in the front row in her nurse’s uniform and holds up a photograph of ${name}, in a swimming hat. She’s never said one word. The front row has started to notice.`,
        answers: {
          stop: [
            "Stop the show and tell them who it is",
            {
              crowd: -0.45,
              faith: 12,
              heat: -15,
              cheer: 4,
              deed: "named them",
            },
            `You told them ${name}’s name and what you’d said and what happened. Some of them left. Some of them clapped, which was worse. She put the photograph back in her bag. Her seat was empty the next night, and you did the whole thing to it.`,
          ],
          bouncer: [
            "Have her moved to the back",
            { heat: 14, faith: -10, standing: -4 },
            "She went quietly. By the interval there was a nurse in every row. There are a lot of nurses. They’d all got a photograph.",
          ],
          pay: [
            "Send her a cheque",
            { cash: -10000, heat: -4, cheer: -4 },
            "She cashed it. She used it to put up a billboard opposite the hall. It’s a very good photograph, blown up. You can see it from the dressing room.",
          ],
        },
      };
    },
  },
  eight40: {
    on: ["stage"],
    odds: 0.95,
    yearly: 0.45,
    when: (s) => s.belief!.rank >= 2,
    scene: () => ({
      title: "Tears by eight-forty",
      text: "Channel 62 will give you an hour on Sundays. The producer’s called Lorna and has a stopwatch. She’d like a wheelchair by quarter past, tears by eight-forty and the phone number on the screen while they’re wet. “I’m not telling you how to do God’s work,” says Lorna. “I’m telling you when the adverts are.”",
      answers: {
        lorna: [
          "Do it Lorna’s way",
          { crowd: 1.5, pot: 120000, faith: -8, heat: 10, deed: "television" },
          "You hit eight-forty with four seconds to spare. Lorna said it was the best cry she’d seen since the lottery. You’ve started getting them at eight-forty at home, on your own, with the washing-up.",
        ],
        plain: [
          "Do it your way, with the lights up",
          { crowd: 0.6, faith: 6, pot: 30000, deed: "television" },
          "You sat on a chair and talked. There was a long bit where nothing happened. Lorna lay down on the floor of the control room. They’ve moved you to six in the morning, where you have a small audience of people who can’t sleep, and they’d die for you.",
        ],
        no: [
          "Stay in the tent",
          { faith: 6, standing: 8, crowd: 0.05 },
          "You stayed in the tent. Somebody else got the hour. You watched it, once. He cried at eight-thirty-eight, and you said, “Early,” to nobody.",
        ],
      },
    }),
  },
  jet: {
    on: ["stage"],
    odds: 1,
    yearly: 0.4,
    when: (s) => s.belief!.rank >= 3 && s.belief!.pot >= 600000,
    scene: (s) => {
      const { owed } = cast(s);
      return {
        title: "It’s only a small jet",
        text: `${owed} has found a jet. It’s second-hand. It’s been owned by a dentist. “You can reach more people from up there,” says ${first(owed)}, and there’s a silence while everybody in the room decides whether that means anything. It’s ${money(600000)}. The pensioners would cover it by Easter.`,
        answers: {
          buy: [
            "Buy it out of the donations",
            {
              pot: -600000,
              crowd: 0.1,
              heat: 22,
              cheer: 12,
              faith: -10,
              deed: "jet",
            },
            "It’s got cream seats and a tap. You named it Humility. There’s a photograph of you coming down the steps, waving, with the name just over your shoulder. You’ll be seeing that photograph again.",
          ],
          bus: [
            "Buy a bus",
            { pot: -90000, crowd: 0.2, heat: -10, faith: 6, deed: "bus" },
            "You bought a bus and slept on it, with everybody else’s feet. You did a hundred and forty towns. You still can’t smell an orange without being in Dubbo.",
          ],
          give: [
            "Ask what it would cost to just give it back",
            {
              pot: -600000,
              crowd: 0.05,
              heat: -25,
              faith: 14,
              standing: -10,
              deed: "gave it back",
            },
            `You sent everybody a refund, with a note. Nobody in your line of work had ever done it before. The bank rang to ask if it was a mistake. ${first(owed)} sat on the stairs with a calculator and wept.`,
          ],
        },
      };
    },
  },
  real: {
    on: ["stage"],
    odds: 0.6,
    yearly: 0.2,
    when: (s) => s.belief!.rank >= 1 && yearsUp(s) >= 3,
    scene: (s) => {
      const { owed, doubt } = cast(s);
      return {
        title: "Nobody touched him",
        text: `${doubt} came to laugh, and brought a brother who hasn’t walked for eleven years. ${faker(s) ? `You hadn’t planned on him. ${first(owed)} hadn’t put him on the list.` : "You weren’t even looking at that side of the tent."} You were in the middle of a story about a goat. He stood up, said, “Hang on,” and walked to the tea urn. ${first(doubt)} has gone the colour of paper.`,
        answers: {
          claim: [
            "Say that’s what you came for",
            { crowd: 0.9, heat: 4, faith: faker(s) ? -6 : 10, deed: "the urn" },
            "It’s on the posters. It’s on the bus. The brother’s had two knee operations since from all the walking. Everybody’s asked you how you did it, and you’ve said, “I didn’t,” and they’ve all nodded as if that were the clever bit.",
          ],
          quiet: [
            "Finish the story about the goat",
            { faith: 16, cheer: 6, crowd: 0.3, deed: "the goat" },
            () => {
              delete s.belief!.fraud;
              return `You couldn’t think what else to do. Afterwards you sat in the empty tent with ${first(doubt)}, and neither of you said anything for about an hour. “Don’t,” said ${first(doubt)}, eventually. “I know,” you said. “I’m not going to.”`;
            },
          ],
          doctor: [
            "Send him to a doctor, tonight, and go with him",
            { tire: 20, faith: 4, heat: -10, crowd: 0.2, deed: "the urn" },
            "The doctor looked at the scans and then at him and then at you, and shut the door, and asked what you’d done. You told her about the goat. She wrote it down. It’s in his notes. It just says “goat?”.",
          ],
        },
      };
    },
  },
  expose: {
    on: ["stage"],
    odds: 1,
    yearly: 0.5,
    when: (s) =>
      s.belief!.heat >= 45 && s.belief!.rank >= 1 && !did(s, "exposed"),
    scene: (s) => {
      const { press, owed } = cast(s);
      const tape = did(s, "earpiece");
      const odds = percent(s.belief!.heat - 5);
      return {
        title: `${press} has a tape`,
        text: `${press} has a tape of ${tape ? `${first(owed)}’s voice saying “row F, sciatica”` : "your accountant, laughing"}. It goes out on Sunday, at your usual time, on the other side. ${first(press)} isn’t enjoying this. “My nan sent you her fridge money,” says ${first(press)}. “I’d just like to know if you knew.”`,
        answers: {
          own: [
            "Say yes, on camera",
            { faith: 6, cheer: 6, deed: "exposed", name: press, voice: -6 },
            () => {
              depart(s, "scandal");
              return `You said yes. It took a second and a half, and it’s been shown in fourteen countries. You gave back what was left. ${first(press)}’s nan sent you a card. It said, “It was a good fridge, but it was a better year.”`;
            },
          ],
          sue: [
            `Sue · ${odds}% chance it ends in handcuffs`,
            { cash: -15000, heat: 6, deed: "exposed", name: press },
            () => {
              if (lucky(s, "expose", odds)) {
                swindle(s, 20);
                depart(s, "scandal");
                arrest(s, "fraud", Math.min(90, odds + 10));
                return `The judge asked to hear the tape. Then he asked to hear it again, for pleasure. ${streetCast(s).police} was waiting in the corridor, and had brought the fridge.`;
              }
              gather(s, -s.belief!.crowd * 0.2);
              shift(s, { heat: -25 });
              return "The tape had been cut in the wrong place and you won on a comma. The paper printed an apology the size of a stamp. You had it framed. You can’t look at it.";
            },
          ],
          run: [
            "Take what’s in the account and go tonight",
            { deed: "exposed", name: press, faith: -10, voice: -8 },
            () => {
              const got = Math.min(180000, Math.round(s.belief!.pot * 0.5));
              s.cash += got;
              swindle(s, 45);
              depart(s, "scandal");
              return `You took ${money(got)} and left the lights on. ${people(1100)} people sat in the hall until ten, and then one of them started singing, and they stayed until midnight. It’s the best night the place has ever had.`;
            },
          ],
        },
      };
    },
  },
  duel: {
    on: ["stage"],
    odds: 0.65,
    yearly: 0.22,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "The one across the car park",
        text: `${zeal} has put up a tent across the car park from yours. It’s bigger. ${first(zeal)} does knees. You can hear them cheering during your quiet bit. Last night a woman went over there with your crutches.`,
        answers: {
          merge: [
            "Go across with a cake",
            { crowd: 0.45, standing: 6, faith: 2, deed: "merged", name: zeal },
            `You do Tuesdays, Thursdays and necks. ${first(zeal)} does knees. It turns out that ${first(zeal)} believes every word, and thinks you do, and has told you the most awful things about 1987.`,
          ],
          louder: [
            "Buy bigger speakers",
            { cash: -4000, crowd: 0.2, heat: 6, cheer: 4 },
            `${first(zeal)} bought bigger speakers. You bought a gong. The council came and measured you both. They’ve recommended that the two of you be healed somewhere else.`,
          ],
          go: [
            "Go over and stand in the queue",
            { faith: 8, cheer: 5, fit: 6, crowd: -0.05 },
            `You’ve had a bad knee for years. ${first(zeal)} looked at you, and at the knee, and put a hand on it without a word. It’s been fine since. You’ve told nobody. You limp when you remember to.`,
          ],
        },
      };
    },
  },
  shopping: {
    odds: 0.8,
    yearly: 0.35,
    when: (s) => !!did(s, "exposed") && since(s, "exposed") >= 2 && s.age < 75,
    scene: (s) => ({
      title: "Item 4471",
      text: "The shopping channel rang. They don’t care about the tape. Their people looked into it and nobody who watches after midnight trusts anybody anyway. They’d like you to sell a tea towel. “You don’t have to say it’s blessed,” says the man. “You’ve just got to not say it isn’t.”",
      answers: {
        sell: [
          "Sell the tea towel",
          { cash: 24000, faith: -8, cheer: 3, deed: "towel" },
          "You sold nineteen thousand tea towels by holding one and pausing. You’ve still got the pause. A woman wrote in to say that hers had dried a plate she’d thought would never be dry.",
        ],
        say: [
          "Go on, hold it up and say it isn’t blessed",
          { cash: 6000, faith: 6, cheer: 10, deed: "towel" },
          "You looked into the camera and said, “This is a tea towel. I used to be a crook.” It sold out in nine minutes. They’ve asked for more honesty, and have sent a script.",
        ],
        no: [
          "Say you’ve given up tea towels",
          { faith: 4 },
          "You hung up. You’d been washing up at the time. You looked at the thing in your hand, and had to go and sit down for a while.",
        ],
      },
    }),
  },
};
const yearsUp = (s: Life) => s.age - s.belief!.since;
