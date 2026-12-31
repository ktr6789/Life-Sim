import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { ids, type CaseId } from "../src/eye/cases";
import { solved } from "../src/eye/state";

// Independently read each brief. These facts must all be visible before naming anyone.
const key: Record<CaseId, [string, string, string, string]> = {
  gnome: [
    "the piano tuner",
    "red hat",
    "tuner in a van",
    "gardener’s van is plain",
  ],
  cake: ["the groom", "ten past six", "room eight", "groom had eight"],
  till: ["the owner’s son", "after seven", "leaves at six", "supervisor bowls"],
  bells: [
    "the dentist",
    "Two long",
    "Short ones count doors",
    "dentist is first on two",
  ],
  lover: [
    "the clerk",
    "green umbrella",
    "buyer and the clerk",
    "clerk had a silver handle",
  ],
  cargo: [
    "the barge skipper",
    "half a tonne",
    "ferry and the barge",
    "ferry sits on mud",
  ],
  will: ["the driver", "on sale in May", "driver in June", "30 June"],
  votes: [
    "the teacher",
    "North issued 80",
    "north 83",
    "North went to the teacher",
  ],
  glass: [
    "the shopkeeper",
    "broke at five",
    "left at half four",
    "schoolmate, your client",
  ],
  choir: [
    "the alto",
    "dropped spoon",
    "bass left before tea",
    "tenor arrived after",
  ],
  rent: ["the manager", "ends in 41", "manager and the junior", "ends in 14"],
  fire: ["the treasurer", "white coat", "chair and treasurer", "live on stage"],
  race: ["the baker", "12 and 21", "dentist 22", "baker and dentist swapped"],
  murder: ["the electrician", "a six", "electrician 36", "61 intact"],
  cold: ["the surveyor", "reads OX", "surveyor XO", "never flipped"],
};
it.each(ids)("lets a reader solve %s from the notebook alone", (id) => {
  let s: Life = { ...act(start(42, "Jo", 18), "food"), energy: 90, end: 88 };
  function doIt(action: string) {
    s = act(s, "eye:home");
    expect(s.choice?.options).toHaveProperty("eye:" + action);
    s = act(s, "eye:" + action);
  }
  doIt("open");
  doIt("contact");
  if (id === "cold")
    for (const age of [18, 28, 38]) {
      s.age = age;
      doIt("archive");
    }
  doIt("take:" + id);
  if (id !== "cold")
    for (const i of [2, 0, 1]) {
      doIt("lead:" + i);
      if (i !== 1) s.age++;
    }
  s = act(s, "eye:home");
  const [name, ...facts] = key[id];
  for (const fact of facts) expect(s.choice?.text).toContain(fact);
  const option = Object.entries(s.choice!.options).find(
    ([, label]) => label === "Suspect " + name,
  );
  expect(option).toBeDefined();
  s = act(act(s, option![0]), "eye:report");
  expect(solved(s.eye!)).toBe(1);
  expect(s.cash).toBeGreaterThan(0);
});
