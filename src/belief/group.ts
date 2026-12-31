import type { Life } from "../life";
import {
  clamp,
  familyParents,
  money,
  parentLabel,
} from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import {
  begin as beginRaising,
  deed as kidDeed,
  isOwn,
  minor,
  shift as kidShift,
} from "../raising/state";
import type { Scene, Story } from "./events";
import {
  cast,
  cheer,
  deed,
  depart,
  did,
  first,
  kids,
  kidsAt,
  lucky,
  raise,
  setOut,
  shift,
  standDown,
  swindle,
} from "./state";

const inside = (s: Life) => !!s.belief!.live;
export const young = (s: Life) =>
  kidsAt(s, 4, 17).filter((c) => minor(c) && isOwn(c) && !c.kid.place);
// Everything you’ve put somewhere you can get at it.
export function handOver(s: Life, share: number) {
  const bank = s.bank?.balance ?? 0;
  const gone = Math.round(Math.max(0, s.cash) * share + bank * share);
  s.cash -= Math.round(Math.max(0, s.cash) * share);
  if (s.bank) s.bank.balance = bank - Math.round(bank * share);
  return gone;
}
const kin = (s: Life) => {
  const id = familyParents(s).find((p) => s.people[p].lostAt > s.age);
  return id ? { id, who: parentLabel(s, id) } : undefined;
};

// The Bright Field. Everybody’s so pleased to see you.
export const groupStories: Record<string, Story> = {
  named: {
    forced: true,
    on: ["group"],
    when: inside,
    scene: (s) => {
      const { given, leader } = cast(s);
      const name = first(s.name);
      return {
        title: `Goodbye, ${name}`,
        text: `They’ve baked a cake with ${name} on it, and everyone eats a letter. From tomorrow you’re ${given}. ${leader} chose it for you, holding both your hands, and it does suit you. In the coat room there’s a peg that already says ${given}. The tape is quite old.`,
        answers: {
          take: [
            `Be ${given}`,
            {
              faith: 14,
              cheer: 12,
              standing: 14,
              friend: -10,
              deed: "renamed",
              name: given,
            },
            `You were ${given} by breakfast. It was like putting down a suitcase. When a letter came for ${name}, you’d said “Who?” before you’d thought.`,
          ],
          keep: [
            `Say you’d rather stay ${name}`,
            { standing: -14, faith: -4, cheer: -2, deed: "kept name" },
            `Nobody minded. They said so, forty-one times. From then on they called you “friend”, very gently, the way you’d speak to a horse near a road.`,
          ],
          peg: [
            `Ask what happened to the last ${given}`,
            { standing: -8, faith: -10, deed: "asked about peg" },
            `The whole room went on smiling. ${leader} said that ${given} had been tired. That night somebody put a note under your pillow with a phone number on it and the word “ring”. In the morning the note had gone.`,
          ],
        },
      };
    },
  },
  purse: {
    on: ["group"],
    odds: 1,
    yearly: 0.7,
    when: (s) => s.cash >= 1500,
    scene: (s) => {
      const { leader } = cast(s);
      return {
        title: "What are you still holding?",
        text: `${leader} asks it of everybody, sooner or later, and always in front of people. “What are you still holding?” You’ve got ${money(s.cash)} in savings and everybody at the table seems to know. There’s a bowl. It’s a nice bowl. It’s coming round.`,
        answers: {
          all: [
            "All of it",
            { faith: 14, standing: 24, cheer: 8, peer: -20, deed: "gave all" },
            () => {
              const gone = handOver(s, 1);
              kids(s, -4, 4);
              return `You gave ${money(gone)}. They stood up and sang. You slept like you hadn’t since you were six. In the morning ${leader} had a new car, and it was explained to you how it was everybody’s.`;
            },
          ],
          half: [
            "Half, and look as if it’s all",
            { standing: 8, faith: -4, heat: 6, peer: -8, deed: "hid money" },
            () => {
              const gone = handOver(s, 0.5);
              return `You gave ${money(gone)} and cried a bit, for realism. Your real money’s with a bank whose name you’ve started saying to yourself at night, instead of the other thing.`;
            },
          ],
          pass: [
            "Pass the bowl",
            { standing: -18, faith: -6, friend: 4 },
            "You passed the bowl. It went the whole way round the table and came back. It did that every night for a month. You’ve never known a bowl like it.",
          ],
        },
      };
    },
  },
  phone: {
    on: ["group"],
    odds: 0.9,
    yearly: 0.4,
    when: (s) => inside(s) && (!!kin(s) || !!s.sibling),
    scene: (s) => {
      const p = kin(s);
      const who = p?.who ?? s.sibling!.name;
      const { zeal } = cast(s);
      return {
        title: `${who} is at the gate`,
        text: `${who} has driven for five hours and is standing at the gate with a cardigan of yours. ${zeal} says it’s entirely up to you. ${first(zeal)} also says that some people’s love has got a hook in it, and that everybody will be watching, to support you.`,
        answers: {
          out: [
            "Go out to the gate",
            { faith: -10, standing: -12, cheer: 6, deed: "gate" },
            () => {
              if (p) s.people[p.id].trust = clamp(s.people[p.id].trust + 12);
              else s.sibling!.bond = clamp(s.sibling!.bond + 12);
              return `You talked through the bars about the garden. ${who} did up your top button. “You’re thin,” ${who} said, and then, because it was allowed, “It’s very green here.” You kept the cardigan on for a week.`;
            },
          ],
          letter: [
            "Send out the letter they’ve written for you",
            { standing: 12, faith: 6, cheer: -10, deed: "letter" },
            () => {
              if (p) s.people[p.id].trust = clamp(s.people[p.id].trust - 25);
              else s.sibling!.bond = clamp(s.sibling!.bond - 25);
              return `It said you were happy and asked ${who} not to come again. It was a good letter. They’d spelled ${who}’s name wrong. ${who} read it, and looked up at all the windows in turn, and waved at each of them.`;
            },
          ],
          hide: [
            "Watch from the laundry until the car goes",
            { cheer: -8, faith: -4, deed: "laundry" },
            () => {
              if (p) s.people[p.id].trust = clamp(s.people[p.id].trust - 8);
              else s.sibling!.bond = clamp(s.sibling!.bond - 8);
              return `The car stayed until it was dark. ${who} had hung the cardigan on the gate. By morning it had been put in with everybody else’s, and you saw it about for years, on different people.`;
            },
          ],
        },
      };
    },
  },
  barn: {
    on: ["group"],
    odds: 1,
    yearly: 0.6,
    when: (s) => inside(s) && !!young(s).length,
    scene: (s) => {
      const [c] = young(s);
      const { leader } = cast(s);
      return {
        title: "Lessons in the barn",
        text: `${c.name} has lessons in the barn now, with nine others and a map that’s missing two countries. ${c.name} has been given a new name, and answers to it. Tonight ${c.name} asked you if it’s true that ${leader} can hear them thinking.`,
        answers: {
          true: [
            "Say yes",
            { standing: 10, faith: 4, cheer: -8 },
            () => {
              for (const k of young(s)) {
                kidDeed(s, k, "field");
                kidShift(s, k, { warm: -10, trust: -14, load: 18 });
              }
              return `${c.name} nodded and lay very still. You could see ${c.name} trying not to think of anything. You’ve seen that look since, on somebody of forty.`;
            },
          ],
          night: [
            "Say no, and teach them long division under the blankets",
            { faith: -8, tire: 20, standing: -2, deed: "blankets" },
            () => {
              for (const k of young(s)) {
                kidDeed(s, k, "field");
                kidDeed(s, k, "truth");
                kidShift(s, k, { warm: 8, trust: 12, load: 6 });
              }
              return `You did long division by torchlight, and the two missing countries. ${c.name} was very taken with Portugal. “Is it still there?” ${c.name} asks, some nights, in a whisper.`;
            },
          ],
          away: [
            "Get them out to family, tonight",
            { faith: -10, standing: -16, cheer: -8, deed: "sent them out" },
            () => {
              beginRaising(s);
              for (const k of young(s)) {
                k.kid.place = "family";
                kidDeed(s, k, "sentaway");
                kidShift(s, k, { warm: -5, trust: 2, load: 4 });
              }
              return `You put ${c.name} in the bread van with a note pinned to a jumper. You said it was a holiday. ${c.name} looked out of the back window at you, all the way to the bend, working it out.`;
            },
          ],
        },
      };
    },
  },
  shoes: {
    on: ["group"],
    odds: 0.85,
    yearly: 0.35,
    when: (s) => s.age - s.belief!.since >= 2,
    scene: (s) => {
      const { owed, zeal } = cast(s);
      return {
        title: `${first(owed)} wants some shoes`,
        text: `You brought ${owed} to the first supper. ${first(owed)} trusted you, sold a flat and is now called Thrift. Tonight ${first(owed)} has come to find you in the pantry, in slippers. All the shoes are locked up after eight. “I only want to go for a walk,” says ${first(owed)}, looking at the main road.`,
        answers: {
          mine: [
            "Give them yours",
            {
              faith: -6,
              cheer: 6,
              heat: 6,
              deed: "gave shoes",
              name: owed,
              due: ["postcard", 4],
            },
            `They were two sizes too big. ${first(owed)} walked out across the beans at midnight, going flap, flap, flap. You said you’d lost your shoes in the pond. You had to go and look for them, in front of everybody, for a day and a half.`,
          ],
          tell: [
            `Tell ${zeal}, for ${first(owed)}’s own good`,
            {
              standing: 20,
              faith: 4,
              cheer: -12,
              deed: "told on",
              name: owed,
              due: ["postcard", 6],
            },
            `They were very kind to ${first(owed)}. They were kind for eleven hours, in shifts. ${first(owed)} works in the pantry now, and never looks at the road. You were moved to a better table.`,
          ],
          with: [
            "Go for a walk too",
            { cheer: 4, deed: "walked out", name: owed },
            () => {
              depart(s, "escaped");
              return `You went over the beans together, in one pair of shoes and one pair of slippers, taking turns. At the petrol station ${first(owed)} bought a pasty and read out the ingredients like a poem. You’ve got ${money(Math.max(0, s.cash))} and no idea what year they’re up to on television.`;
            },
          ],
        },
      };
    },
  },
  kind: {
    on: ["group"],
    odds: 0.85,
    yearly: 0.4,
    when: inside,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "The Kind Hour",
        text: `Every Wednesday somebody sits in the middle and everybody else tells them what they’ve noticed, kindly. It’s your turn. It’s called an hour. It’s ten past two in the morning. ${zeal} has noticed something about the way you eat.`,
        answers: {
          give: [
            "Agree with all of it",
            { faith: 10, standing: 14, cheer: -14, fit: -4 },
            "You agreed that you were proud, greedy, cold and loud with soup. They held you afterwards. You’d never been so tired or so held. You said thank you, and you meant it, and you’ve thought about that more than about any of the rest.",
          ],
          invent: [
            "Confess to something you’ve made up",
            { faith: -10, standing: 8, cheer: 6, deed: "invented" },
            "You confessed to a jealousy about a man called Brian. There’s no Brian. They worked on it with you for a month. You got quite fond of him, and you were sorry to let him go.",
          ],
          turn: [
            `Say you’ve noticed something about ${first(zeal)}`,
            {
              standing: 6,
              faith: -6,
              cheer: -4,
              deed: "turned it",
              name: zeal,
            },
            `You said you’d noticed ${first(zeal)} counting. There was a pause, and then all forty heads turned round, kindly. ${first(zeal)} was in the middle until breakfast. You had two helpings.`,
          ],
        },
      };
    },
  },
  fever: {
    on: ["group"],
    odds: 0.75,
    yearly: 0.3,
    when: inside,
    scene: (s) => {
      const { leader } = cast(s);
      return {
        title: "Rest and warm water",
        text: `Joy, who does the laundry, has had a fever for six days. ${leader} says it’s an argument she’s having with herself, and that she needs rest, warm water and nobody interfering. She asked you for her mother this morning. She thought you were a lamp. The phone’s in the office, and the office is locked.`,
        answers: {
          ring: [
            "Break the lock and ring for an ambulance",
            {
              standing: -20,
              faith: -8,
              heat: 14,
              cheer: 8,
              deed: "rang for joy",
            },
            "They took her down the drive with the siren off, so as not to upset anybody. She was in hospital for a month. She sent you a lamp. You weren’t spoken to until harvest, and it was a lovely quiet summer.",
          ],
          obey: [
            "Bring the warm water · 40% chance she dies",
            { standing: 8, faith: 2 },
            () => {
              if (lucky(s, "joy", 40)) {
                deed(s, "joy died");
                cheer(s, -20);
                shift(s, { heat: 25, faith: -8 });
                return "She died on the Thursday, at about the time she’d usually have brought in the sheets. It was announced that she’d chosen to. The sheets stayed out for two days, because nobody knew whose job it was now.";
              }
              cheer(s, -4);
              return "The fever broke on the ninth day. It was held up as a proof. She can’t hear in one ear now. She smiles at you on the side where she can’t, and you let her.";
            },
          ],
          drive: [
            "Take the bread van and drive her yourself, at night",
            {
              tire: 20,
              standing: -8,
              faith: -6,
              heat: 6,
              cheer: 6,
              deed: "rang for joy",
            },
            "You pushed the van to the road before you started it. The doctor asked for your name and you gave the wrong one, and then the other wrong one. You were back before the bell, with the bread. Joy never came back at all. You got quite good at saying you didn’t know.",
          ],
        },
      };
    },
  },
  cabinet: {
    on: ["group"],
    odds: 0.95,
    yearly: 0.5,
    when: (s) => s.belief!.rank >= 2,
    scene: (s) => {
      const { zeal, leader } = cast(s);
      return {
        title: "The green cabinet",
        text: `You’re trusted now, so you’ve got a key. In the green cabinet there’s a folder on everybody: what they said on Wednesdays, who they miss, what they’re ashamed of, what they’ve got left. Yours is the thickest. It’s tabbed. ${zeal}’s has a note clipped to it in ${leader}’s writing. It says “cries easily, use”.`,
        answers: {
          copy: [
            "Copy the lot, a few pages at a time",
            { faith: -14, heat: 10, deed: "copied", due: ["gates", 3] },
            "It took you eight months, inside the lining of a tea cosy. The tea cosy’s with a solicitor. Nobody has ever asked why you like tea so much.",
          ],
          show: [
            `Leave ${first(zeal)}’s where ${first(zeal)} will find it`,
            { faith: -6, standing: -4, cheer: 2, deed: "showed", name: zeal },
            `${first(zeal)} read it standing up. Then ${first(zeal)} went out and hoed a row of beans, very straight, and came back and asked you, in a voice you’d never heard before, what day it was in the real world.`,
          ],
          use: [
            "Read everybody else’s. It’ll be useful",
            { standing: 22, faith: -10, cheer: -4, deed: "used it" },
            () => {
              if (s.belief!.rank === 2) raise(s, 3);
              return "You read all night. You know what everybody’s afraid of, and you know where they sit. People have started telling you how wise you are. You’re at the inner table by the spring, and you’ve moved your own folder home.";
            },
          ],
          burn: [
            "Burn yours",
            { faith: -4, cheer: 8, standing: -6 },
            `You fed it to the stove, tab by tab. On Wednesday ${leader} asked how you’d been, and waited, pen up, and you said, “Fine, thanks,” and watched the pen not move.`,
          ],
        },
      };
    },
  },
  gates: {
    forced: true,
    when: (s) => !!did(s, "copied"),
    scene: (s) => {
      const { press, leader } = cast(s);
      const still = s.belief!.road === "group";
      return {
        title: "The tea cosy",
        text: `${press} has found your solicitor, and your solicitor has found the tea cosy. It’s eleven hundred pages. ${still ? "You’re still inside, and there’ll be a camera at the gate on Tuesday." : "You’ve been out for a while, and you’ve got a kettle of your own."} ${first(press)} can print it with your name on or without it. ${leader} has sent you a fruit basket.`,
        answers: {
          name: [
            "With your name",
            {
              faith: 4,
              cheer: 10,
              voice: 8,
              standing: -40,
              deed: "witness",
              name: press,
            },
            () => {
              if (still) depart(s, "right");
              s.cash += 9000;
              return `It ran with your name and your photograph. Police cars went up the drive on the Wednesday, past the beans. ${leader} was found in the laundry, dressed as laundry. The paper paid you ${money(9000)}. Sixty people walked out of that gate in one day, blinking, and nine of them have never forgiven you.`;
            },
          ],
          without: [
            "Without it",
            { cheer: 4, deed: "leaked", name: press },
            `“A former member” told the whole country. You sat and listened to people at a bus stop calling the former member brave. One of them called the former member stupid. You’d thought so too, and it was still nice to be on a bus.`,
          ],
          fruit: [
            "Eat the fruit and say nothing",
            { cheer: -10, faith: -6, cash: 20000, deed: "bought off" },
            `There was ${money(20000)} under the pineapple. You told ${first(press)} you’d made it all up. ${first(press)} believed you, which is the part that wakes you. You’ve never fancied pineapple since.`,
          ],
        },
      };
    },
  },
  vacancy: {
    on: ["group"],
    odds: 0.85,
    yearly: 0.45,
    when: (s) => s.belief!.rank >= 3 && s.age - s.belief!.step >= 1,
    scene: (s) => {
      const { leader, zeal } = cast(s);
      return {
        title: `${first(leader)} has gone for a walk`,
        text: `${leader} went for a walk on Monday with a suitcase, and so did the money. It’s Friday. There’s a hundred and forty people in the hall, holding cups. They’ve been told that ${first(leader)} is with the light. ${zeal} is looking at you. Everybody’s looking at you. There’s a chair.`,
        answers: {
          sit: [
            "Sit in the chair",
            { standing: 30, faith: -10, heat: 12, deed: "took chair" },
            () => {
              const b = s.belief!;
              standDown(s);
              b.full = true;
              raise(s, 4);
              b.crowd = 140;
              return `You sat down and there was a sound like a wave going out. All you’d said was, “Well.” They’ve written it down. You’ve got a flat over the office, a car that’s everybody’s and ${money(5200)} a month before tax. You catch yourself holding people’s hands with both of yours.`;
            },
          ],
          open: [
            "Open the gates and give everybody their shoes",
            { cheer: 14, faith: 4, deed: "opened gates" },
            () => {
              depart(s, "right");
              return "You stood at the shoe cupboard for six hours, holding up pairs. Some people ran. Some people had to be shown the road. Thirty stayed, and asked who’d be doing the supper. You went back and did the supper. Then you left.";
            },
          ],
          split: [
            "Sell the land and divide it up · a tidy way to hide some of it",
            { cash: 26000, heat: 8, cheer: 2, deed: "sold land" },
            () => {
              swindle(s, 6);
              depart(s, "closed");
              return `Everybody got ${money(3100)} and a form. You got ${money(26000)} and a form nobody else saw. Somebody hugged you and said you were the only honest one. You’ve got that to keep, as well.`;
            },
          ],
        },
      };
    },
  },
  chairman: {
    on: ["group"],
    odds: 1,
    yearly: 0.5,
    when: (s) => s.belief!.rank >= 4 && s.age - s.belief!.step >= 2,
    scene: (s) => {
      const { doubt } = cast(s);
      return {
        title: "The new one asked a question",
        text: `${doubt} came to supper as a guest and has stayed, and is the first person in years to ask you anything. “What’s it for?” says ${first(doubt)}, in front of everybody, with a mouthful of beans. You look down the table. A hundred and forty people are waiting to find out. You realise that they’d do it, whatever it is.`,
        answers: {
          phones: [
            "Say it’s for whoever wants it, and give back the phones",
            {
              standing: -20,
              heat: -25,
              faith: 8,
              cheer: 10,
              deed: "phones back",
            },
            "For a week there was no sound but people saying “Hello, it’s me.” Half of them left. The rest have got jobs and grumble about the washing-up. It’s just a big house with a lot of beans now. You sleep in your own name.",
          ],
          kindly: [
            `Suggest that ${first(doubt)} has a Kind Hour`,
            {
              standing: 12,
              faith: -14,
              heat: 14,
              cheer: -10,
              deed: "became them",
              name: doubt,
            },
            `${first(doubt)} doesn’t ask things now. ${first(doubt)} is called Gently and does the stairs. You passed a mirror in the hall with both your hands out in front of you, and for a moment you thought it was somebody else coming.`,
          ],
          resign: [
            "Say you’ve no idea, and go and pack",
            { cheer: 8, faith: -4 },
            () => {
              depart(s, "doubt");
              return `“I haven’t the faintest,” you said. It was the first thing you’d said to them that nobody wrote down. ${first(doubt)} gave you a lift to the station and asked if you wanted chips.`;
            },
          ],
        },
      };
    },
  },
  postcard: {
    forced: true,
    // Shoes can come in the post. The frozen peas can’t.
    out: (s) => !did(s, "gave shoes"),
    when: (s) => !!did(s, "gave shoes") || !!did(s, "told on"),
    scene: (s): Scene => {
      const good = did(s, "gave shoes");
      const owed = (good ?? did(s, "told on"))!.name!;
      return good
        ? {
            title: "A parcel with no letter in it",
            text: `There’s a parcel from ${owed}. It’s your shoes. They’ve been resoled, polished and stuffed with newspaper to keep the shape. The newspaper is all job adverts, with one ringed, dated the week after ${first(owed)} walked across the beans.`,
            answers: {
              wear: [
                "Put them on",
                { cheer: 12, faith: -4, deed: "shoes back", name: owed },
                () => {
                  if (s.belief?.road === "group") {
                    depart(s, "escaped");
                    return "You put them on to see. Then you did up the laces. Then, since you were dressed for it, you walked down the drive and kept going. Nobody stopped you. In all those years it hadn’t come up.";
                  }
                  return `You wore them to go and see ${first(owed)}, who’s got a shop now, and a dog, and a door that locks from the inside. You were given tea. Neither of you said thank you, and you both said, “Right, well,” about six times.`;
                },
              ],
              shelf: [
                "Put them on a shelf",
                { cheer: 6 },
                "They’re on a shelf in the hall. People ask. You say they belonged to somebody who got away, and let them work out which of you it was.",
              ],
            },
          }
        : {
            title: `${first(owed)}, aged by about twenty years`,
            text: `${owed} has got out. It took six more years, because somebody told on ${first(owed)} once, over a pair of shoes. You’re face to face by the frozen peas. ${first(owed)} knows it was you. ${first(owed)} always did. “I sold my flat,” says ${first(owed)}. “Because you said the soup was good.”`,
            answers: {
              pay: [
                "Pay the deposit on a new one",
                {
                  cash: -12000,
                  cheer: 6,
                  faith: 2,
                  deed: "made it right",
                  name: owed,
                },
                `You paid it. ${first(owed)} didn’t say thank you, and you’d have hated it. There was a card at Christmas with a drawing of a door on it. You’ve not been asked in, but you’ve seen the drawing.`,
              ],
              sorry: [
                "Say it. All of it, by the peas",
                { cheer: -4, faith: 4, deed: "said it", name: owed },
                `You said it. It took a while, and people reached round you for the sweetcorn. ${first(owed)} listened and then said, “The soup was good, though,” and wheeled the trolley away.`,
              ],
              leave: [
                "Leave the trolley and walk out",
                { cheer: -14, deed: "ran from", name: owed },
                "You walked out and sat in the car. You go to a different supermarket now. It’s further, it’s dearer, and it’s got a soup aisle.",
              ],
            },
          };
    },
  },
  cereal: {
    forced: true,
    out: () => true,
    when: (s) => s.belief!.past.some((p) => p.road === "group" && p.rank > 0),
    scene: (s) => {
      const { mentor } = cast(s);
      return {
        title: "Aisle nine",
        text: "There are sixty-one kinds of cereal. You’ve been standing here for forty minutes. For years somebody told you when to eat, and it was porridge. A boy in a tabard has asked if you’re all right, twice. You can’t remember if you like raisins.",
        answers: {
          boy: [
            "Ask the boy which one he’d have",
            { cheer: 8, faith: -4 },
            "He took it very seriously. He walked you along all sixty-one, with notes. You bought the one with marshmallows in, because nobody could stop you, and ate it for supper, in a room with a lock, with the lock undone and then done up and then undone.",
          ],
          help: [
            "Ring somebody who helps people who’ve left things",
            { cash: -900, cheer: 10, faith: -6, deed: "got help" },
            "There’s a group. It meets in a room with the chairs in rows, because some people can’t do circles. A woman there had been out for nine years. “You’ll find you don’t like porridge,” she said. “It’s a big day.”",
          ],
          next: [
            `Ring ${mentor}. There’ll be a soup rota somewhere`,
            { faith: 8, cheer: 6 },
            () => {
              setOut(s, "flock");
              return `You couldn’t face the evenings. ${first(mentor)} said you could sit at the back and leave whenever you liked, and showed you which door. You left halfway through for a month, to check it. It’s always been open.`;
            },
          ],
        },
      };
    },
  },
  partner: {
    on: ["group"],
    odds: 0.95,
    yearly: 0.6,
    when: (s) => s.dating && s.belief!.rank >= 1,
    scene: (s) => {
      const peer = s.people.peer;
      const { leader } = cast(s);
      return {
        title: `${peer.name} isn’t sure about the curtains`,
        text: `${leader} thinks that you and ${peer.name} have outgrown each other. It’s been noticed. ${peer.name} is in the car park with the engine running. “I’ll count to ten,” says ${peer.name}. “Then I’ll count to ten again, because I know what I’m like. Then I’m going.”`,
        answers: {
          car: [
            "Get in the car",
            { peer: 15, cheer: 6, faith: -8 },
            () => {
              depart(s, "love");
              return `You got in at the second nine. ${peer.name} drove for an hour without putting on the radio, and then said, “You smell of beans,” and started to cry, and had to pull over.`;
            },
          ],
          stay: [
            "Stay where you are",
            {
              standing: 20,
              faith: 8,
              kids: -8,
              load: 8,
              deed: "let go",
              name: peer.name,
            },
            () => {
              endRelationship(
                s,
                `${peer.name} got to ten twice. You stood on the step with your hands folded, as you’d been shown. The indicator was on for a long time before the car went.`,
              );
              cheer(s, -8);
              return "";
            },
          ],
          bring: [
            `Ask ${peer.name} to come inside · ${peer.trust >= 65 ? 50 : 20}% chance`,
            { peer: -10 },
            () => {
              if (lucky(s, "bring", peer.trust >= 65 ? 50 : 20)) {
                deed(s, "both in", peer.name);
                shift(s, { standing: 18, faith: 6 });
                return `${peer.name} turned off the engine. They stood up in the hall and clapped. ${peer.name} is on a different table from you and is doing very well. You wave to each other at harvest.`;
              }
              return `${peer.name} looked at the hall and at the forty faces in the window, all smiling. “They’re doing it at the same time,” said ${peer.name}. “Look.” Then ${peer.name} said the offer stood, and drove home, and left the porch light on.`;
            },
          ],
        },
      };
    },
  },
};
