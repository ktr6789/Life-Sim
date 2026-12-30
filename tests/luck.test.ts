import { expect, it } from "vitest";
import { luck } from "../src/luck";

it.each([1, 2, 3, 4, 5])(
  "event %i follows its odds and one year does not decide the next",
  (event) => {
    for (const gap of [1, 3]) {
      let first = 0,
        both = 0;
      for (let seed = 0; seed < 4000; seed++) {
        if (luck({ seed, age: 32 }, event) >= 40) continue;
        first++;
        if (luck({ seed, age: 32 + gap }, event) < 40) both++;
      }
      expect(Math.abs(first / 40 - 40)).toBeLessThan(4);
      expect(Math.abs((100 * both) / first - 40)).toBeLessThan(6);
    }
  },
);

it("repeats the same roll for the same life, year and event", () => {
  const s = { seed: 42, age: 32 };
  expect(luck(s, 1)).toBe(luck({ ...s }, 1));
});
