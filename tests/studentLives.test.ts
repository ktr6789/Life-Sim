import { describe, expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { stories } from "../src/student/events";
import { studying } from "../src/student/state";

// Lives lived by somebody who answers whatever comes, one way for each kind of student.
const styles = [
  "quiet",
  "swot",
  "party",
  "activist",
  "hustler",
  "ghost",
  "cheat",
  "tyrant",
  "mature",
] as const;
type Style = (typeof styles)[number] | "worker";
type Outcome = {
  scenes: number;
  years: number;
  later: number;
  after: number;
  keys: string[];
  s: Life;
};
function live(seed: number, style: Style, until: number): Outcome {
  let s = act(
    mixStories(start(seed, "Jo", 18)),
    style === "worker" || style === "mature" ? "food" : "tech",
  );
  const keys: string[] = [];
  const out = { scenes: 0, years: 0, later: 0, after: 0 };
  let mind = seed;
  const roll = () =>
    (mind = (Math.imul(mind, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const reply = () => {
    for (let i = 0; s.choice && i < 8; i++) {
      const ids = Object.keys(s.choice.options);
      if (ids[0].startsWith("quad:ev:")) keys.push(ids[0].split(":")[2]);
      const next = act(s, ids[Math.floor(roll() * ids.length)]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s.choice = null;
  };
  if (style === "mature") {
    // Straight to the year they go back.
    while (s.age < 34) {
      s = act({ ...s, choice: null }, "age");
      s.choice = null;
    }
    keys.length = 0;
  }
  while (s.age < until && s.age < s.end) {
    if (
      style === "mature" &&
      s.age < 38 &&
      !s.memories.includes("degree:nursing")
    ) {
      Object.assign(s, {
        cash: Math.max(s.cash, 4000),
        energy: 85,
        choice: null,
      });
      s = act(act(act(s, "university"), "uni:nursing"), "uni:pay");
      s = act({ ...s, choice: null }, "university");
      s = act({ ...s, choice: null }, "uni:pay");
      s.choice = null;
    }
    if (
      studying(s) &&
      style !== "quiet" &&
      style !== "worker" &&
      s.student?.kind !== style
    ) {
      s = ["student", "quad:go:kind", "quad:do:kind-" + style].reduce(act, s);
      s.choice = null;
    }
    const taught = studying(s) || s.used.includes("uni:studied");
    const was = s.age;
    const had = keys.length;
    s.cash = Math.max(s.cash, 0);
    s = act({ ...s, choice: null }, "age");
    if (s.age === was && s.choice) {
      reply();
      s = act({ ...s, choice: null, cash: 20000 }, "age");
      if (s.age === was) break;
    }
    reply();
    const seen = keys.length - had;
    if (taught) {
      out.years++;
      out.scenes += seen;
    } else {
      out.after++;
      out.later += seen;
    }
  }
  return { ...out, keys, s };
}

const lives = 30;
const played: Partial<Record<Style, Outcome[]>> = {};
const sum = (style: Style, of: (o: Outcome) => number) =>
  played[style]!.reduce((n, o) => n + of(o), 0);

describe("student lives, start to finish", () => {
  it.each(styles)("plays students who are %s", { timeout: 60000 }, (style) => {
    played[style] = Array.from({ length: lives }, (_, n) =>
      live(n + 101, style, style === "mature" ? 40 : 26),
    );
    const pace = sum(style, (o) => o.scenes) / sum(style, (o) => o.years);
    expect(pace).toBeGreaterThan(0.6);
    expect(pace).toBeLessThan(1.3);
    // No two lives go the same way.
    expect(
      new Set(played[style]!.map((o) => o.keys.join())).size,
    ).toBeGreaterThan(lives * 0.8);
  });
  it("leaves everybody else alone", { timeout: 60000 }, () => {
    for (let n = 1; n <= 12; n++) {
      const { keys, s } = live(n, "worker", 50);
      expect(keys).toEqual([]);
      expect(s.student).toBeUndefined();
    }
  });
  it("makes each kind a different life", async () => {
    const firsts = (style: Style) =>
      sum(style, (o) =>
        Number(o.s.student!.past.some((p) => p.how === "first")),
      );
    expect(firsts("swot")).toBeGreaterThan(firsts("ghost") + 8);
    const thrown = (style: Style) =>
      sum(style, (o) =>
        Number(o.s.student!.past.some((p) => p.how === "expelled")),
      );
    expect(thrown("cheat")).toBeGreaterThan(thrown("swot"));
    const seen = new Set(
      Object.values(played).flatMap((all) => all!.flatMap((o) => o.keys)),
    );
    const open = Object.keys(stories()).filter((k) => {
      const x = stories()[k];
      return !x.forced && ["term", "final"].includes(x.at ?? "term");
    });
    expect(open.filter((k) => seen.has(k)).length).toBeGreaterThan(
      open.length * 0.7,
    );
    for (const all of Object.values(played))
      for (const o of all!.slice(0, 4)) {
        const back = await readBackup(
          new File([await exportBackup(o.s)], "life.json"),
        );
        expect(back.student).toEqual(o.s.student);
      }
  });
  it(
    "comes back now and then for the rest of a long life",
    { timeout: 60000 },
    () => {
      const long = Array.from({ length: 16 }, (_, n) =>
        live(n + 301, "activist", 70),
      );
      const rate =
        long.reduce((n, o) => n + o.later, 0) /
        long.reduce((n, o) => n + o.after, 0);
      expect(rate).toBeGreaterThan(0.02);
      expect(rate).toBeLessThan(0.15);
    },
  );
});
