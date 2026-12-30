import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { wrongedBirthday } from "../src/crime";
import { begin as beginCrime } from "../src/crime/state";
import { partyChild } from "../src/empire/state";
import { begin as beginPolitics } from "../src/politics/state";
import { activityInvitation, peerOptions } from "../src/relationships/peer";
import { childMilestone, nameChild } from "../src/relationships/parenting";
import { mixStories, type Story } from "../src/storyMix";
import { lately, vary } from "../src/wording";

// Paths built separately share one life. These check that they agree with each other.
function life(seed = 42, age = 40, rest: Partial<Life> = {}) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  return Object.assign(s, { age, home: "Studio", cash: 60000, end: 88 }, rest);
}
function member(s: Life, role: 0 | 1 | 2 | 3 = 1) {
  Object.assign(beginPolitics(s), {
    party: "common",
    role,
    since: s.age,
    polls: 36,
    next: 90,
  });
  return s;
}
const run = {
  since: 39,
  kind: "theft" as const,
  left: 2,
  evidence: 40,
  name: "Robin Hale",
  base: "city" as const,
  papers: false,
  hunt: 0,
};
const entries = (s: Life, age: number) =>
  s.log.filter((x) => x.age === age).map((x) => x.text);

describe("wording", () => {
  it("uses every line before repeating one and ignores amounts", () => {
    const s = life();
    s.log = [];
    const lines = (n: number) => [`Lost $${n}.`, "Rained.", "Won."];
    const seen = [1, 2, 3, 4].map((n) => {
      const text = vary(s, lines(n), 0);
      s.log.push({ age: 40 + n, text });
      return text;
    });
    expect(seen).toEqual(["Lost $1.", "Rained.", "Won.", "Lost $4."]);
  });
  it("remembers a mention for the given years", () => {
    const s = life(42, 45);
    s.log = [{ age: 42, text: "You bought a boat." }];
    expect(lately(s, "a boat", 5)).toBe(true);
    expect(lately(s, "a boat", 3)).toBe(false);
  });
});

describe("office", () => {
  it("offers a member no day-job work", () => {
    expect(actions(life()).jobs).toBeTruthy();
    const sitting = member(life());
    expect(actions(sitting).jobs).toBeUndefined();
    expect(act(sitting, "jobs")).toBe(sitting);
    expect(actions(sitting).politics).toBeTruthy();
  });
  it("doesn't retire a sitting member at 65", () => {
    const text = entries(act(member(life(42, 64)), "age"), 65).join(" ");
    expect(text).toContain("The pension starts when you leave parliament");
    expect(text).not.toContain("You retired");
  });
  it("keeps strangers from cornering a minister", () => {
    const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
    const hits = (make: (seed: number) => Life) =>
      seeds.filter((seed) => wrongedBirthday(make(seed))).length;
    expect(hits((seed) => life(seed))).toBeGreaterThan(0);
    expect(hits((seed) => member(life(seed), 3))).toBe(0);
  });
});

describe("away from home", () => {
  it("words 65 for somebody on the run", () => {
    const s = life(42, 64);
    beginCrime(s).run = { ...run, since: 63 };
    const text = entries(act(s, "age"), 65).join(" ");
    expect(text).toContain("an account you can’t touch");
    expect(text).not.toContain("You retired");
  });
  it("misses a child's milestones", () => {
    const s = life();
    s.memories.push("child:arrival:35", "child:name:Pearl");
    expect(childMilestone(s)).toContain("first drawing on the fridge");
    beginCrime(s).run = run;
    expect(childMilestone(s)).toContain("You worked out which day it was");
  });
});

describe("people", () => {
  it("only hands back keys in the year of a split", () => {
    const s = life(42, 40, { dating: false });
    s.people.peer.closeness = 90;
    s.energy = 100;
    s.memories.push("peer:coast");
    s.exes = [{ id: "original", age: 40, temper: "bitter", city: "Sydney" }];
    expect(Object.keys(peerOptions(s))).toEqual(["peer:chat"]);
    s.age = 45;
    expect(activityInvitation(s)).toBeNull();
    s.exes = [];
    expect(activityInvitation(s)).not.toBeNull();
  });
  it("gives a child a name nobody close already has", () => {
    for (let seed = 1; seed < 60; seed++) {
      const s = life(seed, 30, { name: "Pearl Hugo" });
      nameChild(s, "child");
      nameChild(s, "second");
      const names = s.memories
        .filter((k) => /^(child|second):name:/.test(k))
        .map((k) => k.split(":")[2]);
      expect(new Set(names).size).toBe(2);
      expect(names).not.toContain("Pearl");
      for (const p of Object.values(s.people))
        expect(names).not.toContain(p.name);
    }
  });
  it("leaves names alone in lives saved before the longer list", () => {
    const s = life(42, 30, { missing: undefined });
    const before = [...s.memories];
    nameChild(s, "child");
    expect(s.memories).toEqual(before);
  });
  it("lets work clash with each child's birthday once", () => {
    const s = life();
    s.memories.push("child:arrival:33", "child:name:Pearl");
    s.empire = { history: [], assets: [] } as unknown as Life["empire"];
    expect(partyChild(s)?.name).toBe("Pearl");
    s.empire!.history.push("You missed Pearl’s birthday.");
    expect(partyChild(s)).toBeUndefined();
  });
});

describe("a quieter mix", () => {
  it.each([
    [24, "schoolFair", "Back at the fair"],
    [29, "gamesNight", "One more play"],
    [69, "timeCapsule", "The time capsule"],
    [72, "timeCapsule", "The school magazine"],
  ] as [number, Story, string][])(
    "after %i leaves out %s when the life does",
    (age, story, title) => {
      const next = (missing: Story[]) =>
        act(life(42, age, { missing }), "age").choice?.title;
      expect(next([])).toBe(title);
      expect(next([story])).not.toBe(title);
    },
  );
  it("groups savings lines even when other things happen", () => {
    let s = life();
    for (let i = 0; i < 8; i++) {
      s.log.push({ age: s.age, text: "Something happened." });
      s.choice = null;
      s = act(s, "age");
    }
    expect(s.age).toBe(48);
    const lines = s.log.filter((x) => x.saved !== undefined && x.age > 40);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(4);
  });
});
