import type { Life } from "../life";
import { a, bet, type Story } from "./events";
import {
  back,
  bond,
  drop,
  lost,
  mark,
  near,
  pals,
  tie,
  type Mate,
} from "./state";

const years = (s: Life, way: keyof NonNullable<Life["friends"]>["ways"]) =>
  s.friends?.ways[way] ?? 0;
const any = () => true;

// What each kind of friend eventually has to answer for.
export const wayStories: Record<string, Story> = {
  loyal: {
    style: ["loyal"],
    yearly: 0.3,
    when: (s) => years(s, "loyal") >= 2 && near(s).length >= 2,
    who: any,
    scene: (s, { n, on }) => ({
      title: "You can’t be in both hospitals",
      text: `${n}’s having the operation on the Tuesday. ${on} has the hearing on the Tuesday. You’ve told them both you’ll be there. You’re always there. ${n} has written “you” on the form, under “person”. ${on} has bought you a tie.`,
      answers: {
        n: a(
          `Go to ${n}`,
          { tire: 15, bond: 12, all: -3, cheer: -2, deed: "was there" },
          `${n} woke up and said, “You’re not a nurse.” ${on} lost, and wore the other tie. ${on} said it was fine, and it was the first time anybody had needed to tell you that.`,
        ),
        both: bet(
          "Do both, and run",
          38,
          { tire: 35 },
          [
            { bond: 14, all: 8, cheer: 10, deed: "was there" },
            `You held a hand until ten, caught a taxi, shouted “not guilty” from the wrong gallery, and were back with grapes by two. You slept for a day and a half. Nobody else has ever quite believed it.`,
          ],
          [
            { bond: -6, all: -6, cheer: -10 },
            "You were in a taxi for both of them. You could’ve drawn that taxi from memory.",
          ],
        ),
        self: a(
          "Tell them you’re tired",
          { all: 2, bond: 4, cheer: 8, sore: -4, deed: "said tired" },
          `There was a long pause. “Oh, thank God,” said ${n}. “We thought you were some sort of saint.” They’ve got a rota for you now. You’re on it as somebody to be looked after, on Wednesdays, and you’re dreadful at it.`,
        ),
      },
    }),
  },
  fun: {
    style: ["fun"],
    yearly: 0.3,
    when: (s) => years(s, "fun") >= 2,
    who: any,
    scene: (s, { n }) => ({
      title: "Nobody rings you with the bad news",
      text: `${n}’s mother died. In March. It’s June, and you’ve found out from a man who sells balloons. Everybody else knew. Everybody else went. “We didn’t want to spoil things for you,” says ${n}, and pats your sleeve. It’s the one with the parrots on.`,
      answers: {
        sit: a(
          "Turn up without a bottle, and don’t be funny",
          { tire: 10, bond: 16, cheer: -2, lone: -6, deed: "no parrots" },
          `You weren’t funny for four hours. It’s much harder than it looks. ${n} kept watching you, waiting for it, and at last put their head down on the parrots and got them wet.`,
        ),
        party: a(
          "Throw the wake she should have had",
          {
            cost: 500,
            tire: 20,
            bond: 10,
            cheer: 10,
            all: 4,
            deed: "late wake",
          },
          `It was three months late and there was a conga. ${n} led it, howling. The $500 mostly went on a pianist who’d been told it was a christening and never adjusted.`,
        ),
        hurt: a(
          "Say it’d have been nice to be told",
          { bond: -6, sore: 5, lone: 8 },
          `“What would you have done?” said ${n}. ${n} really wanted to know. You thought about it all the way home, and it was mostly balloons.`,
        ),
      },
    }),
  },
  organiser: {
    style: ["organiser"],
    yearly: 0.3,
    when: (s) => years(s, "organiser") >= 2 && near(s).length >= 2,
    who: any,
    scene: (s, { n, on }) => ({
      title: "What if you didn’t book it",
      text: `You’ve booked every table for years. You know who can’t have nuts. Tonight, washing eleven glasses, you had a small, cold thought. If you didn’t ring them, would it ever be Thursday again? ${n} has already gone home. ${on} left you a plate “to soak”.`,
      answers: {
        test: bet(
          "Don’t ring anybody, and see",
          46,
          {},
          [
            { all: 10, bond: 10, cheer: 14, lone: -14, deed: "they rang" },
            `It took nineteen days. Then they were all on your step with a cake that said SORRY and, under it, smaller, WHERE DO WE GO. ${on} had tried to book a table and had cried at a waiter.`,
          ],
          [
            { all: -8, lone: 16, cheer: -14, deed: "nobody rang" },
            `It’s been four months. ${n} sent a thumb at Easter. You’ve still got the calendar, with all the colours. You’ve started using up the beige.`,
          ],
        ),
        rota: a(
          "Present them with a rota",
          { all: -2, cheer: 5, deed: "rota" },
          `It had seven columns. ${on} did theirs in a car park, with a kettle, off a generator, and it was the best one there’s been. ${n} hosted once and has asked never to be told what it costs you.`,
        ),
        soak: a(
          "Wash the plate",
          { all: 5, cheer: -5 },
          "You washed the plate. You booked Thursday. Six o’clock, eight people, no nuts. They were all there when you came in, and they all cheered, and you were annoyed at how well it worked.",
        ),
      },
    }),
  },
  rescuer: {
    style: ["rescuer"],
    yearly: 0.3,
    when: (s) => years(s, "rescuer") >= 2,
    who: any,
    scene: (s, { m, n }) => ({
      title: `${n} has got better`,
      text: `You got ${n} through all of it. The bailiffs, the tooth, the man with the lizard. Now ${n} is sleeping, eating and paying the rent. ${n} has come round to say so, with flowers. You’ve been standing there for a minute with the flowers, and what you feel, you’re sorry to notice, is out of a job.`,
      answers: {
        glad: a(
          "Put the flowers in water and be glad",
          {
            bond: 14,
            cheer: 7,
            deed: "let them be well",
            do: () => mark(s, m, "saved"),
          },
          `You put them in water. “So how are you?” said ${n}. In all those years nobody’d turned it round before. You said you were fine, and ${n} waited, exactly the way you’d taught them to.`,
        ),
        dig: a(
          "Ask if they’re sure they’re really all right",
          { bond: -8, sore: 9, cheer: -4, deed: "asked if sure" },
          `“Yes,” said ${n}. You asked about the sleeping. You asked about the lizard. By the end ${n} wasn’t as sure, and you’d made soup, and you caught sight of your own face in the pan.`,
        ),
        next: a(
          "Go and find somebody worse",
          {
            cost: 600,
            tire: 20,
            bond: -6,
            cheer: 5,
            lone: 3,
            deed: "somebody worse",
          },
          `There’s always somebody. This one had a caravan, on fire. ${n} saw you go by in the smoke with a bucket, looking marvellous.`,
        ),
      },
    }),
  },
  user: {
    style: ["user"],
    yearly: 0.35,
    when: (s) => years(s, "user") >= 2,
    who: any,
    scene: (s, { n, on }) => ({
      title: "They’ve found the address book",
      text: `You left it on the arm of the sofa. It says “${n}, van”. It says “${on}, discount”. It says “Gary, pool (summer only)”. ${n} has read all of it, sitting down, with a pencil, and has corrected the spelling of their own surname.`,
      answers: {
        van: a(
          "Ask if this means you can’t have the van",
          { bond: -20, sore: 20, cheer: 5, deed: "van" },
          `You heard yourself say it. ${n} laughed, once, like a cough. Then ${n} lent you the van. It had a note on the seat, with a price per kilometre, and it was fair.`,
        ),
        write: a(
          "Take the pencil and write what they’re really for",
          { bond: 13, sore: -10, cheer: 3, deed: "rewrote it" },
          `It took a while. You got stuck after “van”. You wrote, “the only person who’s ever told me the film was bad while I was still in it.” ${n} read that several times. “Put the van as well,” said ${n}.`,
        ),
        gain: a(
          "Say everybody does it, you just wrote it down",
          {
            cash: 900,
            bond: -14,
            all: -8,
            sore: 14,
            lone: 9,
            deed: "everybody does",
          },
          `You sold the pool man’s number to a neighbour for $900 the same week, so you weren’t short. The phone’s been quiet. It turns out people can hear what they’re for.`,
        ),
      },
    }),
  },
  gossip: {
    style: ["gossip"],
    yearly: 0.35,
    when: (s) => years(s, "gossip") >= 2 && near(s).length >= 2,
    who: any,
    scene: (s, { n, on }) => ({
      title: "It’s come back round",
      text: `Somebody’s told you a story. It’s very good. It’s about somebody who can’t keep their mouth shut, and what they said about ${n}’s marriage, and how ${on} found out. It’s been round eleven people, and it’s got a goat in it now. It’s about you. They haven’t realised.`,
      answers: {
        pass: a(
          "Pass it on, with the goat",
          { all: -8, bond: -10, sore: 14, cheer: 8, deed: "goat story" },
          `You couldn’t help it. You improved the ending. It got to ${n} by the Friday, and ${n} knew your work at once. It was the goat.`,
        ),
        own: a(
          `Go to ${n} first and tell it straight`,
          { bond: 10, sore: -8, cheer: -4, deed: "told it straight" },
          `${n} listened. “I knew it was you by the second sentence,” said ${n}. “I wanted to see how long you’d take.” It had been five months. ${n} had been counting, on a calendar with herons on it.`,
        ),
        silent: a(
          "Say nothing about anybody for a month",
          { cheer: -6, bond: 4, all: 4, deed: "silent month" },
          `It was like giving up bread. You learned that ${on} hums. You learned that if you don’t say anything, people tell you the second thing, and the second thing’s always worse. You’re the only one who knows it. It’s burning a hole in you.`,
        ),
      },
    }),
  },
  vanisher: {
    style: ["vanisher"],
    places: ["home", "adrift"],
    yearly: 0.4,
    pool: (s) => [
      ...pals(s),
      ...lost(s).filter((m) => m.gone!.how === "drift"),
    ],
    when: (s) => years(s, "vanisher") >= 2,
    who: any,
    scene: (s, { m, n }) => ({
      title: "They’ve put up posters",
      text: `It’s your face, on a lamp post. MISSING. It’s been up a while, because it’s gone blue. It’s got ${n}’s number at the bottom, cut into strips, and somebody has taken one. You’ve only been not answering. You didn’t know it had a poster in it.`,
      answers: {
        ring: a(
          "Take a strip, and ring it",
          {
            bond: 18,
            cheer: 7,
            lone: -16,
            deed: "came back",
            do: () => {
              if (m.gone) back(s, m, 48);
            },
          },
          `“I’ve got some information,” you said, “about the person on the poster.” There was a long silence. “Are they eating?” said ${n}. You said not brilliantly. “Tell them it’s Thursday,” said ${n}. “Tell them it’s always Thursday.”`,
        ),
        photo: a(
          "Post them a better photo",
          { bond: 5, cheer: 5, sore: 4, deed: "better photo" },
          `You sent it with no address. The new posters are lovely. You’ve got a hat on. ${n} seems to have decided it’s a sort of conversation.`,
        ),
        leave: a(
          "Take it down and fold it up",
          {
            lone: 10,
            cheer: -5,
            deed: "stayed gone",
            do: () => {
              if (!m.gone) drop(s, m, "drift");
            },
          },
          "There were nineteen between there and the station. You took them all down. It took the whole evening. It was the most time you’d spent on any of them in years.",
        ),
      },
    }),
  },
  loner: {
    style: ["loner"],
    places: ["home", "care", "adrift"],
    yearly: 0.35,
    when: (s) => years(s, "loner") >= 3,
    scene: (s) => {
      const m = near(s)[0] as Mate | undefined;
      return {
        title: "Somebody has left a pie",
        text: `It’s on the step, with a cloth on. You didn’t order a pie. There’s a note. “No need to come out. No need to say thank you. It’s leek.” You stand behind the door with your hand on the lock, like somebody in a film. You’re perfectly happy. You’ve said so to several people, through this door.`,
        answers: {
          eat: a(
            "Eat it, and leave the dish out clean",
            { cheer: 9, lone: -10, deed: "pie" },
            `The dish went. A week later there was another pie. It’s been three years. You’ve never met. You’ve started leaving jam. It’s the best relationship you’ve ever had and you’d both be horrified to hear it called one.`,
          ),
          open: a(
            "Open the door",
            {
              cheer: 5,
              lone: -16,
              deed: "opened the door",
              do: () => {
                if (m) tie(s, m, 15);
              },
            },
            m && bond(s, m) > 0
              ? `It was ${m.name}, halfway down the path, trying to be quiet in wellingtons. “You weren’t supposed to see,” said ${m.name}. You asked if there was enough for two. You were as surprised as anybody.`
              : "It was a child from the flats, walking very fast. “It’s from my nan,” said the child. “She says she’s the same as you.” You sent back the dish with a book in it. She’s sent back the book, with notes.",
          ),
          no: a(
            "Move it to next door’s step",
            { cheer: 2, lone: 4, deed: "moved the pie" },
            "Next door were thrilled. They’ve told everyone what a nice person you are. You’ve had to be even less nice, to get it level.",
          ),
        },
      };
    },
  },
};
