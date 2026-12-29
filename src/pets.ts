import type { Choice, Life } from "./life";
import { clamp, currentHousing, money } from "./relationships/shared";
import { childInfo } from "./relationships/parenting";

const species = {
  cat: {
    fee: 120,
    monthly: 80,
    years: 14,
    names: ["Miso", "Cricket", "Fig", "Smudge"],
  },
  dog: {
    fee: 220,
    monthly: 140,
    years: 11,
    names: ["Pippin", "Rocket", "Scout", "Olive"],
  },
};
type Kind = keyof typeof species;

// One adoption per birthday makes the arrival age a stable ID within this life.
export type Pet = {
  kind: Kind;
  arrival: number;
  lastYear: number;
  rehomed?: number;
  visits: number;
  familyDay: boolean;
};

export function validPets(s: Life) {
  if (s.pets === undefined) return true;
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
      pet.lastYear < pet.arrival + species[pet.kind].years ||
      pet.lastYear > pet.arrival + species[pet.kind].years + 3 ||
      !Number.isInteger(pet.visits) ||
      pet.visits < 0 ||
      pet.visits > s.age - pet.arrival + 1 ||
      typeof pet.familyDay !== "boolean"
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
  return true;
}

function petName(s: Life, pet: Pet) {
  const names = species[pet.kind].names;
  return names[(Math.abs(s.seed) + pet.arrival) % names.length];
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
          `Adopt a ${kind} · ${money(fee)} now, ${money(monthly)}/mo`;
    }
    return {
      title: "At the shelter",
      text:
        "A cat curls up in a box marked donations. A dog drops a tennis ball at your feet. Adoption takes 20 energy. Food and routine care are paid automatically. You can have one pet at a time." +
        (s.cash < species.cat.fee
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
      "pet:later": "Decide later",
    },
  };
}

export function finishPet(s: Life, id: string) {
  if (id === "pet:later") return true;
  const adopting = id === "pet:cat" || id === "pet:dog";
  const plan = petChoice(
    s,
    adopting ? "shelter" : id === "pet:place" ? "rehome" : "petTime",
  );
  if (!plan || !Object.hasOwn(plan.options, id)) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (adopting) {
    const kind = id === "pet:dog" ? "dog" : "cat";
    const { fee, years, monthly } = species[kind];
    s.cash -= fee;
    s.energy -= 20;
    const pet: Pet = {
      kind,
      arrival: s.age,
      lastYear: s.age + years + ((Math.abs(s.seed) + s.age) % 4),
      visits: 0,
      familyDay: false,
    };
    (s.pets ??= []).push(pet);
    note(
      `You adopted ${petName(s, pet)}, a shelter ${kind}. Care costs ${money(monthly)} a month. Find your new companion in People.`,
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
  pet.visits++;
  if (id === "pet:company") {
    pet.familyDay = true;
    const { name: guest, contact } = companionGuest(s);
    if (contact) contact.closeness = clamp(contact.closeness + 5);
    note(
      `${guest} tried to take a photo of you and ${name}. The best one was mostly nose.`,
    );
  } else if (pet.kind === "dog") {
    s.fitness = clamp(s.fitness + 4);
    note(
      pet.visits % 2
        ? `${name} stopped at every bench along the foreshore. You made a few new friends.`
        : `${name} recognised the path to the bay and brought you the lead before breakfast.`,
    );
  } else {
    s.mood = clamp(s.mood + 3);
    note(
      pet.visits % 2
        ? `You spent an hour cutting tunnels through boxes. ${name} sat on the roof.`
        : `${name} finally tried the maze when you hid the last treat inside a paper cup.`,
    );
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
  const lost = petLoss(s);
  if (lost) {
    s.mood = clamp(s.mood - 10);
    const name = petName(s, lost);
    s.log.push({
      age: s.age,
      text: `${name} died after ${s.age - lost.arrival} years with you. ${lost.familyDay ? "You put the blurry photo by the front door." : "You kept the old blanket folded by the window."}`,
    });
  }
}
export function petStories(s: Life) {
  return (s.pets ?? []).map((pet) => {
    const name = petName(s, pet);
    const years = Math.min(s.age, pet.rehomed ?? pet.lastYear) - pet.arrival;
    return (
      `At ${pet.arrival} you adopted ${name}, a ${pet.kind}. ` +
      (pet.rehomed !== undefined
        ? `You found ${name} a new home at ${pet.rehomed}.`
        : years
          ? `You shared ${years} ${years === 1 ? "year" : "years"} together.`
          : "You made room for a new companion.") +
      (pet.familyDay ? " You kept a photo that was mostly nose." : "")
    );
  });
}
