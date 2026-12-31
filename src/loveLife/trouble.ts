import type { Life } from "../life";
import { habit } from "../habits";
import { gain, serving as inOffice } from "../politics/state";
import { married } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { cast as crew, serving } from "../service/state";
import type { Story } from "./events";
import { limits } from "./people";
import {
  begin,
  bury,
  cast,
  did,
  due,
  inlaw,
  parentOf,
  part,
  past,
  percent,
  so,
  sync,
  them,
  together,
  wins,
  type Match,
  mixed,
} from "./state";

const pair = (s: Life) => s.dating && them(s).nature !== "grip";
const hides = (s: Life, secret: Match["secret"], from = 1, to = 99) =>
  pair(s) &&
  them(s).secret === secret &&
  !them(s).known.includes("secret") &&
  together(s) >= from &&
  together(s) <= to;
const found = (s: Life) => {
  sync(s);
  const m = them(s);
  if (!m.known.includes("secret")) m.known.push("secret");
  return m;
};
const debt = 18000;
const held = (s: Life) => s.dating && them(s).nature === "grip";
const helper = (s: Life) => {
  const id = parentOf(s);
  return id && s.people[id].trust >= s.people.friend.trust
    ? s.people[id].name
    : s.people.friend.name;
};
export function escape(s: Life, how: string) {
  const n = s.people.peer.name;
  part(s, how, "safe");
  due(s, "free");
  so(
    s,
    { cheer: 6, hope: -5, deed: "got out", name: n },
    `You slept with a chair against the door, in a house where nobody asked where you’d been. ${helper(s)} sat up in the kitchen with the light on. You could see it under the door.`,
  );
}

export const troubleStories: Record<string, Story> = {
  "sec-spouse": {
    each: true,
    odds: 0.9,
    yearly: 0.4,
    when: (s) => hides(s, "spouse", 1, 12) && !married(s),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: `Post for ${n}’s other half`,
        text: `The letter is addressed to ${n} and somebody else with ${n}’s surname. It’s from a mortgage company. “I’ve been meaning to mention that,” says ${n}. They’ve been separated for years. They’ve never got round to the paperwork. “It’s not romantic,” ${n} says. “It’s admin.”`,
        answers: {
          file: [
            "Hand them a pen",
            () => {
              found(s);
              so(
                s,
                { trust: 4, close: 4, strain: -4 },
                `${n} signed it at the table while you watched. The other half signed too, by return, and put a kiss on it, and a request for the good casserole.`,
              );
            },
          ],
          meet: [
            "Ask to meet them",
            () => {
              found(s);
              so(
                s,
                { cheer: 5, strain: -6, deed: "met the spouse" },
                `You had tea with ${n}’s lawful wedded somebody, who told you the three things nobody had warned you about. You’d found out two of them. You’re braced for the third.`,
              );
            },
          ],
          go: [
            "Go. It isn’t the marriage, it’s the meaning to",
            () => {
              found(s);
              part(
                s,
                `“It’s one sheet of paper,” said ${n}. You said that was the point. You left the letter on the mat, facing up.`,
                "left",
              );
              so(
                s,
                { cheer: -9, hope: -8 },
                "You ask everybody now. You ask it before the drinks come.",
              );
            },
          ],
        },
      };
    },
  },
  "sec-debt": {
    each: true,
    odds: 0.9,
    yearly: 0.25,
    when: (s) => hides(s, "debt"),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "The drawer that sticks",
        text: `The drawer sticks because it’s full. There are fourteen red letters in it, squared off neatly. ${n} owes ${money(debt)} and has owed it since before you met. “I was going to have it sorted,” says ${n}, “and then I was going to tell you it’d been sorted.”`,
        answers: {
          pay: [
            s.cash >= debt ? `Pay it · ${money(debt)}` : null,
            () => {
              found(s);
              so(
                s,
                {
                  cash: -debt,
                  close: 10,
                  trust: 6,
                  strain: -14,
                  deed: "paid it",
                  name: n,
                },
                `You paid it in one go. ${n} watched the number turn to nothing and then went and stood in the garden. The drawer opens with one finger now. ${n} opens it sometimes, just to feel it.`,
              );
            },
          ],
          plan: [
            "Sit down and make a plan · $3,000 now",
            () => {
              found(s);
              so(
                s,
                { cash: -3000, trust: 8, close: 4, strain: -6 },
                `It’ll take six years. You put a chart on the fridge. ${n} colours in a square every month and stands back to look at it, like a child.`,
              );
            },
          ],
          theirs: [
            "Say it’s theirs to sort out",
            () => {
              found(s);
              so(
                s,
                { trust: -4, close: -8, strain: 14 },
                `“Of course,” said ${n}. ${n} took a night job. You see each other on the stairs. ${n} is paying it off, and you’re not sure what else is being paid off.`,
              );
            },
          ],
        },
      };
    },
  },
  "sec-child": {
    each: true,
    odds: 0.9,
    yearly: 0.2,
    when: (s) => hides(s, "child", 2) && s.age >= 36,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Is this the right house?",
        text: `The young person on the step has ${n}’s chin. “Is this the right house?” they say. ${n} has come up behind you with a tea towel and has stopped. They’re nineteen. ${n} knew. ${n} has known for nineteen years and had never found the sentence.`,
        answers: {
          in: [
            "Put the kettle on",
            () => {
              found(s);
              so(
                s,
                {
                  cheer: 5,
                  trust: 6,
                  strain: -5,
                  deed: "right house",
                  name: n,
                },
                `They’re called Bram. They stayed for tea and then for soup. They laugh with the whole chin. ${n} walked them to the bus, and came back and held on to the sink. Bram has your number in case ${n} doesn’t pick up.`,
              );
            },
          ],
          angry: [
            `Leave them to it, and have it out with ${n} later`,
            () => {
              found(s);
              so(
                s,
                { cheer: -8, trust: -12, strain: 14 },
                `You weren’t angry about the child. You were angry about every time you’d said, “Tell me something I don’t know about you,” and ${n} had said something about cheese.`,
              );
            },
          ],
        },
      };
    },
  },
  "sec-past": {
    each: true,
    odds: 0.9,
    yearly: 0.25,
    when: (s) => hides(s, "past"),
    scene: (s) => {
      const n = s.people.peer.name;
      const you = !!s.crime?.record.length;
      return {
        title: "A man in the market knew them",
        text: `A man in the market hugged ${n} and said, “C Wing!” ${n} did four years, before you, for driving a car somebody else had robbed a post office with. ${n} is putting the leeks away very slowly. “I thought you’d look at me the way you’re looking at me,” says ${n}.`,
        answers: {
          soft: [
            you
              ? "Tell them which wing you were on"
              : "Ask what the food was like",
            () => {
              found(s);
              so(
                s,
                { cheer: 6, close: 10, trust: 10, strain: -12, deed: "wing" },
                you
                  ? `“B,” you said. ${n} put down the leeks. You’d both spent years being so careful round the subject of custard.`
                  : `“Custard,” said ${n}. “Every day. It had a skin.” ${n} told you all of it, until the leeks were soup. You’d wondered about the thing with doors.`,
              );
            },
          ],
          hurt: [
            "Say it’s the not telling you mind",
            () => {
              found(s);
              so(
                s,
                { trust: -4, strain: 6, close: 1 },
                `“I know,” said ${n}. “I had it ready, every birthday.” You both looked at the leeks.`,
              );
            },
          ],
          go: [
            "Pack a bag",
            () => {
              found(s);
              part(
                s,
                `You packed. ${n} didn’t argue. ${n} held the door and stood well back from it, the way they’d been taught to.`,
                "left",
              );
              so(s, { cheer: -8, hope: -6 }, `You think about how ${n} stood.`);
            },
          ],
        },
      };
    },
  },
  "sec-rich": {
    each: true,
    odds: 0.9,
    yearly: 0.3,
    when: (s) => hides(s, "rich", 2),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "The other bank card",
        text: `${n} reuses teabags. ${n} cuts the mould off. Today a card fell out of ${n}’s wallet that you’d only seen in films, and a person at the bank came out from behind the glass to shake ${n}’s hand. “I wanted to be sure,” says ${n}. “The last one liked the boat.” There’s a boat.`,
        answers: {
          laugh: [
            "Laugh until you have to hold the wall",
            () => {
              found(s);
              so(
                s,
                {
                  cheer: 14,
                  close: 8,
                  trust: 6,
                  strain: -8,
                  cash: 5000,
                  deed: "teabags",
                  name: n,
                },
                `You laughed, and then you worked out what you’d spent on that second-hand sofa. ${n} gave you $5,000 for the sofa, and still reuses the teabags. It turns out that was real.`,
              );
            },
          ],
          hurt: [
            "Ask how many years they’d planned to test you",
            () => {
              found(s);
              so(
                s,
                { cheer: -6, trust: -8, strain: 10, close: -2 },
                `“Until I stopped being frightened,” said ${n}. You asked when that was. “I’ll let you know,” said ${n}.`,
              );
            },
          ],
          boat: [
            "Ask to see the boat",
            () => {
              found(s);
              const l = begin(s);
              l.tally.gifts += 3000;
              so(
                s,
                { cheer: 12, cash: 3000, trust: -6, strain: 6, talk: 4 },
                `It’s a very good boat. ${n} watched you see it. You said something about the woodwork. ${n} bought you a watch worth $3,000, a little sadly, and you sold it.`,
              );
            },
          ],
        },
      };
    },
  },
  "sec-none": {
    each: true,
    odds: 0.6,
    yearly: 0.15,
    when: (s) => hides(s, "none", 3),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "I’m afraid that’s all of it",
        text: `You’d had some wine, and you asked ${n} to tell you a secret. ${n} thought for eleven minutes. “I don’t like your friend ${cast(s).pal}’s lasagne,” said ${n}, and went red. ${n} is still thinking. ${n} looks quite upset. “I’m afraid that’s all of it,” says ${n}.`,
        answers: {
          yours: [
            "Tell them one of yours, then",
            () => {
              found(s);
              const big = !!s.lovers?.affair || !!s.crime?.jobs;
              so(
                s,
                big
                  ? { trust: -10, close: 4, strain: 10, deed: "told one" }
                  : { trust: 12, close: 10, strain: -10, deed: "told one" },
                big
                  ? `You started small and couldn’t find the brakes. ${n} had wanted something about lasagne.`
                  : `You told ${n} the one about the summer you were fifteen. You’ve never told anyone. ${n} got up and came round to your side of the table.`,
              );
            },
          ],
          enough: [
            "Say that’s plenty",
            () => {
              found(s);
              so(
                s,
                { cheer: 8, close: 7, trust: 5, strain: -6 },
                `You said it was a very good secret. ${n} asked you not to tell anybody. You’ve been carrying it about ever since, like a lamp.`,
              );
            },
          ],
        },
      };
    },
  },
  limit: {
    forced: true,
    when: pair,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const line = limits[m.limit];
      const why = {
        lies: `${n} has your phone bill, a highlighter and a very steady hand.`,
        crime: `Two officers have been. They wiped their feet. ${n} gave them tea because ${n} didn’t know what else you did.`,
        absence: `${n} ate the birthday dinner, then ate yours. There’s a candle in the bin.`,
        habit: `${n} has lined up what ${n} found on the draining board. It goes from one end to the other.`,
        debt: `${n} opened the bill by mistake, then opened the rest on purpose.`,
        public: `Somebody at ${n}’s work did an impression of you. Everybody knew the words.`,
      }[m.limit];
      const odds = percent(
        30 + s.people.peer.trust / 3 + s.people.peer.closeness / 5,
      );
      return {
        title: "The one thing",
        text: `${why} “I only ever asked for one thing,” says ${n}. You remember it. It was early on, on a bridge. The one thing ${n} said they couldn’t live with was ${line}.`,
        answers: {
          change: [
            `Promise it stops · ${odds}% chance ${n} stays`,
            () => {
              if (wins(s, "limit", odds)) {
                if (m.limit === "lies" && s.lovers) {
                  delete s.lovers.affair;
                  s.lovers.risk = 0;
                }
                if (m.limit === "habit")
                  for (const k of ["drink", "drugs", "gambling"] as const)
                    if (s.habits?.[k]?.hooked)
                      habit(s, k).urge = Math.max(0, habit(s, k).urge - 20);
                so(
                  s,
                  {
                    cheer: -4,
                    trust: 4,
                    strain: -20,
                    deed: "promised",
                    name: n,
                  },
                  m.limit === "lies"
                    ? `You ended it, by phone, with ${n} in the room. Nobody came out of that call well. ${n} made up the sofa and, on the ninth night, unmade it.`
                    : `${n} heard you out. “I’ll be on the bridge about this for a while,” said ${n}. ${n} stayed. You can feel it being written down.`,
                );
              } else {
                part(
                  s,
                  `“You’ve said it very well,” said ${n}. “You always do.” ${n} had a taxi outside. It had been there the whole time, with the meter running.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -22, hope: -14, deed: "limit", name: n },
                  "You went and stood on the bridge. It’s not much of a bridge.",
                );
              }
            },
          ],
          honest: [
            "Say you won’t change it",
            () => {
              part(
                s,
                `“Thank you,” said ${n}. “That’s the first true thing in a while.” ${n} left the key and the cat’s bowl, though you’ve never had a cat. It had been a hope.`,
                "leftyou",
              );
              so(
                s,
                { cheer: -14, hope: -8, deed: "limit", name: n },
                "At least nobody lied. You’ve said that to several people, and they’ve each nodded a little too slowly.",
              );
            },
          ],
        },
      };
    },
  },
  leaving: {
    forced: true,
    when: pair,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const odds = percent(
        55 - m.strain / 2 + s.people.peer.closeness / 3 + m.gave.length * 5,
      );
      return {
        title: "There’s a van outside",
        text: `There’s a van outside, and it isn’t for the people upstairs. ${n} has labelled the boxes. It says KITCHEN, BOOKS and THINGS I’LL REGRET. ${n} has been unhappy for ${m.strain > 90 ? "years" : "a year"}, and told you so, ${n} says, at least four times. You remember one of them.`,
        answers: {
          stop: [
            `Unload the van · ${odds}% chance they let you`,
            () => {
              if (wins(s, "leaving", odds)) {
                sync(s);
                them(s).turn = s.age;
                so(
                  s,
                  {
                    tire: 20,
                    cheer: 2,
                    close: 6,
                    strain: -35,
                    deed: "unloaded",
                    name: n,
                  },
                  `You carried BOOKS back up three floors. ${n} watched from the kerb, then picked up KITCHEN. The third box has stayed by the door, with the tape on. It’s a fair arrangement.`,
                );
              } else {
                part(
                  s,
                  `You carried BOOKS up and ${n} carried BOOKS down. You did that twice. Then the driver, who was very decent about it, took the other end.`,
                  "leftyou",
                );
                so(
                  s,
                  { tire: 20, cheer: -24, hope: -14 },
                  `${n} left you the kettle. It’s got a sticker on it that says STAYS.`,
                );
              }
            },
          ],
          help: [
            "Carry a box",
            () => {
              part(
                s,
                `You took the heavy end. ${n} said, “Careful, that’s glass,” and you both nearly laughed. You waved until the corner, then stood there with your hand up.`,
                "leftyou",
              );
              so(
                s,
                { cheer: -14, hope: -4, deed: "carried a box", name: n },
                "You found the third box behind the door that evening. It had your name on it.",
              );
            },
          ],
          fury: [
            "Say what you think of them, from the window",
            () => {
              part(
                s,
                `You said it from the window. The whole street got it. ${n} looked up once and put down the last box, and left it there on the pavement.`,
                "leftyou",
              );
              so(
                s,
                { cheer: -12, talk: 12, hope: -10 },
                "People have been nice about it in the shop, and very quick.",
              );
            },
          ],
        },
      };
    },
  },
  stash: {
    each: true,
    odds: 0.9,
    yearly: 0.35,
    when: (s) => pair(s) && (s.crime?.stash ?? 0) >= 5000 && together(s) >= 1,
    scene: (s) => {
      const n = s.people.peer.name;
      const c = s.crime!;
      const half = Math.floor(c.stash / 2 / 100) * 100;
      const bold = ["dreamer", "climber", "clown", "charmer"].includes(
        them(s).nature,
      );
      return {
        title: "Not insulation",
        text: `${n} went into the roof to look at the insulation. It isn’t insulation. It’s ${money(c.stash)}. ${n} has brought some of it down and put it on the ironing board. ${n} hasn’t shouted. ${n} has ironed one of the notes, and is looking at how flat it went.`,
        answers: {
          tell: [
            "Tell them all of it",
            () => {
              c.seen = c.seen.filter((k) => k !== "partner:lied");
              const stays = bold || s.people.peer.trust >= 55;
              if (stays)
                so(
                  s,
                  {
                    trust: 10,
                    close: 6,
                    strain: 10,
                    deed: bold ? "in on it" : "knows",
                    name: n,
                  },
                  bold
                    ? `“And you kept it in the roof?” said ${n}. ${n} has views on where you ought to keep it. ${n} has drawn a diagram. You feel something you hadn’t expected to, which is overtaken.`
                    : `${n} listened to the end. “I’m going to say this once,” said ${n}, and said it. The hatch has been painted shut. ${n} did the painting.`,
                );
              else {
                part(
                  s,
                  `${n} unplugged the iron. “I’ve got a sister in the police,” said ${n}. “You’ve met her. You liked her.” ${n} was gone in an hour and took nothing, and made sure you saw.`,
                  "leftyou",
                );
                c.heat = clamp(c.heat + 15);
                so(
                  s,
                  { cheer: -16, hope: -8 },
                  "A car you don’t know has been outside since Tuesday.",
                );
              }
            },
          ],
          split: [
            half >= 1000 ? `Give ${n} half · ${money(half)}` : null,
            () => {
              c.stash -= half;
              so(
                s,
                bold
                  ? { cheer: 4, close: 6, strain: -4, trust: -4 }
                  : { trust: -16, strain: 20, close: -8 },
                bold
                  ? `${n} counted it. ${n} counted it again. There’s a hot tub in the yard now and a story about a competition.`
                  : `${n} took the ${money(half)} and gave it to a donkey sanctuary, in cash, over a counter. ${n} has told you the names of the donkeys.`,
              );
            },
          ],
          lie: [
            "Say you’re minding it for somebody",
            () => {
              if (!c.seen.includes("partner:lied")) c.seen.push("partner:lied");
              so(
                s,
                { trust: -14, strain: 12, cheer: -4 },
                `“Whose?” said ${n}. You said you couldn’t say. ${n} folded up the ironing board very gently, like someone leaving a church.`,
              );
            },
          ],
        },
      };
    },
  },
  asset: {
    each: true,
    odds: 0.85,
    yearly: 0.3,
    when: (s) => pair(s) && inOffice(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const good = ["charmer", "steady", "clown", "climber"].includes(
        them(s).nature,
      );
      return {
        title: "The numbers on the spouse",
        text: `Your people have tested ${n} on a focus group. ${good ? `${n} scored eleven points higher than you.` : `${n} came across as “somebody being held there”.`} They’d like ${n} in the leaflet, holding a mug, laughing at something you’ve said. ${n} has read the brief. “What did you say?” says ${n}. “In the picture. What was it that was so funny?”`,
        answers: {
          use: [
            good
              ? "Put them on everything · good for your name"
              : "Put them on everything · it might backfire",
            () => {
              gain(s.politics!, "voice", good ? 9 : 2);
              so(
                s,
                {
                  cheer: good ? 3 : -4,
                  close: -6,
                  strain: good ? 10 : 18,
                  deed: "leaflet",
                  name: n,
                },
                good
                  ? `They loved ${n}. ${n} opened a bridge. At home ${n} does the leaflet laugh sometimes, holding the mug, with nothing behind it.`
                  : `The photo’s everywhere. Somebody has drawn a speech bubble on it that says, “Blink twice.” ${n} has the original framed, in the toilet.`,
              );
            },
          ],
          shield: [
            `Tell them ${n} isn’t yours to give`,
            () => {
              gain(s.politics!, "standing", 1);
              so(
                s,
                {
                  cheer: 5,
                  close: 10,
                  trust: 14,
                  strain: -16,
                  deed: "kept out",
                  name: n,
                },
                `You said it on speakerphone, by accident. The leaflet has a photo of you with a tree. ${n} keeps one by the bed and says you’ve got more chemistry with the tree.`,
              );
            },
          ],
          ask: [
            `Ask ${n} to choose`,
            () => {
              gain(s.politics!, "voice", 4);
              so(
                s,
                { close: 4, trust: 8, strain: -2 },
                `${n} agreed to one photo, back view, on a hill. It’s become quite well known. People write to ask who’s with you, and whether you’re all right.`,
              );
            },
          ],
        },
      };
    },
  },
  lateshift: {
    each: true,
    odds: 0.7,
    yearly: 0.2,
    when: (s) => pair(s) && serving(s) && s.rank > 0 && together(s) >= 1,
    scene: (s) => {
      const n = s.people.peer.name;
      const { buddy } = crew(s);
      return {
        title: "The phone tree",
        text: `There’s a list. When something happens on your shift, one partner rings the next, down the line, until somebody knows. Last night it rang here at four. ${n} sat on the stairs for fifty minutes before it was ${s.service!.buddy === "with" ? `${buddy} who’d broken an ankle` : "somebody else’s stairs"}. You came home whistling. ${n} is still on the stairs.`,
        answers: {
          sit: [
            "Sit on the stairs",
            () =>
              so(
                s,
                { close: 10, trust: 8, strain: -14, cheer: 2, deed: "stairs" },
                `You sat two steps down. After a while a hand landed on your head and stayed there, checking. You ring now, at the end of every shift. You let it ring once. That’s the code for nothing.`,
              ),
          ],
          desk: [
            "Say you’ll ask about a desk",
            () => {
              const v = s.service!;
              v.standing = clamp(v.standing - 4);
              so(
                s,
                { close: 6, trust: 4, strain: -10, cheer: -5 },
                `You asked. There’s a list for that too. ${n} has told ${inlaw(s)}, ${n}’s boss and the postman, and it hasn’t happened yet, and ${n} is so happy that you’ve started to feel sick.`,
              );
            },
          ],
          job: [
            "Say they knew what the job was",
            () =>
              so(
                s,
                { close: -10, strain: 16 },
                `“I did,” said ${n}. “I know what it is better than you do. You’re only there for your half.” ${n} has moved the phone into the hall, where you’ll hear it too.`,
              ),
          ],
        },
      };
    },
  },
  boardroom: {
    each: true,
    odds: 0.8,
    yearly: 0.25,
    when: (s) => pair(s) && !!s.empire?.firm && !s.empire.firm.heir,
    scene: (s) => {
      const n = s.people.peer.name;
      const able = ["steady", "climber", "worrier"].includes(them(s).nature);
      return {
        title: "I made an appointment",
        text: `${n} is in your office. ${n} made an appointment, under another name, because it was the only way to get forty minutes. ${n} has an agenda. Item one is you. Item two is that ${n} would like a job here, “since this is where you live”.`,
        answers: {
          hire: [
            `Give ${n} a job`,
            () => {
              const f = s.empire!.firm!;
              f.quality = Math.max(0, Math.min(3, f.quality + (able ? 1 : -1)));
              so(
                s,
                able
                  ? {
                      close: 8,
                      trust: 6,
                      strain: -12,
                      deed: "worked together",
                      name: n,
                    }
                  : {
                      close: 2,
                      strain: 10,
                      talk: 5,
                      deed: "worked together",
                      name: n,
                    },
                able
                  ? `${n} found nine things wrong by lunch, and was right about eight. Nobody else has ever told you to go home at five, and meant with them.`
                  : `${n} reorganised the staff by star sign. Two managers left. ${n} brings you a sandwich at one every day, though, and you’ve started stopping to eat it.`,
              );
            },
          ],
          home: [
            s.energy >= 20
              ? "Cancel the afternoon, and go to item one · 20 energy"
              : null,
            () =>
              so(
                s,
                { tire: 20, cheer: 8, close: 12, strain: -18 },
                `You cancelled the afternoon. You walked along the river with your phone in a bin, or that’s what it felt like. ${n} minuted it. “Action point,” said ${n}. “Again.”`,
              ),
          ],
          wait: [
            "Say you’ve got a two o’clock",
            () =>
              so(
                s,
                { close: -12, strain: 20, cheer: -3 },
                `“So had I,” said ${n}, and got up, and shook your hand. The feedback form came by email. You got two stars.`,
              ),
          ],
        },
      };
    },
  },
  text: {
    odds: 0.65,
    yearly: 0.18,
    when: (s) =>
      past(s).some(
        (m) => m.how !== "died" && m.nature !== "grip" && s.age - m.to! <= 12,
      ),
    scene: (s) => {
      const m = past(s)
        .filter((x) => x.how !== "died" && x.nature !== "grip")
        .at(-1)!;
      const now = s.dating ? s.people.peer.name : "";
      return {
        title: "“u up”",
        text: `It’s 2.14 in the morning. It’s ${m.name}. It says, “u up”. ${m.name} once sent back a menu because of an apostrophe. ${now ? `${now} is asleep beside you with one foot out.` : "You’re up. You were up already."} The three dots have started, and stopped, and started.`,
        answers: {
          ring: [
            "Ring them. Something’s wrong",
            () =>
              so(
                s,
                {
                  cheer: 2,
                  trust: s.dating ? 4 : 0,
                  hope: 6,
                  deed: "rang back",
                  name: m.name,
                },
                `${m.name}’s father had died that evening. “You’d met him,” ${m.name} said. “Nobody here met him.” You talked about his hat until it got light.${now ? ` You told ${now} at breakfast, and ${now} said, “Good. I’m glad it was you.”` : ""}`,
              ),
          ],
          block: [
            "Block the number",
            () =>
              so(
                s,
                { cheer: 1, strain: -2, hope: 2 },
                `You blocked it. You’ll never know. You think about not knowing at about 2.14, on and off.`,
              ),
          ],
          thumb: [
            "Send a thumbs up, by accident",
            () =>
              so(
                s,
                { cheer: -5, talk: 4 },
                `You were trying to turn it off. The dots stopped. In the morning there was a reply. It said, “ok”, with a full stop.`,
              ),
          ],
        },
      };
    },
  },
  estate: {
    odds: 0.5,
    yearly: 0.12,
    style: ["digger"],
    when: (s) =>
      pair(s) &&
      married(s) &&
      together(s) >= 6 &&
      s.age >= 45 &&
      s.age < 72 &&
      ["parking", "carpets", "surgeon", "boats"].includes(them(s).trade),
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const sum = m.prenup ? 4000 : 65000;
      return {
        title: "The good chair is empty",
        text: `It was quick. ${n} was telling a story at dinner and didn’t get to the end. It’s been nine days. A lawyer has come with a case, and ${n}’s family have come with a lawyer. They’re all being careful of the chair. ${m.prenup ? "Page nine is on the table." : `It’s about ${money(sum)}, after everyone.`}`,
        answers: {
          take: [
            m.prenup
              ? `Sign for what page nine gives you · ${money(sum)}`
              : `Take what you’re left · ${money(sum)}`,
            () => {
              const loved = s.people.peer.closeness >= 60;
              bury(s);
              begin(s).tally.gifts += sum;
              so(
                s,
                {
                  cash: sum,
                  cheer: loved ? -10 : 0,
                  deed: "widowed rich",
                  name: n,
                },
                loved
                  ? `You signed where they told you. People looked at you sideways. You’d have given the lot to hear how the story ended. It was something about a duck.`
                  : `You signed where they told you, and wore black, and were very good at it. In the car you looked for the feeling. You found it on the Thursday, in the cheese aisle, all at once.`,
              );
            },
          ],
          give: [
            "Give it to the family, and keep the chair",
            () => {
              bury(s);
              so(
                s,
                {
                  cheer: 4,
                  talk: -20,
                  hope: 8,
                  deed: "kept the chair",
                  name: n,
                },
                `The lawyer asked you to say it again. Nobody had anything ready for that. You took the chair home on the bus. A boy asked if he could sit in it, and you let him, for two stops.`,
              );
            },
          ],
        },
      };
    },
  },
  // Control and fear. These scenes are never a joke, and there’s always a way out.
  grip1: {
    soon: true,
    each: true,
    odds: 1,
    yearly: 0.6,
    when: (s) => held(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const friend = s.people.friend.name;
      return {
        title: "Who were you with?",
        text: `${n} likes to know where you are, and has put something on your phone so you needn’t bother saying. ${n} doesn’t like ${friend}. You haven’t seen ${friend} since spring, and can’t remember deciding that. Tonight you were twenty minutes late. ${n} has been sitting in the dark. “I was worried,” says ${n}. It doesn’t sound like worry.`,
        answers: {
          friend: [
            `Ring ${friend} and tell them what it’s like`,
            () => {
              sync(s);
              const m = them(s);
              if (!m.known.includes("nature")) m.known.push("nature");
              due(s, "grip2");
              so(
                s,
                { pal: 12, cheer: 5, deed: "told someone", name: n },
                `You rang from the toilets at work. ${friend} didn’t say, “I knew it.” ${friend} said, “There’s a bed made up here. It’s been made up since June. You don’t have to decide today.” You can get help to leave under Love life, whenever you’re ready.`,
              );
            },
          ],
          leave: [
            "Go tonight",
            () =>
              escape(
                s,
                `You said you were taking the bins out. You took the bins out, and kept walking, in your house shoes, to a lit shop. ${helper(s)} came and got you.`,
              ),
          ],
          stay: [
            "Say sorry for being late",
            () => {
              due(s, "grip2");
              so(
                s,
                { cheer: -14, pal: -8, hope: -10, deed: "said sorry" },
                `You said sorry. ${n} was lovely all week. You’ve started allowing half an hour for everything, and rehearsing on the bus where you’ve been, even though it’s where you’ve been.`,
              );
            },
          ],
        },
      };
    },
  },
  grip2: {
    forced: true,
    when: held,
    scene: (s) => {
      const n = s.people.peer.name;
      const told = !!did(s, "told someone");
      const who = helper(s);
      const again =
        mixed(s) &&
        s.log.some((x) => x.text.startsWith("You stayed. It wasn’t"));
      return {
        title: "The door was locked",
        text: `${again ? `It happened again. ${n} said it wouldn’t, last time, and there were flowers then too. You knew the sound of the lock. You’ve started keeping your shoes by the bed.` : `${n} locked the door and stood in front of it, and you were frightened. It was the first time you’d used the word, even in your head. Afterwards ${n} cried, and there were flowers. You’ve put the flowers in water.`} ${told ? `${who} texts every night at nine, about nothing, and you text back a full stop.` : `There’s a poster in the doctor’s toilets with a number on strips of paper. Most of the strips are gone.`}`,
        answers: {
          line: [
            "Ring the helpline and make a plan",
            () =>
              escape(
                s,
                `The woman on the line asked if it was safe to talk, and waited while you worked it out. It took three weeks. You had a bag at ${who}’s, a copy of the key and a Tuesday. A police officer stood in the hall while you got your things. ${n} said you’d be sorry. You weren’t.`,
              ),
          ],
          now: [
            "Go now, with what you’re wearing",
            () =>
              escape(
                s,
                `You waited for the shower to start running, and went. You didn’t take a coat. A bus driver looked at your face and put his hand over the card reader. ${who} opened the door before you’d knocked.`,
              ),
          ],
          stay: [
            "Stay, for now",
            () => {
              const l = begin(s);
              l.due = l.due.filter((k) => k !== "grip2");
              // It doesn’t get better by waiting, and the door out never closes.
              due(s, "grip2");
              so(
                s,
                { cheer: -20, hope: -12, pal: 4, shape: -4 },
                `You stayed. It wasn’t weakness. You were working out how. ${who} hasn’t stopped ringing. The bed’s still made up, and you can go to it any day of any year, under Love life.`,
              );
            },
          ],
        },
      };
    },
  },
  free: {
    forced: true,
    when: (s) => !!did(s, "got out"),
    scene: (s) => {
      const name = did(s, "got out")!.name!;
      const who = helper(s);
      return {
        title: "Twenty minutes late",
        text: `You were twenty minutes late home today. You’d stopped to look at some boats. You were on your own step with the key out before you noticed that nobody was going to ask. There’s an order from the court now that keeps ${name} away. It’s in the drawer with the takeaway menus.`,
        answers: {
          group: [
            "Go to the Monday group",
            () =>
              so(
                s,
                { cheer: 14, hope: 18, deed: "monday group" },
                "There are eight of you and an urn. On the first night you said nothing. On the fourth, somebody new sat down by the door with their coat on, and you moved over and said, “You don’t have to talk.”",
              ),
          ],
          boats: [
            "Go back and look at the boats",
            () =>
              so(
                s,
                { cheer: 16, hope: 12 },
                "You went back and looked at all of them. You read the names out loud. You got home when it was dark, by the long way, eating chips.",
              ),
          ],
          friend: [
            `Ring ${who} and say thank you`,
            () =>
              so(
                s,
                { cheer: 10, hope: 10, pal: 10 },
                `You tried to say it. “Stop it,” said ${who}. “You did it. I just had a sofa.” Then neither of you could talk, so you listened to each other’s television.`,
              ),
          ],
        },
      };
    },
  },
};
