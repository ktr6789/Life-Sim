import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { serving } from "../politics/state";
import { children } from "../relationships/parenting";
import {
  clamp,
  currentHousing,
  familyParents,
  money,
} from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { retirementAge } from "../retirementWork";
import type { Pass } from "../turns";
import { arises, note, rung, uninvited, type Style } from "./state";

type Answer = { label: string; run: () => void };
type Scene = {
  // How often a life includes it, and the chance each year once it could happen.
  odds: number;
  yearly: number;
  // About how you live, so it can wait for a turn. A bill, a leak or a pay cut can’t.
  idle?: true;
  when: (s: Life, level: number) => boolean;
  // Changes something the moment it happens, whatever the answer.
  open?: (s: Life) => void;
  title: string;
  text: (s: Life) => string;
  answers: (s: Life) => Record<string, Answer>;
};
const at = (style: Style) => rung(style);
const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
function warm(s: Life, who: "friend" | "peer", trust: number, closeness = 0) {
  const p = s.people[who];
  p.trust = clamp(p.trust + trust);
  p.closeness = clamp(p.closeness + closeness);
}
const wins = (s: Life, tag: string, odds: number) =>
  yearRoll(s, "life:" + tag) * 100 < odds;
const later = (s: Life, key: string, years: number) =>
  s.living!.due.push({ key, age: s.age + years });
const price = (s: Life, cost: number) =>
  money(cost) + (s.cash < cost ? " you’ll owe" : "");
const kid = (s: Life, from: number, to: number) =>
  children(s).find((c) => c.age >= from && c.age <= to);
const working = (s: Life) =>
  s.pay > 0 && s.age < retirementAge && !serving(s) && !s.service;

export const scenes: Record<string, Scene> = {
  // Bills nobody planned for.
  tooth: {
    odds: 0.5,
    yearly: 0.1,
    when: (s) => s.age >= 23 && s.age <= 70,
    title: "The toast won",
    text: () =>
      "You bit a piece of toast and heard something that wasn’t toast. The dentist has a drawing, a sad face and a price.",
    answers: (s) => ({
      crown: {
        label: `Have it fixed · ${price(s, 1900)}`,
        run: () => {
          s.cash -= 1900;
          note(
            s,
            "You paid $1,900 for a crown. It’s the most valuable thing you’ve ever chewed with.",
          );
        },
      },
      pull: {
        label: `Have it pulled · ${price(s, 280)}`,
        run: () => {
          s.cash -= 280;
          cheer(s, -4);
          note(
            s,
            "You had the tooth pulled for $280. You’ve learned to laugh from the left.",
          );
        },
      },
      wait: {
        label: "Chew on the other side",
        run: () => {
          later(s, "tooth", 2);
          note(s, "You moved toast to the other side. It’s going fine so far.");
        },
      },
    }),
  },
  fridge: {
    odds: 0.6,
    yearly: 0.1,
    when: (s) => s.age >= 24 && !["stay", "farm"].includes(currentHousing(s)),
    title: "A warm fridge",
    text: () =>
      "The fridge died in the night, two days before Christmas, with a ham in it. The puddle got as far as the hall.",
    answers: (s) => ({
      new: {
        label: `Buy a new one · ${price(s, 1200)}`,
        run: () => {
          s.cash -= 1200;
          note(
            s,
            "You paid $1,200 for a fridge that beeps when you think too long with the door open.",
          );
        },
      },
      used: {
        label: `Take one off the internet · ${price(s, 250)} · 50% it lasts`,
        run: () => {
          const lasts = wins(s, "fridge", 50);
          s.cash -= lasts ? 250 : 1300;
          note(
            s,
            lasts
              ? "You carried a $250 fridge up the stairs with a stranger called Gordon. It hums in the key of G and has never let you down."
              : "The $250 fridge lasted nine days. You bought the new one after all, and that came to $1,300 for the lesson.",
          );
        },
      },
      esky: {
        label: "Live out of an ice box",
        run: () => {
          cheer(s, -5);
          warm(s, "friend", 0, 2);
          note(
            s,
            `You bought ice every day for five months. ${s.people.friend.name} called it camping, then gave you a mini fridge.`,
          );
        },
      },
    }),
  },
  gearbox: {
    odds: 0.7,
    yearly: 0.12,
    when: (s) => !!s.vehicle,
    title: "A new noise",
    text: () =>
      "The car started making a noise like a drawer of spoons. The mechanic listened, turned the radio up and named two numbers.",
    answers: (s) => ({
      fix: {
        label: `Replace the gearbox · ${price(s, 2400)}`,
        run: () => {
          s.cash -= 2400;
          note(
            s,
            "You paid $2,400 for a gearbox. The car now sounds exactly as it did before you were poorer.",
          );
        },
      },
      patch: {
        label: `Patch it · ${price(s, 600)} · 60% it holds`,
        run: () => {
          const holds = wins(s, "gearbox", 60);
          s.cash -= holds ? 600 : 3000;
          note(
            s,
            holds
              ? "The $600 patch held. You’ve stopped using third gear out of respect."
              : "The patch gave out on a roundabout. You went round four times before you could leave it. It cost $3,000 by the end.",
          );
        },
      },
    }),
  },
  landlord: {
    odds: 0.6,
    yearly: 0.1,
    when: (s) => s.age >= 24 && currentHousing(s) === "studio",
    title: "A note under the door",
    text: () =>
      "Your landlord has “refreshed” the building with one pot plant. The rent goes up $120 a month for a year, and then they’ll see how the plant is doing.",
    answers: (s) => ({
      pay: {
        label: `Pay it · ${price(s, 1440)}`,
        run: () => {
          s.cash -= 1440;
          note(
            s,
            "You paid the extra $1,440. The plant died in March. The rent stayed up until December.",
          );
        },
      },
      argue: {
        label: "Write a letter back · 50% it works",
        run: () => {
          const won = wins(s, "landlord", 50);
          if (!won) s.cash -= 1440;
          cheer(s, won ? 5 : -3);
          note(
            s,
            won
              ? "You wrote back with photos of the damp. The rent stayed where it was, and so did the damp."
              : "They answered your letter with a copy of the lease, highlighted. You paid the $1,440.",
          );
        },
      },
    }),
  },
  taxman: {
    odds: 0.4,
    yearly: 0.06,
    when: (s, level) => s.pay > 0 && s.age >= 26 && level >= at("comfortable"),
    title: "The tax office has a question",
    text: () =>
      "The question is where $2,200 went. They’ve attached a form that starts at page four.",
    answers: (s) => ({
      pay: {
        label: `Pay it · ${price(s, 2200)}`,
        run: () => {
          s.cash -= 2200;
          note(
            s,
            "You paid the tax office $2,200. They sent a receipt addressed to your occupation.",
          );
        },
      },
      fight: {
        label: "Dispute it · 40% you’re right",
        run: () => {
          const won = wins(s, "taxman", 40);
          if (!won) s.cash -= 2900;
          cheer(s, won ? 8 : -4);
          note(
            s,
            won
              ? "You found the missing page four under the fruit bowl. The tax office withdrew the bill and didn’t apologise."
              : "You disputed it for seven months. It came to $2,900 with the penalty. You were wrong by one tick.",
          );
        },
      },
    }),
  },
  roof: {
    odds: 0.5,
    yearly: 0.06,
    when: (s) => s.mortgage !== undefined,
    title: "An extraordinary meeting",
    text: () =>
      "Eleven owners sat on folding chairs in the bin room. The roof needs doing. Your share is $5,200, and the man from number six wants a gargoyle.",
    answers: (s) => ({
      pay: {
        label: `Vote for the roof · ${price(s, 5200)}`,
        run: () => {
          s.cash -= 5200;
          note(
            s,
            "You voted for the roof and paid $5,200. The gargoyle lost by one vote.",
          );
        },
      },
      delay: {
        label: "Vote to look at it again next year",
        run: () => {
          later(s, "roof", 3);
          note(
            s,
            "The roof was put off by six votes to five. Everybody walked home looking up.",
          );
        },
      },
    }),
  },

  // How you live, and who notices.
  split: {
    idle: true,
    odds: 0.6,
    yearly: 0.12,
    when: (s, level) => s.age >= 21 && s.age <= 55 && level <= at("careful"),
    title: "Let’s just split it",
    text: (s) =>
      `${s.people.friend.name}’s work friends ordered the lobster. You had the soup. Somebody with a nice watch says, “Let’s just split it.” Your share is $160.`,
    answers: (s) => ({
      pay: {
        label: `Say “perfect” · ${price(s, 160)}`,
        run: () => {
          s.cash -= 160;
          cheer(s, -2);
          warm(s, "friend", 0, 2);
          note(
            s,
            "You paid $160 for soup. You had four bread rolls on principle.",
          );
        },
      },
      soup: {
        label: "Put $14 on the table for the soup",
        run: () => {
          s.cash -= 14;
          cheer(s, 4);
          warm(s, "friend", 3);
          note(
            s,
            `You counted out $14 in coins. Nobody spoke. ${s.people.friend.name} rang the next day to say it was the best thing they’d ever seen.`,
          );
        },
      },
      hide: {
        label: "Go to the bathroom until it’s over",
        run: () => {
          const paid = wins(s, "bathroom", 50);
          if (paid) warm(s, "friend", -4);
          else s.cash -= 185;
          note(
            s,
            paid
              ? `You stayed in there for eleven minutes. ${s.people.friend.name} had paid for you and wasn’t smiling.`
              : "You stayed in there for eleven minutes. They’d waited, and they’d ordered dessert. Your share was $185.",
          );
        },
      },
    }),
  },
  villa: {
    idle: true,
    odds: 0.5,
    yearly: 0.08,
    when: (s, level) =>
      s.age >= 26 &&
      s.age <= 60 &&
      level >= at("careful") &&
      level <= at("generous"),
    title: "Nine people, one villa",
    text: (s) =>
      `${s.people.friend.name} has richer friends than you now. They’ve booked a villa for the week and put you down for a sea view. It’s $3,200, “before the boat”.`,
    answers: (s) => ({
      go: {
        label: `Go · ${price(s, 3200)}`,
        run: () => {
          s.cash -= 3200;
          cheer(s, 10);
          warm(s, "friend", 2, 6);
          note(
            s,
            "You spent $3,200 on a week with a sea view and nodded along to a conversation about second kitchens. The swimming was free, and it was the best part.",
          );
        },
      },
      honest: {
        label: "Say you can’t afford it",
        run: () => {
          warm(s, "friend", 6);
          note(
            s,
            `You said the actual words. ${s.people.friend.name} came round the night before and the two of you ate chips on the kitchen floor.`,
          );
        },
      },
      lie: {
        label: "Say you have a work thing",
        run: () => {
          warm(s, "friend", -5);
          note(
            s,
            "You said you had a conference. They sent a photo of your empty chair with a hat on it. For a year people asked how the conference was.",
          );
        },
      },
    }),
  },
  paycut: {
    odds: 0.35,
    yearly: 0.05,
    when: (s) => working(s) && s.age >= 25 && s.age <= 61,
    open: (s) => {
      s.living!.cut = { until: s.age + 2 };
    },
    title: "Everyone is taking a cut",
    text: (s) =>
      "Your boss says everybody is taking a 15% pay cut for two years. By lunchtime it turns out that everybody is you and a man called Clive." +
      (s.dating ? ` ${s.people.peer.name} is asking how your day was.` : ""),
    answers: (s): Record<string, Answer> =>
      s.dating
        ? {
            tell: {
              label: `Tell ${s.people.peer.name}`,
              run: () => {
                warm(s, "peer", 5);
                note(
                  s,
                  `You told ${s.people.peer.name} about the pay cut before your coat was off. They got out a pen. You spent the evening cancelling things.`,
                );
              },
            },
            hide: {
              label: "Say it was fine",
              run: () => {
                s.living!.cut!.hidden = true;
                note(
                  s,
                  "You said it was fine. You put the letter inside a book nobody would ever open.",
                );
              },
            },
          }
        : {
            grumble: {
              label: "Go for a drink with Clive",
              run: () => {
                cheer(s, 3);
                note(
                  s,
                  "You and Clive went for a drink. Neither of you could afford the second one.",
                );
              },
            },
            swallow: {
              label: "Say thank you, for some reason",
              run: () => {
                cheer(s, -4);
                note(
                  s,
                  "You said thank you. You were on the bus before you heard yourself say it.",
                );
              },
            },
          },
  },
  parcels: {
    idle: true,
    odds: 0.5,
    yearly: 0.09,
    when: (s, level) =>
      s.dating &&
      level >= at("careful") &&
      ["together", "owned"].includes(currentHousing(s)),
    title: "Another lamp",
    text: (s) =>
      `The courier knows ${s.people.peer.name} by name. Today’s parcel is a lamp. You now have seven lamps and three rooms.`,
    answers: (s) => ({
      limit: {
        label: "Suggest a monthly limit · 60% it goes well",
        run: () => {
          const well = wins(s, "parcels", 60);
          s.cash -= well ? 300 : 1100;
          warm(s, "peer", well ? 4 : -7);
          note(
            s,
            well
              ? `${s.people.peer.name} agreed to a limit and set one for you as well. Your fishing magazines were mentioned.`
              : `${s.people.peer.name} heard “limit” and went very quiet. A larger lamp arrived on Thursday. It cost $1,100.`,
          );
        },
      },
      join: {
        label: `Buy something for yourself · ${price(s, 2000)}`,
        run: () => {
          s.cash -= 2000;
          cheer(s, 6);
          warm(s, "peer", 0, 4);
          note(
            s,
            "Between you it came to $2,000. You own a telescope and live under a street light.",
          );
        },
      },
      silent: {
        label: `Say nothing and find a bulb · ${price(s, 1200)}`,
        run: () => {
          s.cash -= 1200;
          cheer(s, -2);
          note(
            s,
            "You said nothing. The lamps came to $1,200 by the end of the year. The house can be seen from the ferry.",
          );
        },
      },
    }),
  },
  tab: {
    idle: true,
    odds: 0.6,
    yearly: 0.1,
    when: (s, level) => s.age >= 28 && level >= at("generous"),
    title: "You always get this",
    text: () =>
      "The bill arrives and six people start looking at the ceiling. You worked it out on the way here. You’ve paid for the last nine dinners.",
    answers: (s) => ({
      pay: {
        label: `Reach for your card · ${price(s, 1300)} a year`,
        run: () => {
          s.cash -= 1300;
          warm(s, "friend", -1, 5);
          note(
            s,
            "You reached for your card and everyone said “no, no” at a safe distance. It came to $1,300 over the year.",
          );
        },
      },
      wait: {
        label: "Look at the ceiling too",
        run: () => {
          cheer(s, 4);
          warm(s, "friend", 1, -2);
          note(
            s,
            "You looked at the ceiling for nineteen minutes. In the end a man called Piers paid, and he’s told everyone about it since.",
          );
        },
      },
      say: {
        label: "Tell them you’d like to be asked to dinner",
        run: () => {
          warm(s, "friend", 6);
          note(
            s,
            `You said you’d like to be invited somewhere. Two people stopped calling. ${s.people.friend.name} made you a very bad lasagne.`,
          );
        },
      },
    }),
  },
  trip: {
    idle: true,
    odds: 0.8,
    yearly: 0.25,
    when: (s, level) => !!kid(s, 8, 15) && level <= at("careful"),
    title: "The snow trip",
    text: (s) =>
      `${kid(s, 8, 15)!.name} put the letter about the school snow trip on the table and then said it was probably boring. It’s $780, due Friday.`,
    answers: (s) => {
      const { name } = kid(s, 8, 15)!;
      return {
        pay: {
          label: `Find the money · ${price(s, 780)}`,
          run: () => {
            s.cash -= 780;
            cheer(s, 5);
            later(s, "trip:paid", 9);
            note(
              s,
              `You paid the $780. ${name} came home with a sprained wrist and has never been so happy.`,
            );
          },
        },
        no: {
          label: "Say you can’t this year",
          run: () => {
            cheer(s, -6);
            later(s, "trip:no", 9);
            note(
              s,
              `You said you couldn’t this year. ${name} said, “I know, I already told them.” You did the washing-up for a long time.`,
            );
          },
        },
      };
    },
  },
  pony: {
    idle: true,
    odds: 0.8,
    yearly: 0.3,
    when: (s, level) => !!kid(s, 5, 14) && level >= at("lavish"),
    title: "Which house is the real one?",
    text: (s) =>
      `${kid(s, 5, 14)!.name} asked a school friend which of their houses was the real one. The friend has a flat. The friend’s mother has rung you.`,
    answers: (s) => {
      const { name } = kid(s, 5, 14)!;
      return {
        chores: {
          label: `Give ${name} chores and pocket money`,
          run: () => {
            cheer(s, 2);
            note(
              s,
              `${name} now empties the dishwasher for $4. In the first week they tried to pay the cleaner $2 to do it.`,
            );
          },
        },
        pony: {
          label: `Buy ${name} a pony to cheer them up · ${price(s, 9000)}`,
          run: () => {
            s.cash -= 9000;
            note(
              s,
              `You paid $9,000 for a pony called Dividend. ${name} is frightened of it. You go and see it on Sundays.`,
            );
          },
        },
      };
    },
  },
  heater: {
    odds: 0.7,
    yearly: 0.2,
    when: (s, level) => level === at("scrape") && s.age >= 22,
    title: "Shall I keep my coat on?",
    text: (s) =>
      `${s.people.friend.name} came round and can see their own breath. You haven’t had the heater on since May. It’s July.`,
    answers: (s) => ({
      heat: {
        label: `Put the heater on · ${price(s, 190)}`,
        run: () => {
          s.cash -= 190;
          warm(s, "friend", 0, 3);
          note(
            s,
            "You put the heater on and it smelled of burning dust. You both sat there admiring it. The bill was $190.",
          );
        },
      },
      cards: {
        label: "Hand out blankets and deal the cards",
        run: () => {
          cheer(s, 5);
          warm(s, "friend", 3, 4);
          note(
            s,
            `You played cards in blankets until midnight and lost four hundred matches to ${s.people.friend.name}.`,
          );
        },
      },
      broken: {
        label: "Say it’s broken",
        run: () => {
          warm(s, "friend", 1);
          cheer(s, -3);
          note(
            s,
            `You said it was broken. ${s.people.friend.name} came back on Saturday with a toolbox and couldn’t find anything wrong with it.`,
          );
        },
      },
    }),
  },
  gift: {
    idle: true,
    odds: 0.7,
    yearly: 0.2,
    when: (s, level) => level >= at("lavish"),
    title: "It’s too much",
    text: (s) =>
      `You gave ${s.people.friend.name} a watch for their birthday. They’ve brought it back in the bag. “I got you a mug,” they say. “It was a nice mug.”`,
    answers: (s) => ({
      mug: {
        label: "Take the watch back and find the mug",
        run: () => {
          cheer(s, 4);
          warm(s, "friend", 8, 4);
          note(
            s,
            "You found the mug at the back of a cupboard, behind six you’d never used. It’s the only one you drink from now.",
          );
        },
      },
      insist: {
        label: "Insist",
        run: () => {
          warm(s, "friend", -8, -4);
          note(
            s,
            `${s.people.friend.name} thanked you and put it in a drawer. They haven’t mentioned their birthday since.`,
          );
        },
      },
    }),
  },
  parents: {
    idle: true,
    odds: 0.5,
    yearly: 0.12,
    when: (s, level) =>
      level >= at("generous") &&
      s.age >= 28 &&
      !s.lineage &&
      familyParents(s).some((id) => s.people[id].lostAt > s.age + 1),
    title: "They won’t take it",
    text: (s) => {
      const id = familyParents(s).find((p) => s.people[p].lostAt > s.age + 1);
      return `${s.people[id ?? "mum"].name}’s kettle has been held together with tape since you were at school. You offered money. “What would I want with money?” they said, plugging in the kettle.`;
    },
    answers: (s) => {
      const id =
        familyParents(s).find((p) => s.people[p].lostAt > s.age + 1) ?? "mum";
      const parent = s.people[id];
      return {
        sneak: {
          label: `Pay their power bill without telling them · ${price(s, 1500)}`,
          run: () => {
            s.cash -= 1500;
            parent.closeness = clamp(parent.closeness + 8);
            note(
              s,
              `You paid $1,500 off the power bill. ${parent.name} rang the company to report the error and told you about it for an hour.`,
            );
          },
        },
        kettle: {
          label: "Turn up with a kettle · $60",
          run: () => {
            s.cash -= 60;
            parent.trust = clamp(parent.trust + 4);
            note(
              s,
              `You brought a kettle. ${parent.name} put it in the cupboard “for good”. The tape is still going.`,
            );
          },
        },
      };
    },
  },
  staff: {
    idle: true,
    odds: 0.9,
    yearly: 0.25,
    when: (_, level) => level >= at("extravagant"),
    title: "Mr Pell is leaving",
    text: () =>
      "The house manager has resigned. You haven’t opened a door since March, and you don’t know where the bins go. He’s willing to be talked round.",
    answers: (s) => ({
      pay: {
        label: `Double his pay · ${price(s, 60000)}`,
        run: () => {
          s.cash -= 60000;
          note(
            s,
            "Mr Pell stayed for $60,000. He’d already bought the boat. He’d like you to know that it’s a small one.",
          );
        },
      },
      learn: {
        label: "Learn where the bins go",
        run: () => {
          cheer(s, 6);
          note(
            s,
            "You put the bins out yourself on the wrong night for a month. The neighbours came out to watch. One of them clapped.",
          );
        },
      },
    }),
  },

  // Follow-ups. These wait for a cause and never arrive on their own.
  payslip: {
    odds: 1,
    yearly: 0.6,
    when: (s) => !!s.living!.cut?.hidden,
    title: "The book nobody would open",
    text: (s) =>
      s.dating
        ? `${s.people.peer.name} opened the book. The letter about your pay is on the table next to the last three card statements. The kettle is on.`
        : "You found the letter about your pay cut while packing up some books. There’s nobody left to hide it from.",
    answers: (s): Record<string, Answer> => {
      const clear = () => {
        delete s.living!.cut!.hidden;
      };
      if (!s.dating)
        return {
          bin: {
            label: "Put it in the bin",
            run: () => {
              clear();
              note(
                s,
                "You put the letter in the bin. Then you took it out and put it in the recycling.",
              );
            },
          },
        };
      const { name } = s.people.peer;
      return {
        sorry: {
          label: "Say you were embarrassed",
          run: () => {
            clear();
            warm(s, "peer", -6, 2);
            note(
              s,
              `You said you’d been embarrassed. ${name} said the money was nothing and the fourteen months of “fine” were something.`,
            );
          },
        },
        clive: {
          label: "Say it’s Clive’s letter",
          run: () => {
            clear();
            warm(s, "peer", -15, -8);
            note(
              s,
              `You said it was Clive’s. It has your name on it. ${name} read it out in your voice.`,
            );
          },
        },
      };
    },
  },
};
export const sceneId = (key: string, answer: string) =>
  `life:ev:${key}:${answer}`;
export function present(s: Life, key: string): Choice {
  const scene = scenes[key];
  return {
    title: scene.title,
    text: scene.text(s),
    options: Object.fromEntries(
      Object.entries(scene.answers(s)).map(([id, a]) => [
        sceneId(key, id),
        a.label,
      ]),
    ),
  };
}
// At most one a year, and each only once in a life.
export function nextScene(s: Life, pass?: Pass): Choice | null {
  if (!uninvited(s) || away(s) || s.dropout) return null;
  const level = rung(s.living!.last ?? "careful");
  for (const [key, scene] of Object.entries(scenes)) {
    if (pass && !!scene.idle !== (pass === "fresh")) continue;
    if (!scene.when(s, level) || !arises(s, key, scene.odds, scene.yearly))
      continue;
    s.living!.seen.push(key);
    scene.open?.(s);
    return present(s, key);
  }
  return null;
}
export function answerScene(s: Life, key: string, answer: string) {
  if (!Object.hasOwn(scenes, key) || !s.living!.seen.includes(key))
    return false;
  const answers = scenes[key].answers(s);
  if (!Object.hasOwn(answers, answer)) return false;
  answers[answer].run();
  return true;
}
// Things you put off.
export function dueYear(s: Life) {
  const l = s.living!;
  const now = l.due.filter((d) => d.age <= s.age);
  if (!now.length) return;
  l.due = l.due.filter((d) => d.age > s.age);
  for (const { key } of now) {
    if (key === "tooth") {
      s.cash -= 3100;
      cheer(s, -4);
      note(
        s,
        "The tooth you ignored took its revenge on a public holiday. The emergency dentist charged $3,100 and called it “character building”.",
      );
    } else if (key === "roof" && s.mortgage !== undefined) {
      s.cash -= 7600;
      note(
        s,
        "The roof couldn’t wait after all. Your share had grown to $7,600. The man from number six got his gargoyle.",
      );
    } else if (key.startsWith("trip:")) {
      const grown = children(s).find((c) => c.age >= 17 && c.age <= 24);
      if (!grown) continue;
      cheer(s, key === "trip:paid" ? 5 : -2);
      note(
        s,
        key === "trip:paid"
          ? `${grown.name} still has the lift pass from the school snow trip. It’s on their fridge.`
          : `${grown.name} went to the snow with their own money and sent you a photo. There was no message with it.`,
      );
    }
  }
}
