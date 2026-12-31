import { politician, shift as pushPolitics } from "../politics/state";
import { a, type Context, type Story } from "./events";

const found = ["caught", "prison", "exposed"];
// Whether people have read about you, and what for.
const known = (c: Context) =>
  !!c.s.con?.past.some((p) => found.includes(p.how)) ||
  !!c.s.crime?.record.some((r) => r.kind === "fraud");

// The rest of your life, coming up the track to see how you’re getting on.
export const crossStories: Record<string, Story> = {
  leaflet: {
    acres: true,
    odds: 0.95,
    yearly: 0.6,
    when: (c) => politician(c.s),
    scene: (c) => {
      const heard = () => {
        if (c.s.politics) pushPolitics(c.s.politics, { voice: 3 });
      };
      return {
        title: "Talking to a farmer",
        text: `The party’s sent a photographer, to get a picture of you listening to a farmer. You’ve said that you are a farmer. There was a bit of a silence. “Could it be a different one?” says the young man from the office. “Only you don’t look very —” ${c.alive ? `${c.beast} has got hold of his lanyard.` : "He’s trodden in something, and is being brave."}`,
        answers: {
          both: a(
            "Do both of you, in two hats",
            { cheer: 10, deed: "two hats", do: heard },
            "It took two goes. You’re leaning on a gate, explaining, and you’re also on the other side of it, nodding. It went on the leaflet. You’ve had a letter since, asking you to pass something on to the farmer.",
          ),
          foe: a(
            c.near ? `Fetch ${c.foe}` : null,
            { cheer: 5, feud: -12, deed: "listened", who: c.foe, do: heard },
            `${c.foe} leaned on the gate and told you what was wrong with the country, for fifty minutes, starting with your hedge. It’s the best picture that’s ever been taken of either of you. ${c.f} says that it proves you were listening.`,
          ),
          send: a(
            "Send them all home. There’s milking",
            { cheer: 5, craft: 1 },
            "They got a picture of your back. It did rather well. People said that they’d never seen a politician walk away from a camera.",
          ),
        },
      };
    },
  },
  chapter: {
    acres: true,
    odds: 0.95,
    yearly: 0.6,
    when: (c) =>
      c.alive && c.kind !== "bees" && (c.s.student?.doc?.done ?? 0) >= 1,
    scene: (c) => ({
      title: `${c.beast} has had chapter one`,
      text: `You’ve been doing the doctorate at the kitchen table, once everything’s been fed. You only went out to see to a gate. ${c.beast} has had chapter one. There’s a corner left. It’s got a footnote on it. Your supervisor’s coming on Thursday, to see how you’re getting on.`,
      answers: {
        truth: a(
          "Tell your supervisor the truth",
          {
            love: 6,
            cheer: 8,
            deed: "ate chapter",
            who: c.beast,
            do: () => {
              const doc = c.s.student?.doc;
              if (doc) doc.doubt = Math.max(0, doc.doubt - 10);
            },
          },
          `There was a long look at you, and then a long look at ${c.beast}. “It’s had the best of it,” said your supervisor. You were to do it again, and shorter. It was much better shorter.`,
        ),
        again: a(
          "Write it again before Thursday",
          { tire: 20, skill: 3, deed: "ate chapter", who: c.beast },
          `You did it in three nights, in the barn, out of your head. You put in the bit that you’d been too frightened to put in the first time. ${c.beast} watched you all the way through it, like an examiner.`,
        ),
      },
    }),
  },
  treasurer: {
    acres: true,
    odds: 0.95,
    yearly: 0.5,
    when: known,
    scene: (c) => ({
      title: "They’d like you to do the books",
      text: `The valley’s got a club. It’s for diesel, mostly, and a marquee, and it needs a treasurer. Everybody up here knows what you were in the papers for. There’s been a vote. “We thought,” says ${c.near ? c.foe : "the woman from the garage"}, “that if anybody’d know where it goes.”`,
      answers: {
        yes: a(
          "Do it, to the cent",
          { cheer: 11, feud: -12, faith: 8, tire: 10, deed: "honest books" },
          "It balanced. It’s the first set of books that you’ve ever done that did. You read it out at the meeting. There was $11.40 over, and nobody could say anything for a moment, and then somebody proposed a cake.",
        ),
        no: a(
          "Say that they’d better not",
          { cheer: 3, craft: 1 },
          "They gave it to a retired headmaster, who’s gone to Spain with the marquee. You’ve been asked again, with rather more respect.",
        ),
      },
    }),
  },
};
