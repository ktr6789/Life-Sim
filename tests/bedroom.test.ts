import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { likes, loves } from "../src/relationships/bedroom";
import { toys } from "../src/relationships/afterDark";

const couple = (seed: number, patch: Partial<Life> = {}): Life => {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age: 26,
    energy: 100,
    used: [],
    cash: 5000,
    nsfw: true,
    frank: true,
    dating: true,
  });
  s.memories.push("peer:since:25");
  s.people.peer.closeness = 90;
  return Object.assign(s, patch);
};
const valid = async (s: Life) =>
  !!(await readBackup(new File([await exportBackup(s)], "life.json")));
const inBed = (seed: number, patch: Partial<Life> = {}) =>
  act(act(couple(seed, patch), "ask"), "sex");
const moves = (s: Life) =>
  Object.keys(s.choice?.options ?? {}).filter(
    (k) => !/^bed:(ask|none|stop)$/.test(k),
  );

describe("detailed loving mode", () => {
  it("changes nothing until it’s switched on", () => {
    const plain = couple(1);
    delete plain.frank;
    const night = act(act(plain, "ask"), "sex");
    expect(night.choice).toBeNull();
    expect(night.bed).toBeUndefined();
    const off = { ...couple(1), nsfw: false };
    expect(act(off, "frank")).toBe(off);
  });

  it("plays whole nights in any order and saves at every step", async () => {
    const texts = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      let s = inBed(seed, seed % 2 ? { toys: ["wand", "oil"] } : {});
      for (let step = 0; s.choice && step < 12; step++) {
        const ids = Object.keys(s.choice.options).filter(
          (k) => k !== "bed:stop",
        );
        const next = act(s, ids[(seed * 7 + step * 5) % ids.length]);
        expect(next).not.toBe(s);
        expect(await valid(next)).toBe(true);
        s = next;
      }
      expect(s.choice).toBeNull();
      expect(s.bed).toBeUndefined();
      const last = s.log.at(-1)!;
      expect(last.private).toBe(true);
      expect(last.text).not.toMatch(/@|undefined| {2}/);
      texts.add(last.text);
    }
    expect(texts.size).toBeGreaterThan(20);
  });

  it("remembers what they enjoy, and a no stays a no", () => {
    let declined = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = inBed(seed);
      const best = loves(s, "peer")[0];
      const after = act(s, "bed:" + best);
      expect(likes(after, "peer")).not.toBe("");
      for (const move of moves(s)) {
        const next = act(s, move);
        if (!next.choice?.text.includes("Not that one")) continue;
        declined++;
        expect(next.bed!.heat).toBe(0);
        expect(next.choice.options).not.toHaveProperty([move]);
      }
    }
    expect(declined).toBe(20);
  });

  it("says you have no toys until you’ve bought one", () => {
    const none = inBed(3);
    expect(none.choice!.options["bed:none"]).toContain("haven’t bought any");
    const s = act(couple(3), "afterdark");
    expect(Object.keys(s.choice!.options)).toHaveLength(13);
    const bought = act(s, "dark:post:mask");
    expect(bought.cash).toBe(5000 - 30);
    const bed = act(act(bought, "ask"), "sex");
    expect(bed.choice!.options).toHaveProperty(["bed:mask"]);
    expect(bed.choice!.options).not.toHaveProperty(["bed:none"]);
  });

  it("keeps the shop and any scene behind the NSFW switch, for adults", () => {
    expect(actions(couple(4))).toHaveProperty("afterdark");
    expect(actions({ ...couple(4), nsfw: false })).not.toHaveProperty(
      "afterdark",
    );
    expect(actions({ ...couple(4), age: 18 })).not.toHaveProperty("afterdark");
    expect(act(inBed(4), "toggle").choice).toBeNull();
    expect(act(act(couple(4), "afterdark"), "toggle").choice).toBeNull();
  });

  it("stops the moment either of you wants to", () => {
    const s = act(inBed(5), "bed:stop");
    expect(s.choice).toBeNull();
    expect(s.log.at(-1)!.text).toContain("stopped there");
  });

  it("rejects broken records", async () => {
    for (const patch of [
      { toys: ["nonsense"] },
      { toys: ["oil", "oil"] },
      { frank: "yes" },
      { bed: { with: "mum", heat: 0, done: [] } },
    ])
      await expect(valid(couple(6, patch as never))).rejects.toThrow();
    expect(Object.keys(toys)).toHaveLength(6);
  });

  it("works with somebody new, and with somebody secret", async () => {
    const affair = { id: "wyn", name: "Wyn", since: 25, bond: 40 };
    for (const [patch, action, name] of [
      [{ dating: false }, "love:fling", undefined],
      [
        { lovers: { affair, risk: 10, flings: 0, seen: [] } },
        "love:meet",
        "Wyn",
      ],
    ] as const)
      for (let seed = 1; seed <= 12; seed++) {
        let s = act(act(couple(seed, patch as never), "night"), action);
        expect(s.choice!.title).toBe("With " + (name ?? s.bed!.name));
        const who = s.choice!.title.slice(5);
        for (let i = 0; s.bed; i++) {
          const ids = moves(s);
          s = act(s, ids[(seed + i * 3) % ids.length]);
          expect(await valid(s)).toBe(true);
        }
        const told = s.log.at(-1)!;
        expect(told.private).toBe("solo");
        expect(told.text).not.toMatch(/@|undefined| {2}/);
        expect(told.text.includes("stayed at a friend’s")).toBe(s.dating);
        expect(who).not.toBe("They");
      }
  });
});
