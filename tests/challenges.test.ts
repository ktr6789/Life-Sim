import { it, expect } from "vitest";
import { act, start, type Life } from "../src/life";
import { createRun, parseCode, challengeSummary } from "../src/challenges";
const play = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(JSON.parse(JSON.stringify(life)), id), s);
it("reproduces custom conditions and rejects unknown, impossible and malformed codes", () => {
  const code = "Y1-game-20-42-tight";
  const life = createRun(code, start);
  expect(createRun(code, start)).toEqual(life);
  expect(life.cash).toBe(0);
  for (const bad of [
    "Y2-game-20-42-tight",
    "Y1-game-19-42-tight",
    "Y1-game-20-42-tight-extra",
    "Y1-bank-30-NaN-full",
    "Y1-__proto__-22-1-full",
    "Y1-gig-21-4294967296-full",
  ])
    expect(parseCode(bad)).toBeNull();
});
it("releases a game right on the deadline and keeps the result after a birthday", () => {
  const s = createRun("Y1-game-20-42-tight", start);
  const ready = play(s, "food", "game", "age", "game", "age", "host");
  expect(challengeSummary(ready)).toContain("2/3");
  const done = act(ready, "game");
  expect(done.challenge?.won).toBe(20);
  expect(act(done, "age").challenge?.won).toBe(20);
  const late = play(ready, "age", "game");
  expect(challengeSummary(late)).toContain("Deadline passed");
  expect(late.memories).toContain("friend:release");
  expect(late.challenge?.won).toBeUndefined();
});
it("allows a duo challenge at 18 and keeps school starts in childhood", () => {
  const s = createRun("Y1-gig-18-42-full", start);
  const done = play(s, "food", "music", "song:duo", "song:indie", "song:local");
  expect(done.challenge?.won).toBe(18);
  const school = createRun("Y1-school-18-42-tight", start);
  expect(school.age).toBe(0);
  expect(act(school, "skipSchool")).toBe(school);
  expect(act(school, "startSchool").challenge?.code).toBe(
    school.challenge?.code,
  );
});
