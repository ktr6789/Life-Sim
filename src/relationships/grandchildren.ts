import { away } from "../crime/state";
import type { Choice, Life } from "../life";
import { childInfo, children, type ChildId } from "./parenting";
import { clamp, money } from "./shared";
import { barred } from "../raising/state";

const tin = 1000;
const names = ["Juno", "Theo", "Pip", "Esme"];
const lastChance = 40;

// Memories use grand:<child>:<fact>, with the player's age at the birth in the first.
const born = (id: ChildId) => "grand:" + id + ":born:";
const did = (s: Life, id: ChildId, fact: string) =>
  s.memories.includes("grand:" + id + ":" + fact);
const index = (id: ChildId) => (id === "second" ? 1 : 0);

// Three in four children become parents, between 28 and 33.
function parentAt(s: Life, id: ChildId) {
  if (((s.seed >>> 2) + index(id)) % 4 === 3) return null;
  return 28 + ((s.seed + index(id) * 3) % 6);
}
export function grandchild(s: Life, id: ChildId) {
  const key = s.memories.find((k) => k.startsWith(born(id)));
  const parent = childInfo(s, id);
  if (!key || !parent) return null;
  const age = s.age - Number(key.slice(born(id).length));
  if (!Number.isInteger(age) || age < 0 || age > parent.age) return null;
  return {
    id,
    parent: parent.name,
    name: names[((s.seed >>> 4) + index(id)) % names.length],
    age,
  };
}
export function grandchildren(s: Life) {
  return [grandchild(s, "child"), grandchild(s, "second")].filter(
    (g) => g !== null,
  );
}

type Activity = {
  id: string;
  label: string;
  ready?: (s: Life) => boolean;
  story: (name: string, parent: string) => string;
};
const learnt = (what: string) => (s: Life) =>
  s.memories.includes("mum:" + what) || s.memories.includes("dad:" + what);
const stages: { until: number; activities: Activity[] }[] = [
  {
    until: 5,
    activities: [
      {
        id: "stories",
        label: "Read a bedtime story",
        story: (name, parent) =>
          `You read ${name} the same picture book four times. ${parent} listened from the hallway and mouthed the ending.`,
      },
      {
        id: "build",
        label: "Visit the ducks",
        story: (name) =>
          `${name} gave every duck at the pond a name. All of them were called Susan.`,
      },
    ],
  },
  {
    until: 13,
    activities: [
      {
        id: "stories",
        label: "Tell a story about their parent",
        story: (name, parent) =>
          `You told ${name} what ${parent} was like at that age. ${name} made you write it down as evidence.`,
      },
      {
        id: "build",
        label: "Plant a lemon tree",
        story: (name) =>
          `You and ${name} planted a lemon tree. ${name} measured it before dinner, just in case.`,
      },
      {
        id: "dumplings",
        label: "Teach the family dumplings",
        ready: learnt("cook"),
        story: (name) =>
          `You showed ${name} how to pinch the dumplings shut, the way you were taught. You ate the broken ones over the sink.`,
      },
      {
        id: "boats",
        label: "Race paper boats",
        ready: learnt("boats"),
        story: (name) =>
          `You folded two paper boats and raced ${name} down the gutter. You had waited years to be the one who demanded a photo finish.`,
      },
    ],
  },
  {
    until: 18,
    activities: [
      {
        id: "stories",
        label: "Be interviewed for history class",
        story: (name) =>
          `${name} interviewed you for a history assignment. Your first phone counted as an artefact.`,
      },
      {
        id: "build",
        label: "Let them teach you a game",
        story: (name) =>
          `${name} taught you a game with eleven kinds of card. You won once and still don’t know how.`,
      },
    ],
  },
  {
    until: Infinity,
    activities: [
      {
        id: "stories",
        label: "Meet for lunch",
        story: (name) =>
          `${name} took you to lunch and reached the bill first. You argued about it all the way to the bus stop.`,
      },
      {
        id: "build",
        label: "Help paint their first flat",
        story: (name) =>
          `You and ${name} painted a kitchen yellow. The ceiling was an accident, but it stayed.`,
      },
    ],
  },
];
function activities(s: Life, age: number) {
  return stages
    .find((stage) => age < stage.until)!
    .activities.filter((a) => !a.ready || a.ready(s));
}
const canMind = (s: Life, id: ChildId, age: number) =>
  age >= 1 && age < 5 && !did(s, id, "fridays");
const canSave = (s: Life, id: ChildId, age: number) =>
  age < 18 && s.cash >= tin && !did(s, id, "tin");

export function grandchildActions(s: Life, id: ChildId) {
  const g = grandchild(s, id);
  const options: Record<string, string> = {};
  if (!g || s.choice || s.age >= s.end || barred(s, id)) return options;
  if (
    (s.energy >= 20 && !s.used.includes("visited:" + id)) ||
    canSave(s, id, g.age)
  )
    options["grand:" + id] = "Visit " + g.name;
  return options;
}
export function grandchildPlan(s: Life, id: ChildId): Choice | null {
  const g = grandchild(s, id);
  if (!g || !grandchildActions(s, id)["grand:" + id]) return null;
  const options: Record<string, string> = {};
  const prefix = "grand:" + id + ":";
  const free = s.energy >= 20 && !s.used.includes("visited:" + id);
  let text = `${g.name} is ${g.age ? "aged " + g.age : "a newborn"}.`;
  if (free) {
    text += " Spend one afternoon together each year for 20 energy.";
    for (const a of activities(s, g.age)) options[prefix + a.id] = a.label;
    if (canMind(s, id, g.age)) {
      options[prefix + "fridays"] = "Look after them on Fridays · 40 energy";
      if (s.energy < 40) delete options[prefix + "fridays"];
      text += ` ${g.parent} is going back to work and asks if you could take Fridays this year. It’s fine to say no.`;
      if (s.energy < 40) text += " Fridays take 40 energy.";
    }
  }
  if (canSave(s, id, g.age)) {
    options[prefix + "tin"] = "Start a savings tin · " + money(tin);
    text += ` You can put ${money(tin)} aside once for ${g.name} to open at 18.`;
  }
  options["grand:later"] = "Decide later";
  return { title: "An afternoon with " + g.name, text, options };
}
export function visitGrandchild(s: Life, command: string) {
  if (command === "grand:later") return true;
  const [, id, act] = command.split(":") as [string, ChildId, string];
  if (id !== "child" && id !== "second") return false;
  const g = grandchild(s, id);
  if (!g || !Object.hasOwn(grandchildPlan(s, id)?.options ?? {}, command))
    return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (!s.memories.includes(command)) s.memories.push(command);
  if (act === "tin") {
    s.cash -= tin;
    note(
      `You put ${money(tin)} in a biscuit tin for ${g.name} and wrote “Not biscuits” on the lid.`,
    );
    return true;
  }
  s.used.push("visited:" + id);
  if (act === "fridays") {
    s.energy -= 40;
    s.mood = clamp(s.mood + 10);
    note(
      `You looked after ${g.name} every Friday. By spring ${g.name} was waiting at the window with both shoes on the wrong feet.`,
    );
    return true;
  }
  s.energy -= 20;
  s.mood = clamp(s.mood + 5);
  note(
    activities(s, g.age)
      .find((a) => a.id === act)!
      .story(g.name, g.parent),
  );
  return true;
}

// Called once each birthday, after ages change.
export function grandchildYear(s: Life) {
  for (const child of children(s)) {
    const due = parentAt(s, child.id);
    if (
      due !== null &&
      child.age >= due &&
      child.age <= lastChance &&
      !s.memories.some((k) => k.startsWith(born(child.id)))
    )
      s.memories.push(born(child.id) + s.age);
  }
  const text = grandchildNews(s);
  if (text) s.log.push({ age: s.age, text });
}
export function grandchildNews(s: Life) {
  return grandchildren(s)
    .map((g) => {
      if (g.age === 0)
        return away(s)
          ? `${g.parent} had a baby called ${g.name}. You heard about it three weeks later.`
          : `${g.parent} called before sunrise. You have a grandchild. ${g.name} already has a firm grip. Visit them in People.`;
      if (g.age === 6 && did(s, g.id, "fridays"))
        return `${g.name}’s class drew the days of the week. For Friday, ${g.name} drew you.`;
      if (g.age === 18 && did(s, g.id, "tin"))
        return `${g.name} turned 18 and opened the biscuit tin. It paid for a second-hand guitar and a train ticket to come and play it for you.`;
      return "";
    })
    .filter(Boolean)
    .join(" ");
}
export function grandchildStories(s: Life) {
  return grandchildren(s).map((g) => {
    const memories = [];
    if (did(s, g.id, "fridays"))
      memories.push("You looked after them on Fridays.");
    if (did(s, g.id, "dumplings"))
      memories.push("You taught them the family dumplings.");
    if (did(s, g.id, "boats"))
      memories.push("You passed on the paper boat races.");
    if (did(s, g.id, "tin"))
      memories.push(
        g.age >= 18
          ? "Your savings tin bought their first guitar."
          : "You started a savings tin for them.",
      );
    if (did(s, g.id, "stories") || did(s, g.id, "build"))
      memories.push("You spent afternoons together.");
    return {
      id: "grand:" + g.id,
      title: "Grandchild · " + g.name,
      detail: `${g.name} was born to ${g.parent} when you were ${s.age - g.age}.`,
      memories,
    };
  });
}
