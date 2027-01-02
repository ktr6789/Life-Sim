import { expect, it } from "vitest";
import { act, start } from "../src/life";
import { soundOn, soundsOf } from "../src/look/sound";

it("is on unless you turn it off, and sounds like what happened", () => {
  expect(soundOn()).toBe(true);
  const s = act(start(42, "Jo", 18), "food");
  const heard = (change: object) => soundsOf(s, { ...s, ...change });
  expect(heard({})).toEqual([]);
  expect(heard({ mood: s.mood + 5 })).toEqual(["good"]);
  expect(heard({ mood: s.mood - 9, cash: s.cash + 10 })).toEqual(["bad"]);
  expect(heard({ cash: s.cash + 10 })).toEqual(["coins"]);
  expect(heard({ cash: s.cash - 10 })).toEqual([]);
  expect(heard({ age: 19 })).toEqual(["page"]);
  expect(heard({ age: s.end })).toEqual(["page", "bad"]);
  expect(heard({ seed: 7, age: 0 })).toEqual([]);
});
