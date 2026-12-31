import type { Life } from "../life";
import { familyParents, parentLabel } from "../relationships/shared";
import type { Story } from "./events";
import { cast, deed, first, setOut, shift } from "./state";

const hooked = (s: Life) =>
  (["drink", "drugs", "gambling"] as const)
    .map((k) => s.habits?.[k])
    .find(
      (h) => h && (h.hooked || (h.clean !== undefined && s.age - h.clean < 3)),
    );
const lost = (s: Life) =>
  familyParents(s).find(
    (id) => s.people[id].lostAt === s.age || s.people[id].lostAt === s.age - 1,
  );
const recent = (n: number | undefined, s: Life, years: number) =>
  n !== undefined && s.age - n <= years;

// Nobody asked. Somebody came anyway.
export const arriveStories: Record<string, Story> = {
  leaflet: {
    call: true,
    odds: 0.22,
    yearly: 0.05,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "Have you got four minutes?",
        text: `${zeal} is on your step with a leaflet about the Ninth Bell. They ring eight and then they wait, and what you hear in the gap is up to you. It’s raining. ${first(zeal)} has got one glove and hasn’t mentioned it.`,
        answers: {
          tea: [
            "Go on Sunday, to see",
            { faith: 6, cheer: 4 },
            () => {
              setOut(s, "flock");
              return "You went. They rang eight and forty people held their breath, including a man with a cough. You heard a bus. You went back the next week to hear it again.";
            },
          ],
          glove: [
            "Give them a glove and shut the door",
            { cheer: 3 },
            `You gave ${first(zeal)} a glove. It was a left. They’d already got a left. They put it on over the other one and thanked you.`,
          ],
          argue: [
            "Invite them in and take the leaflet apart",
            { faith: -12, cheer: 4, deed: "argued", name: zeal },
            () => {
              setOut(s, "against");
              return `You’d planned on four minutes. It was dark when ${first(zeal)} left. You’d won every point, and ${first(zeal)} had eaten all the biscuits. You’ve been thinking of better points since.`;
            },
          ],
        },
      };
    },
  },
  released: {
    call: true,
    odds: 0.6,
    yearly: 0.6,
    when: (s) => recent(s.crime?.out, s, 2),
    scene: (s) => {
      const { mentor } = cast(s);
      return {
        title: "The chaplain from C wing",
        text: `${mentor} used to come round on Thursdays with a trolley of paperbacks and never once asked what you’d done. Now ${first(mentor)} has seen you on the outside, eating a sandwich at a bus stop. “We’ve got a bell,” says ${first(mentor)}, “and nobody who can carry a chair.”`,
        answers: {
          chair: [
            "Carry the chairs",
            { faith: 10, cheer: 8, deed: "chairs", name: mentor },
            () => {
              setOut(s, "flock");
              shift(s, { standing: 5 });
              return "You carried chairs. Nobody watched your hands. Afterwards somebody left their bag on the seat next to you and went to the toilet, and you guarded it like a baby.";
            },
          ],
          angle: [
            "Notice how much is in the plate",
            { faith: -10 },
            () => {
              setOut(s, "stage");
              s.belief!.fraud = true;
              return `You watched forty tired people put money in a plate and thank the person holding it. You’d done six years’ worth of robberies for less. You shook ${first(mentor)}’s hand warmly and went to buy a white suit.`;
            },
          ],
          no: [
            "Say you’ve had enough of Thursdays",
            { cheer: 2 },
            `${first(mentor)} said fair enough and gave you a paperback. The last page was missing. It always had been.`,
          ],
        },
      };
    },
  },
  thursday: {
    call: true,
    odds: 0.5,
    yearly: 0.45,
    when: (s) => !!hooked(s),
    scene: (s) => {
      const { leader, mentor } = cast(s);
      return {
        title: "Something bigger than you",
        text: `The group on Thursdays says you’ve got to hand it over to something bigger than you. You’ve tried the sea and a bus. Two people have offered you a lift home. ${mentor} runs a bellhouse. The other one is wearing yellow, looks extremely well, and says ${leader} would love to meet you.`,
        answers: {
          bell: [
            `Go with ${first(mentor)}`,
            { faith: 10, cheer: 5, deed: "carried", name: mentor },
            () => {
              setOut(s, "flock");
              for (const k of ["drink", "drugs", "gambling"] as const) {
                const h = s.habits?.[k];
                if (h?.hooked) h.help ??= "group";
              }
              return `${first(mentor)}’s car smelled of dog and candles. You were asked what you’d like to be called and if you could make soup. You couldn’t. You can now.`;
            },
          ],
          yellow: [
            "Go with the one in yellow",
            { faith: 16, cheer: 10 },
            () => {
              setOut(s, "group");
              for (const k of ["drink", "drugs", "gambling"] as const) {
                const h = s.habits?.[k];
                if (h?.hooked) h.help ??= "group";
              }
              return "Everybody at the long table stood up when you came in. Nobody had stood up for you since a court case. Somebody had already written your name on a cup.";
            },
          ],
          bus: [
            "Stick with the bus",
            { cheer: 2 },
            "You’ve decided on the number 9. It’s bigger than you, it’s often late, and it has never once pretended to be coming when it wasn’t.",
          ],
        },
      };
    },
  },
  empty: {
    call: true,
    odds: 0.42,
    yearly: 0.6,
    when: (s) => !!lost(s),
    scene: (s) => {
      const id = lost(s)!;
      const who = parentLabel(s, id);
      const { mentor, doubt } = cast(s);
      return {
        title: "What to do with the coat",
        text: `${who}’s coat is on the hook. It’s still got a tissue in it and half a mint. ${mentor}, who did the service, has come round with nothing to say, and is saying it very well. “You could ring the bell for them,” says ${first(mentor)}. “It doesn’t do anything. People like to.”`,
        answers: {
          ring: [
            "Ring it",
            { faith: 14, cheer: 6 },
            () => {
              setOut(s, "flock");
              deed(s, "rang for", s.people[id].name);
              return `You rang eight for ${who} and waited. You’d swear on anything that somebody unwrapped a mint.`;
            },
          ],
          house: [
            "Ask where people go when they want everything to stop talking",
            { faith: 12, cheer: 2, deed: "asked" },
            `${first(mentor)} wrote down an address. It’s a house at Sallow Point where nobody has spoken before supper since 1871. You put the paper in the coat, and put on the coat.`,
          ],
          rage: [
            "Ask what sort of plan this is meant to be",
            { faith: -20, cheer: -4 },
            () => {
              setOut(s, "against");
              return `${first(mentor)} said, “A bad one, I’ve always thought.” It wasn’t the argument you’d wanted. You had it later with ${doubt}, who’d come for the sandwiches, and that one went on for nine hours.`;
            },
          ],
          mint: [
            "Eat the mint",
            { cheer: 4 },
            "You ate the mint. It tasted of coat. You haven’t told anybody, and it’s the nearest you got to a service.",
          ],
        },
      };
    },
  },
  halves: {
    call: true,
    odds: 0.4,
    yearly: 0.5,
    when: (s) => !s.dating && !!s.exes?.some((e) => s.age - e.age <= 1),
    scene: (s) => {
      const { leader } = cast(s);
      return {
        title: "A table for one, by the toilets",
        text: `You’re eating alone, at a table for one, next to the toilets. Eleven people in yellow are at the big table, laughing. One of them turns round and moves up. “We’ve cooked too much,” she says. You’re in a restaurant. They’ve brought their own food. ${leader} is at the end and is already looking at you, kindly.`,
        answers: {
          sit: [
            "Move over to the big table",
            { faith: 12, cheer: 14 },
            () => {
              setOut(s, "group");
              return "They asked you eleven questions and listened to all eleven answers. On the way home you realised nobody had said their surname, or asked for the bill.";
            },
          ],
          alone: [
            "Finish your soup",
            { cheer: -2 },
            "You finished your soup. When you got up to pay, it had been paid for. There was a yellow card under the saucer with a time on it. You used it as a bookmark for years.",
          ],
          pudding: [
            "Order two puddings and enjoy the quiet",
            { cheer: 5, faith: 4 },
            () => {
              setOut(s, "quiet");
              return "You had the lemon thing and then the other lemon thing. Somewhere in the second one you felt, for no reason, that it would be all right. You’ve told nobody, because there’s no way to say it that hasn’t got lemon in it.";
            },
          ],
        },
      };
    },
  },
  boiler: {
    call: true,
    odds: 0.16,
    yearly: 0.05,
    when: (s) => s.age >= 22,
    scene: (s) => ({
      title: "The light in the kitchen",
      text: "At ten past three in the morning a tall gold figure stood by the fridge and told you, by name, that nothing was wasted. You’ve never felt so loved or had such a headache. At nine the gas man came about something else, sniffed twice and ran.",
      answers: {
        both: [
          "Decide it was both",
          { faith: 14, cheer: 8, deed: "gas" },
          () => {
            setOut(s, "quiet");
            return "It was the boiler. You know it was the boiler. It’s just that the boiler knew your middle name. You’ve kept that to yourself.";
          },
        ],
        tell: [
          "Tell people",
          { faith: 24, cheer: 6, deed: "gas", friend: -4 },
          () => {
            setOut(s, "stage");
            return "You told a room above a pub. You left out the gas man. By the end two people were crying and one had bought you a drink, and you noticed you’d left out the gas man.";
          },
        ],
        fix: [
          "Have the boiler replaced",
          { cash: -2400, cheer: -2, faith: -6 },
          "It cost $2,400 and has a five-year guarantee. The kitchen’s very quiet at ten past three. You’ve checked.",
        ],
      },
    }),
  },
  uncle: {
    call: true,
    odds: 0.2,
    yearly: 0.12,
    when: (s) => s.age <= 34,
    scene: (s) => ({
      title: "There’s always been one",
      text: "Your great-aunt Sybil has called a meeting about you. Every generation of the family has given somebody to the Ninth Bell. Last time it was Uncle Clement, and he’s ninety and would like to sit down. There’s a coat that goes with it. It’s been taken in for you.",
      answers: {
        coat: [
          "Try on the coat",
          { faith: 8, cheer: 2 },
          () => {
            setOut(s, "flock");
            shift(s, { standing: 15 });
            deed(s, "the coat");
            return "It fitted. That was the frightening part. Uncle Clement took one look, sat down and was asleep before anybody had found the hat.";
          },
        ],
        run: [
          "Say you’d sooner be a disappointment",
          { cheer: 4, faith: -6 },
          "Great-aunt Sybil said they’d had one of those too, and showed you his photograph. He was on a beach. He looked marvellous.",
        ],
        cousin: [
          "Suggest your cousin Desmond",
          { cheer: 5 },
          "Desmond was away from the table at the time. When he came back with the custard they’d all turned to look at him, and he’s been Keeper at Lower Farrow ever since. He sends you a card every year with nothing on it.",
        ],
      },
    }),
  },
  window: {
    call: true,
    odds: 0.35,
    yearly: 0.25,
    when: (s) =>
      s.cash < -4000 || recent(s.living?.broke, s, 2) || s.fitness < 25,
    scene: (s) => {
      const { zeal } = cast(s);
      const broke = s.cash < -4000 || recent(s.living?.broke, s, 2);
      return {
        title: "Put your hand on the screen",
        text: `It’s four in the morning and you’re ${broke ? "awake with the bills" : "awake with your chest"}. On channel 62 a man in a cream jacket is asking you to put your hand on the television. The glass is warm. A phone number goes by. ${zeal} is on the end of it, and sounds glad you’ve rung.`,
        answers: {
          hand: [
            "Put your hand on the screen",
            { faith: 10, cheer: 8, cash: -60, deed: "screen" },
            () => {
              setOut(s, "stage");
              return "You sent $60 and felt better than $60 had ever made you feel. Then you started watching his hands instead of his face, and thinking, “I’d do the pause longer.”";
            },
          ],
          sixty: [
            "Work out what he makes in an hour",
            { faith: -8, cheer: 3 },
            () => {
              setOut(s, "stage");
              s.belief!.fraud = true;
              return "It came to more than you’d earned that year, and he’d done it sitting down. You turned the sound off and watched the whole programme again, with a pad.";
            },
          ],
          off: [
            "Turn it off and go to bed",
            { cheer: 2 },
            "You turned it off. There was a small handprint on the glass in the morning, and it took some getting off.",
          ],
        },
      };
    },
  },
};
