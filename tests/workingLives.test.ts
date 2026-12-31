import { describe, expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, start } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { isBranch } from "../src/service/state";
import { mixStories } from "../src/storyMix";
import { storyDetails } from "../src/story";
import { onJob } from "../src/working/state";

const tracks = Object.keys(careers).filter((t) => !isBranch(t));
const styles = ["quiet", "climber", "coaster", "craft", "snake", "union"];
function play(seed: number, style: string) {
  let s = act(mixStories(start(seed, "Jo", 18)), "food");
  // Every ordinary career gets its share, from the first proper job.
  const track = tracks[seed % tracks.length];
  const rank = track === "tech" || track === "trade" ? 1 : 0;
  const [job, pay] = careers[track][rank];
  Object.assign(s, { age: 22, track, rank, job, pay, choice: null });
  if (s.living) s.living.role = { track, rank, since: 22 };
  const work: number[] = [];
  const keys = new Set<string>();
  let years = 0;
  for (let guard = 0; s.age < 68 && s.age < s.end && guard < 150; guard++) {
    for (let i = 0; s.choice && i < 6; i++) {
      const ids = Object.keys(s.choice.options);
      if (ids[0].startsWith("work:ev:")) {
        work.push(s.age);
        keys.add(ids[0].split(":")[2]);
      }
      const next = act(s, ids[(seed + s.age) % ids.length]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s.choice = null;
    if (s.job === "Unemployed") s = act(s, "apply");
    if (onJob(s) && style !== "quiet") {
      s = act(s, "working");
      if (s.choice && s.working?.way !== style)
        s = ["work:ways", "work:way:" + style].reduce(act, s);
      else if (s.choice?.options["work:push"]) {
        s = act(s, "work:push");
        if (s.choice) continue;
      } else if (s.choice?.options["work:aims"]) {
        s = act(s, "work:aims");
        s = act(s, Object.keys(s.choice!.options)[seed % 2]);
      }
      s.choice = null;
    }
    // Most people ask every few years.
    if (onJob(s) && s.age % 3 === 0) s = act(s, "raise");
    s.choice = null;
    if (onJob(s)) years++;
    const next = act(s, "age");
    if (next === s) break;
    s = next;
  }
  return { s, work, years, keys };
}
const restore = async (s: ReturnType<typeof play>["s"]) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
describe("two hundred working lives", () => {
  const all: ({ style: string } & ReturnType<typeof play>)[] = [];
  for (const style of styles)
    it(`plays lives that are ${style}`, () => {
      for (let i = 0; i < 36; i++) all.push({ style, ...play(100 + i, style) });
    }, 60_000);
  it("keeps the pace, varies the scenes and lets things go wrong", async () => {
    expect(all.length).toBeGreaterThanOrEqual(200);
    const deeds = (r: (typeof all)[number]) =>
      r.s.working?.deeds.map((d) => d.key) ?? [];
    for (const r of all) expect(new Set(r.work).size).toBe(r.work.length);
    const active = all.filter((r) => r.years >= 25);
    const pace =
      active.reduce((n, r) => n + r.years, 0) /
      active.reduce((n, r) => n + r.work.length, 0);
    const seen = new Set(all.flatMap((r) => [...r.keys]));
    const table = styles.map((style) => {
      const mine = all.filter((r) => r.style === style);
      const share = (test: (r: (typeof all)[number]) => boolean) =>
        Math.round((mine.filter(test).length / mine.length) * 100);
      return {
        style,
        scenes: +(
          mine.reduce((n, r) => n + r.work.length, 0) / mine.length
        ).toFixed(1),
        top: share((r) => r.s.rank >= 3),
        rank: +(mine.reduce((n, r) => n + r.s.rank, 0) / mine.length).toFixed(
          2,
        ),
        jobless: share((r) => (r.s.working?.idle ?? 0) > 0),
        won: share((r) =>
          deeds(r).some((k) =>
            /^(?!.*:lost)(feud|great|corner|mutiny|exit|walkout|nothing):/.test(
              k,
            ),
          ),
        ),
        lost: share((r) => deeds(r).some((k) => k.endsWith(":lost"))),
      };
    });
    console.table(table);
    console.log({
      pace: +pace.toFixed(2),
      active: active.length,
      scenes: seen.size,
    });
    expect(pace).toBeGreaterThan(1.5);
    // Work shares one place in the year with love, children and friends (D143).
    expect(pace).toBeLessThan(3.4);
    expect(seen.size).toBeGreaterThan(70);
    const by = (style: string) => table.find((x) => x.style === style)!;
    expect(by("climber").rank).toBeGreaterThan(by("coaster").rank);
    expect(table.some((x) => x.won > 20)).toBe(true);
    expect(table.some((x) => x.lost > 5)).toBe(true);
    expect(table.every((x) => x.jobless > 0)).toBe(true);
    const orders = all
      .filter((r) => r.style === "quiet")
      .map((r) => [...r.keys].slice(0, 4).join());
    expect(new Set(orders).size).toBeGreaterThan(30);
    for (const r of all.filter((_, i) => i % 6 === 0))
      expect(await restore(r.s)).toEqual(r.s);
    const told = all.filter((r) => r.style === "craft");
    expect(
      told.some((r) =>
        JSON.stringify(storyDetails(r.s)).includes("the backs of things"),
      ),
    ).toBe(true);
  }, 90_000);
});
