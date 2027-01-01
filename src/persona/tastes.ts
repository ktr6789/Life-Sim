import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import {
  clamp,
  contacts,
  faraway,
  known,
  money,
  type Contact,
} from "../relationships/shared";
import { count } from "./gender";

// Things people turn out to love or can’t stand, and what you’d wrap up if you wanted to say so.
const things = {
  jigsaws: ["jigsaws", "a jigsaw of a harbour at night"],
  brass: ["brass bands", "a record of brass band marches"],
  liquorice: ["liquorice", "a tin of very strong liquorice"],
  cacti: ["cacti", "a cactus the shape of a thumb"],
  maps: ["old maps", "a map of a town that was never built"],
  tea: ["smoky tea", "a tin of tea that smells like a bonfire"],
  candles: ["scented candles", "a candle called Wet Library"],
  puzzles: ["crosswords", "a book of 400 crosswords"],
  socks: ["loud socks", "socks with lobsters on"],
  cheese: ["blue cheese", "a blue cheese in its own little box"],
  ghosts: ["ghost stories", "a book of ghost stories set in lifts"],
  trains: ["trains", "a signed photo of a train"],
  glitter: ["glitter", "a glitter kit"],
  birds: ["birdsong", "a clock with a different bird for every hour"],
  kazoo: ["the kazoo", "a brass kazoo"],
  pickles: ["pickles", "a jar of pickles the size of a bucket"],
  rain: ["rainy days", "a yellow umbrella"],
  magic: ["card tricks", "a pack of marked cards"],
  garden: ["gardening", "a bag of bulbs with no label"],
  quiz: ["quizzes", "a quiz machine the size of a shoebox"],
  chilli: ["very hot chilli", "a sauce with a warning on it"],
  clay: ["pottery", "a mug with somebody’s thumbprint in it"],
  space: ["the night sky", "a lamp that looks like the moon"],
  hats: ["hats", "a hat with a small feather"],
} as const;
type Thing = keyof typeof things;
const all = Object.keys(things) as Thing[];
const quirks = [
  "Reads the last page first.",
  "Waves at trains.",
  "Hums while deciding what to order.",
  "Names every car.",
  "Can’t pass a dog without stopping.",
  "Always early, and always surprised about it.",
  "Writes lists, then loses them.",
  "Claps when the plane lands.",
  "Keeps every ticket stub.",
  "Sings the wrong words with confidence.",
  "Falls asleep in the first ten minutes of any film.",
  "Talks to plants, politely.",
  "Won’t step on the cracks.",
  "Knows the capital of everywhere.",
  "Carries a spare spoon.",
  "Laughs before the end of the joke.",
];
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
export type Tastes = Record<string, Thing[]>;

// Three things they like and two they don’t. The same person always has the same five.
export function tastesOf(s: Life, name: string) {
  let n = count(name + "·" + s.seed);
  const left = [...all];
  const five = Array.from({ length: 5 }, () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return left.splice(Math.floor((n / 2 ** 32) * left.length), 1)[0];
  });
  return { likes: five.slice(0, 3), dislikes: five.slice(3) };
}
export const quirkOf = (s: Life, name: string) =>
  quirks[count(s.seed + name) % quirks.length];
export function birthdayOf(s: Life, name: string) {
  const n = count(name + "/" + s.seed);
  return 1 + (Math.floor(n / 12) % 28) + " " + months[n % 12];
}
export const thing = (id: Thing) => things[id][0];
// What you’ve found out so far. Family start with one each way.
export function found(s: Life, name: string, close = false) {
  const { likes, dislikes } = tastesOf(s, name);
  const learnt = s.tastes?.[name] ?? [];
  const sure = (id: Thing, i: number) =>
    learnt.includes(id) || (close && i === 0);
  return {
    likes: likes.filter(sure),
    dislikes: dislikes.filter(sure),
    left: [...likes, ...dislikes].filter(
      (id) =>
        !learnt.includes(id) &&
        !(close && (id === likes[0] || id === dislikes[0])),
    ).length,
  };
}
export const family = (id: Contact) => id === "mum" || id === "dad";
function learn(s: Life, name: string, id?: Thing) {
  const { likes, dislikes } = tastesOf(s, name);
  // You find out a like, then a dislike, and so on.
  const order = [likes[0], dislikes[0], likes[1], dislikes[1], likes[2]];
  const have = s.tastes?.[name] ?? [];
  const next = id ?? order.find((x) => !have.includes(x));
  if (!next || have.includes(next) || !order.includes(next)) return;
  s.tastes = { ...s.tastes, [name]: [...have, next] };
}
// Time together is how you find things out.
export function timeTogether(s: Life, id: Contact) {
  learn(s, s.people[id].name);
}

const price = 30;
const effort = 10;
const here = (s: Life, id: Contact) =>
  known(s, id) &&
  !away(s) &&
  !(id === "peer" && faraway(s)) &&
  !((id === "mum" || id === "dad") && s.age >= s.people[id].lostAt);
export function giftOption(s: Life, id: Contact): Record<string, string> {
  if (
    s.age < 12 ||
    s.age >= s.end ||
    s.cash < price ||
    s.energy < effort ||
    s.used.includes("gift:" + id) ||
    !here(s, id)
  )
    return {};
  return {
    ["gift:" + id]: `Give a present (${money(price)}, ${effort} energy)`,
  };
}
// One they’d love, one they’d hate and two they could take or leave, in an order that gives nothing away.
function shelf(s: Life, name: string) {
  const { likes, dislikes } = tastesOf(s, name);
  const n = count(name + s.age + s.seed);
  const rest = all.filter((x) => !likes.includes(x) && !dislikes.includes(x));
  const four = [
    likes[n % 3],
    dislikes[Math.floor(n / 3) % 2],
    rest[n % rest.length],
    rest[(n + 7) % rest.length],
  ];
  return four.sort((a, b) => count(a + n) - count(b + n));
}
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
export function giftPlan(s: Life, id: Contact): Choice {
  const { name } = s.people[id];
  const { likes, dislikes } = found(s, name, family(id));
  const list = (ids: Thing[]) => ids.map(thing).join(" and ");
  return {
    title: "A present for " + name,
    text:
      [
        likes.length ? `${name} likes ${list(likes)}.` : "",
        dislikes.length ? `${name} can’t stand ${list(dislikes)}.` : "",
      ]
        .filter(Boolean)
        .join(" ") || `You don’t know what ${name} likes yet. Have a guess.`,
    options: {
      ...Object.fromEntries(
        shelf(s, name).map((x) => [`gift:${id}:${x}`, capital(things[x][1])]),
      ),
      "gift:back": "Not today",
    },
  };
}
export function giftAction(s: Life, command: string) {
  if (command === "gift:back") return true;
  const [, who, what] = command.split(":");
  const id = contacts.find((c) => c === who);
  if (!id || !giftOption(s, id)["gift:" + id]) return false;
  if (!what) {
    s.choice = giftPlan(s, id);
    return true;
  }
  const person = s.people[id];
  if (!shelf(s, person.name).includes(what as Thing)) return false;
  const item = what as Thing;
  const { likes, dislikes } = tastesOf(s, person.name);
  const gift = things[item][1];
  s.cash -= price;
  s.energy -= effort;
  s.used.push("gift:" + id);
  const n = s.seed + s.age;
  let text: string;
  if (likes.includes(item)) {
    person.closeness = clamp(person.closeness + 12);
    person.trust = clamp(person.trust + 3);
    text = [
      `You gave ${person.name} ${gift}. ${person.name} went quiet, and then wouldn’t put it down.`,
      `You gave ${person.name} ${gift}. “How did you know?” You’d been listening.`,
      `You gave ${person.name} ${gift}. It was shown to the postman before lunch.`,
    ][n % 3];
  } else if (dislikes.includes(item)) {
    person.closeness = clamp(person.closeness - 4);
    text = [
      `You gave ${person.name} ${gift}. “Oh,” said ${person.name}. “You shouldn’t have.”`,
      `You gave ${person.name} ${gift}. You found it in a charity shop window on Thursday.`,
      `You gave ${person.name} ${gift}. ${person.name} held it a little way away.`,
    ][n % 3];
  } else {
    person.closeness = clamp(person.closeness + 4);
    text = [
      `You gave ${person.name} ${gift}. It went on a shelf, near the front.`,
      `You gave ${person.name} ${gift}. ${person.name} said it was very you.`,
      `You gave ${person.name} ${gift}. ${person.name} kept the ribbon.`,
    ][n % 3];
  }
  learn(s, person.name, item);
  s.log.push({ age: s.age, text });
  return true;
}
export function validTastes(s: Life) {
  const t = s.tastes;
  return (
    t === undefined ||
    (!!t &&
      typeof t === "object" &&
      !Array.isArray(t) &&
      Object.values(t).every(
        (ids) =>
          Array.isArray(ids) &&
          ids.length <= 5 &&
          new Set(ids).size === ids.length &&
          ids.every(
            (id) => typeof id === "string" && Object.hasOwn(things, id),
          ),
      ))
  );
}
