import { describe, expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { beliefBirthday, show as beliefShow } from "../src/belief/events";
import {
  due as beliefDue,
  moveIn,
  setOut,
  depart,
  standDown,
} from "../src/belief/state";
import {
  context as contextOf,
  fits as conFits,
  stories as conStories,
} from "../src/mask/events";
import {
  deed as conDeed,
  finish as endLie,
  metHunter,
  start as lie,
} from "../src/mask/state";
import {
  context as landContext,
  fits as landFits,
  present as landScene,
  stories as landStories,
} from "../src/land/events";
import { finish as sellUp, start as plough } from "../src/land/state";
import { landFacts } from "../src/land/story";
import { atHome, homeJob, homeYear } from "../src/homeLife";
import { mateBirthday } from "../src/friends/events";
import { begin as circle } from "../src/friends/state";
import { joys } from "../src/homeLife/events";
import { homeOf as beginHome } from "../src/homeLife/state";
import { lifestyleYear } from "../src/lifestyle";
import { storyOf } from "../src/loveLife/events";
import { faces } from "../src/loveLife/state";
import { answer as roofAnswer } from "../src/roof/events";
import { scenes } from "../src/roof/scenes";
import { begin as beginRoof } from "../src/roof/state";
import { begin as beginPolitics } from "../src/politics/state";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { vary } from "../src/wording";
import { workBirthday } from "../src/working/events";
import { begin as beginWork } from "../src/working/state";

// Paths built apart, lived at once.
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function life(seed = 7, age = 45, rest: Partial<Life> = {}) {
  const s = act(mixStories(start(seed, "Jo", 18)), "food");
  return Object.assign(
    s,
    { age, home: "Studio", cash: 60000, energy: 100, end: 88, choice: null },
    rest,
  );
}
const last = (s: Life) => s.log.at(-1)!.text;

describe("the same line about somebody else", () => {
  const lines = (n: string, job: string) => [
    `You’ve met ${n}, who ${job}. You’d both gone to the same quiz on the wrong night.`,
    `${n} rang the next day, which nobody does, and just carried on the sentence.`,
  ];
  it("counts as the same line", () => {
    const s = life();
    s.log = [{ age: 30, text: lines("Leo", "drives a crane")[0] }];
    expect(vary(s, lines("Ondine Vale", "guards a museum"), 0)).toContain(
      "carried on the sentence",
    );
  });
  it("leaves the wording of older lives alone", () => {
    for (const s of [life(42), life(7, 45, { missing: undefined })]) {
      s.log = [{ age: 30, text: lines("Leo", "drives a crane")[0] }];
      expect(vary(s, lines("Ondine", "guards a museum"), 0)).toContain("quiz");
    }
  });
});

describe("a street with people in it", () => {
  it("never shows a placeholder", () => {
    for (const key of Object.keys(scenes))
      for (const reply of [0, 1]) {
        const s = life();
        const r = beginRoof(s);
        Object.assign(r, { active: true, turn: 1, way: "open" });
        r.mate = { id: 1, bond: 50, debt: 300, known: true };
        if (roofAnswer(s, `roof:ev:${key}:${reply}`))
          for (const line of s.log) expect(line.text).not.toMatch(/@\w/);
      }
  });
});

describe("money you haven’t got", () => {
  it("stops growing for ever", async () => {
    const s = life(7, 30, { cash: -80000 });
    lifestyleYear(s, "careful");
    expect(s.cash).toBe(-87200);
    expect(s.log.some((x) => x.text.includes("Lester"))).toBe(true);
    const told = s.log.length;
    s.age++;
    lifestyleYear(s, "careful");
    expect(s.cash).toBe(-94400);
    expect(s.log.slice(told).some((x) => x.text.includes("Lester"))).toBe(
      false,
    );
    expect(await save(s)).toEqual(s);
  });
});

describe("behind a gate", () => {
  const gated = (road: "cloister" | "group") => {
    const s = life();
    s.people.friend.trust = 70;
    s.people.peer.closeness = 80;
    setOut(s, road);
    moveIn(s);
    return s;
  };
  it("has no trivia, flirting or lunch", () => {
    expect(actions(life(7, 45)).visit).toBeTruthy();
    for (const road of ["cloister", "group"] as const) {
      const ids = Object.keys(actions(gated(road)));
      expect(ids).toContain("faith");
      for (const id of ids)
        expect(id).not.toMatch(
          /^(flirt:|visit$|mum:time|dad:time|peer:trivia|peer:coast|holiday$|groupDinner$)/,
        );
    }
  });
  it("ends the years of running a home", async () => {
    const s = life(7, 45, { job: homeJob, pay: 0 });
    beginHome(s).since = 35;
    expect(atHome(s)).toBe(true);
    setOut(s, "cloister");
    moveIn(s);
    expect(atHome(s)).toBe(false);
    expect(s.homeLife!.spells.at(-1)).toEqual({ from: 35, to: 45 });
    expect(await save(s)).toEqual(s);
    // A life saved before this was fixed catches up on its next birthday.
    s.homeLife!.since = 45;
    s.age = 66;
    s.job = "Retired";
    homeYear(s);
    expect(s.homeLife!.since).toBeUndefined();
  });
  it("keeps the supermarket until you’re out", () => {
    const s = gated("cloister");
    s.belief!.past.push({
      road: "group",
      from: 30,
      to: 44,
      rank: 1,
      crowd: 0,
      how: "escaped",
    });
    beliefDue(s, "cereal", 0);
    expect(beliefBirthday(s)?.title).not.toBe("Aisle nine");
    expect(s.belief!.due.map((d) => d.key)).toContain("cereal");
    standDown(s);
    delete s.belief!.road;
    expect(beliefBirthday(s)?.title).toBe("Aisle nine");
  });
});

describe("somebody else’s name", () => {
  it("is followed by somebody new once the last one has retired", async () => {
    const s = life();
    lie(s, "seer");
    const { name } = s.con!.hunter;
    conDeed(s, "met", name);
    expect(metHunter(s)).toBe(true);
    endLie(s, "clean");
    s.con!.seen.push("retired");
    lie(s, "pilot");
    const next = s.con!.hunter.name;
    expect(next).not.toBe(name);
    expect(metHunter(s)).toBe(false);
    endLie(s, "left");
    lie(s, "heir");
    expect(s.con!.hunter.name).toBe(next);
    expect(await save(s)).toEqual(s);
  });
  it("doesn’t put a dead father in front of the television", () => {
    const sea = (lostAt: number) => {
      const s = life();
      s.people.dad.lostAt = lostAt;
      lie(s, "heir").step = 2;
      s.choice = null;
      const tell = conStories()["tell-father"];
      return tell.scene(contextOf(s)).answers.sea.good[1];
    };
    expect(sea(70)).toContain("television");
    expect(sea(40)).not.toContain("television");
  });
});

describe("a farm among other things", () => {
  it("isn’t a drawing of a poacher’s fence", () => {
    const s = life();
    plough(s, "guns", "none");
    sellUp(s, "walked");
    expect(landFits(s, landStories()["after-beast"])).toBe(false);
    plough(s, "small", "bought");
    sellUp(s, "sold");
    expect(landFits(s, landStories()["after-beast"])).toBe(true);
  });
  it("owes nothing out loud when it owes nothing", () => {
    const s = life();
    const o = plough(s, "small", "bought", { debt: 0 });
    const tell = () =>
      landStories().friendstays.scene(landContext(s)).answers.truth.good[1];
    expect(tell()).not.toContain("what you owed");
    o.debt = 9000;
    expect(tell()).toContain("what you owed");
  });
  it("remembers which of them was the godparent", () => {
    const s = life();
    plough(s, "cattle", "bought").from = 30;
    s.land!.deeds.push({ key: "chapel", age: 45 });
    sellUp(s, "sold");
    expect(landFacts(s).join(" ")).toContain("whose godfather was a bull");
  });
});

describe("people you’ve loved", () => {
  const match = (name: string, id: string, from: number) => ({
    id,
    name,
    since: from,
    to: from + 2,
    how: "ended" as const,
  });
  it("don’t turn up twice to the same party", () => {
    const s = life();
    s.loveLife = undefined;
    const people = [match("Quinn", "a", 20), match("Harper", "b", 25)];
    s.loveLife = {
      matches: [...people, match("Quinn", "a", 30)],
      deeds: [],
      seen: [],
      due: [],
    } as unknown as Life["loveLife"];
    expect(storyOf("exclub").when!(s)).toBe(false);
    s.loveLife!.matches.push(match("Ren", "c", 35) as never);
    expect(storyOf("exclub").when!(s)).toBe(true);
  });
  it("aren’t single again after the wedding you went to", () => {
    const s = life(7, 45, { dating: false });
    const name = faces(s)[0].name;
    s.loveLife = { deeds: [{ key: "let go", age: 40, name }] } as never;
    expect(faces(s).map((p) => p.name)).not.toContain(name);
  });
});

describe("small mercies", () => {
  it("only counts everybody home when there’s somebody to count", () => {
    const s = life(7, 45, { dating: false });
    beginHome(s).house = 90;
    expect(joys(s).join(" ")).not.toContain("everyone home");
  });
  it("doesn’t hold a leaving party twenty years late", () => {
    const s = life(7, 66);
    beginWork(s).due = [{ key: "leaving", age: 65 }];
    const late = structuredClone(s);
    late.age = 86;
    expect(workBirthday(s)?.title).toBe("The clock");
    expect(workBirthday(late)?.title).not.toBe("The clock");
  });
});

describe("two paths noticing each other", () => {
  it("only happens to people on both", () => {
    const s = life();
    lie(s, "seer").step = 1;
    const at = (key: string) => conFits(s, conStories()[key]);
    for (const key of ["tractor", "lodger", "ownreview", "question6"])
      expect(at(key), key).toBe(false);
    plough(s, "small", "bought");
    setOut(s, "against");
    Object.assign(beginPolitics(s), { party: "common", candidate: true });
    for (const key of ["tractor", "ownreview", "question6"])
      expect(at(key), key).toBe(true);
    expect(landFits(s, landStories().leaflet)).toBe(true);
    expect(landScene(s, "leaflet")!.text).toContain("photographer");
  });
  it("shows a monk who used to farm a spade", () => {
    const s = life();
    plough(s, "small", "bought");
    const farm = s.land!.on!.name;
    sellUp(s, "sold");
    setOut(s, "cloister");
    moveIn(s);
    expect(beliefShow(s, "spade")!.text).toContain(farm);
    expect(last(s)).toBeTruthy();
  });
});

describe("the second time round", () => {
  it("welcomes you back instead of meeting you again", () => {
    let s = act(act(life(7, 30), "faith"), "faith:do:join:flock");
    const first = last(s);
    depart(s, "drifted");
    s.age = 40;
    s.used = [];
    s.energy = 100;
    s = act(act(s, "faith"), "faith:do:join:flock");
    expect(s.belief?.road).toBe("flock");
    expect(last(s)).not.toBe(first);
  });
  it("doesn’t keep a funeral waiting six years", () => {
    const at = (age: number) => {
      const s = life(7, 40);
      const f = circle(s);
      const m = f.mates[0];
      m.gone = { how: "died", age: 40 };
      f.due = [`wake1@${m.id}`];
      s.age = age;
      return mateBirthday(s)?.title ?? "";
    };
    expect(at(41)).toContain("A chair for");
    expect(at(46)).not.toContain("A chair for");
  });
});
