import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { begin as beginCrime } from "../src/crime/state";
import { habit } from "../src/habits";
import {
  answer,
  fits,
  mateBirthday,
  present,
  storyKeys,
  storyOf,
  subject,
} from "../src/friends/events";
import { flaws, secrets, ways, type Secret } from "../src/friends/people";
import {
  begin,
  circle,
  deed,
  did,
  drop,
  foe,
  hate,
  join,
  mark,
  mate,
  old,
  pals,
  rift,
  settle,
  strangers,
  type Friends,
  type Mate,
} from "../src/friends/state";
import { mateFacts, mateRites, mateStories } from "../src/friends/story";
import { lose, mateYear } from "../src/friends/year";
import { obituary } from "../src/lateLife/funeral";
import { begin as beginLate, nemesis } from "../src/lateLife/state";
import { faces, take, them } from "../src/loveLife/state";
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
    choice: null,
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
// A circle of so many people, with whatever a test needs to be true of the first.
function gather(s: Life, n = 3, first: Partial<Mate> = {}, years = 8) {
  begin(s);
  for (let i = 0; i < n; i++) {
    const m = join(s, strangers(s)[0], 60 - i * 5);
    m.met = Math.max(19, s.age - years);
    if (!i) Object.assign(m, first);
  }
  return s;
}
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
const past = (key: string, s: Life) => ({
  past: [{ key, age: s.age - 1 }],
});
const with1 = (n: number, first: Partial<Mate>, age = 34) =>
  gather(mixed(n, age), 3, first);

// Lives in which each scene might turn up.
const settings: Record<string, (seed: number) => Life> = {
  alone: (n) => {
    const s = mixed(n, 32);
    begin(s).lone = 80;
    return s;
  },
  young: (n) => gather(mixed(n, 27), 2, {}, 4),
  older: (n) => gather(mixed(n, 64), 2),
  group: (n) => {
    const s = gather(mixed(n, 40), 4);
    deed(s, "named", "The Executors");
    return s;
  },
  feud: (n) => {
    const s = gather(mixed(n, 40), 3);
    rift(s, pals(s)[0], pals(s)[1]);
    return s;
  },
  split: (n) => {
    const s = gather(mixed(n, 50), 3);
    begin(s).split = 44;
    return s;
  },
  richer: (n) => gather(mixed(n, 35, { cash: 500 }), 2, { cash: 3 }),
  poorer: (n) => gather(mixed(n, 35, { cash: 300000 }), 2, { cash: 0 }),
  drifted: (n) => {
    const s = gather(mixed(n, 55), 3);
    drop(s, pals(s)[0], (["row", "left", "drift"] as const)[n % 3]);
    begin(s).mates.find((m) => m.gone)!.gone!.age = 40;
    return s;
  },
  lent: (n) => {
    const s = with1(n, { cash: n % 2, flaw: n % 2 ? "late" : "borrow" });
    deed(s, "lent", pals(s)[0].name);
    begin(s).deeds[0].age -= 2;
    return s;
  },
  ventures: (n) => {
    const s = with1(n, { bond: 70 });
    for (const key of ["business", "trip", "heron", "pact"])
      deed(s, key, pals(s)[0].name);
    for (const d of begin(s).deeds) d.age -= n === 8 ? 14 : 2;
    begin(s).shack = { with: pals(s)[0].id, since: 28 };
    return s;
  },
  heronOld: (n) => {
    const s = gather(mixed(n, 66), 2, {}, 40);
    deed(s, "heron", pals(s)[0].name);
    begin(s).deeds[0].age = 40;
    begin(s).tontine = { since: 40, pot: 9000 };
    lose(s, pals(s)[1]);
    return s;
  },
  empty: (n) => {
    const s = gather(mixed(n, 74), 3, {}, 40);
    begin(s).tontine = { since: 40, pot: 9000 };
    begin(s).shack = { with: pals(s)[0].id, since: 50 };
    for (const m of pals(s)) lose(s, m);
    s.people.friend.trust = n % 2 ? 60 : 5;
    return s;
  },
  godparent: (n) => {
    const s = with1(n, { bond: 70 });
    deed(s, "godparent", pals(s)[0].name);
    if (n % 2) pals(s)[0].place = "inside";
    else lose(s, pals(s)[0]);
    return s;
  },
  ward: (n) => {
    const s = gather(mixed(n, 45), 2);
    begin(s).ward = { name: "Edwin", from: "Kofi", since: 38, was: 7 };
    return s;
  },
  wardGrown: (n) => {
    const s = settings.ward(n);
    s.age = 56;
    begin(s).ward!.left = 49;
    return s;
  },
  drinker: (n) =>
    with1(n, { flaw: n % 2 ? "drink" : "cards", ill: 32, cash: 1 }),
  ailing: (n) => {
    const s = gather(mixed(n, 60), 3, { ill: 58 }, 20);
    lose(s, pals(s)[1]);
    begin(s).mates.find((m) => m.gone)!.gone!.age = 58;
    return s;
  },
  sore: (n) => with1(n, { sore: 70 }),
  wedded: (n) => with1(n, { ...past("wedbad", mixed(n, 34)), spouse: "Ida" }),
  windfall: (n) => with1(n, { ...past("rich", mixed(n, 34)), cash: 3 }),
  faithful: (n) => with1(n, past("faith", mixed(n, 34))),
  proud: (n) => with1(n, past("famous", mixed(n, 55)), 55),
  jailed: (n) => with1(n, { place: "inside" }),
  inside: (n) => jail(gather(mixed(n, 33), 2)),
  adrift: (n) =>
    gather(
      mixed(n, 33, {
        dropout: { path: "land", build: 2, crops: 2, since: 31 },
      } as Partial<Life>),
      2,
    ),
  care: (n) => {
    const s = gather(mixed(n, 78), 2);
    beginLate(s).place = {
      kind: "council",
      since: 76,
      standing: 50,
      post: 0,
    };
    s.home = "Temporary room";
    return s;
  },
  crooked: (n) => {
    const s = gather(mixed(n, 35), 2);
    Object.assign(beginCrime(s), { heat: 60, jobs: 5 });
    return s;
  },
  office: (n) => {
    const s = gather(mixed(n, 45), 2);
    beginPolitics(s).role = 1;
    return s;
  },
  uniform: (n) => {
    const s = gather(mixed(n, 32), 2);
    Object.assign(s, { track: "police", rank: 1, pay: 4000, job: "Constable" });
    return s;
  },
  boss: (n) => {
    const s = gather(mixed(n, 45), 2, { cash: 2 });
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
        quality: 2,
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
  hooked: (n) => {
    const s = gather(mixed(n, 35), 2);
    Object.assign(habit(s, "gambling"), { hooked: true, urge: 70 });
    return s;
  },
  couple: (n) => {
    const s = gather(mixed(n, 36), 2, { secret: "you" });
    take(s, faces(s)[0], 65);
    them(s).nature = "steady";
    them(s).since = 30;
    return s;
  },
  parent: (n) => {
    const s = gather(mixed(n, 44), 2);
    s.memories.push("child:arrival:29", "child:name:Juno");
    s.raising = {
      kids: {
        child: {
          since: 29,
          warm: 60,
          trust: 55,
          free: 50,
          load: 10,
          styles: {},
          deeds: [],
        },
      },
      seen: [],
      due: [],
    };
    return s;
  },
  employed: (n) => gather(mixed(n, 30, { job: "Barista", pay: 3400 }), 1),
  enemy: (n) => {
    const s = gather(mixed(n, 45), 2);
    const e = hate(s, (["space", "envy", "job"] as const)[n % 3]);
    e.since = 36;
    e.cost = n % 2 ? 4000 : 0;
    return s;
  },
  exFriend: (n) => {
    const s = gather(mixed(n, 45), 3);
    hate(s, "betray", pals(s)[0]).since = 36;
    return s;
  },
  outlived: (n) => {
    const s = settings.enemy(n);
    settle(s, "died");
    return s;
  },
};
const secretive = Object.keys(secrets).map(
  (secret) =>
    [
      "secret-" + secret,
      (n: number) => with1(n, { secret: secret as Secret, spouse: "Ida" }),
    ] as const,
);
const styled = Object.keys(ways).map(
  (way) =>
    [
      "way-" + way,
      (n: number) => {
        const s = gather(mixed(n, 40), n % 2 ? 0 : 3);
        if (n % 2 && way !== "loner") gather(s, 3);
        begin(s).way = way as Friends["way"];
        begin(s).ways = { [way]: 6 };
        return s;
      },
    ] as const,
);
const everywhere = [...Object.entries(settings), ...secretive, ...styled];
// These lives are sketched in too lightly for the rest of the game to save.
const sketch = /^(boss|uniform|office|adrift)$/;

function clean(texts: string[], id: string) {
  for (const text of texts) {
    expect(text, id).not.toMatch(
      /undefined|NaN|null|\[object| {2}|[{}]|'|@|\.\.|,,|\$\D/,
    );
    expect(text.trim().length, id).toBeGreaterThan(1);
  }
}

describe("friends and enemies", () => {
  it("opens at 19 and leaves old saves and the starter life alone", async () => {
    const child = act(start(42, "Jo", 18), "food");
    expect(actions({ ...child, choice: null })).not.toHaveProperty("mates");
    let s = adult(42, 22);
    expect(await save(s)).toEqual(s);
    let mix = mixStories(adult(42, 22));
    for (let n = 0; n < 8; n++) {
      s = year(s);
      mix = year(mix);
    }
    expect(s.friends).toBeUndefined();
    expect(mix.friends).toBeUndefined();
    // Asking for it works anywhere.
    const open = pick(adult(42, 22), "mates", "mate:go:way", "mate:do:way-fun");
    expect(open.friends?.way).toBe("fun");
    expect(await save(open)).toEqual(open);
    expect(year(open).friends?.ways.fun).toBe(1);
  });

  it("gives each life its own people, who share no names with anyone else", () => {
    const first = new Set<string>();
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const s = gather(mixed(seed), 6);
      const again = gather(mixed(seed), 6);
      expect(s.friends).toEqual(again.friends);
      first.add(pals(s)[0].name);
      kinds.add([pals(s)[0].nature, pals(s)[0].job, pals(s)[0].flaw].join());
      const names = [
        s.name,
        ...Object.values(s.people).map((p) => p.name),
        ...pals(s).map((m) => m.name),
      ];
      expect(new Set(names).size).toBe(names.length);
    }
    expect(first.size).toBeGreaterThan(11);
    expect(kinds.size).toBeGreaterThan(45);
  });

  it(
    "keeps the school friend in the circle and never loses them",
    { timeout: 30000 },
    () => {
      for (let seed = 1; seed <= 12; seed++) {
        let s = gather(mixed(seed, 25, { end: 90 }), 5);
        const name = s.people.friend.name;
        expect(circle(s)[0].name).toBe(name);
        while (s.age < 88) s = year({ ...s, cash: 9000 });
        expect(old(s).name).toBe(name);
        expect(old(s).gone).toBeUndefined();
        expect(pals(s).length).toBeLessThan(6);
      }
    },
  );

  it("uses the odds it shows", () => {
    let made = 0;
    let shown = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = pick(mixed(seed, 28), "mates");
      shown += Number(/(\d+)%/.exec(s.choice!.options["mate:do:meet"])![1]);
      const next = act(s, "mate:do:meet");
      made += pals(next).length;
      expect(next.energy).toBe(s.energy - 20);
    }
    expect(Math.abs((made - shown / 100) / 3)).toBeLessThan(9);
  });

  it("remembers who died, who was hated and who came", () => {
    const s = gather(mixed(5, 70, { end: 71 }), 4, {}, 40);
    lose(s, pals(s)[3]);
    const e = hate(s, "space");
    e.since = 40;
    beginLate(s);
    s.age = 71;
    expect(mateFacts(s).join(" ")).toContain(`Hated ${e.name} for 31 years`);
    expect(obituary(s)).toContain(e.name);
    expect(mateRites(s).join(" ")).toContain("by the gate in the rain");
    expect(storySnapshot(s).text).toContain("You buried ");
    // A feud that went cold is the grudge old age brings back.
    settle(s, "tired");
    foeOver(s, 60);
    expect(nemesis(s).name).toBe(e.name);
  });

  it("lets an enemy act, cost money and end", { timeout: 20000 }, () => {
    const ends = new Set<string>();
    let moved = 0;
    let cost = 0;
    for (let seed = 1; seed <= 30; seed++) {
      let s = gather(mixed(seed, 30, { end: 90 }), 2);
      hate(s, "space");
      for (let n = 0; n < 25 && foe(s); n++) {
        s.friends!.foes[0].heat = Math.max(30, s.friends!.foes[0].heat);
        s = act({ ...s, choice: null, cash: 20000 }, "age");
        if (
          s.choice?.title &&
          /mate:ev:foe/.test(Object.keys(s.choice.options)[0])
        )
          s = act(s, Object.keys(s.choice.options)[0]);
      }
      const e = s.friends!.foes[0];
      moved += e.moves;
      cost += e.cost;
      if (e.over) ends.add(e.over.how);
    }
    expect(moved / 30).toBeGreaterThan(5);
    expect(cost).toBeGreaterThan(10000);
    expect(ends.size).toBeGreaterThan(1);
  });

  it("turns an enemy into a friend, and a friend into an enemy", async () => {
    const s = settings.enemy(3);
    const name = foe(s)!.name;
    s.choice = present(s, "foe-ruin");
    const next = act(s, "mate:ev:foe-ruin:-:lamp");
    expect(foe(next)).toBeUndefined();
    expect(pals(next).map((m) => m.name)).toContain(name.split(" ")[0]);
    expect(await save(next)).toEqual(next);
    const cross = settings.sore(3);
    const m = pals(cross)[0];
    cross.choice = present(cross, "fallout", m.id);
    const war = act(cross, `mate:ev:fallout:${m.id}:war`);
    expect(foe(war)?.name).toBe(m.name);
    expect(mate(war, m.id)!.gone?.how).toBe("foe");
    expect(await save(war)).toEqual(war);
  });

  it("waits for scenes later life has promised, and for home", () => {
    const s = settings.sore(3);
    s.friends!.due = ["fallout@" + pals(s)[0].id];
    const jailed = jail(structuredClone(s));
    expect(mateBirthday(jailed)?.title ?? "").not.toContain("kept a list");
    expect(jailed.friends!.due).toHaveLength(1);
    const old = structuredClone(s);
    old.late = { due: ["x"] } as unknown as Life["late"];
    expect(mateBirthday(old)).toBeNull();
    expect(mateBirthday(s)?.title).toContain("kept a list");
  });
});
function foeOver(s: Life, age: number) {
  s.friends!.foes.at(-1)!.over!.age = age;
}

describe("every scene and every save", () => {
  it(
    "reads cleanly and saves after every answer",
    { timeout: 60000 },
    async () => {
      const played = new Set<string>();
      const kept = new Set<string>();
      const results = new Set<string>();
      let answers = 0;
      for (const [where, make] of everywhere)
        for (const seed of [3, 8, 21]) {
          const base = make(seed);
          for (const key of storyKeys()) {
            const x = storyOf(key)!;
            if (x.places ? false : !!base.dropout || !!base.crime?.inside)
              continue;
            const s = structuredClone(base);
            if (x.forced ? !forced(s, key) : !fits(s, x)) continue;
            const who = x.who
              ? (subject(s, key, x) ?? pals(s)[0]?.id)
              : undefined;
            if (x.who && !who) continue;
            played.add(key);
            const c = present(s, key, who)!;
            const ids = Object.keys(c.options);
            expect(ids.length, where + " " + key).toBeGreaterThan(1);
            expect(ids.length, key).toBeLessThan(5);
            clean([c.title, c.text, ...Object.values(c.options)], key);
            for (const id of ids) {
              const next = act({ ...structuredClone(s), choice: c }, id);
              answers++;
              expect(next.log.length, "silent " + id).toBeGreaterThan(
                s.log.length,
              );
              const lines = next.log.slice(s.log.length).map((e) => e.text);
              results.add(id.split(":").slice(2).join() + lines[0].slice(0, 9));
              clean(
                [
                  ...lines,
                  ...mateStories(next),
                  ...mateFacts(next),
                  ...mateRites(next),
                ],
                id,
              );
              for (const n of [next.energy, next.mood, next.fitness])
                expect(n >= 0 && n <= 100, id).toBe(true);
              const verb = key + id.split(":").at(-1);
              if (!kept.has(verb) && !sketch.test(where)) {
                kept.add(verb);
                expect(await save(next), id).toEqual(next);
              }
            }
          }
        }
      expect(storyKeys().filter((k) => !played.has(k))).toEqual([]);
      expect(answers).toBeGreaterThan(1000);
      expect(storyKeys().length).toBeGreaterThan(70);
    },
  );
  // Only shown when something sets them off, so the test does.
  function forced(s: Life, key: string) {
    const x = storyOf(key)!;
    if (x.foe && !foe(s)) return false;
    if (x.when && !x.when(s)) return false;
    if (key === "ward1") return !!did(s, "godparent");
    return !x.who || (x.pool ?? pals)(s).some((m) => x.who!(s, m));
  }

  it("never answers a scene that isn’t there", () => {
    const s = settings.group(3);
    for (const [key, who, reply] of [
      ["name", "-", "nothing"],
      ["toString", "-", "x"],
      ["wash", "nobody", "fold"],
    ])
      expect(answer(s, key, who, reply)).toBe(false);
  });

  it(
    "opens every page and action of the menu",
    { timeout: 60000 },
    async () => {
      const done = new Set<string>();
      const places = [
        ...["alone", "group", "feud", "split", "drifted", "drinker", "sore"],
        ...["enemy", "heronOld", "empty", "jailed", "older"],
      ];
      for (const where of places) {
        const s = settings[where](8);
        s.cash = 80000;
        for (const m of pals(s))
          if (where !== "alone") m.known = ["flaw", "wish"];
        if (where === "group") for (const m of pals(s)) m.known = [];
        const walk = async (now: Life, depth: number) => {
          const c = now.choice!;
          clean([c.title, c.text, ...Object.values(c.options)], where);
          for (const id of Object.keys(c.options)) {
            if (!id.startsWith("mate:")) continue;
            const next = act(now, id);
            expect(next, where + " " + id).not.toBe(now);
            if (id === "mate:go:home" || id === "mate:back") continue;
            if (id.startsWith("mate:go:")) {
              if (depth < 3) await walk(next, depth + 1);
              continue;
            }
            const verb = id.replace(
              /^(mate:do:(?:see|learn|sorry|wish|end|ring))-.*/,
              "$1",
            );
            clean(
              next.log.slice(now.log.length).map((e) => e.text),
              id,
            );
            if (done.has(verb)) continue;
            done.add(verb);
            expect(await save(next), id).toEqual(next);
          }
        };
        await walk(act(s, "mates"), 0);
      }
      for (const id of [
        ...["meet", "party", "see", "learn", "sorry", "wish", "end", "ring"],
        ...["grave", "hate", "petty", "plot", "sue", "peace", "ignore"],
        ...["trip", "business", "shack", "pact", "tontine", "intervene"].map(
          (k) => "thing-" + k,
        ),
        "thing-reunion",
        ...Object.keys(ways).map((k) => "way-" + k),
      ])
        expect(done, id).toContain("mate:do:" + id);
    },
  );

  it("rejects damaged records", async () => {
    const good = () => {
      const s = gather(adult(), 3);
      rift(s, pals(s)[0], pals(s)[1]);
      hate(s, "space");
      begin(s).ward = { name: "Edwin", from: "Kofi", since: 29, was: 7 };
      begin(s).shack = { with: pals(s)[0].id, since: 25 };
      begin(s).tontine = { since: 25, pot: 2000 };
      mark(s, pals(s)[0], "wed");
      return s;
    };
    expect(await save(good())).toEqual(good());
    const bad: ((f: Friends) => void)[] = [
      (f) => (f.since = 12),
      (f) => (f.lone = 101),
      (f) => (f.way = "saint" as Friends["way"]),
      (f) => (f.ways = { fun: 90 }),
      (f) => void f.mates.shift(),
      (f) => (f.mates[1].id = "nobody"),
      (f) => (f.mates[1].id = f.mates[2].id),
      (f) => (f.mates[1].nature = "toString" as Mate["nature"]),
      (f) => (f.mates[1].flaw = "wings" as keyof typeof flaws),
      (f) => (f.mates[1].bond = 1.5),
      (f) => (f.mates[1].sore = -1),
      (f) => (f.mates[1].cash = 4),
      (f) => (f.mates[1].place = "moon" as "away"),
      (f) => (f.mates[1].known = ["shoe" as "wish"]),
      (f) => (f.mates[1].gone = { age: 99, how: "died" }),
      (f) => (f.mates[1].past = [{ key: "wed", age: 200 }]),
      (f) => f.rifts.push(["old", "nobody"]),
      (f) => (f.split = 90),
      (f) => (f.foes[0].heat = 400),
      (f) => (f.foes[0].why = "hat" as "job"),
      (f) => (f.foes[0].mate = "nobody"),
      (f) => void f.foes.push({ ...f.foes[0] }),
      (f) => (f.foes[0].over = { age: 20, how: "magic" as "won" }),
      (f) => (f.shack = { with: "nobody", since: 25 }),
      (f) => (f.tontine = { since: 25, pot: -1 }),
      (f) => (f.ward!.was = 40),
      (f) => (f.due = [4 as unknown as string]),
      (f) => (f.last = 99),
      (f) => void Object.assign(f, { extra: 1 }),
    ];
    for (const damage of bad) {
      const s = good();
      damage(begin(s));
      await expect(save(s), String(damage)).rejects.toThrow();
    }
  });
});

it("lets friends fade, but not vanish, while you live in another country", () => {
  const home = gather(adult(42, 34), 3);
  home.friends!.way = "loyal";
  const abroad = structuredClone(home);
  abroad.abroad = [{ from: 30, last: 34 }] as Life["abroad"];
  expect(actions(abroad)).not.toHaveProperty("mates");
  expect(act(abroad, "mate:go:meet")).toBe(abroad);
  mateYear(home);
  mateYear(abroad);
  const bonds = (s: Life) => s.friends!.mates.slice(1).map((m) => m.bond);
  expect(abroad.friends!.mates).toHaveLength(home.friends!.mates.length);
  bonds(abroad).forEach((bond, i) => {
    expect(bond).toBeLessThan(bonds(home)[i]);
    expect(bond).toBeGreaterThan(30);
  });
});
