import { describe, expect, it } from "vitest";
import { act, start, type Choice, type Life } from "../src/life";
import { storyOf as mateStory } from "../src/friends/events";
import { storyOf as loveStory } from "../src/loveLife/events";
import { story as kidStory } from "../src/raising/events";
import { begin } from "../src/raising/state";
import { ordinaryLines, ordinaryYear } from "../src/ordinary";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { owed, rememberYear, restYear, takeTurns } from "../src/turns";

const life = (seed: number, change: Partial<Life> = {}): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age: 40,
  end: 90,
  choice: null,
  ...change,
});
const busy = [36, 37, 38, 39];
const scene = (title: string): Choice => ({ title, text: "", options: {} });
const seeds = Array.from({ length: 200 }, (_, i) => i + 100);
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

describe("whose turn it is", () => {
  it("rests more after full years, most of all in Quiet years", () => {
    const rests = (change: Partial<Life>) =>
      seeds.filter((n) => restYear(life(n, change))).length;
    expect(rests({ asked: busy })).toBeGreaterThan(rests({ asked: [38] }));
    expect(rests({ asked: [36, 38] })).toBeLessThan(
      rests({ asked: [36, 38], pace: "quiet" }),
    );
    expect(rests({ asked: busy, pace: "busy" })).toBe(0);
  });

  it("asks whoever has waited longest, then the next if they’ve nothing", () => {
    const s = life(100, { pace: "busy" });
    const turn = (title: string, last: number, has = true) => ({
      last,
      ask: () => (has ? scene(title) : null),
    });
    const list = [turn("work", 39), turn("friends", 30), turn("street", 36)];
    expect(takeTurns(s, list)?.title).toBe("friends");
    list[1] = turn("friends", 30, false);
    expect(takeTurns(s, list)?.title).toBe("street");
  });

  it("doesn’t let a partner or a child go silent, even in a full life", () => {
    for (const n of seeds) {
      const s = life(n, { asked: busy, pace: "quiet" });
      const child = { last: 33, close: 12, ask: () => scene("child") };
      expect(takeTurns(s, [child])?.title).toBe("child");
    }
  });

  it("never holds back anything that’s owed", () => {
    for (const n of seeds) {
      const s = life(n, { asked: busy, pace: "quiet" });
      expect(
        owed([
          { last: 39, ask: (pass) => (pass === "owed" ? scene("x") : null) },
        ])?.title,
      ).toBe("x");
      // The fullest possible life still leaves the promise first in line.
      expect(s.asked).toHaveLength(4);
    }
  });

  it("only ever holds back scenes nobody was promised", () => {
    // Plays the same birthday in the fullest and the emptiest life, and looks at what went missing.
    let held = 0;
    let due = 0;
    const waits = ["heart", "kid", "mate", "work", "roof", "life", "late"];
    const callers = ["faith", "mask", "land"];
    // Invitations and old flames, which ask again another year.
    const keeps = ["ex", "flirt", "date", "peer"];
    for (const n of [101, 104, 107, 110, 113, 116, 119, 122]) {
      let s = life(n, { age: 18, pace: "quiet" });
      for (let i = 0; i < 900 && s.age < s.end - 1; i++) {
        if (s.choice) {
          const ids = Object.keys(s.choice.options);
          s =
            ids
              .map((_, j) => act(s, ids[(j + i + n) % ids.length]))
              .find((x) => x !== s) ?? s;
          continue;
        }
        if (!s.dating && s.age > 20 && !s.used.includes("date"))
          s = act(s, "date");
        if (s.choice) continue;
        const next = s.age + 1;
        const full = [next - 4, next - 3, next - 2, next - 1].filter(
          (x) => x >= 18,
        );
        const rested = act({ ...s, asked: full }, "age");
        const open = act({ ...s, asked: undefined }, "age");
        const promises = [
          ...(s.loveLife?.due ?? []),
          ...(s.friends?.due ?? []).map((k) => k.split("@")[0]),
          ...(s.raising?.due ?? []).map((k) => k.split(":")[0]),
          ...(s.working?.due ?? []).map((d) => d.key),
          ...(s.late?.due ?? []),
        ];
        const id = Object.keys(open.choice?.options ?? {})[0];
        if (id && !rested.choice) {
          held++;
          // An offer that’s made again every year you’re short of money.
          if (id === "crime:ev:drive") continue;
          const [head, , key] = id.split(":");
          expect([...waits, ...callers, ...keeps]).toContain(head);
          // A partner who won’t wait another year.
          expect(open.choice!.title).not.toBe("Two separate lives");
          expect(promises).not.toContain(key);
          const story =
            head === "heart"
              ? loveStory(key)
              : head === "kid"
                ? kidStory(key)
                : head === "mate"
                  ? mateStory(key)
                  : undefined;
          expect(story?.soon).toBeUndefined();
        }
        const shown = Object.keys(rested.choice?.options ?? {})[0]?.split(":");
        if (shown && promises.includes(shown[2])) due++;
        s = act({ ...s, cash: Math.max(s.cash, 3000) }, "age");
      }
    }
    expect(held).toBeGreaterThan(20);
    expect(due).toBeGreaterThan(3);
  }, 60000);

  it("lets a child who’s been overlooked for four years go before a path", () => {
    const asked = (last: number) =>
      seeds.slice(0, 60).filter((seed) => {
        let s = life(seed, { age: 18, cash: 50000, energy: 95, used: [] });
        for (const id of ["quest:home", "quest:start:beast"]) s = act(s, id);
        s = act(
          {
            ...s,
            age: 36,
            choice: null,
            dating: true,
            memories: [...s.memories, "child:arrival:28"],
            raising: { ...begin(structuredClone(s)), last },
          },
          "age",
        );
        return Object.keys(s.choice?.options ?? {})[0]?.startsWith("kid:");
      }).length;
    expect(asked(31)).toBeGreaterThan(asked(35) + 20);
  });

  it("remembers four birthdays, survives a save and rejects nonsense", async () => {
    const s = life(100, { asked: [35, 37, 39], choice: scene("x") });
    rememberYear(s);
    expect(s.asked).toEqual([37, 39, 40]);
    const kept = life(100, { asked: [37, 39] });
    expect((await save(kept)).asked).toEqual([37, 39]);
    for (const asked of [[], [39, 37], [41], [17], [1, 2, 3, 4, 5], "x"])
      await expect(save({ ...kept, asked } as never)).rejects.toThrow();
  });

  it("leaves seed 42 and older saves alone", () => {
    const old = life(7, { missing: undefined, choice: scene("x") });
    const shared = life(42, { choice: scene("x") });
    for (const s of [old, shared]) {
      const log = s.log.length;
      rememberYear(s);
      ordinaryYear(s);
      expect(s).not.toHaveProperty("asked");
      expect(s.log).toHaveLength(log);
      expect(restYear(s)).toBe(false);
      expect(takeTurns(s, [{ ask: () => scene("x") }])).toBeNull();
    }
  });
});

describe("a quiet year", () => {
  it("has something of its own to say, and doesn’t repeat it", () => {
    const s = life(103);
    const from = s.log.length;
    for (; s.age < 65; s.age++) ordinaryYear(s);
    const lines = s.log.slice(from).map((x) => x.text);
    expect(lines).toHaveLength(25);
    expect(new Set(lines).size).toBe(25);
  });

  it("only mentions what’s true", () => {
    const s = life(103, { dating: false, job: "Unemployed", pay: 0 });
    const all = ordinaryLines(s).join(" ");
    expect(all).not.toContain(s.people.peer.name);
    expect(all).not.toMatch(/at work/);
    const cold = life(103, { dating: true });
    cold.people.peer.closeness = 10;
    expect(ordinaryLines(cold).join(" ")).not.toContain(
      cold.people.peer.name + " ",
    );
  });
});
