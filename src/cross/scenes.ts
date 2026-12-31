import { location } from "../abroad/state";
import { shift as pushFaith } from "../belief/state";
import { begin as beginCrime, remember } from "../crime/state";
import { causes, settle } from "../good/state";
import { fieldsOf } from "../land/state";
import type { Life } from "../life";
import { politician, serving, shift as pushVote } from "../politics/state";
import { projects } from "../quest/projects";
import { brood, isOwn, shift, type Ctx } from "../raising/state";
import { clamp, spendEnergy } from "../relationships/shared";
import { crew, ship } from "../sea/state";
import { damage } from "../sea/events";
import { enrolled } from "../student";

type Answer = {
  // Every cost or risk belongs in the label.
  label: string;
  line: string;
  mood?: number;
  do?: () => void;
};
export type Scene = {
  // The share of lives that could ever see it.
  odds: number;
  // Your own Life story gets one of these, so they can’t name anybody.
  told: [string, string];
  // The obituary borrows this one.
  notice?: [string | null, string | null];
  abroad?: true;
  when: (s: Life) => boolean;
  scene: (s: Life) => {
    title: string;
    text: string;
    answers: [Answer, Answer];
  };
};

const sailing = (s: Life) => (s.sea && !s.sea.end ? s.sea : undefined);
// The envelopes stay secret, so nobody can bring them up.
const cause = (s: Life) =>
  s.good && !s.good.end && s.good.kind !== "secret" && s.good.years
    ? s.good
    : undefined;
const named = (s: Life) => causes[s.good!.kind][1];
const own = (s: Life, from: number, to: number, since: number) =>
  brood(s).find(
    (c) =>
      isOwn(c) &&
      c.age >= from &&
      c.age <= to &&
      // They were small enough at the time to have grown up with it.
      c.age - (s.age - since) < 12,
  );
const shipKid = (s: Life) =>
  sailing(s) && s.sea!.trips >= 5 ? own(s, 18, 28, s.sea!.from) : undefined;
const soupKid = (s: Life) =>
  cause(s)?.kind === "kitchen" && s.good!.years >= 3
    ? own(s, 10, 30, s.good!.from)
    : undefined;
const spent = (s: Life) =>
  s.quest?.on?.last
    ? s.quest.on
    : s.quest?.past.filter((o) => o.last && s.age - o.age < 6).at(-1);
const owedKid = (s: Life) => {
  const o = spent(s);
  return o ? own(s, 17, 21, o.from) : undefined;
};
const farmBeast = (s: Life) => {
  const o = fieldsOf(s);
  return o && o.kind !== "bees" && o.beast.gone === undefined
    ? o.beast
    : undefined;
};
function press(
  s: Life,
  by: Partial<Record<"reach" | "strain" | "dirt" | "trust", number>>,
) {
  const g = s.good!;
  if (g.end) return;
  for (const [k, n] of Object.entries(by) as [keyof typeof by, number][])
    g[k!] = clamp(g[k!] + n);
  settle(s);
}
const warm = (s: Life, c: Ctx, by: number) =>
  shift(s, c, { warm: by, trust: Math.round(by / 2) });
const love = (s: Life, by: number) => {
  s.people.peer.trust = clamp(s.people.peer.trust + by);
};

// Where a life at sea, a pursuit or a cause runs into the rest of it.
export const scenes: Record<string, Scene> = {
  quay: {
    odds: 0.95,
    told: [
      "You were shown round the people who wait on the quay.",
      "You took the person who waits for you to sea.",
    ],
    when: (s) => s.dating && !!sailing(s) && s.sea!.trips >= 3,
    scene: (s) => {
      const p = s.people.peer.name;
      return {
        title: "Eleven people and a flask",
        text: `${p} has met the boat every time. ${p} has been standing there for long enough to know everybody else who stands there. There are eleven of them. They’ve got a flask with a strap, and a rota for it, and an opinion of ${s.sea!.rank < 3 ? "Captain Vale" : "you"}.`,
        answers: [
          {
            label: "Ask to be introduced",
            line: `You shook eleven hands. “So you’re what it’s for,” said a woman in a yellow hat. ${p} was a bit embarrassed by you. You walked home the long way.`,
            mood: 6,
            do: () => love(s, 12),
          },
          {
            label: `Take ${p} on the next run · $600`,
            line: `${p} was sick from one lighthouse to the other, and saw a whale, and was sick on the whale. It’s told at parties. In it, you’re the one who screamed.`,
            mood: 8,
            do: () => {
              s.cash -= 600;
              love(s, 16);
            },
          },
        ],
      };
    },
  },
  queue: {
    odds: 0.95,
    told: [
      "Your child queued for soup to get a word with you.",
      "You told your own child that the others needed it more.",
    ],
    notice: ["Always fed the back of the queue first.", null],
    when: (s) => !!soupKid(s),
    scene: (s) => {
      const c = soupKid(s)!;
      return {
        title: "The end of the queue",
        text: `Other children have their heights marked on a door. ${c.name}’s are on the serving hatch, in the pencil you do the orders with. ${c.name} is ${c.age} now. Tonight ${c.name} has queued, with everybody else, for forty minutes. It’s the only way to get you to look up, ${c.name} says.`,
        answers: [
          {
            label: "Turn off the urn and sit down",
            line: `You had one bowl between you. It turned out that ${c.name} doesn’t like parsnip, and hadn’t since about the age of six. You’ve started on the back of the hatch with a new pencil.`,
            mood: 7,
            do: () => warm(s, c, 14),
          },
          {
            label: "Say that the others needed it more",
            line: `“I know they did,” said ${c.name}. “That’s what was so annoying about it.” ${c.name} washed up afterwards, and knew where everything went.`,
            mood: -3,
            do: () => {
              warm(s, c, -10);
              press(s, { trust: 6 });
            },
          },
        ],
      };
    },
  },
  kitbag: {
    odds: 0.95,
    told: [
      "You let your child sign on, and checked the knots.",
      "You had your own child put ashore.",
    ],
    when: (s) => !!shipKid(s),
    scene: (s) => {
      const c = shipKid(s)!;
      return {
        title: "The new hand",
        text: `There’s a new hand aboard ${ship(s.sea!)}, for the summer. They’ve got your kitbag, the one that you’d said had been thrown away. It’s ${c.name}. ${s.sea!.rank < 3 ? "Captain Vale" : "Wenna"} would like to know if there’s any objection, as you’re standing there with your mouth open.`,
        answers: [
          {
            label: "Say there isn’t, and check the knots at night",
            line: `They were good knots. On the fourth night there was a note tied into one of them. It said, “Go to bed.”`,
            mood: 8,
            do: () => {
              warm(s, c, 12);
              crew(s, 6);
            },
          },
          {
            label: `Have ${c.name} put ashore`,
            line: `${c.name} went down the ladder without a word, and signed on with the boat behind. You could see them for most of July. They waved at everybody else.`,
            mood: -6,
            do: () => warm(s, c, -16),
          },
        ],
      };
    },
  },
  envelope: {
    odds: 0.95,
    told: [
      "You paid back what your life’s work had borrowed from your child.",
      "You showed your child where the money went.",
    ],
    when: (s) => !!owedKid(s),
    scene: (s) => {
      const c = owedKid(s)!;
      const o = spent(s)!;
      return {
        title: "The tin on top of the wardrobe",
        text: `${c.name} has found the tin. There’s an envelope in it marked “${c.name.toUpperCase()}, FOR LATER”. There’s no money in it. There’s an IOU, for ${projects[o.kind].subject}, in your writing. It’s made out to you.`,
        answers: [
          {
            label: "Put it back, with something on top · $5,000",
            line: `${c.name} counted it, and wrote you out a receipt. You’ve kept it. It’s the only thing in the whole business that’s ever been signed by both sides.`,
            mood: 5,
            do: () => {
              s.cash -= 5000;
              warm(s, c, 14);
            },
          },
          {
            label: `Show ${c.name} where it went`,
            line: `You got it all out and explained, for two hours. “It’s good,” said ${c.name}, who doesn’t say that. “I just think you could have asked. I was only in the next room.”`,
            mood: 0,
            do: () => warm(s, c, -4),
          },
        ],
      };
    },
  },
  blankets: {
    odds: 1,
    told: [
      "You ran blankets to the islands in broad daylight.",
      "You ran blankets to the islands, with something underneath.",
    ],
    notice: ["Once smuggled nothing at all, at noon, on purpose.", null],
    when: (s) => !!cause(s) && s.sea?.kind === "contraband" && s.sea.trips >= 2,
    scene: (s) => ({
      title: "Somebody who knows the coast",
      text: `Glynis has four tonnes of blankets for the islands, and the loan of a boat. She hasn’t got anybody who can land it without a harbour. She’s asked all round the fish steps. Everybody gave her the same name, and then said that they hadn’t. She’s got it written on her hand, and it’s yours.`,
      answers: [
        {
          label: "Do it, at noon, with the lights on · 10 energy",
          line: "The customs launch came alongside from habit. They stood looking at the blankets for some time. They lifted one up. One of them asked if you were feeling all right.",
          mood: 9,
          do: () => {
            spendEnergy(s, 10);
            press(s, { reach: 14, trust: 10 });
          },
        },
        {
          label:
            "Do it, with something of your own underneath · earn $4,000 · scandal +25",
          line: "The islands got their blankets. A man in the second cove got the rest. Glynis has washed her hand, and she’s started counting things when you’re in the room.",
          mood: 2,
          do: () => {
            s.cash += 4000;
            remember(beginCrime(s), "fraud", s.age);
            press(s, { reach: 8, dirt: 25, trust: -10 });
          },
        },
      ],
    }),
  },
  drawing: {
    odds: 1,
    told: [
      "You were put in charge of finding yourself.",
      "You told your sergeant whose mask it was.",
    ],
    notice: [
      "Never did catch the masked patrol, in spite of every advantage.",
      null,
    ],
    when: (s) => cause(s)?.kind === "mask" && s.track === "police" && s.pay > 0,
    scene: (s) => ({
      title: "The drawing on the board",
      text: "There’s a drawing up at the station, of somebody in a mask. It’s not bad. They’ve made you taller. “Whoever it is,” says the sergeant, “they always know where we’re not.” Everybody has a good think about that. Then you’re given the case.",
      answers: [
        {
          label: "Take it, and get nowhere · scandal +12",
          line: "You interviewed forty people and wrote it up in four colours. It’s the best police work you’ve ever done. It proves that it was nobody. They’ve asked if you’d give a talk.",
          mood: 7,
          do: () => press(s, { dirt: 12, reach: 4 }),
        },
        {
          label: "Tell the sergeant · strain +12",
          line: "The sergeant shut the door, and looked at you, and asked how you got it on over your ears. You’re on the footbridge rota now, officially. You’re not allowed the mask. People ask where the other one went.",
          mood: 2,
          do: () => press(s, { strain: 12, dirt: -25 }),
        },
      ],
    }),
  },
  delegation: {
    odds: 1,
    told: [
      "You read your own letter of complaint to yourself, in parliament.",
      "You sent somebody else to meet your own cause.",
    ],
    when: (s) => serving(s) && !!cause(s),
    scene: (s) => ({
      title: "You’re down to meet a delegation",
      text: `It’s ten o’clock, and it’s Glynis, about ${named(s)}. She’s got a letter to read out to whoever’s in charge. You wrote it. You’d been cross, and you’d used the word “coward” about whoever was going to be sitting where you’re sitting.`,
      answers: [
        {
          label: "Hear it to the end, and answer it",
          line: "It was very well put. You told Glynis so, and she said that she’d pass it on. You promised her all of it. It’s in the minutes twice, once from each of you.",
          mood: 6,
          do: () => {
            press(s, { reach: 12, trust: 6 });
            pushVote(s.politics!, { voice: 4 });
          },
        },
        {
          label: "Send the junior · lose Glynis’s trust",
          line: "The junior gave her eleven minutes and a biscuit. Glynis says that it’s the most anybody’s ever had out of you. She’s crossed out “whoever” and put your name.",
          mood: -4,
          do: () => {
            press(s, { trust: -18 });
            pushVote(s.politics!, { standing: 3 });
          },
        },
      ],
    }),
  },
  coves: {
    odds: 1,
    told: [
      "You voted to close the coves you’d used.",
      "You made a speech about smuggling that went into some detail.",
    ],
    when: (s) =>
      politician(s) && s.sea?.kind === "contraband" && s.sea.trips >= 1,
    scene: (s) => ({
      title: "The Small Boats Bill",
      text: "The party would like somebody to say a few words about smuggling. They’ve asked you, as somebody who knows the coast. They mean the walks. There are three rows of customs officers at the front. One of them is looking at you with his head on one side.",
      answers: [
        {
          label: "Say that you’re in favour, and sit down",
          line: "They’re going to watch eleven coves. You’d only have said nine. You’ve been wondering ever since who’s got the other two.",
          mood: 2,
          do: () => pushVote(s.politics!, { standing: 5 }),
        },
        {
          label: "Speak from experience",
          line: "You spoke for twenty minutes without a note. You knew the depth of everything. It was the best speech you’ve ever made. At the end the man with his head on one side had it on the other.",
          mood: 7,
          do: () => pushVote(s.politics!, { voice: 9, standing: -4 }),
        },
      ],
    }),
  },
  bag: {
    odds: 1,
    told: [
      "You voted to have your own statue taken down.",
      "You paid to have a word added to your statue.",
    ],
    notice: [
      "The plinth is still very popular.",
      "The statue says KIND, MOSTLY.",
    ],
    when: (s) =>
      s.good?.end === "saint" &&
      !!s.crime?.record.some(
        (r) => r.age >= s.good!.until && s.age - r.age <= 6,
      ),
    scene: (s) => ({
      title: "There’s a bag on your head",
      text: "It’s a bin bag, with tape round the neck. The council did it the morning after the verdict. Now there’s a meeting about your statue. Half of them would like it taken down. The other half would like it turned round to face the wall.",
      answers: [
        {
          label: "Go to the meeting, and vote for down",
          line: "It was carried by one. They left the plinth. Children stand on it and make speeches, and it’s had more use in a month than you’d had in years.",
          mood: 5,
        },
        {
          label: "Pay to have a word added · $900",
          line: "It used to say KIND. Now it says KIND, MOSTLY. People cross the road to read it. You’ve seen somebody cry, and somebody else do the face.",
          mood: 7,
          do: () => {
            s.cash -= 900;
          },
        },
      ],
    }),
  },
  gangway: {
    odds: 0.95,
    told: [
      "You took a farm animal out as far as the light.",
      "You missed a tide to walk an animal home.",
    ],
    when: (s) =>
      !!sailing(s) && s.sea!.trips >= 2 && s.sea!.hull > 20 && !!farmBeast(s),
    scene: (s) => {
      const { name } = farmBeast(s)!;
      return {
        title: `${name} has followed you to work`,
        text: `${name} can hear the ship’s horn from the top field. Today ${name} has come to see what it’s attached to. It’s four miles. There’s a line of cars. ${name} is at the top of the gangway, and Skeggs is at the bottom, saying “shoo” in a voice that you’ve not heard before.`,
        answers: [
          {
            label: `Take ${name} out as far as the light · hull −6`,
            line: `${name} stood at the front and looked at the whole of the sea, once, and lay down. The crew have asked after ${name} in every port since. They’ve never asked after you.`,
            mood: 9,
            do: () => {
              crew(s, 12);
              if (!s.sea!.end) damage(s, 6);
            },
          },
          {
            label: `Walk ${name} home, and miss the tide`,
            line: `It took until dark, because ${name} stopped to look at things. You’d forgotten that you could see the harbour from up there. It’s about the size of a plate.`,
            mood: 6,
            do: () => {
              const b = farmBeast(s)!;
              b.love = clamp(b.love + 10);
              crew(s, -4);
            },
          },
        ],
      };
    },
  },
  presenting: {
    odds: 1,
    told: [
      "You sent your apologies to a prize-giving that you were giving.",
      "You were photographed next to yourself.",
    ],
    when: (s) =>
      !!s.con?.on &&
      s.con.on.kind !== "double" &&
      !!s.quest?.past.some((o) => o.end === "won" || o.end === "bluff"),
    scene: (s) => {
      const { name } = s.con!.on!;
      const o = s.quest!.past.find(
        (o) => o.end === "won" || o.end === "bluff",
      )!;
      const close = (by: number) => {
        s.con!.close = clamp(s.con!.close + by);
      };
      return {
        title: "They’d like you both there",
        text: `They’ve asked ${name} to hand over this year’s prize. ${name} is you. They’d also like a past winner on the platform, and they’ve written to the one who won it for ${projects[o.kind].subject}. That’s you as well. There’s going to be a photograph.`,
        answers: [
          {
            label: "Send apologies, as yourself",
            line: `You wrote that you’d a cold. Then you got up, as ${name}, and said how much you’d always admired you. Several people said what a shame it was that you’d missed it.`,
            mood: 9,
            do: () => close(3),
          },
          {
            label: "Be both, with two coats · brings the investigation closer",
            line: `You ran round the back eleven times. In the photograph there’s a gap next to ${name}, about as wide as a person, and one sleeve. It’s been framed.`,
            mood: 6,
            do: () => close(14),
          },
        ],
      };
    },
  },
  grace: {
    odds: 1,
    told: [
      "You let the Ninth Bell ring over the soup.",
      "You wrote a grace, more or less by accident.",
    ],
    notice: [null, "Is quoted, before soup, by people who never met them."],
    when: (s) => cause(s)?.kind === "kitchen" && s.belief?.road === "flock",
    scene: (s) => ({
      title: "A word before the soup",
      text: "The Ninth Bell would like to help with the kitchen. Nine of them have come, in aprons. They’d only ask to ring first. It’s eight, and then a wait. There are ninety people holding a bowl. The one at the front says that he’s been waiting since Tuesday, if that’s any use.",
      answers: [
        {
          label: "Let them ring",
          line: "They rang eight. Nobody moved. In the gap you could hear the soup. Somebody said, “Is that it?” and somebody said, “Shh,” and then it was over, and people were quite polite about the bread.",
          mood: 6,
          do: () => {
            pushFaith(s, { faith: 5, standing: 10 });
            press(s, { reach: 5 });
          },
        },
        {
          label: "Say something yourself, quickly",
          line: "You said, “For this, thanks. Mind, it’s hot.” It’s caught on. You’ve heard it since over other people’s soup, from somebody with their eyes shut.",
          mood: 9,
          do: () => {
            pushFaith(s, { faith: 3, standing: -3 });
            press(s, { reach: 9 });
          },
        },
      ],
    }),
  },
  weeknine: {
    odds: 1,
    told: [
      "You took notes in a lecture about yourself.",
      "You disagreed with a lecture about yourself, and lost.",
    ],
    when: (s) => !!enrolled(s) && !!cause(s) && s.good!.years >= 2,
    scene: (s) => ({
      title: "Week nine is you",
      text: `There’s a slide of you. It’s week nine, and the lecture’s on ${named(s)}. The lecturer is explaining what you were trying to do. You’re in the fourth row, with a pen. You’d no idea that you were trying to do that.`,
      answers: [
        {
          label: "Write it all down",
          line: "It was very good. You’ve got it pinned up by the kettle. Glynis read it, and asked who’d been following you about.",
          mood: 5,
          do: () => {
            s.skill = clamp(s.skill + 3);
            press(s, { strain: -8 });
          },
        },
        {
          label: "Put your hand up",
          line: "You said that you’d mainly been cold. The lecturer said that it was an interesting reading, but we had to be careful with what the people involved thought that they were doing.",
          mood: 7,
          do: () => press(s, { reach: 6 }),
        },
      ],
    }),
  },
  horn: {
    odds: 1,
    told: [
      "You went aboard your old ship, a long way from home.",
      "You hid from your old ship, a long way from home.",
    ],
    abroad: true,
    when: (s) =>
      !!location(s) &&
      (s.sea?.trips ?? 0) >= 2 &&
      !["wreck", "ghost", "dismissed"].includes(s.sea!.end ?? ""),
    scene: (s) => ({
      title: "You know that horn",
      text: `You’d know it anywhere, and this is anywhere. ${ship(s.sea!)} has put in at ${location(s)} for one night. Wenna’s on the harbour wall with a tin under her arm. She’s asking a policeman for you. She’s doing your walk, so that he’ll know you.`,
      answers: [
        {
          label: "Go aboard for supper",
          line: "They’d kept your mug. It had somebody’s pencils in it. You talked until the tide turned, and only noticed on the way home that you’d been thinking in your own language.",
          mood: 10,
        },
        {
          label: "Get behind the ice machine",
          line: "You could see her boots. She left the tin with the policeman. He brought it round in the morning. It was fruit cake, with one slice gone, and he said that it was a very good one.",
          mood: -2,
        },
      ],
    }),
  },
  comparing: {
    odds: 0.6,
    told: [
      "Two people who’d known you compared notes, and you let them.",
      "Two people who’d known you agreed that it was somebody else.",
    ],
    when: (s) =>
      s.age >= 68 &&
      !!s.sea?.trips &&
      s.good?.kind !== "secret" &&
      (s.good?.years ?? 0) >= 2 &&
      (!!s.sea.end || !!s.good!.end),
    scene: (s) => ({
      title: "They’ve been comparing",
      text: `Skeggs has started going to the day centre. Glynis does the teas there. It took them until about Easter to work out that they both know you. They’ve found that they don’t agree on anything, including your height. They’d like you to come in and settle it.`,
      answers: [
        {
          label: "Go in, and let them get on with it",
          line: "Skeggs said that you were bone idle. Glynis said that she’d never once seen you sit. They both turned and looked at you. “Two different people,” said Skeggs, satisfied, and went back to the fish tank.",
          mood: 8,
        },
        {
          label: "Say that they’ve got the wrong person",
          line: "They talked it over and thought that they probably had. They’ve been great friends ever since, the pair of them, being rude about you.",
          mood: 6,
        },
      ],
    }),
  },
  rotas: {
    odds: 0.9,
    told: [
      "Your shipmates did a shift for your cause.",
      "Your ship and your cause tossed a coin for you.",
    ],
    when: (s) =>
      !!sailing(s) &&
      !!cause(s) &&
      s.sea!.sailed === s.age - 1 &&
      s.good!.worked === s.age - 1,
    scene: (s) => ({
      title: "You’re down for both",
      text: `Glynis has come to the quay with a rota. Wenna is at the top of the gangway with another one. You’re on both of them, on Thursday, in pen. They’ve laid them side by side on a bollard, and they’re being extremely polite to each other.`,
      answers: [
        {
          label: "Take the crew along to help",
          line: `All of them came. They were very good at it, and very loud, and they did it in shifts, with a bell. ${s.good!.kind === "gift" ? "The matron" : "Glynis"} has asked if you could possibly bring fewer next time, or the same ones for longer.`,
          mood: 8,
          do: () => {
            press(s, { reach: 10, trust: 5 });
            crew(s, 6);
          },
        },
        {
          label: "Let them toss for you",
          line: "It came down in the harbour. They both watched it go. Then they stood there and planned your whole year, over your head, and went off for a drink.",
          mood: 5,
          do: () => {
            press(s, { strain: -10 });
            crew(s, 4);
          },
        },
      ],
    }),
  },
};
