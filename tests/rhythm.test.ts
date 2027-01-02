import { describe, expect, it } from "vitest";
import { act, start, type Choice, type Life } from "../src/life";
import {
  begin as circle,
  join,
  mate,
  strangers,
  drop,
} from "../src/friends/state";
import { passing, passingLines, passingYear } from "../src/passing";
import { begin as raise } from "../src/raising/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, onlyPromised, quietYear, restYear } from "../src/storyMix";
import { pathTurns, rememberYear, type Path } from "../src/turns";

type Pace = "quiet" | "normal" | "busy";
const life = (seed: number, change: Partial<Life> = {}): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  age: 40,
  end: 90,
  cash: 50000,
  energy: 95,
  used: [],
  choice: null,
  ...change,
});
const seeds = Array.from({ length: 60 }, (_, i) => i + 200);
const full = [37, 38, 39, 40];
const scene = (id: string): Choice => ({
  title: id,
  text: "",
  options: { [id + ":ev:a"]: "Yes" },
});
const head = (s: Life) =>
  Object.keys(s.choice?.options ?? {})[0]?.split(":")[0];
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

// A life with a pursuit, a cause and a berth at sea, answered differently by each seed.
const menus: [string, RegExp[]][] = [
  ["quest:home", [/^quest:start:/]],
  ["quest:home", [/^quest:work$/]],
  ["good:home", [/^good:start:/, /./]],
  ["good:home", [/^good:work$/]],
  ["sea:home", [/^sea:join:/]],
  ["sea:home", [/^sea:short$/]],
  ["date", []],
];
function play(seed: number, pace: Pace, turned: (s: Life) => void) {
  let s = act(act(mixStories(start(seed, "Jo", 18)), "food"), "pace:" + pace);
  const settle = () => {
    for (let i = 0; s.choice && i < 60; i++) {
      const ids = Object.keys(s.choice.options).filter(
        (k) => i > 30 || !/quit|corp|^drift|svc:/.test(k),
      );
      const from = ids.length ? ids : Object.keys(s.choice.options);
      s =
        from
          .map((_, j) => act(s, from[(j + seed + i) % from.length]))
          .find((x) => x !== s) ?? s;
    }
  };
  settle();
  while (s.age < Math.min(65, s.end - 1)) {
    for (const [id, picks] of s.age >= 20 ? menus : []) {
      if (s.choice || (id === "date" && s.dating)) continue;
      s = act(s, id);
      for (const want of picks) {
        const key = Object.keys(s.choice?.options ?? {}).find((k) =>
          want.test(k),
        );
        if (key) s = act(s, key);
      }
      settle();
    }
    const was = s.age;
    for (let i = 0; i < 30 && s.age === was && s.age < s.end; i++) {
      settle();
      s = act({ ...s, cash: Math.max(s.cash, 3000) }, "age");
    }
    if (s.age === was) break;
    turned(s);
    settle();
  }
  return s;
}

describe("the rhythm of a busy life", () => {
  it("keeps each pace inside its own band", () => {
    const share = (pace: Pace) => {
      let years = 0;
      let asked = 0;
      for (let n = 1; n <= 5; n++)
        play(n * 31, pace, (s) => {
          years++;
          if (s.choice) asked++;
        });
      return asked / years;
    };
    const [quiet, normal, busy] = (["quiet", "normal", "busy"] as const).map(
      share,
    );
    expect(normal).toBeGreaterThan(0.48);
    expect(normal).toBeLessThan(0.7);
    expect(quiet).toBeLessThan(normal - 0.05);
    expect(quiet).toBeGreaterThan(0.25);
    expect(busy).toBeGreaterThan(normal + 0.12);
  }, 60000);

  it("brings anything urgent on time, however full life has been", () => {
    for (const seed of seeds)
      for (const pace of ["quiet", undefined] as const) {
        const due = (change: (s: Life) => void) => {
          const s = life(seed, { asked: full, pace, age: 40 });
          change(s);
          return act(s, "age");
        };
        // A partner who said they wouldn’t wait another year.
        const leaving = due((s) => {
          s.dating = true;
          s.memories.push("peer:apart3", "peer:apart2", "peer:apart1");
        });
        expect(leaving.choice?.title).toBe("Two separate lives");
        // Money a lender wants back today.
        const short = due((s) => {
          const on = act(act(s, "market:home"), "market:start:room");
          s.market = { ...on.market!, short: 900 };
        });
        expect(head(short)).toBe("market");
        // A friend’s funeral.
        const wake = due((s) => {
          circle(s);
          const m = join(s, strangers(s)[0]);
          drop(s, m, "died");
          s.friends!.due.push("wake1@" + m.id);
        });
        expect(head(wake) === "mate" || !wake.friends!.due.length).toBe(true);
      }
  }, 60000);

  it("holds an election in the year it’s due", () => {
    for (const seed of seeds.slice(0, 20)) {
      let s = life(seed, { asked: full, age: 40 });
      s = act(act(s, "politics"), "pol:join:common");
      s.choice = null;
      s.politics = { ...s.politics!, candidate: true, next: 41 } as never;
      expect(head(act(s, "age"))).toBe("pol");
    }
  });

  it("doesn’t lose a scene that belongs to one birthday", () => {
    for (const seed of seeds.slice(0, 20)) {
      const s = life(seed, { age: 42, asked: [39, 40, 41, 42] });
      s.memories.push("friend:attend");
      expect(act(s, "age").choice?.title).toBe("A book launch");
    }
  });

  it("asks for promises first, whoever’s turn it is", () => {
    for (const seed of seeds) {
      const s = life(seed, { asked: [36, 37, 38, 39] });
      const paths: Path[] = [
        ["eye", () => (quietYear(s, true) ? null : scene("eye"))],
        ["haul", () => (quietYear(s, true) ? null : scene("haul"))],
        ["spy", () => scene("spy")],
      ];
      expect(pathTurns(s, paths)?.title).toBe("spy");
    }
    expect(onlyPromised(() => quietYear(life(1, { pace: "busy" }), true))).toBe(
      true,
    );
    expect(quietYear(life(1, { pace: "busy" }), true)).toBe(false);
  });

  it("gives every path a fair share, and never the same one twice running", () => {
    for (const seed of seeds) {
      const s = life(seed, { age: 20 });
      const turns: Record<string, number> = { eye: 0, haul: 0, spy: 0 };
      const paths = Object.keys(turns).map((id): Path => [
        id,
        () => (quietYear(s, true) ? null : scene(id)),
      ]);
      let before: string | undefined;
      for (; s.age < 80; s.age++) {
        s.choice = pathTurns(s, paths);
        const now = head(s);
        // Nobody asks twice running while somebody else has something to say.
        if (now) {
          expect(now).not.toBe(before);
          turns[now]++;
        }
        rememberYear(s);
        before = now;
      }
      for (const n of Object.values(turns)) expect(n).toBeGreaterThan(4);
    }
  });

  it("lets a real path put off a scene and still bring it round", () => {
    let held = 0;
    let came = 0;
    for (const seed of seeds.slice(0, 24)) {
      let s = life(seed, { asked: full });
      s = act(act(s, "quest:home"), "quest:start:beast");
      s.choice = null;
      if (!restYear({ ...s, age: 41 }, true)) continue;
      held++;
      for (let i = 0; i < 25; i++) {
        s = act({ ...s, cash: 50000, energy: 95 }, "age");
        const asked = head(s);
        s.choice = null;
        if (asked !== "quest") continue;
        came++;
        break;
      }
    }
    expect(held).toBeGreaterThan(10);
    // A pursuit nobody touches ends after ten years, so in a rare life it gets there first.
    expect(came / held).toBeGreaterThan(0.8);
  }, 30000);

  it("remembers who asked, survives a save and rejects nonsense", async () => {
    const s = life(210, { choice: scene("quest") });
    rememberYear(s);
    expect(s.asker).toBe("quest");
    expect((await save({ ...s, choice: null })).asker).toBe("quest");
    s.choice = null;
    rememberYear(s);
    expect(s).not.toHaveProperty("asker");
    for (const asker of ["", "a:b", 4, null, "x".repeat(21)])
      await expect(save({ ...s, asker } as never)).rejects.toThrow();
  });
});

describe("a line about somebody else", () => {
  const names = (s: Life) => passing(s).map((x) => x.who);

  it("has plenty to say, and says each thing once in a life", () => {
    expect(passingLines.length).toBeGreaterThanOrEqual(60);
    expect(new Set(passingLines).size).toBe(passingLines.length);
    const cores = passingLines.map((t) =>
      t.split("{n}").reduce((a, b) => (b.length > a.length ? b : a)),
    );
    let seen = 0;
    for (const seed of [31, 62, 93]) {
      const s = play(seed, "normal", () => {});
      for (const part of cores) {
        const times = s.log.filter((x) => x.text.includes(part));
        expect(times.length).toBeLessThan(2);
        seen += times.length;
      }
      const ages = s.log
        .filter((x) => cores.some((part) => x.text.includes(part)))
        .map((x) => x.age);
      // Never more than one in a year.
      expect(new Set(ages).size).toBe(ages.length);
      expect(s.log.some((x) => x.text.includes("{n}"))).toBe(false);
    }
    expect(seen).toBeGreaterThan(30);
  }, 60000);

  it("never mentions anybody who’s dead, gone or not speaking to you", () => {
    const s = life(205, { home: "Studio" });
    circle(s);
    const pal = join(s, strangers(s)[0], 60);
    pal.met = 30;
    s.memories.push("child:arrival:20");
    raise(s);
    const before = names(s);
    const child = s.raising?.kids.child;
    expect(before).toContain(pal.name);
    expect(before).toContain("Mum");

    drop(s, mate(s, pal.id)!, "died");
    s.people.mum.lostAt = s.people.dad.lostAt = s.age;
    s.people.friend.trust = 5;
    if (child) child.gone = 39;
    for (const p of s.working?.people ?? []) p.now = "dead";
    const after = names(s);
    for (const name of [pal.name, "Mum", "Dad", s.people.friend.name])
      expect(after).not.toContain(name);
    if (child) expect(after.length).toBeLessThan(before.length);
    const from = s.log.length;
    for (; s.age < 88; s.age++) passingYear(s);
    const told = s.log.slice(from).map((x) => x.text);
    expect(told.length).toBeGreaterThan(0);
    for (const line of told)
      expect(line).not.toMatch(
        new RegExp(`\\b(Mum|Dad|${pal.name}|${s.people.friend.name})\\b`),
      );
  });

  it("reacts to what you’ve done, and only then", () => {
    const lines = (s: Life) =>
      passing(s)
        .flatMap((x) => x.lines)
        .join(" ");
    const s = life(205);
    circle(s);
    expect(lines(s)).not.toMatch(/relay|rent money|court/);
    s.memories.push("fairRun", "giftRent");
    expect(lines(s)).toMatch(/relay/);
    expect(lines(s)).toMatch(/rent money/);
  });

  it("leaves seed 42, older saves and lives lived elsewhere alone", () => {
    for (const change of [{ missing: undefined }, { seed: 42 }]) {
      const s = life(205, change);
      const log = s.log.length;
      for (; s.age < 60; s.age++) passingYear(s);
      expect(s.log).toHaveLength(log);
    }
  });
});
