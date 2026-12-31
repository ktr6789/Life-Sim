import { describe, expect, it } from "vitest";
import { exportBackup, readBackup } from "../src/save";
import type { Life } from "../src/life";
import { live, policies, tally } from "./beliefLife";

const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const each = 22;
const play = (policy: string) => {
  const all = Array.from({ length: each }, (_, i) => live(100 + i * 7, policy));
  // Never two in one year, and about one every two years at the busiest.
  for (const { scenes } of all)
    for (let i = 1; i < scenes.length; i++)
      expect(scenes[i]).toBeGreaterThan(scenes[i - 1]);
  const t = tally(policy, all);
  expect(t.perYear).toBeLessThan(0.5);
  return t;
};
const count = (ends: Record<string, number>, ...how: string[]) =>
  how.reduce((sum, k) => sum + (ends[k] ?? 0), 0);

describe("whole lives of belief", () => {
  it("lets some bellhouse keepers stay, and few reach the top", () => {
    const { ends, ranks } = play("keeper");
    expect(count(ends, "for life")).toBeGreaterThan(4);
    expect(count(ends, "doubt", "expelled", "scandal")).toBeGreaterThan(2);
    expect(ranks[4] ?? 0).toBeLessThan(11);
  }, 120000);
  it("keeps most of the Quiet House and loses some of it", () => {
    const t = play("companion");
    expect(count(t.ends, "for life")).toBeGreaterThan(5);
    expect(count(t.ends, "love", "drifted", "doubt")).toBeGreaterThan(2);
    expect(t.worth).toBeLessThan(60000);
  }, 120000);
  it("treats an honest healer better than a crooked one", () => {
    const honest = play("healer");
    const crook = play("crook");
    expect(count(honest.ends, "for life")).toBeGreaterThan(3);
    expect(count(crook.ends, "scandal")).toBeGreaterThan(
      count(honest.ends, "scandal"),
    );
    expect(crook.jailed).toBeGreaterThan(honest.jailed);
  }, 120000);
  it("lets people out of the Bright Field in more than one way", () => {
    const { ends, ranks } = play("field");
    expect(count(ends, "escaped")).toBeGreaterThan(2);
    expect(Object.keys(ends).length).toBeGreaterThan(3);
    expect(ranks[4] ?? 0).toBeLessThan(10);
  }, 120000);
  it("builds movements of very different sizes", () => {
    const { ends, ranks } = play("prophet");
    expect(ranks[3] ?? 0).toBeGreaterThan(3);
    expect(ranks[3] ?? 0).toBeLessThan(20);
    expect(Object.keys(ends).length).toBeGreaterThan(2);
  }, 120000);
  it("catches up with some founders who take everything", () => {
    expect(play("tyrant").jailed).toBeGreaterThan(1);
  }, 120000);
  it("leaves sceptics, private people and nobody in particular alone", () => {
    expect(count(play("sceptic").ends, "for life")).toBeGreaterThan(8);
    expect(play("private").perYear).toBeLessThan(0.2);
    expect(play("nobody").scenes).toBeLessThanOrEqual(4);
  }, 120000);
  it("restores every year of random play", async () => {
    for (const policy of Object.keys(policies))
      for (const seed of [11, 53]) {
        const kept: Life[] = [];
        live(seed, policy, (s) => kept.push(structuredClone(s)));
        for (const s of kept) {
          const back = await save(s).catch(
            () => `${policy} ${seed} at ${s.age} won’t restore`,
          );
          expect(back).toEqual(s);
        }
      }
  }, 120000);
});
