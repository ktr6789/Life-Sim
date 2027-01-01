import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { begin as beginCrime } from "../src/crime/state";
import { obituary } from "../src/lateLife/funeral";
import { begin as beginLate } from "../src/lateLife/state";
import { present, storyKeys, storyOf } from "../src/loveLife/events";
import { heartFacts, heartStories } from "../src/loveLife";
import { secrets, wants, ways } from "../src/loveLife/people";
import {
  begin,
  deed,
  did,
  faces,
  part,
  past,
  portrait,
  sync,
  take,
  them,
  type LoveLife,
  type Match,
} from "../src/loveLife/state";
import { begin as beginPolitics } from "../src/politics/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";

function adult(seed = 42, age = 30, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, {
    age,
    cash: 20000,
    job: "Unemployed",
    pay: 0,
    used: [],
    energy: 85,
    mood: 60,
    end: Math.max(s.end, age + 8),
  });
  return Object.assign(s, rest);
}
const mixed = (seed: number, age = 30, rest: Partial<Life> = {}) =>
  mixStories(adult(seed, age, rest));
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((now, id) => {
    expect(
      now.choice ? now.choice.options[id] : actions(now)[id],
      id,
    ).toBeTruthy();
    const next = act(now, id);
    expect(next, id).not.toBe(now);
    return next;
  }, s);
const year = (s: Life) => ({
  ...act({ ...s, choice: null }, "age"),
  choice: null,
});
// A partner of so many years, with whatever traits a test needs.
function couple(s: Life, years = 5, traits: Partial<Match> = {}, wed = false) {
  take(s, faces(s)[0], 65);
  s.people.peer.trust = 60;
  const m = them(s);
  m.since = Math.max(19, s.age - years);
  m.turn = m.since;
  m.nature = "steady";
  Object.assign(m, traits);
  s.memories = s.memories.filter((k) => !k.startsWith("peer:since:"));
  s.memories.push("peer:since:" + m.since);
  if (wed) {
    s.memories.push("vows:quiet");
    m.wed = s.age - 1;
  }
  sync(s);
  return s;
}
const history = (s: Life, n: number) => {
  for (let i = 0; i < n; i++) {
    couple(s, 1);
    part(s, "It ended.", "left");
  }
  return s;
};
const jail = (s: Life) => {
  beginCrime(s).inside = {
    from: s.age - 1,
    until: s.age + 4,
    kind: "burglary",
    conduct: 50,
  };
  s.crime!.record.push({ kind: "burglary", age: s.age - 1, years: 5 });
  return s;
};
// Lives in which each scene might turn up.
const settings: Record<string, (seed: number) => Life> = {
  alone: (n) => {
    const s = history(mixed(n, 36), 3);
    begin(s).way = "single";
    begin(s).ways = { single: 9, breaker: 8 };
    begin(s).hope = 30;
    Object.assign(begin(s).tally, { altars: 2, gestures: 2, hearts: 3 });
    for (const key of ["passed", "other", "visa", "penpal", "got out"])
      begin(s).deeds.push({ key, age: 30, name: "Quinn" });
    return s;
  },
  young: (n) => mixed(n, 24),
  widowed: (n) => {
    const s = couple(mixed(n, 55), 20, {}, true);
    s.memories.push("peer:lost:52");
    s.dating = false;
    sync(s);
    past(s).at(-1)!.to = 52;
    return s;
  },
  new: (n) => couple(mixed(n, 27), 2),
  engaged: (n) => {
    const s = couple(mixed(n, 29), 4, { trade: "carpets" });
    s.memories.push("vows:engaged");
    return s;
  },
  long: (n) => {
    const s = couple(
      mixed(n, 62),
      28,
      { gave: ["job", "drums"], got: ["thursdays"], trade: "boats" },
      true,
    );
    begin(s).ways = { true: 12 };
    deed(s, "inlaw", "Lorraine");
    return s;
  },
  middle: (n) =>
    couple(
      mixed(n, 46, { job: "Barista", pay: 3400 }),
      12,
      { trade: "surgeon" },
      true,
    ),
  visa: (n) => {
    const s = couple(mixed(n, 30), 1, {}, true);
    deed(s, "visa", s.people.peer.name);
    return s;
  },
  open: (n) => {
    const s = couple(mixed(n, 38, { nsfw: true }), 6, {}, true);
    s.lovers = { risk: 0, flings: 1, open: true, seen: [] };
    begin(s).ways = { open: 5 };
    return s;
  },
  three: (n) => {
    const s = settings.open(n);
    const p = faces(s)[0];
    begin(s).third = { id: p.id, name: p.name, since: s.age };
    deed(s, "three", p.name);
    return s;
  },
  afraid: (n) => couple(mixed(n, 30), 1, { nature: "grip" }),
  inside: (n) => jail(mixed(n, 33)),
  adrift: (n) =>
    mixed(n, 33, {
      dropout: { path: "land", build: 2, crops: 2, since: 31 },
    } as Partial<Life>),
  crooked: (n) => {
    const s = couple(mixed(n, 35), 5);
    Object.assign(beginCrime(s), { stash: 24000, heat: 60, jobs: 5 });
    return s;
  },
  office: (n) => {
    const s = couple(mixed(n, 45), 8, {}, true);
    beginPolitics(s).role = 1;
    return s;
  },
  uniform: (n) => {
    const s = couple(mixed(n, 32), 5);
    Object.assign(s, { track: "police", rank: 1, pay: 4000, job: "Constable" });
    return s;
  },
  boss: (n) => {
    const s = couple(mixed(n, 45), 8, {}, true);
    s.empire = {
      firm: {
        trade: "cafe",
        cash: 90000,
        profit: 20000,
        debt: 0,
        sites: 2,
        years: 6,
        staffed: true,
        upgraded: false,
        quality: 60,
        stage: "private",
        ousted: false,
        partner: false,
      },
      assets: [],
      moved: 0,
      history: [],
    } as unknown as Life["empire"];
    return s;
  },
  royal: (n) => {
    const s = couple(mixed(n, 25), 1);
    s.log.push({
      age: 24,
      text: `You and ${s.people.peer.name} began dating. The wedding could wait.`,
    });
    return s;
  },
};
const secretive = Object.keys(secrets).map(
  (secret) =>
    [
      "secret-" + secret,
      (n: number) =>
        couple(mixed(n, 40), 5, { secret: secret as Match["secret"] }),
    ] as const,
);
const wanting = Object.keys(wants).map(
  (want) =>
    [
      "want-" + want,
      (n: number) => couple(mixed(n, 31), 4, { want: want as Match["want"] }),
    ] as const,
);
const everywhere = [...Object.entries(settings), ...secretive, ...wanting];
// These need a record another part of the game writes.
const elsewhere = new Set(["boardroom", "lateshift", "arranged"]);

function clean(texts: string[], id: string) {
  for (const text of texts) {
    expect(text, id).not.toMatch(
      /undefined|NaN|null|\[object| {2}|[{}]|'|@|\.\.|,,/,
    );
    expect(text.trim().length, id).toBeGreaterThan(1);
  }
}

describe("a love life", () => {
  it("opens at 19 and leaves old saves and the starter life alone", async () => {
    const child = act(start(42, "Jo", 18), "food");
    expect(actions({ ...child, choice: null })).not.toHaveProperty("heart");
    let s = adult(42, 22);
    expect(await save(s)).toEqual(s);
    for (let n = 0; n < 6; n++) s = year(s);
    expect(s.loveLife).toBeUndefined();
    // The same life with the shared mix still gets nothing uninvited.
    let mix = mixStories(adult(42, 22));
    for (let n = 0; n < 6; n++) mix = year(mix);
    expect(mix.loveLife).toBeUndefined();
    const open = pick(
      adult(42, 22),
      "heart",
      "heart:go:way",
      "heart:do:way-romantic",
    );
    expect(open.loveLife?.way).toBe("romantic");
    expect(await save(open)).toEqual(open);
    expect(year(open).loveLife?.ways.romantic).toBe(1);
  });

  it("introduces different people to different lives", () => {
    const first = new Set<string>();
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const s = mixed(seed, 25);
      const p = faces(s)[0];
      const it = portrait(s, p.id);
      expect(portrait(mixed(seed, 25), p.id)).toEqual(it);
      first.add(p.id);
      kinds.add([it.nature, it.want, it.limit].join());
    }
    expect(first.size).toBeGreaterThan(9);
    expect(kinds.size).toBeGreaterThan(40);
  });

  it("asks someone out, and the odds shown are the odds used", () => {
    let said = 0;
    let shown = 0;
    let n = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = pick(
        mixed(seed, 25),
        "heart",
        "heart:go:look",
        "heart:do:look-class",
      );
      const [id, label] = Object.entries(s.choice!.options)[0];
      shown += Number(/(\d+)%/.exec(label)![1]);
      const next = act(s, id);
      n++;
      if (next.dating) {
        said++;
        expect(them(next).name).toBe(next.people.peer.name);
      } else expect(did(next, "passed over")).toBeTruthy();
    }
    expect(Math.abs((said / n) * 100 - shown / n)).toBeLessThan(9);
  });

  it("learns who someone is, one fact a year", () => {
    let s = couple(adult(42, 30, { cash: 200000 }), 3);
    for (let n = 0; n < 3; n++)
      s = year(pick(s, "heart", "heart:go:them", "heart:do:learn"));
    expect(them(s).known).toEqual(["nature", "want", "limit"]);
    expect(actions(s)).toHaveProperty("heart");
    expect(act(s, "heart").choice!.text).toContain("won’t forgive");
  });

  it("hears about every relationship other parts of the game start or end", () => {
    let s = couple(adult(42, 30), 6, {}, true);
    const name = s.people.peer.name;
    s = pick(s, "heart", "heart:go:them", "heart:do:leave");
    const leave = Object.keys(s.choice!.options).find((id) =>
      /divorce|breakup|end/.test(id),
    )!;
    s = year(act(s, leave));
    if (s.dating) return expect(them(s).name).toBe(name);
    expect(past(s).at(-1)).toMatchObject({ name, how: "ended", since: 24 });
  });

  it("always has a way out of a frightening relationship", async () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = settings.afraid(seed);
      s.cash = 0;
      s.energy = 0;
      s.choice = present(s, "grip1");
      s.loveLife!.seen.push("grip1@" + them(s).id);
      const name = s.people.peer.name;
      const stayed = act(s, "heart:ev:grip1:stay");
      expect(stayed.dating).toBe(true);
      expect(stayed.loveLife!.due).toContain("grip2");
      const safe = pick({ ...stayed, choice: null }, "heart", "heart:do:safe");
      expect(safe.dating).toBe(false);
      expect(past(safe).at(-1)).toMatchObject({ name, how: "safe" });
      expect(safe.loveLife!.due).toContain("free");
      expect(await save(safe)).toEqual(safe);
      expect(heartStories(safe).join(" ")).toContain("got out");
    }
  });

  it("keeps controlling partners uncommon, and never in old saves", () => {
    let met = 0;
    let all = 0;
    for (let seed = 1; seed <= 300; seed++) {
      for (const p of faces(mixed(seed, 25)).slice(0, 3)) {
        all++;
        if (portrait(mixed(seed, 25), p.id).nature === "grip") met++;
      }
      const old = adult(seed, 25);
      for (const p of faces(old))
        expect(portrait(old, p.id).nature).not.toBe("grip");
    }
    expect(met / all).toBeGreaterThan(0.03);
    expect(met / all).toBeLessThan(0.13);
  });

  it("runs from an altar and has it said at the funeral", () => {
    const s = settings.engaged(3);
    begin(s).way = "runaway";
    const eve = pick(s, "heart", "heart:do:date");
    const run = Object.keys(eve.choice!.options).find((id) =>
      /run|window|bolt/.test(id),
    )!;
    expect(run).toBeTruthy();
    const gone = act(eve, run);
    expect(gone.dating).toBe(false);
    expect(gone.loveLife!.tally.altars).toBe(1);
    gone.loveLife!.tally.altars = 3;
    expect(heartFacts(gone).join(" ")).toContain("3 people at the altar");
    gone.age = 74;
    gone.end = 74;
    beginLate(gone);
    expect(obituary(gone)).toContain("3 people at the altar");
    expect(storySnapshot(gone).text).toContain("window");
  });
});

describe("every scene and every save", () => {
  it(
    "reads cleanly and saves after every answer",
    { timeout: 60000 },
    async () => {
      const played = new Set<string>();
      const kept = new Set<string>();
      let answers = 0;
      for (const [where, make] of everywhere)
        for (const seed of [3, 8, 21])
          for (const key of storyKeys()) {
            const s = make(seed);
            begin(s);
            const story = storyOf(key);
            if (story.when && !story.when(s)) continue;
            if (key === "arranged") continue;
            played.add(key);
            const c = present(s, key)!;
            const ids = Object.keys(c.options);
            expect(ids.length, where + " " + key).toBeGreaterThan(1);
            expect(ids.length, key).toBeLessThan(5);
            clean([c.title, c.text, ...Object.values(c.options)], key);
            for (const id of ids) {
              const next = act({ ...structuredClone(s), choice: c }, id);
              answers++;
              expect(next.choice?.title, where + id).not.toBe(c.title);
              clean(
                [
                  ...next.log.slice(s.log.length).map((e) => e.text),
                  ...heartStories(next),
                  ...heartFacts(next),
                ],
                id,
              );
              expect(
                next.log.length > s.log.length || !!next.choice,
                "silent " + id,
              ).toBe(true);
              for (const n of [next.energy, next.mood, next.fitness])
                expect(n >= 0 && n <= 100, id).toBe(true);
              if (!kept.has(id) && !/^(boss|uniform|office)$/.test(where)) {
                kept.add(id);
                expect(await save(next), id).toEqual(next);
              }
            }
          }
      expect(
        storyKeys().filter((k) => !played.has(k) && !elsewhere.has(k)),
      ).toEqual([]);
      expect(answers).toBeGreaterThan(400);
    },
  );

  it("reads the palace match cleanly", async () => {
    const s = settings.royal(5);
    const c = present(s, "arranged")!;
    for (const id of Object.keys(c.options)) {
      const next = act({ ...structuredClone(s), choice: c }, id);
      clean(
        next.log.slice(s.log.length).map((e) => e.text),
        id,
      );
      expect(await save(next)).toEqual(next);
    }
  });

  it(
    "opens every page and action of the menu",
    { timeout: 60000 },
    async () => {
      const done = new Set<string>();
      for (const [where, make] of Object.entries(settings))
        for (const way of [undefined, ...Object.keys(ways)]) {
          const s = make(8);
          if (s.crime?.inside || s.dropout) continue;
          if (way) begin(s).way = way as LoveLife["way"];
          them(s).strain = 50;
          const walk = async (now: Life, depth: number) => {
            const c = now.choice!;
            clean([c.title, c.text, ...Object.values(c.options)], where);
            for (const id of Object.keys(c.options)) {
              if (!id.startsWith("heart:")) continue;
              const next = act(now, id);
              expect(next, where + " " + way + " " + id).not.toBe(now);
              if (id === "heart:go:home" || id === "heart:back") continue;
              if (id.startsWith("heart:go:")) {
                if (depth < 3) await walk(next, depth + 1);
                continue;
              }
              const verb = id.split(":").slice(0, 3).join(":");
              const fresh = !done.has(verb) || !way;
              done.add(verb);
              clean(
                next.log.slice(now.log.length).map((e) => e.text),
                id,
              );
              if (fresh && !/^(boss|uniform|office)$/.test(where))
                expect(await save(next), id).toEqual(next);
            }
          };
          await walk(act(s, "heart"), 0);
        }
      for (const id of [
        ...["learn", "gesture", "out", "give", "ask", "help", "ring", "leave"],
        ...["write", "letter", "lamp", "swap", "break", "money", "treat"],
        ...["settle", "open", "terms", "treatself", "date", "hint", "declare"],
      ])
        expect(done, id).toContain("heart:do:" + id);
    },
  );

  it("rejects damaged records", async () => {
    const bad: ((l: LoveLife) => void)[] = [
      (l) => (l.hope = 101),
      (l) => (l.talk = 1.5),
      (l) => (l.since = 12),
      (l) => (l.way = "saint" as LoveLife["way"]),
      (l) => (l.ways = { true: 90 }),
      (l) => (l.matches[0].nature = "wicked" as Match["nature"]),
      (l) => (l.matches[0].trade = "toString" as Match["trade"]),
      (l) => (l.matches[0].id = "nobody"),
      (l) => (l.matches[0].since = 99),
      (l) => (l.matches[0].to = 30),
      (l) => (l.matches[0].how = "left"),
      (l) => (l.matches[0].strain = -1),
      (l) => (l.matches[0].known = ["shoe" as "want"]),
      (l) => (l.matches[0].gave = ["soul" as "job"]),
      (l) => l.matches.push({ ...l.matches[0], id: "quinn" }),
      (l) => (l.third = { id: "", name: "", since: 30 }),
      (l) => (l.tally.hearts = -1),
      (l) => (l.deeds = [{ key: "visa", age: 200 }]),
      (l) => (l.due = [4 as unknown as string]),
      (l) => (l.last = 99),
      (l) => Object.assign(l, { extra: 1 }),
    ];
    const good = couple(adult(), 4);
    expect(await save(good)).toEqual(good);
    for (const damage of bad) {
      const s = couple(adult(), 4);
      damage(begin(s));
      await expect(save(s), String(damage)).rejects.toThrow();
    }
  });
});

it("takes the one-night answer away when adult content is switched off on a date", () => {
  const s = mixed(7, 30, { nsfw: true });
  s.choice = {
    title: "An evening with Ren",
    text: "Soup.",
    options: {
      "heart:do:date-yes:ren": "Ask to see them again",
      "heart:do:date-night:ren": "One night, and you both know it",
      "love:fling": "Go home with someone",
      "heart:do:date-no:ren": "Say goodnight and mean goodbye",
    },
  };
  const off = act(s, "toggle");
  expect(off.nsfw).toBe(false);
  expect(Object.keys(off.choice!.options)).toEqual([
    "heart:do:date-yes:ren",
    "heart:do:date-no:ren",
  ]);
});
