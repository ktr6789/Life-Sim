import type { Choice, Life } from "./life";
import { clamp, currentHousing, money } from "./relationships/shared";
import { childInfo } from "./relationships/parenting";
import { answerPaws, prefix } from "./paws/events";
export { pawsBirthday } from "./paws/events";
export type { Paws } from "./paws/state";
import { chance, validPaws } from "./paws/state";
import { dogSchool, catSchool, outings } from "./paws/outings";
import { pawsStories } from "./paws/story";

const species = {
  cat: {
    fee: 120,
    monthly: 80,
    years: 14,
    names: ["Miso", "Cricket", "Fig", "Smudge"],
    spare: ["Tuppence", "Dumpling", "Tinsel", "Noodle"],
  },
  dog: {
    fee: 220,
    monthly: 140,
    years: 11,
    names: ["Pippin", "Rocket", "Scout", "Olive"],
    spare: ["Waffle", "Nettle", "Bosun", "Crumpet"],
  },
};
export type Kind = keyof typeof species;
// Where they went, when it wasn’t a new home you chose for them.
const exits = ["ex", "lost", "court", "owner"] as const;
export type Left = (typeof exits)[number];

// One adoption per birthday makes the arrival age a stable ID within this life.
export type Pet = {
  kind: Kind;
  arrival: number;
  lastYear: number;
  rehomed?: number;
  visits: number;
  familyDay: boolean;
  // Only when an earlier pet already had the usual name.
  name?: string;
  // How much of a pair you are, from 0 to 100.
  bond?: number;
  // Classes you’ve taken together.
  taught?: number;
  // Already old when you met.
  old?: true;
  left?: Left;
};
const classes = 3,
  classFee = 120,
  start = 30;
export const bondOf = (pet: Pet) =>
  pet.bond ?? Math.min(90, start + pet.visits * 8);

const spares: string[] = Object.values(species).flatMap((k) => k.spare);
const within = (n: unknown, most: number) =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) <= most;
export function validPets(s: Life) {
  if (s.pets === undefined) return s.paws === undefined;
  if (!Array.isArray(s.pets) || s.pets.length > s.age) return false;
  let previous = 17;
  for (const pet of s.pets) {
    if (
      !pet ||
      (pet.kind !== "cat" && pet.kind !== "dog") ||
      !Number.isInteger(pet.arrival) ||
      pet.arrival < 18 ||
      pet.arrival <= previous ||
      pet.arrival > s.age ||
      !Number.isInteger(pet.lastYear) ||
      // An operation can go either way, so a life with a vet in it allows more.
      pet.lastYear <
        pet.arrival + (pet.old || s.paws ? 1 : species[pet.kind].years) ||
      pet.lastYear > pet.arrival + species[pet.kind].years + (s.paws ? 5 : 3) ||
      !Number.isInteger(pet.visits) ||
      pet.visits < 0 ||
      pet.visits > s.age - pet.arrival + 1 ||
      typeof pet.familyDay !== "boolean" ||
      !(pet.name === undefined || spares.includes(pet.name)) ||
      !(pet.bond === undefined || within(pet.bond, 100)) ||
      !(pet.taught === undefined || within(pet.taught, classes)) ||
      !(pet.old === undefined || pet.old === true) ||
      !(
        pet.left === undefined ||
        (exits.includes(pet.left) && pet.rehomed !== undefined)
      )
    )
      return false;
    if (
      pet.rehomed !== undefined &&
      (!Number.isInteger(pet.rehomed) ||
        pet.rehomed < pet.arrival ||
        pet.rehomed > s.age ||
        pet.rehomed >= pet.lastYear)
    )
      return false;
    previous = pet.rehomed ?? pet.lastYear;
  }
  return validPaws(s);
}

const usual = (s: Life, kind: Kind, arrival: number) => {
  const { names } = species[kind];
  return names[(Math.abs(s.seed) + arrival) % names.length];
};
export const petName = (s: Life, pet: Pet) =>
  pet.name ?? usual(s, pet.kind, pet.arrival);
// Nobody gets a dead dog’s name.
function nextName(s: Life, kind: Kind) {
  const taken = (s.pets ?? []).map((p) => petName(s, p));
  const name = usual(s, kind, s.age);
  return taken.includes(name)
    ? (species[kind].spare.find((n) => !taken.includes(n)) ?? name)
    : name;
}
export function adopt(s: Life, kind: Kind, old = false) {
  const { years } = species[kind];
  const pet: Pet = {
    kind,
    arrival: s.age,
    lastYear:
      s.age +
      (old
        ? 2 + ((Math.abs(s.seed) + s.age) % 3)
        : years + ((Math.abs(s.seed) + s.age) % 4)),
    visits: 0,
    familyDay: false,
    bond: start,
  };
  const name = nextName(s, kind);
  if (name !== usual(s, kind, s.age)) pet.name = name;
  if (old) pet.old = true;
  (s.pets ??= []).push(pet);
  return petName(s, pet);
}
// Some years there’s one at the end of the row that nobody’s asked about.
const overlooked = (s: Life): Kind | null =>
  chance(s, "overlooked") < 0.5
    ? chance(s, "which") < 0.5
      ? "dog"
      : "cat"
    : null;
// What they make of you, in words.
export function petManner(pet: Pet) {
  const n = bondOf(pet),
    dog = pet.kind === "dog";
  if (n >= 80)
    return dog
      ? "Knows you’re going out before you do"
      : "Sits on whatever you’re reading";
  if (n >= 55)
    return dog
      ? "Sleeps where you can be seen"
      : "Can be stroked, by appointment";
  if (n >= 30)
    return dog
      ? "Comes when called, if there’s something in it"
      : "Uses the same sofa as you";
  return "Knows you as the one with the tin opener";
}

export function companion(s: Life) {
  const pet = s.pets?.at(-1);
  if (!pet || pet.rehomed !== undefined || s.age >= pet.lastYear) return null;
  return { pet, name: petName(s, pet), monthly: species[pet.kind].monthly };
}

export function petActions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 18 || s.choice || s.age >= s.end) return options;
  const animal = companion(s);
  if (animal) {
    if (s.energy >= 20 && !s.used.includes("petTime"))
      options.petTime = "Spend time with " + animal.name;
    options.rehome = "Find a new home for " + animal.name;
  } else {
    const last = s.pets?.at(-1);
    if (
      s.energy >= 20 &&
      currentHousing(s) !== "temporary" &&
      (!last || (last.rehomed ?? last.lastYear) < s.age)
    )
      options.shelter = "Visit the animal shelter";
  }
  return options;
}

function companionGuest(s: Life) {
  const child = childInfo(s);
  if (child && child.age >= 5) return { name: child.name, contact: null };
  const contact = s.dating ? s.people.peer : s.people.friend;
  return { name: contact.name, contact };
}

export function petChoice(s: Life, id: string): Choice | null {
  if (!petActions(s)[id]) return null;
  const options: Record<string, string> = {};
  if (id === "shelter") {
    for (const kind of ["cat", "dog"] as const) {
      const { fee, monthly } = species[kind];
      if (s.cash >= fee)
        options["pet:" + kind] =
          `Adopt a ${kind} · ${money(fee)} now, ${money(monthly)}/mo to keep`;
    }
    const old = overlooked(s);
    if (old)
      options["pet:old"] =
        `Ask about the old ${old} at the end · no fee, ${money(species[old].monthly)}/mo to keep`;
    return {
      title: "At the shelter",
      text:
        "A cat curls up in a box marked donations while a dog drops a tennis ball at your feet." +
        (old
          ? ` There’s an old ${old} at the end of the row called ${nextName(s, old)}, who has been here for two years and won’t have long.`
          : "") +
        " You can have one pet at a time, and food and routine care are paid automatically. Adoption · 20 energy." +
        (s.cash < species.cat.fee && !old
          ? ` Save at least ${money(species.cat.fee)} to adopt.`
          : ""),
      options: { ...options, "pet:later": "Leave for now" },
    };
  }
  const { pet, name } = companion(s)!;
  if (id === "rehome")
    return {
      title: "A new home for " + name,
      text: `The shelter has found a household ready to take ${name}. If you agree, care expenses stop and ${name} won't come back.`,
      options: {
        "pet:later": "Stay together",
        "pet:place": "Confirm the new home",
      },
    };
  const dog = pet.kind === "dog";
  return {
    title: "Time with " + name,
    text: "Spend 20 energy once a year. Routine care continues even when you’re busy.",
    options: {
      "pet:play": dog ? "Walk the foreshore" : "Build a cardboard maze",
      "pet:company": "Invite " + companionGuest(s).name + " along",
      ...((pet.taught ?? 0) < classes && (!dog || s.cash >= classFee)
        ? {
            "pet:teach": dog
              ? `Go to dog school together · ${money(classFee)}`
              : `Teach ${name} something`,
          }
        : {}),
      "pet:later": "Decide later",
    },
  };
}

export function finishPet(s: Life, id: string) {
  if (id === "pet:later") return true;
  if (id.startsWith(prefix)) return answerPaws(s, id);
  const adopting = ["pet:cat", "pet:dog", "pet:old"].includes(id);
  const plan = petChoice(
    s,
    adopting ? "shelter" : id === "pet:place" ? "rehome" : "petTime",
  );
  if (!plan || !Object.hasOwn(plan.options, id)) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (adopting) {
    const old = id === "pet:old";
    const kind = old ? overlooked(s)! : id === "pet:dog" ? "dog" : "cat";
    const { fee, monthly } = species[kind];
    if (!old) s.cash -= fee;
    s.energy -= 20;
    const name = adopt(s, kind, old);
    note(
      old
        ? `You asked about the old ${kind}. The woman at the desk put down her pen. ${name} came home with you that afternoon. Care costs ${money(monthly)} a month.`
        : `You adopted ${name}, a shelter ${kind}. Care costs ${money(monthly)} a month. Find your new companion in People.`,
    );
    return true;
  }
  const { pet, name } = companion(s)!;
  if (id === "pet:place") {
    pet.rehomed = s.age;
    note(
      `You packed ${name}’s favourite blanket. That evening the new family sent a photo of ${name} asleep on it.`,
    );
    return true;
  }
  s.used.push("petTime");
  s.energy -= 20;
  s.mood = clamp(s.mood + 6);
  pet.bond = clamp(bondOf(pet) + 10);
  pet.visits++;
  if (id === "pet:teach") {
    const step = pet.taught ?? 0;
    pet.taught = step + 1;
    if (pet.kind === "dog") s.cash -= classFee;
    note((pet.kind === "dog" ? dogSchool : catSchool)[step](name));
    return true;
  }
  if (id === "pet:company") {
    pet.familyDay = true;
    const { name: guest, contact } = companionGuest(s);
    if (contact) contact.closeness = clamp(contact.closeness + 5);
    note(outings.guest[(pet.visits - 1) % outings.guest.length](name, guest));
  } else if (pet.kind === "dog") {
    s.fitness = clamp(s.fitness + 4);
    note(outings.dog[(pet.visits - 1) % outings.dog.length](name));
  } else {
    s.mood = clamp(s.mood + 3);
    note(outings.cat[(pet.visits - 1) % outings.cat.length](name));
  }
  return true;
}

export function petLoss(s: Life) {
  const pet = s.pets?.at(-1);
  return pet && pet.rehomed === undefined && pet.lastYear === s.age
    ? pet
    : null;
}
export function petBirthday(s: Life) {
  const now = companion(s)?.pet;
  // A year of being fed on time and not much else.
  if (now && now.arrival < s.age) now.bond = clamp(bondOf(now) - 4);
  const lost = petLoss(s);
  if (lost) {
    s.mood = clamp(s.mood - 10);
    const name = petName(s, lost);
    const years = s.age - lost.arrival;
    s.log.push({
      age: s.age,
      text: `${name} died after ${years === 1 ? "a year" : years + " years"} with you. ${lost.familyDay ? "You put the blurry photo by the front door." : "You kept the old blanket folded by the window."}`,
    });
  }
}
const parted: Record<Left | "home", (name: string, age: number) => string> = {
  home: (name, age) => `You found ${name} a new home at ${age}.`,
  ex: (name, age) => `When you split up at ${age}, ${name} went too.`,
  lost: (name, age) => `${name} got out at ${age} and didn’t come back.`,
  court: (name, age) => `${name} was taken away when you were ${age}.`,
  owner: (name, age) =>
    `At ${age} you gave ${name} back to somebody who’d never stopped looking.`,
};
export function petStories(s: Life) {
  const each = (s.pets ?? []).map((pet) => {
    const name = petName(s, pet);
    const years = Math.min(s.age, pet.rehomed ?? pet.lastYear) - pet.arrival;
    return (
      `At ${pet.arrival} you adopted ${name}, ${pet.old ? "an old" : "a"} ${pet.kind}. ` +
      (pet.rehomed !== undefined
        ? parted[pet.left ?? "home"](name, pet.rehomed)
        : years
          ? `You shared ${years} ${years === 1 ? "year" : "years"} together.`
          : "You made room for a new companion.") +
      (pet.familyDay ? " You kept a photo that was mostly nose." : "")
    );
  });
  return [...each, ...pawsStories(s)];
}
