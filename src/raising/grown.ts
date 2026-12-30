import type { ChildId } from "../relationships/parenting";
import { grandchild } from "../relationships/grandchildren";
import { money } from "../relationships/shared";
import type { Life } from "../life";
import type { Reply, Story } from "./events";
import {
  became,
  bond,
  cheer,
  coName,
  deed,
  did,
  due,
  gifts,
  isOwn,
  kindness,
  lucky,
  mend,
  percent,
  retell,
  shift,
  sibling,
  sore,
  wounds,
  years,
  type Ctx,
} from "./state";

const speaking = (c: Ctx) => c.kid.gone === undefined;
const is = (s: Life, c: Ctx, ...list: string[]) =>
  speaking(c) && list.includes(became(s, c) ?? "");
const baby = (s: Life, c: Ctx) =>
  isOwn(c) ? grandchild(s, c.id as ChildId) : null;
export const reconcile = (s: Life, c: Ctx) => {
  delete c.kid.gone;
  shift(s, c, { warm: Math.max(0, 36 - bond(s, c)), trust: 8 });
  deed(s, c, "came back");
};
const spouse = (s: Life) =>
  ["Quentin", "Saffron", "Dirk", "Clementine"][Math.floor(s.seed / 3) % 4];
const memoir = (s: Life) =>
  ["The Weather Indoors", "Small Chairs", "Speaking, Please Hold"][s.seed % 3];

export const grownStories: Record<string, Story> = {
  wedding: {
    ages: [24, 42],
    odds: 0.75,
    yearly: 0.2,
    guests: true,
    when: (_, c) => speaking(c),
    scene: (s, c) => {
      const { name } = c;
      const them = spouse(s);
      return {
        title: `${name} and ${them}`,
        text: `${name} is marrying ${them}. ${them} sells crystals to people with real illnesses and calls you “parent”. The wedding’s on a cliff. Everyone has to be barefoot. ${name} would like you to say a few words, “but not your usual ones”.`,
        answers: {
          kind: [
            "Say something kind and sit down",
            { warm: 10, trust: 6, cheer: -3 },
            () =>
              did(c, "place")
                ? `You said that ${name} had always been good at seeing people nobody else could, and that you’d once laid a place for one of them. ${name} had to turn round and look at the sea.`
                : `You said that ${name} had never once chosen the easy thing, and that you’d stopped wishing they would. ${them} hugged you. ${them} smelled of a drawer.`,
          ],
          pay: [
            "Pay for it, on condition there are shoes",
            { warm: 4, cash: -8000, cheer: 4 },
            `There were shoes. There was also a chair on the front row with your name on it, next to ${them}’s mother, who does something with bees. You danced with her. She had views.`,
          ],
          object: [
            "Stand up at the bit where they ask",
            { warm: -20, trust: -9, cheer: 5, deed: "objected" },
            () => {
              const right = lucky(s, "objected", 45);
              return right
                ? `You stood up. There was only wind. They married anyway, and lasted three years. ${name} has never said that you were right. ${name} has said that you stood up.`
                : `You stood up. There was only wind. They’ve been married ever since, and every year ${them} sends you a card with a small crystal in it, for anger.`;
            },
          ],
          skip: [
            "Say you’ve got a cold",
            { warm: -13, trust: -5, deed: "skippedwedding" },
            `You watched it later on somebody’s phone. There’s a chair with your name on it in every photograph. ${name} had them leave it there.`,
          ],
        },
      };
    },
  },
  loan: {
    ages: [21, 50],
    odds: 0.7,
    yearly: 0.17,
    guests: true,
    when: (s, c) => speaking(c) && s.cash >= 5000,
    scene: (s, c) => {
      const { name } = c;
      const job = became(s, c);
      const what =
        job === "con"
          ? "an opportunity. It’s in boats, or it’s in water. There’s a folder, and the folder’s very good."
          : job === "lost"
            ? "rent. It’s the third time it’s been rent this year."
            : job === "comic"
              ? "a tour. Eleven towns. The poster has you on it."
              : job === "nest"
                ? "a deposit on a flat, which is also what the last one was for."
                : "a van, a coffee machine and a plan. You’ve looked for the hole in the plan, and it’s the coffee.";
      return {
        title: "Only until March",
        text: `${name} would like to borrow ${money(5000)}. It’s for ${what} “I’ll pay it back,” ${name} says, and looks at you to see how you take it.`,
        answers: {
          give: [
            "Give it, and call it a gift",
            { cash: -5000, warm: 9, trust: 4 },
            `You called it a gift, so that it couldn’t go wrong. ${name} looked relieved, then slightly insulted, and then hugged you with one arm, still holding the money.`,
          ],
          lend: [
            "Lend it",
            { cash: -5000, warm: 4, due: "march" },
            `You lent it. You both shook hands, which was strange. March was mentioned again.`,
          ],
          no: [
            "Say no",
            { warm: -8, trust: did(c, "covered") ? -5 : -2 },
            did(c, "covered")
              ? `You said no. “You took the blame for that tin,” ${name} said. “I was nine and you just did it.” You’ve wondered since whether that’s where this started.`
              : `You said no. ${name} said, “No, that’s fine, no, I get it,” five or six more times, getting further away.`,
          ],
        },
      };
    },
  },
  march: {
    forced: true,
    guests: true,
    when: (_, c) => speaking(c),
    scene: (s, c) => {
      const { name } = c;
      const job = became(s, c);
      const good =
        !["con", "lost", "nest"].includes(job ?? "") &&
        lucky(s, "march", percent(35 + bond(s, c) / 2));
      return {
        title: "It’s March",
        text: good
          ? `There’s ${money(5500)} in your account. The reference says “see”. ${name} rings a minute later to ask, casually, if you’ve looked at your bank today.`
          : `It’s March. You had lunch with ${name} today. ${name} talked about a new phone, a trip and a kind of cheese. The word “March” hung over the table like a wasp.`,
        answers: (good
          ? {
              keep: [
                "Bank it and say well done",
                { cash: 5500, warm: 4, trust: 6, cheer: 6 },
                `You said well done. You’d never been paid back by anybody before. You kept the statement.`,
              ],
              back: [
                "Send it straight back",
                { warm: -2, cheer: 4 },
                `You sent it back. ${name} sent it to you again. It went up and down for a week, and then ${name} gave it to the owls. You’d forgotten about the owls.`,
              ],
            }
          : {
              ask: [
                "Ask for it",
                { warm: -6, trust: -3, cash: 1000 },
                `You got ${money(1000)} and a look. The rest is “coming”. You’ve started to notice ${name}’s shoes.`,
              ],
              forget: [
                "Never mention it again",
                { warm: 2, cheer: -4 },
                `You never mentioned it. Neither did ${name}. Every March you’re both unusually polite.`,
              ],
              joke: [
                "Say “This wasp, eh?”",
                { warm: 6, trust: 5 },
                `${name} went red, and then laughed until people looked. “I haven’t got it,” ${name} said. “I know,” you said. You paid for the lunch.`,
              ],
            }) as Record<string, Reply>,
      };
    },
  },
  memoir: {
    ages: [26, 60],
    odds: 0.85,
    yearly: 0.18,
    when: (s, c) =>
      c.kid.load >= 45 || !!sore(c) || is(s, c, "guru", "comic", "artist"),
    scene: (s, c) => {
      const { name } = c;
      const key = sore(c);
      return {
        title: memoir(s),
        text: `${name} has written a memoir. It’s called “${memoir(s)}”, and it’s in the window of the bookshop. There’s a photograph of your kitchen on the front. You’re in chapter four. ${key ? `Chapter four is about the time you ${wounds[key]}.` : "Chapter four is about how you eat."}`,
        answers: {
          queue: [
            "Go to the launch and queue to have yours signed",
            { warm: 11, trust: 9, cheer: -4, deed: "read it" },
            () => {
              mend(s, c);
              return `You queued for half an hour behind people who were sorry for ${name}. When you got to the front ${name} looked up, and held the pen, and in the end wrote only, “You came.”`;
            },
          ],
          sue: [
            "Instruct a solicitor",
            { cash: -4000, warm: -22, trust: -15, deed: "sued" },
            `They printed another forty thousand copies with your letter as the introduction. It’s the best-written part of the book. You’ve been asked if you do any other work.`,
          ],
          own: [
            "Write your own version",
            { warm: -9, cheer: 9, cash: 2500 },
            `You wrote yours in six weeks. It’s called “I Was There Too”. A small press paid you ${money(2500)}. They’re sold as a pair now, with ribbon.`,
          ],
          page: [
            "Read it twice and ring about one page",
            { trust: 8, warm: 4, cheer: -8, deed: "read it" },
            `You rang about page ninety. You said it hadn’t been a Tuesday. ${name} waited. “And the rest of it?” said ${name}. “The rest’s right,” you said.`,
          ],
        },
      };
    },
  },
  barred: {
    ages: [28, 52],
    odds: 0.9,
    yearly: 0.35,
    when: (s, c) => {
      const g = baby(s, c);
      return !!g && g.age < 14 && bond(s, c) < 34 && !did(c, "let in");
    },
    scene: (s, c) => {
      const { name } = c;
      const g = baby(s, c)!;
      const key = sore(c);
      return {
        title: `You can’t see ${g.name}`,
        text: `You’ve brought a rabbit in a gift bag. ${name} has come out and pulled the door shut behind them. “Not today,” says ${name}. “Not for a while.” ${key ? `You ask if it’s about the time you ${wounds[key]}. “It’s about ${g.name},” ${name} says.` : `“${g.name}’s fine. I’m keeping it like that.”`}`,
        answers: {
          write: [
            "Go home, and write a letter that hasn’t got “but” in it",
            { warm: 12, trust: 9, cheer: -8, deed: "let in" },
            () => {
              mend(s, c);
              return `It took you nine drafts to get the “but” out. In October there was a photograph of ${g.name} holding the rabbit by one ear. On the back it said, “Sundays, two till four. We’ll see.”`;
            },
          ],
          court: [
            "Ask a court for visits · 40%",
            { cash: -3500, warm: -14, trust: -12 },
            () => {
              if (lucky(s, "barred", 40)) {
                deed(s, c, "let in");
                cheer(s, 4);
                return `You won one afternoon a month in a room with a mat, and a woman called Denise in the corner. ${g.name} asked Denise who you were.`;
              }
              deed(s, c, "barred");
              cheer(s, -10);
              return `You lost. The judge read out your own words, from your own letter, slowly. You hadn’t thought that they’d sound like that.`;
            },
          ],
          fence: [
            "Stand by the school fence at three o’clock",
            { warm: -10, trust: -10, deed: "barred", cheer: -3 },
            `You stood there for four days with the gift bag. On the fifth day somebody’s mother asked if you were all right, in the voice people use before they ring someone. You left the rabbit on the fence.`,
          ],
          rabbit: [
            "Hand over the rabbit and leave",
            { warm: 3, trust: 4, cheer: -9, deed: "barred" },
            `You gave ${name} the rabbit and walked back to the car. In the mirror ${name} was still on the step, holding it, not going in.`,
          ],
        },
      };
    },
  },
  notes: {
    ages: [20, 60],
    odds: 1,
    yearly: 0.35,
    when: (s, c) => {
      const o = sibling(s, c);
      return (
        speaking(c) &&
        !!o &&
        o.age >= 18 &&
        (!!did(c, "secretfav") || !!did(c, "favourite"))
      );
    },
    scene: (s, c) => {
      const { name } = c;
      const other = sibling(s, c)!;
      const both = !!did(c, "secretfav");
      return {
        title: "Comparing notes",
        text: both
          ? `${name} and ${other.name} have been talking. ${name} let slip that you’d once whispered something in a car. “Funny,” said ${other.name}. “I was awake.” They’re both at your table now, with their arms folded the same way.`
          : `${name} brings it up in the queue for pudding, in front of everyone, quite lightly. “Well, ${other.name}’s the favourite. It’s official. There was an announcement.” It’s been years.`,
        answers: {
          laugh: [
            "Say you’ve gone off both of them",
            { warm: 6, other: 5, cheer: 6 },
            `There was a second when it could’ve gone either way. Then ${other.name} said, “Same,” and somebody passed the custard. They’ve been closer since. You think it’s against you.`,
          ],
          sorry: [
            "Say it was a rotten thing to say to a child",
            { warm: 10, trust: 9, other: 6, cheer: -5 },
            () => {
              mend(s, c);
              return `You said it was rotten, and you’d known it before the end of the road. ${name} looked at the spoon for a while. “I was only checking,” said ${name}.`;
            },
          ],
          true: [
            both ? `Say it’s still true` : "Say well, you did ask",
            { warm: both ? 6 : -12, other: both ? -18 : 3, trust: -4 },
            both
              ? `You said it was still true. ${other.name} finished the pudding, every bit, rinsed the bowl and drove home. ${name} didn’t look like somebody who’d won.`
              : `You said they’d asked. “I was a child,” said ${name}. It went very quiet, and then somebody’s phone played a tune.`,
          ],
        },
      };
    },
  },
  therapy: {
    ages: [24, 55],
    odds: 0.6,
    yearly: 0.15,
    when: (_, c) => speaking(c) && !!sore(c),
    scene: (s, c) => {
      const { name } = c;
      const key = sore(c)!;
      return {
        title: "The other chair",
        text: `${name} has asked you to come to a session. There’s a low table with tissues on it, and the box is on your side. “${name} would like to talk about the time you ${wounds[key]},” says the therapist. You’d thought it was going to be about parking.`,
        answers: {
          hear: [
            "Listen, and don’t explain",
            { warm: 13, trust: 13, load: -14, cheer: -7 },
            () => {
              mend(s, c);
              return `You didn’t explain. It was the hardest hour of your life, and you once carried a wardrobe up five floors. In the lift ${name} said, “Same time next week?” and it was a joke, and then it wasn’t.`;
            },
          ],
          context: [
            "Explain what you were going through",
            { warm: -4, trust: -4, load: 2 },
            `You explained for thirty-five minutes. The therapist looked at the clock, and then at ${name}, and you saw a whole conversation go between them without you.`,
          ],
          mine: [
            "Say you had it much worse",
            { warm: -10, trust: -11, load: 6, cheer: 3 },
            `You told them about your own childhood. It was quite a good story. The therapist gave you a card, for yourself. ${name} drove you home and played the news.`,
          ],
        },
      };
    },
  },
  statement: {
    ages: [20, 55],
    odds: 0.9,
    yearly: 0.2,
    when: (s, c) => is(s, c, "con", "crook"),
    scene: (s, c) => {
      const { name } = c;
      const con = became(s, c) === "con";
      const before = did(c, "alibi") ?? did(c, "covered") ?? did(c, "cut");
      return {
        title: "Where were they on the ninth?",
        text: `${con ? `Forty-one pensioners own the same beach hut. ${name} sold it to them.` : `Somebody’s been in and out of eleven houses in one road without breaking a window. The neat sort of job. ${name}’s always been neat.`} The detective in your kitchen would like to know if ${name} was with you on the ninth. ${name} is looking at the kettle. ${before ? "You’ve done this once before, for less." : "You weren’t with anybody on the ninth."}`,
        answers: {
          lie: [
            "Say you were playing cards · 45% they check",
            { warm: 12, trust: 4, load: 4 },
            () => {
              if (lucky(s, "statement", 45)) {
                s.cash -= Math.max(0, Math.min(s.cash, 2000));
                deed(s, c, "jailed");
                due(s, "visiting", c);
                shift(s, c, { warm: 3 });
                return `They checked. ${name} got two years. You got a fine of ${money(2000)} for the cards. The judge asked who’d been winning.`;
              }
              return `They believed you. ${name} walked you to the bus stop. “You’re good at that,” ${name} said, and neither of you liked it.`;
            },
          ],
          truth: [
            "Say you haven’t seen them since the fourth",
            {
              warm: -14,
              trust: 3,
              cheer: -14,
              due: "visiting",
              deed: "jailed",
            },
            `You said it, and the kettle clicked off. ${name} got two years. They looked for you in court, found you and nodded, the way you’d nod at a bus driver.`,
          ],
          lawyer: [
            "Say nothing until there’s a solicitor · 65%",
            { cash: -6000, warm: 5 },
            () => {
              if (lucky(s, "solicitor", 65))
                return `The solicitor found a date wrong on page three. ${name} was home for tea, ate it standing up and was gone by the weekend.`;
              deed(s, c, "jailed");
              due(s, "visiting", c);
              return `The solicitor was excellent. ${name} got eighteen months instead of three years, and a very good reference for the solicitor.`;
            },
          ],
        },
      };
    },
  },
  visiting: {
    forced: true,
    scene: (s, c) => {
      const { name } = c;
      return {
        title: "Visiting, two till four",
        text: `You took off your belt, your watch and your shoes. ${name} is at table nine in a bib. ${s.crime?.record.some((r) => r.years) ? "You know this room. You’ve sat in the other chair." : "You’ve never been in one of these. You’ve brought grapes. They’ve kept the grapes."} “You look tired,” says ${name}.`,
        answers: {
          every: [
            "Come every fortnight",
            { warm: 15, trust: 8, tire: 20 },
            `You came every fortnight, on two buses. You talked about soup. In the last month ${name} said, “I’d have told them the truth as well,” and got up when the bell went, and did a sort of wave.`,
          ],
          once: [
            "Say what you came to say, and don’t come back",
            { warm: -10, trust: -3, cheer: -5 },
            `You said it in under four minutes. ${name} said, “OK.” There was an hour and fifty-six minutes left. You both sat there for some of it.`,
          ],
          money: [
            "Leave money for the shop, and write",
            { warm: 5, cash: -500 },
            `You wrote on the first of every month. ${name} never answered. When they let ${name} out there was one bag, and it was all your letters.`,
          ],
        },
      };
    },
  },
  room: {
    ages: [28, 45],
    odds: 0.9,
    yearly: 0.3,
    when: (s, c) => is(s, c, "nest"),
    scene: (s, c) => {
      const { name, age } = c;
      return {
        title: `${name} is ${age}`,
        text: `${name} is ${age}, and is in the back bedroom. You can hear the game through the wall. There’s a rota for the bathroom, and you’re not on the good part of it. This morning ${name} asked what you were doing for their lunch.`,
        answers: {
          out: [
            "Change the lock and leave the suitcase on the step",
            { warm: -14, trust: -4, free: 20, cheer: 9, deed: "ejected" },
            () => {
              c.kid.turn = "plain";
              return `${name} rang the bell for an hour, and then rang a friend. By autumn there was a flat, a job selling carpet and a plant. ${name} sent you a photograph of the plant. There wasn’t a message with it.`;
            },
          ],
          rent: [
            "Charge rent",
            { warm: -3, cash: 3000, free: 6 },
            `You charge $250 a month. ${name} pays it on time, and now complains about the hot water, as a tenant.`,
          ],
          lunch: [
            "Make the lunch",
            { warm: 5, cheer: 2, free: -8 },
            `You made the lunch. You cut the crusts off without thinking. ${name} said, “Thanks,” without looking round, and you stood in the doorway a bit longer than you needed to.`,
          ],
        },
      };
    },
  },
  leaflet: {
    ages: [26, 60],
    odds: 0.95,
    yearly: 0.35,
    when: (s, c) => is(s, c, "politician"),
    scene: (s, c) => {
      const { name } = c;
      const mine = s.politics && s.politics.party !== "none";
      return {
        title: "The other lot",
        text: `${name} wants to put you on a leaflet. “Raised by an ordinary family,” it says, above a photograph of you, squinting. Underneath are nine policies. ${mine ? "You’ve spent your life campaigning against eight of them, and you wrote the ninth." : "You’re against all nine. One of them would close your library."}`,
        answers: {
          pose: [
            "Let them use it",
            { warm: 8, cheer: -5 },
            `The squint went through every door in the district, including your own. ${name} won by two hundred votes. You’ve been stopped in the street and thanked, and you’ve been stopped in the street.`,
          ],
          sign: [
            "Put the other side’s sign in your front garden",
            { warm: -9, trust: 4, cheer: 9 },
            `It was in every paper. ${name} came round with a camera crew and helped you hammer it in. “That’s democracy,” ${name} told them, with an arm round you, squeezing slightly too hard.`,
          ],
          vote: [
            "Say yes to the photograph and vote against them",
            { warm: 5, trust: -3, cheer: 3 },
            `You voted against ${name} in a school hall, behind a small curtain. When you came out ${name} was there, shaking hands. “I hope I can count on you,” said ${name}. You’ve never been looked at so carefully.`,
          ],
        },
      };
    },
  },
  pamphlet: {
    ages: [25, 60],
    odds: 0.95,
    yearly: 0.35,
    when: (s, c) => is(s, c, "missionary"),
    scene: (s, { name }) => ({
      title: "Home on leave",
      text: `${name} is home for ten days. There’s a grace before breakfast. ${name} has brought you a carved bowl and a question. “If you died tonight,” says ${name}, buttering toast, “do you know where you’d go?”`,
      answers: {
        pray: [
          "Close your eyes and let them do the whole thing",
          { warm: 10, trust: 4 },
          `It took a while. You peeked once. ${name}’s face was all screwed up, the way it used to be over birthday candles, and you shut your eyes again and kept them shut.`,
        ],
        crem: [
          "Say the crematorium by the ring road",
          { warm: -3, trust: 3, cheer: 8 },
          `There was a pause. ${name} snorted. It got into the butter. “That’s not funny,” said ${name}, crying with laughter, and then prayed for you properly, for about an hour.`,
        ],
        fight: [
          "Have it out, over toast, until lunch",
          { warm: -8, trust: 2, cheer: 2 },
          `You had it out. You both quoted things. By noon you’d established that there probably was or wasn’t a God and that you’d never once asked ${name} what they thought about anything. That one stung.`,
        ],
      },
    }),
  },
  frontrow: {
    ages: [24, 60],
    odds: 0.95,
    yearly: 0.4,
    when: (s, c) => is(s, c, "comic"),
    scene: (s, c) => {
      const { name } = c;
      const key = sore(c);
      return {
        title: "The front row",
        text: `${name} has got you a ticket for the big one. It’s at the front. Eight minutes in, ${name} does the bit about ${key ? `the time you ${wounds[key]}` : "how you answer the phone"}. Two hundred people are laughing. Then ${name} shades their eyes against the lights and says, “They’re in tonight, actually.”`,
        answers: {
          bow: [
            "Stand up and bow",
            { warm: 11, trust: 6, cheer: 9 },
            `You stood up and bowed. It brought the house down. In the bar afterwards ${name} was shaking. “I thought you’d go,” said ${name}. You said you’d paid for parking.`,
          ],
          heckle: [
            "Tell them how it really happened",
            { warm: 4, trust: 2, cheer: 7 },
            `You told it, from your seat, with the sound effects. It got a bigger laugh. ${name} has put it in the act and says it’s theirs.`,
          ],
          leave: [
            "Get up and go, past two hundred knees",
            { warm: -13, trust: -8, cheer: -10 },
            `It was a very long row. ${name} said, “And that’s the other thing they do,” and got the biggest laugh of the night, and didn’t enjoy it. You heard that in their voice from the foyer.`,
          ],
        },
      };
    },
  },
  threeam: {
    ages: [22, 50],
    odds: 0.95,
    yearly: 0.35,
    when: (s, c) => is(s, c, "lost"),
    scene: (s, c) => ({
      title: "Unknown number",
      text: `It’s three in the morning. It’s ${c.name}, on somebody else’s phone. ${c.name} says they’re fine, about six times. There’s traffic. “I just wanted to hear what you sounded like,” ${c.name} says.`,
      answers: {
        fetch: [
          "Ask which road, and go",
          { warm: 13, trust: 9, tire: 25 },
          () => {
            if (lucky(s, "fetch", 55)) {
              c.kid.turn = "plain";
              return `You found ${c.name} outside a closed garage, with one shoe. There was a place on the coast that had a bed. It’s been fourteen months now. ${c.name} works in an office. You still sleep with the phone on.`;
            }
            return `You found ${c.name} outside a closed garage. ${c.name} slept in the back all the way home, had two baths and stayed for nine days. On the tenth the bed was made. It’s the made bed you can’t get over.`;
          },
        ],
        clinic: [
          "Pay for the good clinic · 60%",
          { cash: -9000, warm: 6 },
          () => {
            if (lucky(s, "clinic", 60)) {
              c.kid.turn = "plain";
              return `It had a lake. ${c.name} hated the lake, and stayed for all ninety days. You got a letter in the seventh week. It was the first thing ${c.name} had written to you since school, and it had a drawing of the lake on it, on fire.`;
            }
            return `${c.name} left on day eleven, by the window. The clinic doesn’t do refunds. It’s in the brochure.`;
          },
        ],
        phone: [
          "Say you can’t keep doing this, and hang up",
          { warm: -16, trust: -12, cheer: -14 },
          `Somebody at your support group said it was the healthy thing. You lay there until it was light, being healthy.`,
        ],
      },
    }),
  },
  invoice: {
    ages: [28, 60],
    odds: 0.95,
    yearly: 0.3,
    when: (s, c) => is(s, c, "money", "lawyer", "firm"),
    scene: (s, c) => {
      const { name } = c;
      const near = bond(s, c) >= 50;
      const sum = near ? 15000 : 40000;
      return {
        title: near ? "Let me get this" : "Paid in full",
        text: near
          ? `${name} has taken you out to a restaurant where the menus haven’t got prices on. After the fish ${name} slides an envelope across. It’s ${money(sum)}. “I know what those lessons cost,” says ${name}. “I found the receipts.”`
          : `There’s ${money(sum)} in your account, from ${name}. There’s an email with a spreadsheet attached. Food, shoes, one school trip, the bed. It’s been adjusted for inflation. “I think that makes us even,” it says.`,
        answers: {
          take: [
            "Take it",
            { cash: sum, warm: near ? 2 : -6, cheer: near ? 6 : -6 },
            near
              ? `You took it. You bought a very good mattress, and rang ${name} from it.`
              : `You took it. The next day a receipt arrived for you to sign. You signed it. It’s the last thing you’ve got with both your names on.`,
          ],
          refuse: [
            near ? "Slide it back" : "Send it back, with corrections",
            { warm: near ? 5 : 11, trust: near ? 2 : 8 },
            near
              ? `You slid it back. ${name} slid it over again. A waiter had to step in. ${name} has bought you a coat instead, and you can’t slide a coat.`
              : `You sent it back. You’d added a column for the things ${name} had left out. ${Object.hasOwn(gifts, kindness(c) ?? "") ? `The time you ${gifts[kindness(c)!]}.` : "Four in the morning. The song, the other song."} “No charge,” it said, all the way down. ${name} rang that night and didn’t say anything for a bit.`,
          ],
          more: [
            near
              ? null
              : "Reply that it’s forty years late and there’s interest",
            { cash: sum, warm: -13, cheer: 6 },
            `${name} paid the interest within the hour. It was the wrong amount, and it was too much, and it was on purpose.`,
          ],
        },
      };
    },
  },
  mole: {
    ages: [27, 60],
    odds: 0.95,
    yearly: 0.3,
    when: (s, c) => is(s, c, "doctor", "nurse") && s.age >= 50,
    scene: (s, { name }) => ({
      title: "Take your shirt off",
      text: `${name} has stopped in the middle of carving. “How long have you had that?” It’s on the back of your neck. You’ve never seen the back of your neck. ${name} has put the knife down, and is using a voice you’ve only heard on the phone to other people.`,
      answers: {
        go: [
          "Do exactly what they say",
          { warm: 6, trust: 6 },
          () => {
            s.fitness = Math.min(100, s.fitness + 6);
            if (lucky(s, "mole", 35) && s.end < 100 && !s.challenge) {
              s.end += 1;
              return `They took it out on the Friday. It was the bad kind, and it was small. “Another year,” said the surgeon, “and we’d be having a different talk.” ${name} was in the corridor with a sandwich they hadn’t eaten.`;
            }
            return `It was nothing. ${name} went out to the car park and stood there with both hands on the roof of the car. Then ${name} came back in and shouted at you about hats.`;
          },
        ],
        joke: [
          "Say it’s gravy",
          { warm: -4, trust: -6, cheer: 4 },
          () => {
            s.fitness = Math.max(0, s.fitness - 6);
            return `You said it was gravy. ${name} didn’t laugh. ${name} rang every day for five weeks until you went, and then wouldn’t speak to you for one more.`;
          },
        ],
      },
    }),
  },
  monitor: {
    ages: [28, 45],
    odds: 0.8,
    yearly: 0.4,
    when: (s, c) => {
      const g = baby(s, c);
      return speaking(c) && !!g && g.age >= 1 && g.age <= 8;
    },
    scene: (s, c) => {
      const { name } = c;
      const g = baby(s, c)!;
      const bad =
        years(c, "strict") + years(c, "push") >
        years(c, "steady") + years(c, "friend");
      return {
        title: "Through the baby monitor",
        text: `You’re at ${name}’s, doing the washing-up. ${name} is upstairs with ${g.name}. The monitor’s on the windowsill. ${bad ? `“Do you think I’m made of patience?” says ${name}, through the crackle. It’s your line. It’s even got your pause in it.` : `${name} is singing the song, and then the other song. You’d thought nobody remembered the other song.`}`,
        answers: {
          up: [
            bad ? "Go up and say something" : "Sing along, into the tea towel",
            { warm: bad ? 5 : 9, trust: bad ? 8 : 4, cheer: bad ? -4 : 9 },
            bad
              ? `You went up. “I used to say that,” you said. ${name} was sitting on the floor. “I know,” said ${name}. “I heard it come out.” You did the bedtime. ${name} listened from the stairs.`
              : `You sang along. It turns out the monitor works both ways. There was a pause upstairs, and then ${name} came in on the harmony.`,
          ],
          off: [
            "Turn it off and finish the plates",
            { cheer: -2, warm: 1 },
            `You turned it off. When ${name} came down you’d done every plate and were halfway through the clean ones. “You all right?” said ${name}. You said there’d been a stain.`,
          ],
        },
      };
    },
  },
  thanks: {
    ages: [22, 60],
    odds: 0.7,
    yearly: 0.14,
    guests: true,
    when: (s, c) => speaking(c) && !!kindness(c) && bond(s, c) >= 45,
    scene: (s, c) => {
      const { name } = c;
      const key = kindness(c)!;
      return {
        title: "I never said",
        text: `${name} has rung for no reason. It’s been about eight minutes of weather. “I was telling someone the other day,” ${name} says, “about the time you ${gifts[key]}.” There’s a bit of a silence. “I never said.”`,
        answers: {
          take: [
            "Let them say it",
            { warm: 7, trust: 5, cheer: 14 },
            `You didn’t make a joke. It took some doing. ${name} said it, and then said it was raining again, and you both agreed it was.`,
          ],
          joke: [
            "Say you were hoping they’d forgotten",
            { warm: 3, cheer: 7 },
            `${name} laughed and said you never let anybody. You laughed too. When you’d hung up you sat holding the phone for the length of a cup of tea.`,
          ],
          other: [
            sibling(s, c) ? `Ring ${sibling(s, c)!.name} straight after` : null,
            { cheer: 9, warm: 2, other: 5 },
            `You rang ${sibling(s, c)?.name ?? "them"} straight after, to see if it’d happen again. “What have you done?” said ${sibling(s, c)?.name ?? "they"}, at once.`,
          ],
        },
      };
    },
  },
  suitcase: {
    ages: [30, 50],
    odds: 0.45,
    yearly: 0.14,
    guests: true,
    when: (s, c) =>
      speaking(c) &&
      !is(s, c, "nest", "crew") &&
      bond(s, c) >= 35 &&
      !s.dropout &&
      !s.late?.place,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c);
      return {
        title: "The good suitcase",
        text: `${name} is on the step with the good suitcase. The marriage, or whatever it was, is over. “Just for a few nights,” says ${name}. ${co && co !== s.people.peer.name ? `${co}’s got the builders in.` : "There’s a fern. The fern’s got its own bag."}`,
        answers: {
          in: [
            "Say the bed’s made up",
            { warm: 11, trust: 7, cheer: 3, tire: 10 },
            `It was four months. ${name} cried in the bath, fixed the gutter and told you things about marriage that you’d have liked to have known. The fern stayed.`,
          ],
          told: [
            "Say you did wonder about them",
            { warm: -9, trust: -7, cheer: 3 },
            `“I know you did,” said ${name}. “You stood there wondering, all through the photographs.” ${name} went to a hotel. The fern had to go on the seat.`,
          ],
          week: [
            "Say a week, and mean it",
            { warm: 1, trust: 4 },
            `You said a week. On the seventh day you helped carry the suitcase to a flat with a mattress and a view of another flat. “Thanks,” said ${name}. “I’d never have gone.”`,
          ],
        },
      };
    },
  },
  number: {
    ages: [20, 70],
    odds: 0.9,
    yearly: 0.16,
    when: (s, c) => c.kid.gone !== undefined && s.age - c.kid.gone >= 3,
    scene: (s, c) => {
      const { name } = c;
      const n = s.age - c.kid.gone!;
      const key = sore(c);
      return {
        title: "A number you don’t know",
        text: `It’s been ${n} years. You nearly didn’t pick it up. “It’s me,” says a voice, and you know who “me” is, from two words. ${name} is in town until Thursday. ${name} isn’t promising anything. “I want to ask you one thing, and I want you to not be funny.”`,
        answers: {
          meet: [
            "Meet them, and don’t be funny",
            { cheer: 10, load: -8 },
            () => {
              mend(s, c);
              reconcile(s, c);
              return `You met in a café with sticky menus. ${key ? `“Why did you do it?” said ${name}. It was about the time you ${wounds[key]}.` : `“Did you miss me?” said ${name}.`} You told the truth, and it took two pots of tea. ${name} had your way of folding a napkin. You’d both done yours.`;
            },
          ],
          late: [
            `Say it took them ${n} years`,
            { warm: -4, cheer: -9 },
            `“Yes,” said ${name}. “It did.” There was a station announcement at the other end. You’ve got the number. You look at it, sometimes. It’s a phone box.`,
          ],
          joke: [
            "Be funny",
            { cheer: -3 },
            () => {
              if (lucky(s, "funny", 35)) {
                reconcile(s, c);
                return `You said, “Who’s this?” There was the longest silence of your life. Then ${name} laughed, against their will, down the nose. You’d know it anywhere. They came for lunch.`;
              }
              return `You said, “Who’s this?” You meant it warmly. The line went dead. You’ve run it through in your head since, with other jokes, and with none.`;
            },
          ],
        },
      };
    },
  },
  found: {
    forced: true,
    scene: (s, c) => {
      const { name } = c;
      const key = sore(c);
      return {
        title: "A blue door",
        text: `It’s a blue door on a steep street, with a name on the bell that isn’t yours. There’s a child’s bike. You’ve been standing across the road for twenty minutes with an address on a piece of paper. Then ${name} comes out with the recycling and sees you.`,
        answers: {
          sorry: [
            key ? "Cross the road and say sorry" : "Cross the road",
            { cheer: 6 },
            () => {
              const good = lucky(
                s,
                "blue door",
                percent(
                  45 +
                    c.kid.deeds.filter((d) => Object.hasOwn(gifts, d.key))
                      .length *
                      12,
                ),
              );
              if (key) mend(s, c);
              if (good) {
                reconcile(s, c);
                return `You’d got as far as ${key ? `“the time I ${retell(wounds[key], "I")}”` : "“I just”"} when ${name} said, “Not on the street.” Then ${name} held the blue door open, with a foot, because of the recycling.`;
              }
              return `You said it, all of it, in the road. ${name} listened to the end. “Thank you,” ${name} said. “Please don’t come here again.” You’d said it, though. You hold on to that, on the train.`;
            },
          ],
          letter: [
            "Put the paper through the door and go",
            { cheer: -4 },
            () => {
              c.kid.warm = Math.min(100, c.kid.warm + 8);
              return `${name} watched you do it. On the paper was the address, in your writing, and on the back your number, and “no hurry”. You took the long way back to the station, in case.`;
            },
          ],
          wave: [
            "Wave, and keep walking",
            { warm: 2, cheer: -8 },
            `You waved, as if you just happened to be passing, four hundred kilometres from home. ${name} nearly waved back. You saw the hand start.`,
          ],
        },
      };
    },
  },
};
