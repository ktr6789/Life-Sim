import { inheritHouse } from "./birthright/state";
import type { Life, start } from "./life";
import { inheritCrime } from "./crime";
import { careers } from "./careers";
import { beneficiaryId } from "./laterLife";
import { lateShare, lateWidowed } from "./lateLife";
import { homePension } from "./homeLife";
import { coParent } from "./relationships/connections";
import { changeHome } from "./neighbours";
import { inheritName } from "./politics";
import { heirTrack, inheritUpbringing } from "./raising";
import { genderOf } from "./persona/gender";
import { mixStories } from "./storyMix";
import { localPay } from "./relocation";
import { retirementAge } from "./retirementWork";
import { children } from "./relationships/parenting";
import { grandchild } from "./relationships/grandchildren";
import { city, money } from "./relationships/shared";

export type Lineage = {
  generation: number;
  entry: number;
  inheritance: number;
  memory: string;
};
export function validLineage(s: Life) {
  const l = s.lineage;
  return (
    l === undefined ||
    (!!l &&
      Number.isSafeInteger(l.generation) &&
      l.generation >= 2 &&
      Number.isInteger(l.entry) &&
      l.entry >= 18 &&
      l.entry <= s.age &&
      Number.isSafeInteger(l.inheritance) &&
      l.inheritance >= 0 &&
      typeof l.memory === "string")
  );
}
export function successor(s: Life) {
  if (s.age !== s.end) return null;
  const bequest = beneficiaryId(s);
  const adults = children(s).filter((c) => c.age >= 18);
  const child =
    adults.find((c) => "will:" + c.id === bequest) ??
    adults.find((c) => lateShare(s, bequest, c.id)) ??
    adults[0];
  if (!child) return null;
  const inheritance =
    bequest === "will:" + child.id
      ? Math.max(0, s.cash)
      : lateShare(s, bequest, child.id);
  return { ...child, inheritance };
}
export function continueChild(parent: Life, create: typeof start): Life {
  const child = successor(parent);
  if (!child) return parent;
  const seed = (Math.imul(parent.seed, 1664525) + 1013904223) >>> 0;
  const s = create(seed, child.name, 18, child.solo ? "mum" : "both");
  s.age = child.age;
  mixStories(s, parent.missing);
  const other = children(parent).find((c) => c.id !== child.id && c.age >= 0);
  if (other)
    s.sibling = {
      name: other.name,
      kind: other.age > child.age ? "older" : "younger",
      gap: other.age - child.age,
      bond: 50,
      rift: false,
      creative: other.field === "radio",
      field: other.field,
    };
  s.end = Math.max(s.end, s.age + 5);
  s.choice = null;
  s.memories = child.solo ? ["home:mum"] : [];
  if (city(parent) === "Newcastle") s.memories.push("city:newcastle");
  if (city(parent) === "Wellington")
    s.memories.push("city:arrival:" + s.age, "city:visit");
  // Their own child comes with them. The co-parent takes the partner slot.
  const own = grandchild(parent, child.id);
  if (own)
    s.memories.push(
      "child:arrival:" + (s.age - own.age),
      "child:name:" + own.name,
    );
  s.home = "Studio";
  changeHome(s);
  s.track = heirTrack(parent, child.id) ?? child.field;
  s.rank = Math.min(2, Math.floor((child.age - 18) / 10));
  const [role, pay] = careers[s.track][s.rank];
  s.job = s.age >= retirementAge ? "Retired" : role;
  s.pay = s.age >= retirementAge ? homePension(s) : localPay(s, pay);
  s.skill = Math.min(
    90,
    10 + s.rank * 20 + 3 * (child.stories + child.projects),
  );
  s.cash += child.inheritance;
  s.nsfw = parent.nsfw;
  if (parent.frank) s.frank = true;
  if (parent.pace) s.pace = parent.pace;
  if (parent.sandbox) s.sandbox = { promotion: "normal" };
  // Keep the two original contact slots. Descendant screens use neutral labels.
  s.people.mum.name = parent.name;
  s.people.mum.lostAt = s.age;
  if (!child.solo) {
    s.people.dad.name = coParent(parent).name;
    s.people.dad.lostAt =
      lateWidowed(parent) ||
      parent.homeLife?.seen.includes("widowed:" + coParent(parent).name)
        ? s.age
        : s.age + 2 + (seed % 7);
  }
  const memory =
    child.stories > child.projects
      ? "You still remember the stories " + parent.name + " told you."
      : child.projects
        ? "You kept the things you made with " + parent.name + "."
        : "You kept a favourite photo of " + parent.name + ".";
  // Everybody stays who they were.
  s.gender = genderOf(parent, child.name);
  s.genders = Object.fromEntries(
    [
      parent.name,
      child.solo ? undefined : coParent(parent).name,
      other?.name,
      own?.name,
    ]
      .filter((n): n is string => !!n && (n !== parent.name || !!parent.gender))
      .map((n) => [n, genderOf(parent, n)]),
  );
  s.lineage = {
    generation: (parent.lineage?.generation ?? 1) + 1,
    entry: s.age,
    inheritance: child.inheritance,
    memory,
  };
  inheritName(parent, s);
  s.log = [
    { age: 18, text: "You chose " + child.path + "." },
    {
      age: s.age,
      text:
        "Your parent " + parent.name + " died at " + parent.age + ". " + memory,
    },
    {
      age: s.age,
      text:
        "You live in " +
        city(s) +
        " and " +
        (s.age >= retirementAge ? "are retired" : "work as a " + role) +
        ". " +
        (child.inheritance
          ? "You inherited " + money(child.inheritance) + " in savings."
          : "You received no savings under the will."),
    },
    ...(own
      ? [
          {
            age: s.age,
            text: `You and ${s.people.peer.name} live apart and are raising ${own.name} together. ${own.name} is ${own.age}.`,
          },
        ]
      : []),
  ];
  inheritCrime(parent, s, child.id);
  inheritUpbringing(parent, s, child.id);
  return inheritHouse(parent, s, beneficiaryId(parent));
}
