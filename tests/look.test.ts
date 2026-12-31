import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { drawPerson, hair, lookOf, validLook } from "../src/look/drawing";
import { stageOf } from "../src/look/stage";
import { money, namesIn, pattern } from "../src/look/Words";
import { exportBackup, readBackup } from "../src/save";

const look = {
  hair: "afro",
  skin: "ae5d29",
  dye: "724133",
  beard: "full",
  lens: "glasses",
} as const;
it("draws every style at every age, and changes with the years", () => {
  for (const key of Object.keys(hair) as (keyof typeof hair)[]) {
    const ages = [1, 10, 30, 70].map((age) =>
      drawPerson({ ...look, hair: key }, age, 60, "#ffffff"),
    );
    expect(ages[0]).toMatch(/^data:image\/svg/);
    expect(new Set(ages).size, key).toBe(4);
  }
});
it("keeps a chosen look in a save and rejects a broken one", async () => {
  const s: Life = { ...start(9, "Wren"), look };
  const back = await readBackup(new File([await exportBackup(s)], "w.json"));
  expect(back.look).toEqual(look);
  expect(act(s, "skipSchool").look).toEqual(look);
  expect(act(s, "startSchool").look).toEqual(look);
  expect(validLook({ ...s, look: { ...look, hair: "hedge" as "afro" } })).toBe(
    false,
  );
  expect(validLook(start(9, "Wren"))).toBe(true);
  expect(lookOf(start(9, "Wren"))).toEqual(lookOf(start(9, "Wren")));
});
it("colours a stage of life by age", () => {
  expect([0, 12, 18, 40, 60, 99].map((age) => stageOf(age).name)).toEqual([
    "First steps",
    "Growing up",
    "Making a life",
    "The middle",
    "Late on",
    "Late on",
  ]);
});
it("finds names and sums, and says which way the money went", () => {
  const s = act(start(42, "Jo", 18), "food");
  const find = pattern(namesIn(s));
  expect("Maya paid $1,200, not Mayan.".split(find)).toEqual([
    "",
    "Maya",
    " paid ",
    "$1,200",
    ", not Mayan.",
  ]);
  expect("$5 (a+b)".split(pattern(["(a+b)"]))).toHaveLength(5);
  expect(money("You saved $400.")).toBe("sum up");
  expect(money("The bond cost $400.")).toBe("sum down");
  expect(money("The jar held $400.")).toBe("sum");
});
