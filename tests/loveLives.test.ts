import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

function mixed(seed: number, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, { age: 19, used: [], energy: 85, mood: 60, choice: null });
  return mixStories(Object.assign(s, rest));
}
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));

// Plays one life from 19, answering the way somebody with that policy would.
const policies: Record<
  string,
  { style?: string; likes: RegExp; looks: number }
> = {
  true: {
    style: "true",
    likes: /yes|stay|stand|tell|like|keep|sorry|help|own|wait|again/,
    looks: 0.8,
  },
  serial: { style: "serial", likes: /yes|again|leave|end|go/, looks: 1 },
  breaker: { style: "breaker", likes: /break|leave|charm|go|no/, looks: 1 },
  digger: {
    style: "digger",
    likes: /yes|take|sign|settle|treat|money|keep/,
    looks: 1,
  },
  open: { style: "open", likes: /yes|open|tell|talk|ask/, looks: 0.9 },
  single: { style: "single", likes: /no|own|alone|home|treatself/, looks: 0 },
  romantic: {
    style: "romantic",
    likes: /yes|gesture|declare|run|grand|go|say/,
    looks: 1,
  },
  runaway: {
    style: "runaway",
    likes: /yes|run|window|date|hint|ring/,
    looks: 1,
  },
  quiet: { likes: /./, looks: 0 },
};
type Outcome = {
  scenes: number;
  years: number;
  partners: number;
  weddings: number;
  longest: number;
  leftBy: number;
  altars: number;
  cash: number;
  mood: number;
  keys: string[];
  life: Life;
};
function live(seed: number, policy: string, until = 52): Outcome {
  const { style, likes, looks } = policies[policy];
  let s = mixed(seed, {
    end: 90,
    cash: 6000,
    job: "Clerk",
    pay: 5200,
    nsfw: policy === "open",
  });
  s.used = [];
  let n = seed * 7919 + policy.length;
  const roll = () => {
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    return n / 4294967296;
  };
  const keys: string[] = [];
  let mood = 0;
  const reply = () => {
    for (let i = 0; i < 8 && s.choice; i++) {
      const ids = Object.keys(s.choice.options).filter(
        (id) => !/^heart:(go|back)/.test(id),
      );
      if (ids[0]?.startsWith("heart:ev:")) keys.push(ids[0].split(":")[2]);
      const own = ids.filter((id) =>
        id.startsWith("heart:")
          ? likes.test(id.split(":").slice(3).join())
          : !/break|divorce|leave|end|apart|fling|affair/.test(id),
      );
      const from = own.length && roll() < 0.75 ? own : ids;
      const next = act(s, from[Math.floor(roll() * from.length)] ?? "x");
      s = next === s ? { ...s, choice: null } : next;
    }
    s = { ...s, choice: null };
  };
  const run = (...path: string[]) => {
    let now = s;
    for (const id of path) {
      const open = now.choice ? now.choice.options : actions(now);
      if (!Object.hasOwn(open, id)) return false;
      now = act(now, id);
    }
    s = now;
    reply();
    return true;
  };
  while (s.age < until && s.age < s.end) {
    // Money and work belong to other parts of the game.
    s.cash = Math.max(s.cash, 2000);
    if (style && s.loveLife?.way !== style)
      run("heart", "heart:go:way", "heart:do:way-" + style);
    if (style && !s.dating && roll() < looks)
      run(
        "heart",
        "heart:go:look",
        "heart:do:look-" +
          ["app", "friends", "class", "bar"][Math.floor(roll() * 4)],
      );
    if (style) {
      const special = Object.keys(act(s, "heart").choice?.options ?? {}).find(
        (id) => id.startsWith("heart:do:"),
      );
      if (special && roll() < 0.6) run("heart", special);
      if (s.dating && !/breaker|serial/.test(policy)) {
        if (roll() < 0.4) run("heart", "heart:go:them", "heart:do:learn");
        if (roll() < 0.3) run("heart", "heart:go:them", "heart:do:gesture");
        if (roll() < 0.25) run("heart", "heart:go:them", "heart:do:ring");
      }
    }
    if (s.dating && roll() < 0.7) run("peer");
    const was = s.age;
    s = act({ ...s, choice: null }, "age");
    if (s.age === was) {
      if (s.choice) reply();
      else break;
    }
    reply();
    mood += s.mood;
  }
  const all = s.loveLife?.matches ?? [];
  return {
    scenes: keys.length,
    years: s.age - 19,
    partners: all.length,
    weddings: all.filter((m) => m.wed !== undefined).length,
    longest: Math.max(0, ...all.map((m) => (m.to ?? s.age) - m.since)),
    leftBy: all.filter((m) => m.how === "leftyou").length,
    altars: s.loveLife?.tally.altars ?? 0,
    cash: s.loveLife?.tally.gifts ?? 0,
    mood: mood / Math.max(1, s.age - 19),
    keys,
    life: s,
  };
}

const lives = 23;
const played: Record<string, Outcome[]> = {};
const mean = (policy: string, of: (o: Outcome) => number) =>
  played[policy].reduce((sum, o) => sum + of(o), 0) / lives;

describe("how love lives turn out", () => {
  // 23 lives lived nine ways is 207 lives.
  it.each(Object.keys(policies))(
    "plays lives that are %s",
    { timeout: 180000 },
    (policy) => {
      played[policy] = Array.from({ length: lives }, (_, n) =>
        live(n + 1, policy),
      );
      const pace = mean(policy, (o) => o.scenes / o.years);
      if (policy === "quiet") expect(pace).toBeLessThan(0.25);
      else {
        // Love shares one place in the year with children, work and friends (D143).
        expect(pace).toBeGreaterThan(0.2);
        expect(pace).toBeLessThan(1.1);
      }
      // The same policy never means the same life.
      const orders = new Set(
        played[policy].map((o) => o.keys.slice(0, 5).join()),
      );
      expect(orders.size).toBeGreaterThan(policy === "quiet" ? 12 : 20);
    },
  );

  it("makes each way of loving a different life", () => {
    expect(mean("serial", (o) => o.partners)).toBeGreaterThan(
      2 * mean("true", (o) => o.partners),
    );
    expect(mean("true", (o) => o.longest)).toBeGreaterThan(
      2 * mean("serial", (o) => o.longest),
    );
    expect(mean("runaway", (o) => o.altars)).toBeGreaterThan(2);
    expect(mean("digger", (o) => o.cash)).toBeGreaterThan(
      4 * mean("romantic", (o) => o.cash),
    );
    expect(mean("single", (o) => o.partners)).toBeLessThan(
      mean("romantic", (o) => o.partners),
    );
    const all = Object.values(played).flat();
    // Partners go for reasons of their own, and some couples last.
    expect(all.filter((o) => o.leftBy > 0).length).toBeGreaterThan(40);
    expect(all.filter((o) => o.longest >= 15).length).toBeGreaterThan(25);
    expect(new Set(all.flatMap((o) => o.keys)).size).toBeGreaterThan(50);
  });
});

it(
  "restores every save through random love lives",
  { timeout: 180000 },
  async () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 16; seed++) {
      let s = mixed(seed, { cash: 30000, end: 60, nsfw: seed % 2 === 0 });
      let n = seed * 7919;
      const roll = (max: number) => {
        n = (Math.imul(n, 1103515245) + 12345) >>> 0;
        return Math.floor((n / 4294967296) * max);
      };
      for (let step = 0; step < 260 && s.age < s.end; step++) {
        const list = s.choice
          ? Object.keys(s.choice.options)
          : roll(3) === 0
            ? ["age"]
            : roll(4) && actions(s).heart
              ? ["heart"]
              : Object.keys(actions(s));
        const id = list[roll(list.length)] ?? "age";
        const next = act(s, id);
        if (next === s) {
          expect(id, "stuck on " + id).not.toMatch(/^heart/);
          s = s.choice ? { ...s, choice: null } : act(s, "age");
          continue;
        }
        s = await save(next);
        expect(s, seed + " " + id).toEqual(next);
      }
      ends.add(JSON.stringify(s.loveLife));
    }
    expect(ends.size).toBe(16);
  },
);
