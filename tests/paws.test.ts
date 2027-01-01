import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { answerPaws, presentPaws, ready } from "../src/paws/events";
import { scenes } from "../src/paws/scenes";
import { validPaws, type Paws } from "../src/paws/state";
import { pawsFacts } from "../src/paws/story";
import {
  adopt,
  bondOf,
  companion,
  pawsBirthday,
  petBirthday,
  petManner,
  petName,
  petStories,
  validPets,
  type Kind,
} from "../src/pets";
import { childInfo } from "../src/relationships/parenting";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

const clear = (s: Life): Life => ({
  ...s,
  choice: null,
  energy: 95,
  used: [],
});
const life = (seed = 7, age = 30): Life => {
  const s = clear(act(mixStories(start(seed, "Jo", 18)), "food"));
  return { ...s, age, end: 92, cash: 200000, home: "Studio" };
};
const owner = (kind: Kind = "dog", age = 30, seed = 7, had = 3): Life => {
  const s = life(seed, age - had);
  adopt(s, kind);
  s.age = age;
  return s;
};
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));

it("grows closer with time together, and drifts without it", async () => {
  let s = owner("dog");
  const pet = () => companion(s)!.pet;
  expect(bondOf(pet())).toBe(30);
  s = act(act(s, "petTime"), "pet:play");
  expect(pet().bond).toBe(40);
  s = clear(s);
  s = act(s, "petTime");
  expect(s.choice!.options["pet:teach"]).toContain("$120");
  const taught = act(await restore(s), "pet:teach");
  expect(taught.cash).toBe(s.cash - 120);
  expect(taught.pets!.at(-1)).toMatchObject({ taught: 1, bond: 50 });
  s = taught;
  for (let i = 0; i < 20; i++) petBirthday(s);
  expect(pet().bond).toBe(0);
  expect(petManner(pet())).toContain("tin opener");
  // Pets from before any of this still have something to go on.
  const before = { ...pet(), visits: 5 };
  delete before.bond;
  expect(bondOf(before)).toBe(70);
});

it("sometimes has an old one at the end of the row", () => {
  let seen = 0;
  for (let seed = 1; seed < 30; seed++) {
    const s = { ...life(seed), cash: 5 };
    const offer = act(s, "shelter");
    if (!offer.choice!.options["pet:old"]) continue;
    seen++;
    const home = act(offer, "pet:old");
    const pet = home.pets![0];
    expect(offer.choice!.text).toContain(petName(home, pet));
    expect(home.cash).toBe(5);
    expect(pet.old).toBe(true);
    expect(pet.lastYear - home.age).toBeGreaterThan(1);
    expect(pet.lastYear - home.age).toBeLessThan(5);
    expect(validPets(home)).toBe(true);
  }
  expect(seen).toBeGreaterThan(5);
});

it("never gives a new pet an old pet’s name", () => {
  const s = life(7, 18);
  const names: string[] = [];
  for (s.age = 18; s.age < 92; s.age += 15) {
    names.push(adopt(s, "cat"));
    s.pets!.at(-1)!.lastYear = s.age + 14;
  }
  expect(new Set(names).size).toBe(names.length);
  expect(validPets(s)).toBe(true);
});

// Puts a life where a scene can happen, including whatever led to it.
function reach(key: string, seed: number): Life | null {
  const scene = scenes[key];
  const chain: string[] = [];
  for (let k = scene.after; k; k = scenes[k.key].after) chain.unshift(k.key);
  const kind: Kind =
    [key, ...chain].some((k) => scenes[k].kind === "cat") ||
    (![key, ...chain].some((k) => scenes[k].kind === "dog") && seed % 2)
      ? "cat"
      : "dog";
  const span = [key, ...chain].reduce(
    (n, k) => n + (scenes[k].after?.years ?? 0),
    0,
  );
  for (const now of [30, 45, 64, 78])
    for (const had of [2, 3, 12]) {
      const gone = scene.kind === "none";
      const s = life(seed, Math.max(18, now - span - had - (gone ? 20 : 0)));
      if (key === "kennel")
        for (const at of [0, 1, 2]) {
          adopt(s, kind);
          s.pets!.at(-1)!.rehomed = s.age;
          s.age += 1 + at;
        }
      adopt(s, kind, key === "slipper");
      const pet = s.pets!.at(-1)!;
      if (key === "owed") pet.arrival = s.age = now - span;
      s.age = now;
      if (["goodbye", "order", "ashes"].includes(key) && !chain.length)
        pet.lastYear = now + 2;
      if (gone || ["order", "ashes", "bus"].includes(key))
        pet.lastYear = Math.max(pet.arrival + 1, now - Math.min(span, 1) - 1);
      s.dating = true;
      const wants = [key, ...chain]
        .map((k) => scenes[k].who)
        .find((w) => Array.isArray(w)) as [number, number] | undefined;
      if (wants || key === "halfway") {
        const age = (scene.who as [number, number] | undefined)?.[0] ?? 20;
        s.memories.push("child:arrival:" + Math.max(18, now - age));
        s.raising = {
          ...(s.raising ?? { seen: [], due: [] }),
          kids: {
            child: {
              since: now,
              warm: 60,
              trust: 60,
              free: 50,
              load: 0,
              styles: {},
              deeds: [],
            },
          },
        } as unknown as Life["raising"];
      }
      if (["split", "handover", "jumper"].includes(key)) {
        s.dating = false;
        s.exes = [
          { id: "original", age: now - span, temper: "kind", city: "Sydney" },
        ];
      }
      if (key === "ward")
        s.late = {
          place: { kind: "council" },
          due: [],
        } as unknown as Life["late"];
      const q: Paws = { deeds: [] };
      const ages: number[] = [];
      let at = now;
      for (const k of [key, ...[...chain].reverse()]) {
        ages.unshift(at);
        at -= scenes[k].after?.years ?? 0;
      }
      if (chain.length && key !== "owed" && ages[0] <= pet.arrival) continue;
      chain.forEach((k, i) => {
        const link = scenes[chain[i + 1] ?? key].after!;
        q.deeds.push({
          key: k,
          age: ages[i],
          answer: link.answers?.[seed % link.answers.length] ?? 0,
          pet: pet.arrival,
          ...(link.won === undefined ? {} : { won: link.won }),
          ...(scenes[k].who === "peer"
            ? { who: s.people.peer.name }
            : scenes[k].who
              ? { who: childInfo(s)!.name }
              : {}),
        });
      });
      if (chain.includes("bang")) {
        pet.rehomed = ages[0];
        pet.left = "lost";
        pet.lastYear = Math.max(pet.lastYear, now + 1);
      }
      if (key === "jumper") {
        pet.rehomed = ages[0];
        pet.left = "ex";
        pet.lastYear = now + 1;
      }
      if (q.deeds.length) s.paws = q;
      if (ready(s, key)) return s;
    }
  return null;
}
it("plays every answer of every scene, keeps it valid and never leaves a dead end", () => {
  const missed: string[] = [];
  for (const key of Object.keys(scenes)) {
    let seen = 0;
    for (let seed = 1; seed < 24 && seen < 6; seed++) {
      const s = reach(key, seed);
      if (!s) continue;
      seen++;
      const shown = presentPaws(s, key)!;
      const size = Object.keys(shown.options).length;
      expect(size, key).toBeGreaterThan(1);
      expect(shown.text, key).not.toMatch(/undefined|NaN|\$\{|null/);
      expect(shown.text.split(" ").length, key).toBeLessThan(75);
      for (const id of Object.keys(shown.options)) {
        const t = structuredClone(s);
        expect(answerPaws(t, id), id).toBe(true);
        expect(validPaws(t), id).toBe(true);
        expect(answerPaws(t, id)).toBe(false);
        expect(t.log.at(-1)!.text).not.toMatch(/undefined|NaN|\$\{|null/);
        expect(t.log.at(-1)!.text.length).toBeGreaterThan(10);
        expect([...petStories(t), ...pawsFacts(t)].join(" ")).not.toMatch(
          /undefined|NaN|\$\{|null/,
        );
      }
      // Nobody is ever stuck, however poor or tired.
      const poor = presentPaws({ ...s, cash: -500, energy: 0 }, key)!;
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
    }
    if (!seen) missed.push(key);
  }
  expect(missed).toEqual([]);
});

const scene = (s: Life, key: string, n: number) =>
  expect(answerPaws(s, `pet:ev:${key}:${n}`), key).toBe(true);

it("lets a lost dog live somewhere else, or come home", async () => {
  const s = owner("dog", 40);
  const pet = s.pets![0];
  pet.rehomed = 37;
  pet.left = "lost";
  s.paws = {
    deeds: [{ key: "bang", age: 37, answer: 0, won: false, pet: 37 }],
  };
  s.pets![0].arrival = 37;
  expect(petStories(s)[0]).toContain("didn’t come back");
  const home = structuredClone(s);
  scene(home, "found", 1);
  expect(companion(home)!.name).toBe(petName(s, pet));
  expect(validPets(await restore(home))).toBe(true);
  // Somebody else is in the basket by now, so it can only be a visit.
  const two = structuredClone(s);
  two.age = 38;
  adopt(two, "cat");
  two.age = 40;
  expect(presentPaws(two, "found")!.text).toContain(petName(s, pet));
  scene(two, "found", 1);
  expect(two.pets!.length).toBe(2);
  expect(two.pets![0].left).toBe("lost");
  const left = structuredClone(s);
  scene(left, "found", 0);
  left.age = 48;
  scene(left, "sandwich", 1);
  expect(pawsFacts(left)[0]).toContain("said hello");
});

it("can end early, last longer, and still counts as a loss", () => {
  const s = owner("dog", 41, 7, 11);
  const { lastYear } = s.pets![0];
  let died = 0,
    better = 0;
  for (let seed = 1; seed < 40; seed++) {
    const t = structuredClone(s);
    t.seed = seed;
    t.pets![0].lastYear = 42;
    scene(t, "goodbye", 2);
    expect(t.cash).toBe(s.cash - 1800);
    expect(validPets(t)).toBe(true);
    if (companion(t)) {
      better++;
      expect(t.pets![0].lastYear).toBe(43);
    } else {
      died++;
      expect(t.log.at(-1)!.text).toContain("died");
      expect(actions(t).shelter).toBeUndefined();
      expect(actions({ ...t, age: 42 }).shelter).toBeTruthy();
    }
  }
  expect(died).toBeGreaterThan(5);
  expect(better).toBeGreaterThan(5);
  expect(lastYear).toBeGreaterThan(40);
});

it("remembers whose dog it was, and who has it after you", () => {
  const s = owner("dog", 75);
  s.paws = { deeds: [] };
  scene(s, "promise", 1);
  expect(pawsFacts(s).at(-1)).toBe(
    `The vet has ${companion(s)!.name}, and the blue bowl.`,
  );
  const shell = owner("cat", 70);
  shell.paws = { deeds: [{ key: "shell", age: 69, answer: 0, pet: 67 }] };
  expect(pawsFacts(shell).join(" ")).toContain("survived by a tortoise of 92");
  // Nothing else finds you in a home that doesn’t take pets.
  const home = owner("dog", 80);
  home.late = {
    place: { kind: "council" },
    due: [],
  } as unknown as Life["late"];
  const open = Object.keys(scenes).filter((key) => ready(home, key));
  expect(open).toEqual(["ward"]);
});

it("rejects saves that could not have happened", () => {
  const ok = (change: (s: Life) => void) => {
    const s = owner("dog", 40, 7, 6);
    s.paws = { deeds: [{ key: "bed", age: 36, answer: 0, pet: 34 }] };
    change(s);
    return validPets(s);
  };
  expect(ok(() => {})).toBe(true);
  expect(ok((s) => (s.pets![0].bond = 101))).toBe(false);
  expect(ok((s) => (s.pets![0].left = "ex"))).toBe(false);
  expect(ok((s) => (s.pets![0].name = "Gravy"))).toBe(false);
  expect(ok((s) => (s.paws!.deeds[0].pet = 20))).toBe(false);
  expect(ok((s) => (s.paws!.deeds[0].age = 41))).toBe(false);
  expect(ok((s) => s.paws!.deeds.push({ ...s.paws!.deeds[0], age: 38 }))).toBe(
    false,
  );
  expect(
    ok((s) =>
      s.paws!.deeds.push({ key: "again", age: 39, answer: 0, pet: 34 }),
    ),
  ).toBe(false);
  expect(ok((s) => delete s.pets)).toBe(false);
});

it("keeps quiet in the fixed first life, near the end, and without a pet", () => {
  const s = owner("dog", 31, 7, 1);
  s.pets![0].lastYear = 33;
  expect(pawsBirthday(s)).not.toBeNull();
  expect(pawsBirthday({ ...s, seed: 42 })).toBeNull();
  expect(pawsBirthday({ ...s, end: 32 })).toBeNull();
  expect(pawsBirthday(life())).toBeNull();
  expect(pawsFacts(life())).toEqual([]);
  // A life from before any of this carries on as it was.
  const old = owner("cat", 40, 7, 5);
  delete old.pets![0].bond;
  expect(validPets(old)).toBe(true);
});
