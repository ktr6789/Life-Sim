import type { Choice, Life } from "./life";
import { clamp, money, spendEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

const joy = 6;
const lesson = 3;
const bonus = 500;
const signature = 3;

// Saved in memories as menu:<dish>:<age>, then menu:book after the third dish.
type Dish = {
  id: string;
  name: string;
  from?: string;
  ready?: (s: Life) => boolean;
  served: string;
  after: (s: Life) => string;
};
const learnt = (what: string) => (s: Life) =>
  s.memories.includes("mum:" + what) || s.memories.includes("dad:" + what);
const teacher = (s: Life) => (s.memories.includes("mum:cook") ? "mum" : "dad");

const dishes: Dish[] = [
  {
    id: "dumplings",
    name: "Family dumplings",
    from: "from your kitchen lessons",
    ready: learnt("cook"),
    served:
      "You put your family’s dumplings on the menu. The first tray split and the staff ate the evidence.",
    after: (s) => {
      const id = teacher(s);
      const { lostAt } = s.people[id];
      return s.age < lostAt
        ? `Your ${id} came in, ordered the dumplings and sent one back for being too neat.`
        : `A customer asked who taught you the dumplings. You told them about your ${id} and forgot about the queue.`;
    },
  },
  {
    id: "slice",
    name: "Lemon slice",
    from: "from the family recipe tin",
    ready: learnt("recipe"),
    served:
      "You baked the lemon slice from the recipe tin. The card says “until golden”, so you guessed.",
    after: () =>
      "Somebody proposed over your lemon slice. The answer was yes, and could they have another piece.",
  },
  {
    id: "toastie",
    name: "The school fair toastie",
    from: "from the stall you ran",
    ready: (s) => s.memories.includes("fairFood"),
    served:
      "You brought back the toastie from the school fair. You still burn the first one for luck.",
    after: (s) =>
      `${s.people.friend.name} ordered the school fair toastie and asked for the 2 p.m. discount. There was never a 2 p.m. discount.`,
  },
  {
    id: "curry",
    name: "Share-house curry",
    from: "from your washing-up deal",
    ready: (s) => s.memories.includes("friend:supper"),
    served:
      "You put the share-house curry on for winter. It’s served in a mug, for accuracy.",
    after: (s) =>
      `${s.people.friend.name} tried the share-house curry and washed up their own mug before they left.`,
  },
  {
    id: "soup",
    name: "Soup with no name",
    served:
      "You chalked up “Soup” and left the rest blank. People started guessing what was in it.",
    after: () =>
      "The regulars held a vote and named your soup Gary. Gary sells out on Tuesdays.",
  },
  {
    id: "toast",
    name: "Burnt toast ice cream",
    served:
      "You churned burnt toast into ice cream. Half the staff loved it and the other half asked if you were all right.",
    after: () =>
      "A child finished a whole bowl of burnt toast ice cream and asked for the recipe. It’s mostly mistakes.",
  },
  {
    id: "pie",
    name: "Yesterday pie",
    served:
      "You made a pie from whatever was left at closing. The sign says “Yesterday pie. Ask us tomorrow.”",
    after: () =>
      "A truck driver now plans the whole route around Yesterday pie. You keep a corner piece back on Thursdays.",
  },
];
function cooked(s: Life) {
  return s.memories.flatMap((key) => {
    const [prefix, id, age] = key.split(":");
    const dish = dishes.find((d) => d.id === id);
    return prefix === "menu" && dish && age ? [{ dish, age: Number(age) }] : [];
  });
}
const cafe = (s: Life) => s.track === "food" && s.rank >= 1 && canSchedule(s);

export function menuOffer(s: Life): Choice | null {
  const past = cooked(s);
  if (!cafe(s) || s.energy < 20 || past.length >= signature) return null;
  const options: Record<string, string> = {};
  for (const dish of dishes
    .filter((d) => !past.some((p) => p.dish === d) && (!d.ready || d.ready(s)))
    .slice(0, 3))
    options["menu:" + dish.id] =
      dish.name + (dish.from ? " · " + dish.from : "");
  options["menu:later"] = "Leave the board as it is";
  return {
    title: "A gap on the specials board",
    text:
      `The café has room for a dish of yours. Testing it takes 20 energy and lifts your mood by ${joy}. ` +
      (s.age + 1 < retirementAge
        ? `If you still work here next birthday, you gain ${lesson} skills from what sold. `
        : "You retire before the reviews come in. ") +
      `Try one a year. After ${signature}, the café prints a recipe booklet and pays you ${money(bonus)}. ` +
      `So far you have added ${past.length}.`,
    options,
  };
}
export function addDish(s: Life, id: string) {
  if (id === "menu:later") return true;
  if (!Object.hasOwn(menuOffer(s)?.options ?? {}, id)) return false;
  const dish = dishes.find((d) => "menu:" + d.id === id);
  if (!dish || s.used.includes("menu")) return false;
  spendEnergy(s, 20);
  s.mood = clamp(s.mood + joy);
  s.used.push("menu");
  s.memories.push(id + ":" + s.age);
  s.log.push({ age: s.age, text: dish.served });
  if (cooked(s).length === signature) {
    s.cash += bonus;
    s.memories.push("menu:book");
    s.log.push({
      age: s.age,
      text: `The café printed your three dishes in a recipe booklet and paid you ${money(bonus)}. There’s a gravy stain on page two of every copy.`,
    });
  }
  return true;
}
// Runs once each birthday, before pay reviews.
export function menuYear(s: Life) {
  const last = cooked(s).find((c) => c.age === s.age - 1);
  if (!last || !cafe(s)) return;
  s.skill = clamp(s.skill + lesson);
  s.log.push({ age: s.age, text: last.dish.after(s) });
}
export function menuStories(s: Life) {
  const past = cooked(s);
  if (!past.length) return [];
  const names = past.map((c) => c.dish.name);
  return [
    "Your dishes at the café · " + names.join(", ") + ".",
    ...(s.memories.includes("menu:book")
      ? ["The café printed them in a recipe booklet."]
      : []),
  ];
}
