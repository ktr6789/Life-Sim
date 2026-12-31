import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const film = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "film:" + id), act(s, "film"));
function director(seed = 42, skill = 60) {
  const s = act(start(seed, "Jo", 18), "food");
  return film({ ...s, age: 32, skill, cash: 5000 }, "city", "crew");
}
function find(result: "won" | "selected" | "rejected") {
  for (let seed = 0; seed < 200; seed++) {
    const s = act(film(director(seed), "festival"), "age");
    if (s.studio?.cut?.festival?.result === result) return s;
  }
  throw Error("No seed for " + result);
}

it("entering shows its odds, charges once and holds the film for a year", async () => {
  const s = director();
  const offer = act(s, "film");
  expect(offer.choice?.text).toContain("80% chance of selection");
  expect(offer.choice?.text).toContain("30% chance of the top prize");
  const entered = act(offer, "film:festival");
  expect(entered.cash).toBe(s.cash - 80);
  expect(entered.energy).toBe(s.energy - 20);
  expect(entered.studio?.spent).toBe(680);
  expect(entered.studio?.credit).toBeUndefined();
  const waiting = act(entered, "film");
  expect(Object.keys(waiting.choice!.options)).toEqual(["film:back"]);
  expect(waiting.choice?.text).toContain("next birthday");
  expect(actions(entered).film).toContain("Festival");
  expect(await restore(entered)).toEqual(entered);
  expect(act(await restore(entered), "age")).toEqual(act(entered, "age"));
});

it("needs the entry fee and energy", () => {
  const s = director();
  for (const change of [{ cash: 79 }, { energy: 19 }]) {
    const short = act({ ...s, ...change }, "film");
    expect(short.choice?.options["film:festival"]).toBeUndefined();
    expect(act(short, "film:festival")).toBe(short);
  }
});

it("results match the odds shown", () => {
  const counts = { won: 0, selected: 0, rejected: 0 };
  for (let seed = 0; seed < 500; seed++) {
    const s = act(film(director(seed), "festival"), "age");
    counts[s.studio!.cut!.festival!.result!] += 0.2;
  }
  expect(Math.abs(counts.won - 30)).toBeLessThan(6);
  expect(Math.abs(counts.selected - 50)).toBeLessThan(6);
  expect(Math.abs(counts.rejected - 20)).toBeLessThan(6);
});

it("a win leaves the next year's odds unchanged", () => {
  let first = 0,
    both = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const s = director(seed);
    const result = (age: number) =>
      act(film({ ...s, age }, "festival"), "age").studio!.cut!.festival!.result;
    if (result(32) !== "won") continue;
    first++;
    if (result(33) === "won") both++;
  }
  expect(Math.abs((100 * both) / first - 30)).toBeLessThan(10);
});

it("a prize pays once, raises the licence fee and stays in the life story", async () => {
  const s = find("won");
  expect(s.studio?.income).toBe(1500);
  expect(s.log.some((e) => e.text.includes("top prize"))).toBe(true);
  expect(await restore(s)).toEqual(s);
  expect(act(s, "age").studio?.income).toBe(1500);
  expect(act(s, "film").choice?.options["film:festival"]).toBeUndefined();
  const licensed = film(s, "license");
  expect(licensed.cash).toBe(s.cash + 1600);
  expect(licensed.studio?.income).toBe(3100);
  expect(storySnapshot(licensed).text).toMatch(/Tin Roof Festival · 1 prize/);
});

it("selection brings a bigger online audience than an unseen film", () => {
  const s = find("selected");
  const plain = structuredClone(s);
  delete plain.studio!.cut!.festival;
  const followers = (life: Life) => film(life, "stream").studio!.followers;
  expect(followers(s)).toBeGreaterThan(followers(plain));
  expect(film(s, "license").cash).toBe(s.cash + 1200);
});

it("a rejected film can be recut once with the jury's notes", async () => {
  const s = find("rejected");
  const recut = film(s, "recut");
  expect(recut.energy).toBe(s.energy - 20);
  expect(recut.studio!.cut!.quality).toBe(s.studio!.cut!.quality + 15);
  expect(await restore(recut)).toEqual(recut);
  const next = act(recut, "film");
  expect(next.choice?.options["film:recut"]).toBeUndefined();
  expect(next.choice?.options["film:festival"]).toBeUndefined();
  expect(film(recut, "license").cash).toBe(recut.cash + 800);
});

it("keeps older cuts valid and rejects impossible festival records", async () => {
  const s = director();
  expect(await restore(s)).toEqual(s);
  const cut = s.studio!.cut!;
  for (const festival of [
    { year: 17 },
    { year: 33 },
    { year: 31 },
    { year: 32, result: "won" },
    { year: 31, result: "best" },
    { year: 31, result: "won", recut: true },
    null,
  ])
    await expect(
      restore({
        ...s,
        studio: { ...s.studio!, cut: { ...cut, festival } },
      } as Life),
    ).rejects.toThrow();
  await expect(
    restore({ ...s, studio: { ...s.studio!, prizes: -1 } }),
  ).rejects.toThrow();
});
