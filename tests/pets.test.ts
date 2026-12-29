import { validPets } from "../src/pets";
import { expect, it } from "vitest";
import {
  act,
  actions,
  start,
  housingPreview,
  monthlyBalance,
} from "../src/life";
import { storySnapshot } from "../src/story";

function adult() {
  return act(start(42, "Jo", 18), "food");
}
it.each([
  ["cat", 120, 80],
  ["dog", 220, 140],
] as const)("adopt a %s and account for ongoing care", (kind, fee, cost) => {
  const s = adult();
  const offer = act(s, "shelter");
  expect(offer.choice?.options["pet:" + kind]).toBeTruthy();
  expect(act(offer, "pet:later")).toEqual(s);
  const adopted = act(JSON.parse(JSON.stringify(offer)), "pet:" + kind);
  expect(adopted.cash).toBe(s.cash - fee);
  expect(adopted.energy).toBe(s.energy - 20);
  expect(actions(adopted).shelter).toBeUndefined();
  expect(housingPreview(adopted, "studio")).toBe(400 - cost);
  const next = act(adopted, "age");
  expect(next.cash).toBe(adopted.cash + 12 * monthlyBalance(adopted));
  const play = act(act(next, "petTime"), "pet:play");
  expect(play.mood).toBeGreaterThan(next.mood);
  expect(actions(play).petTime).toBeUndefined();
  expect(storySnapshot(play).text).toContain(kind);
});

it("the shelter rechecks money and housing when accepting an application", () => {
  const s = adult();
  const offer = act(s, "shelter");
  const stale = { ...offer, cash: 100 };
  expect(act(stale, "pet:cat")).toBe(stale);
  const temp = { ...s, home: "Temporary room" };
  expect(act(temp, "shelter")).toBe(temp);
  expect(
    act({ ...s, cash: 121 }, "shelter").choice?.options["pet:dog"],
  ).toBeUndefined();
});

it("arrange a new home without energy, keep memories and adopt again next year", () => {
  const s = act(act(adult(), "shelter"), "pet:cat");
  const tired = { ...s, energy: 0 };
  const confirm = act(tired, "rehome");
  expect(confirm.choice?.options["pet:place"]).toBeTruthy();
  expect(act(confirm, "pet:later")).toEqual(tired);
  const placed = act(JSON.parse(JSON.stringify(confirm)), "pet:place");
  expect(monthlyBalance(placed)).toBe(monthlyBalance(adult()));
  expect(actions(placed).shelter).toBeUndefined();
  const second = act(act(act(placed, "age"), "shelter"), "pet:dog");
  expect(storySnapshot(second).text).toContain("cat");
  expect(storySnapshot(second).text).toContain("dog");
});

it("a quiet skip stops at the end of a pet's life and stops charging for care", () => {
  const s = act(act({ ...adult(), age: 35 }, "shelter"), "pet:dog");
  let life = s;
  for (let i = 0; i < 15 && !life.log.some((x) => x.text.includes("died")); i++)
    life = act(
      life,
      life.choice ? Object.keys(life.choice.options)[0] : "skipYears",
    );
  expect(life.age).toBeGreaterThan(43);
  expect(life.age).toBeLessThan(51);
  expect(
    life.log.some((e) => e.age === life.age && e.text.includes("died")),
  ).toBe(true);
  expect(actions(life).petTime).toBeUndefined();
  expect(monthlyBalance(life)).toBe(monthlyBalance(adult()));
});

it("keeps older lives valid and rejects overlapping, future or invalid pet records", () => {
  const old = adult();
  expect(validPets(old)).toBe(true);
  const s = act(act(old, "shelter"), "pet:cat");
  const pet = s.pets![0];
  expect(validPets(s)).toBe(true);
  expect(validPets({ ...s, pets: [pet, pet] })).toBe(false);
  expect(validPets({ ...s, pets: [{ ...pet, arrival: 23 }] })).toBe(false);
  expect(validPets({ ...s, pets: [{ ...pet, lastYear: -1 }] })).toBe(false);
});
