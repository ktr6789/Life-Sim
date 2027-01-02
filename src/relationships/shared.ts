import type { Choice, Life } from "../life";
import { rentNow } from "../lifestyle/wages";
export const contacts = ["mum", "dad", "friend", "peer"] as const;
export type Contact = (typeof contacts)[number];
export type Household = "both" | "mum" | "dad" | "random";

export function household(s: Life) {
  if (s.memories.includes("home:mum")) return "mum";
  if (s.memories.includes("home:dad")) return "dad";
  return "both";
}

export function familyParents(s: Life) {
  const home = household(s);
  return (["mum", "dad"] as const).filter(
    (id) => home === "both" || home === id,
  );
}
export function parentLabel(s: Life, id: "mum" | "dad") {
  if (s.lineage) return id === "mum" ? "Parent" : "Other parent";
  return id === "mum" ? "Mum" : "Dad";
}
export const livingCosts = {
  stay: 950,
  studio: 3000,
  share: 1900,
  temporary: 650,
  together: 1650,
};
export function city(s: Life) {
  if (s.memories.some((k) => k.startsWith("city:arrival:")))
    return "Wellington";
  return s.memories.includes("city:newcastle") ? "Newcastle" : "Sydney";
}
export function rentIn(
  s: Life,
  home: keyof typeof livingCosts,
  place: string = city(s),
) {
  if (s.living) return rentNow(place, home);
  if (place === "Wellington") {
    if (home === "studio") return 2600;
    if (home === "together") return 1450;
  }
  if (place === "Newcastle") {
    if (home === "studio") return 2250;
    if (home === "together") return 1250;
  }
  return livingCosts[home];
}
// Where anybody with fields of their own lives, unless they’ve kept a place in town.
export const farmhouse = "Farmhouse";
// Fourteen rooms, bought with money nobody asked about.
export const bigHouse = "Big house";
export function currentHousing(s: Life) {
  if (s.mortgage !== undefined) return "owned";
  if (s.home === bigHouse) return "big";
  if (s.home === farmhouse) return "farm";
  if (s.home === "Studio with " + s.people.peer.name) return "together";
  if (s.home === "Temporary room" || s.home === "Printworks squat")
    return "temporary";
  if (s.home === "Family home") return "stay";
  if (s.home === "Studio") return "studio";
  return "share";
}
// A partner you met abroad may have stayed there. The last thing the two of you decided is what counts.
export function faraway(s: Life) {
  if (!s.dating) return false;
  const last = s.abroad
    ?.filter((a) => a.love?.name === s.people.peer.name)
    .at(-1);
  return last?.love?.how === "far";
}
// Whether your partner lives where you do. A farmhouse has room for them once they’ve been asked.
export function sharesHome(s: Life) {
  if (faraway(s)) return false;
  if (currentHousing(s) !== "farm") return currentHousing(s) === "together";
  const l = s.land;
  return (
    s.dating &&
    !!l?.on &&
    (l.on.way === "married" ||
      s.memories.some((k) => k === "vows:quiet" || k === "vows:hall") ||
      l.deeds.some(
        (d) =>
          d.key === "both in" &&
          d.name === s.people.peer.name &&
          d.age >= l.on!.from,
      ))
  );
}
type Person = { name: string; closeness: number; trust: number };
type Parent = Person & { strict: boolean; lostAt: number };
export type People = { mum: Parent; dad: Parent; friend: Person; peer: Person };
export const clamp = (n: number) => Math.min(100, Math.max(0, n));

// A choice saved before energy checks existed can still cost more than is left.
export function spendEnergy(s: Life, cost: number) {
  s.energy = Math.max(0, s.energy - cost);
}

// Hides an option you're too tired for and says why.
export function withinEnergy(
  s: Life,
  choice: Choice,
  id: string,
  cost: number,
  task: string,
): Choice {
  if (s.energy >= cost) return choice;
  const options = { ...choice.options };
  delete options[id];
  return {
    ...choice,
    text: `${choice.text} ${task} takes ${cost} energy. You have ${s.energy} left.`,
    options,
  };
}

export function createPeople(seed: number): People {
  const parent = (name: string, strict: boolean, lostAt: number): Parent => ({
    name,
    strict,
    lostAt,
    trust: 60,
    closeness: 65,
  });
  return {
    mum: parent(
      ["Priya", "Grace", "Nadia"][seed % 3],
      seed % 2 === 0,
      57 + (seed % 8),
    ),
    dad: parent(
      ["Dev", "James", "Omar"][Math.floor(seed / 3) % 3],
      seed % 2 !== 0,
      50 + (seed % 7),
    ),
    friend: {
      name: ["Maya", "Leo", "Riley"][seed % 3],
      trust: 60,
      closeness: 50,
    },
    peer: {
      name: ["Alex", "Sam", "Jamie"][Math.floor(seed / 3) % 3],
      trust: 40,
      closeness: 20,
    },
  };
}

export function known(s: Life, id: Contact) {
  if (id === "friend") return s.age >= 5;
  // A partner who died stays in the story and out of your contacts.
  if (id === "peer")
    return s.age >= 19 && !s.memories.some((k) => k.startsWith("peer:lost:"));
  return familyParents(s).includes(id);
}
export const money = (n: number) =>
  (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-AU");
