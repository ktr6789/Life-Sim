import type { Life } from "../life";
import { landless } from "../land/state";
import { topics } from "../student/people";
import type { Story } from "./events";
import { cast, first } from "./state";

const farmed = (s: Life) => s.land?.past.filter((p) => !landless(p)).at(-1);
const lied = (s: Life) => s.con?.past.filter((p) => p.how !== "left").at(-1);
// Living in, and not yet the one everybody’s looking at.
const oneOfThem = (s: Life) => s.belief!.rank >= 1 && s.belief!.rank < 4;

// What you were before you came, which they let you bring in with you.
export const crossStories: Record<string, Story> = {
  spade: {
    on: ["cloister"],
    odds: 0.95,
    yearly: 0.6,
    when: (s) => !!farmed(s),
    scene: (s) => {
      const { hum } = cast(s);
      const farm = farmed(s)!.name;
      return {
        title: "There’s a spade against your door",
        text: `Companion ${hum} has done the garden for thirty years, mostly by hoping. It gives eleven beans. Somebody’s found out that you used to have ${farm}. Nobody’s said anything, because nobody does. There’s only the spade.`,
        answers: {
          dig: [
            "Take the spade",
            {
              standing: 12,
              faith: 2,
              cheer: 9,
              tire: 20,
              deed: "dug garden",
            },
            `You moved the beans to where the sun is. By August there was so much that it had to be eaten quickly, and somebody said “marrow” out loud. Companion ${hum} has forgiven you, in writing.`,
          ],
          leave: [
            `Lean it against Companion ${hum}’s door`,
            { faith: 8, standing: 3, cheer: 3 },
            `There were eleven beans, and you had one. You thought about ${farm}, in the wet, and how you used to shout at it. It was a very good bean.`,
          ],
        },
      };
    },
  },
  marmalade: {
    on: ["cloister"],
    odds: 0.95,
    yearly: 0.6,
    when: (s) => (s.politics?.best ?? 0) >= 1,
    scene: () => ({
      title: "There’s to be a vote",
      text: "It’s about marmalade, and whether to. It’s done with beans in a jar, black or white, and there’s no speaking beforehand. You were in parliament once. You’ve looked down the table twice, and you know exactly who’s soft.",
      answers: {
        whip: [
          "Win it, with your eyebrows",
          { cheer: 9, standing: 5, faith: -6, deed: "marmalade" },
          "It took four days. You gave a man your blanket. It was nineteen to two, and there’s marmalade now, on Sundays. You don’t like marmalade. You hadn’t thought about that until you’d won.",
        ],
        sit: [
          "Put your bean in, and sit on your hands",
          { faith: 9, cheer: 3 },
          "It was lost by one. You saw how you could have saved it, and then another way, all through supper. By about October you’d stopped seeing them.",
        ],
      },
    }),
  },
  supervisor: {
    on: ["group"],
    odds: 0.95,
    yearly: 0.7,
    when: (s) => oneOfThem(s) && !!s.student?.doc,
    scene: (s) => {
      const { leader } = cast(s);
      return {
        title: "Your supervisor has come to supper",
        text: `Your supervisor’s driven out to ask how it’s going, with ${topics[s.student!.doc!.topic]}. There was singing. ${leader} waited until the soup, and leaned over, and asked if the doctorate was making you happy. It’s gone quiet all down the table. “No,” says your supervisor. “It isn’t supposed to.”`,
        answers: {
          laugh: [
            "Laugh",
            { faith: -10, standing: -9, cheer: 10, deed: "laughed" },
            "It was out before you could stop it. Forty people watched you do it, smiling. Your supervisor left a card under the soup bowl. There’s a train timetable on the back, with one of them ringed.",
          ],
          past: [
            "Say that you’ve outgrown it",
            { standing: 12, faith: 5, cheer: -6 },
            "They clapped. Your notes have gone in the green cabinet, with everybody’s passports. Your supervisor shook your hand on the step, and held on to it for longer than people do.",
          ],
        },
      };
    },
  },
  pause: {
    on: ["group"],
    odds: 0.95,
    yearly: 0.6,
    when: (s) => oneOfThem(s) && !!lied(s),
    scene: (s) => {
      const { leader } = cast(s);
      const l = first(leader);
      return {
        title: "You know this one",
        text: `${leader} has asked a new person about their mother, and has gone quiet, and is looking at the window. You’ve done that. You’ve done that window. It was when you were ${lied(s)!.name}. ${l} has turned round, and has seen you see it.`,
        answers: {
          coach: [
            "Say, afterwards, that the pause was too long",
            {
              standing: 16,
              faith: -12,
              heat: 8,
              cheer: 3,
              deed: "coached",
              name: leader,
            },
            `${l} didn’t pretend. It was a great relief to both of you. You do the Thursdays now, and ${l} does the Sundays, and neither of you has ever said what it is that you’re doing.`,
          ],
          coats: [
            "Catch the new person by the coats",
            { standing: -10, faith: -8, cheer: 9, deed: "coats" },
            "“Ask what it costs,” you said, “and watch the hands.” The new person stared at you, did up a coat, and went. Then you went back in, and had the beans.",
          ],
        },
      };
    },
  },
};
