import type { Life } from "../life";
import { a, bet, type Scene, type Story } from "./events";
import {
  back,
  begin,
  bond,
  circle,
  did,
  drop,
  feud,
  lost,
  mend,
  near,
  pairs,
  regard,
  rift,
  tie,
} from "./state";

// The two who like each other least and are still pretending.
const worst = (s: Life) =>
  [...pairs(s)].sort((p, q) => regard(s, ...p) - regard(s, ...q))[0];
const gap = (a: number, b: number) => Math.abs(a - b);
const wallet = (s: Life) =>
  s.cash >= 250000 ? 3 : s.cash >= 60000 ? 2 : s.cash >= 5000 ? 1 : 0;

export const groupStories: Record<string, Story> = {
  name: {
    ages: [22, 70],
    odds: 0.7,
    yearly: 0.35,
    when: (s) => near(s).length >= 2 && !begin(s).split,
    scene: (s) => {
      const [x, y] = near(s);
      return {
        title: "It needs a name",
        text: `Something’s happened without anybody deciding it. There’s a table that’s yours. There’s an order you sit in. ${x.name} says it’s a “we” now, and a we needs a name. ${y.name} has made a list. It’s laminated.`,
        answers: {
          hour: a(
            "The Unhappy Hour",
            {
              all: 6,
              bond: 0,
              cheer: 7,
              lone: -10,
              deed: "named",
              name: "The Unhappy Hour",
            },
            `Thursdays, six until somebody cries. ${y.name} keeps minutes. The minutes of the first meeting read, in full, “Present. Chips.”`,
          ),
          will: a(
            "The Executors",
            {
              all: 6,
              cheer: 6,
              lone: -10,
              deed: "named",
              name: "The Executors",
            },
            `You’ve agreed that whoever’s left does the paperwork. It was a joke. ${x.name} went a bit quiet on the way to the bar, and bought everybody the good crisps.`,
          ),
          none: a(
            "Say a group with a name is a cult",
            { all: -3, cheer: 3, deed: "named", name: "Not a Cult" },
            `So now it’s called Not a Cult. There are badges. ${y.name} had them made before you’d finished objecting.`,
          ),
        },
      };
    },
  },
  quarrel: {
    ages: [21, 80],
    odds: 0.9,
    yearly: 0.25,
    when: (s) => pairs(s).length > 0 && !feud(s) && regard(s, ...worst(s)) < 60,
    scene: (s) => {
      const [x, y] = worst(s);
      const take = (p: typeof x, q: typeof x) => ({
        cheer: -2,
        deed: "took sides",
        name: p.name,
        do: () => {
          tie(s, p, 12);
          tie(s, q, -18);
          rift(s, p, q);
        },
      });
      return {
        title: "It was about a casserole dish",
        text: `${x.name} says ${y.name} never gave it back. ${y.name} says it was a gift. It’s an orange casserole dish. It’s been eight weeks, and it isn’t about the dish. They’ve each rung you, separately, to say they’re not asking you to take sides, and then waited.`,
        answers: {
          first: a(
            `Side with ${x.name}`,
            take(x, y),
            `You said it had clearly been a loan. ${x.name} rang ${y.name} to say you’d said so. You’d hoped for a bit more of a gap between those two things.`,
          ),
          second: a(
            `Side with ${y.name}`,
            take(y, x),
            `You said a dish is a gift after three years. ${x.name} said, “Right,” in a voice you’d only heard used on waiters.`,
          ),
          dish: bet(
            "Buy an identical orange dish and claim you found it",
            58,
            { cost: 140 },
            [
              { all: 5, cheer: 9, deed: "the dish" },
              `It worked. You’ve told nobody. ${x.name} and ${y.name} now both have one, and each of them thinks the other’s is a copy.`,
            ],
            [
              { all: -4, cheer: -5, do: () => rift(s, x, y) },
              `The price was on the bottom. They agreed about something for the first time in eight weeks, and it was you.`,
            ],
          ),
          out: a(
            "Say you’re Switzerland",
            { all: -2, do: () => rift(s, x, y) },
            `You’ve been having everybody round twice. You’ve cooked the same lamb on Friday and on Saturday. ${x.name} always asks who else has been, and looks at the bones.`,
          ),
        },
      };
    },
  },
  sides: {
    ages: [24, 80],
    odds: 0.8,
    yearly: 0.4,
    when: (s) => !!feud(s) && circle(s).length >= 3 && !begin(s).split,
    scene: (s) => {
      const [x, y] = feud(s)!;
      const breaks = () => {
        begin(s).split = s.age;
      };
      return {
        title: "Two dinners, same night",
        text: `${x.name} is having people round on the ninth. ${y.name} is having people round on the ninth. Neither has mentioned the other’s ninth. The people are the same people. Nobody’s replied to either. Everybody’s watching to see where you put your coat.`,
        answers: {
          both: bet(
            "Do starters at one and pudding at the other",
            40,
            { tire: 20 },
            [
              {
                cheer: 9,
                all: 4,
                lone: -6,
                deed: "two dinners",
                do: () => mend(s, x, y),
              },
              `You ran, with a trifle. ${y.name} opened the door, saw you sweating custard and began to laugh. They rang ${x.name} to describe it. They’d forgotten they weren’t speaking. Nobody dared remind them.`,
            ],
            [
              { cheer: -8, all: -8, do: breaks },
              `You were seen running between them, with a trifle. Both sides said it told them everything they needed to know. There isn’t a group now. There are some people you know.`,
            ],
          ),
          x: a(
            `Go to ${x.name}’s`,
            {
              all: -3,
              do: () => {
                tie(s, x, 10);
                tie(s, y, -20);
                breaks();
              },
            },
            `There were four of you at a table for nine. ${x.name} kept saying how much nicer it was. The empty chairs had name cards on.`,
          ),
          neither: a(
            "Stay in, and let it break",
            { lone: 14, cheer: -7, all: -6, do: breaks },
            "You had beans. That was the end of it, really. It wasn’t a row. It was a calendar.",
          ),
        },
      };
    },
  },
  reunite: {
    ages: [26, 88],
    places: ["home", "care"],
    odds: 0.9,
    yearly: 0.3,
    when: (s) =>
      begin(s).split !== undefined &&
      s.age - begin(s).split! >= 3 &&
      circle(s).length >= 2,
    scene: (s) => {
      const f = begin(s);
      const group = did(s, "named")?.name ?? "the old table";
      const gone = s.age - f.split!;
      const again = () => {
        delete f.split;
        f.rifts = [];
      };
      return {
        title: "Who’ll go first",
        text: `It’s ${gone} years since anybody said the words ${group}. You’ve found a photo of all of you with your mouths open. You can’t work out whether it’s singing or shouting. You could send it to everybody. You’ve had your thumb over the button since lunch.`,
        answers: {
          send: bet(
            "Send it, and book the table",
            66,
            { cost: 150, tire: 15 },
            [
              {
                all: 14,
                lone: -22,
                cheer: 14,
                deed: "reunited",
                name: group,
                do: again,
              },
              `Everybody came. They were all early, and all hid round the corner so as not to be. Nobody apologised. Somebody passed the chips to somebody. You looked at the chips going across the table and had to go and stand in the corridor.`,
            ],
            [
              { all: 3, lone: 5, cheer: -8, deed: "tried a reunion" },
              `Two came. It was a table for eight. You all moved up to one end, like people on a sinking boat. It was still quite nice, at that end.`,
            ],
          ),
          post: a(
            "Post each of them a copy, with nothing written on it",
            { all: 6, lone: -8, cheer: 4, do: again },
            "Nobody mentioned it. But the next time you were in somebody’s house it was on the fridge, and the time after that it was on another fridge.",
          ),
          drawer: a(
            "Put it back in the drawer",
            { cheer: -4, lone: 5 },
            "You decided on singing. You put it back in the drawer, face up.",
          ),
        },
      };
    },
  },
  bill: {
    ages: [23, 70],
    odds: 0.8,
    yearly: 0.22,
    who: (s, m) => gap(m.cash, wallet(s)) >= 2,
    scene: (s, { m, n }): Scene => {
      const rich = m.cash > wallet(s);
      return rich
        ? {
            title: "No prices on the menu",
            text: `${n} chose the restaurant. There are no prices on your menu. There are prices on ${n}’s, and you can see ${n} seeing you notice. “It’s on me,” says ${n}. It’s been on ${n} since the spring. The bread has its own waiter.`,
            answers: {
              let: a(
                "Order the lobster. They’ve said, haven’t they",
                { bond: -4, cheer: 6, lone: 2, deed: "lobster" },
                `It was the best thing you’ve ever eaten, and you ate it like somebody being filmed. ${n} tells people you’re “such fun”. You heard it through a door.`,
              ),
              chips: a(
                "Say you’d like to go somewhere you can pay",
                { cost: 40, bond: 14, cheer: 5, deed: "chips" },
                `You had chips on a wall. It came to $40 with the good vinegar. ${n} asked if you could do this every time, and then asked again, a bit too quickly.`,
              ),
              lie: a(
                "Say you’ve already eaten",
                { bond: -7, lone: 7, cheer: -5 },
                `You had a glass of water with a flower in it. You’ve already eaten four times this year. ${n} has stopped asking you to places and thinks it’s kindness.`,
              ),
            },
          }
        : {
            title: "Who had the soup",
            text: `You’d suggested the place without thinking. ${n} had the soup. ${n} said they weren’t hungry, in the middle of saying it’d been a long day. Now the bill’s on the table, and ${n} has a hand in a pocket and isn’t taking it out.`,
            answers: {
              quiet: a(
                "Pay on the way to the toilet",
                { cost: 260, bond: 3, sore: 7 },
                `You thought you’d done it well. ${n} thanked you and looked at the tablecloth. A week later you got an envelope with $31 in it, in coins, for the soup.`,
              ),
              soup: a(
                "Order soup yourself, and split it down the middle",
                { cost: 130, bond: 12, cheer: 4 },
                `You sent back the steak and said you’d changed your mind. ${n} saw exactly what you’d done. “This is terrible soup,” said ${n}, happily. It was.`,
              ),
              split: a(
                "Split it by seven, as usual",
                { cost: 120, bond: -10, sore: 14, cheer: -3 },
                `${n} paid. It took three cards. You only worked it out in the taxi, and by then ${n} was walking home past you in the rain.`,
              ),
            },
          };
    },
  },
  outgrow: {
    ages: [27, 60],
    odds: 0.75,
    yearly: 0.18,
    who: (s, m) => s.age - m.met >= 5,
    scene: (s, { m, n }) => ({
      title: "The same four stories",
      text: `You’ve had dinner with ${n}. It was the one about the boat, the one about the dog, the one about the policeman and the one about the boat. You’ve heard yourself do the laugh. You used to talk about what you’d do. Now you talk about what you did, and most of it was the dog.`,
      answers: {
        new: bet(
          "Say it, and ask them something you don’t know",
          60,
          {},
          [
            { bond: 18, cheer: 6, sore: -8 },
            `You asked what frightened them. ${n} put down the fork. You were still there when the chairs went up. There’s a whole person in there. There was one in there all along, being polite about the boat.`,
          ],
          [
            { bond: -10, sore: 10, cheer: -5 },
            `“Frightened?” said ${n}, and looked behind them. Then ${n} told you about the policeman.`,
          ],
        ),
        fade: a(
          "Let the gaps get longer",
          {
            cheer: -3,
            lone: 7,
            deed: "outgrew",
            do: () => drop(s, m, "outgrown"),
          },
          `You did it kindly, which means you did it slowly. Six weeks, then a season. It was ${n}’s birthday on the fourth. You remembered on the ninth, and then it seemed worse to say so.`,
        ),
        laugh: a(
          "Do the laugh. They’d do it for you",
          { bond: 6, cheer: 1 },
          `You did the laugh. ${n} looked at you for a second too long. “You’re a good friend,” said ${n}, and for a moment you wondered which of you had been putting up with it.`,
        ),
      },
    }),
  },
  ditched: {
    ages: [25, 62],
    odds: 0.6,
    yearly: 0.14,
    who: (s, m) => bond(s, m) < 60 && s.age - m.met >= 3,
    scene: (s, { m, n }) => ({
      title: `${n} would like to talk`,
      text: `${n} has written it down. There’s a card. “I’ve been doing some work on myself,” reads ${n}, “and I’ve realised some friendships were for a season.” You ask which season. ${n} turns over the card to see. You’re being let go. There’s a leaflet.`,
      answers: {
        why: a(
          "Ask for the reasons, in full",
          { cheer: -9, lone: 10, deed: "dumped", do: () => drop(s, m, "left") },
          `There were nine. You agreed with four. The seventh was from a holiday you’d thought was one of the best weeks of your life.`,
        ),
        card: bet(
          "Take the card and correct the spelling",
          45,
          {},
          [
            { bond: 14, cheer: 9, deed: "undumped" },
            `“Seperate,” you said, and gave it back. ${n} looked at it. Then ${n}’s face went, and you were both holding on to a lamp post. “I paid for a course,” said ${n}. You’re still friends. You’ve both got the leaflet.`,
          ],
          [
            {
              cheer: -4,
              lone: 9,
              deed: "dumped",
              do: () => drop(s, m, "left"),
            },
            `“That,” said ${n}, “is number three.”`,
          ],
        ),
        go: a(
          "Say you’d been meaning to say the same",
          { cheer: -5, lone: 8, deed: "dumped", do: () => drop(s, m, "left") },
          `You hadn’t. ${n} looked quite hurt. You walked off in the wrong direction and had to go all the way round the park so as not to pass them again.`,
        ),
      },
    }),
  },
  lookup: {
    ages: [40, 86],
    places: ["home", "care"],
    odds: 0.8,
    yearly: 0.2,
    pool: lost,
    who: (s, m) =>
      ["drift", "outgrown", "left", "row"].includes(m.gone!.how) &&
      s.age - m.gone!.age >= 8,
    scene: (s, { m, n }) => ({
      title: "Somebody you used to know",
      text: `It’s ${n}, on the other side of the road, putting on a glove. It’s been ${s.age - m.gone!.age} years. ${
        m.gone!.how === "row"
          ? "You can’t remember what the row was about. You can remember every word of it."
          : m.gone!.how === "left"
            ? "The last time you spoke, they were reading from a card."
            : "Nothing happened, was the thing. You just both stopped."
      } ${n} looks up. There’s a bus coming between you, and it’s a long one.`,
      answers: {
        cross: bet(
          "Cross, in front of the bus if you have to",
          68,
          {},
          [
            {
              cheer: 14,
              lone: -16,
              deed: "crossed",
              do: () => back(s, m, 52),
            },
            `The driver said something you’d never heard before. ${n} had it repeated to them later and wrote it down. You talked until the shops shut. ${n} still had one of your books, and had been cross with you about the ending since you were ${m.gone!.age}.`,
          ],
          [
            { cheer: -5, lone: 4 },
            `“It’s so good to see you,” said ${n}, and called you by somebody else’s name. You answered to it. It was easier.`,
          ],
        ),
        wave: a(
          "Wave when the bus has gone",
          { cheer: -3, lone: 3 },
          `The bus went. There was a glove on the wall. You put it on the railing, on a spike, waving.`,
        ),
      },
    }),
  },
};
