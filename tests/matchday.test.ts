import { expect, it } from "vitest";
import {
  act,
  actions,
  canSkipYears,
  heldUp,
  start,
  type Life,
} from "../src/life";
import {
  kickOff,
  odds,
  playOut,
  sceneOf,
  scenesOf,
  score,
} from "../src/matchday/engine";
import { replay, stand } from "../src/matchday/frames";
import { unfinished } from "../src/matchday";
import { average, own, ready, sideOf } from "../src/matchday/side";
import { sports, type Sport } from "../src/matchday/types";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "side.json"));
const at = (age: number, seed = 42): Life => ({
  ...(age < 18 ? start(seed, "Jo") : act(start(seed, "Jo", 18), "food")),
  age,
  end: 90,
  energy: 90,
  choice: null,
});
const go = (s: Life, ...ids: string[]) =>
  ids.reduce((was, id) => {
    const next = act(was, id);
    expect(next, id).not.toBe(was);
    return next;
  }, s);
const finish = (s: Life, sport: Sport) => go(s, `side:${sport}:finish`);

it("draws every moment inside the lines, with the right number of people", () => {
  for (const sport of sports)
    for (const [id, scene] of Object.entries(scenesOf[sport])) {
      const { frame } = stand(sport, scene);
      if (!scene.three) {
        expect(frame.us.length, id).toBe(sport === "football" ? 10 : 4);
        expect(frame.them.length, id).toBe(sport === "football" ? 11 : 5);
      }
      expect(scene.picks.length, id).toBeLessThan(4);
      scene.picks.forEach((pick, i) => {
        if (pick.then) expect(scenesOf[sport][pick.then].after).toBe(true);
        if (pick.kind === "pass")
          expect(scene.mates[pick.mate ?? 0]).toBeDefined();
        for (const ok of [true, false])
          for (const f of replay(sport, { scene: id, pick: i, ok }))
            for (const [x, y] of [f.you, f.ball, ...f.us, ...f.them]) {
              expect(x, id).toBeGreaterThanOrEqual(0);
              expect(x, id).toBeLessThanOrEqual(105);
              expect(y, id).toBeGreaterThanOrEqual(0);
              expect(y, id).toBeLessThanOrEqual(68);
            }
      });
    }
});
it("keeps score, never draws at basketball, and rewards getting better", () => {
  const you = { skills: [50, 50, 50, 50], fitness: 60 };
  for (let key = 1; key < 300; key++)
    for (const sport of sports) {
      const g = kickOff(sport, key * 7919, "Us", "Them", 40);
      const worse = odds(g, sceneOf(g).picks[0], {
        ...you,
        skills: [20, 20, 20, 20],
      });
      expect(odds(g, sceneOf(g).picks[0], you)).toBeGreaterThan(worse);
      playOut(g, you);
      const [us, them] = score(g);
      if (sport === "basketball") expect(us).not.toBe(them);
      expect(g.own).toBeLessThanOrEqual(us);
    }
});
it("trains from six, faster when young, twice a year", async () => {
  expect(actions(at(5))["side:football"]).toBeUndefined();
  for (const sport of sports) {
    const s = at(6);
    const was = average(sideOf(s, sport));
    const page = go(s, "side:" + sport, `side:${sport}:train`);
    const once = go(page, `side:${sport}:drill:2`);
    expect(average(own(once, sport))).toBeGreaterThan(was);
    expect(once.energy).toBe(s.energy - 15);
    const twice = go(once, `side:${sport}:drill:2`);
    expect(twice.choice!.options[`side:${sport}:train`]).toBeUndefined();
    expect(await restore(twice)).toEqual(twice);
  }
});
it("plays a community season at any age without paying, and holds the birthday", async () => {
  for (const sport of sports)
    for (const age of [7, 40, 70]) {
      const s = at(age);
      let on = go(s, "side:" + sport, `side:${sport}:join:community`);
      on = go(on, `side:${sport}:play`);
      expect(await restore(on)).toEqual(on);
      const away = go(on, "side:back");
      expect(act(away, "age")).toBe(away);
      expect(canSkipYears(away)).toBe(false);
      const back = go(away, "side:" + sport);
      expect(back.choice).toEqual(on.choice);
      const end = finish(go(back, `side:${sport}:rest`), sport);
      expect(end.cash).toBe(s.cash);
      expect(end.sides![sport]!.past).toHaveLength(1);
      expect(heldUp({ ...end, choice: null })).toBeNull();
      expect(storySnapshot(end).text).toContain(sport);
    }
});
it("never holds a birthday for a season you can’t get to", () => {
  const s = go(
    at(30),
    "side:football",
    "side:football:join:community",
    "side:back",
  );
  expect(heldUp(s)).not.toBeNull();
  // Prison, a ship or another country takes the page away, and the wait with it.
  expect(unfinished(s, {})).toBeNull();
  s.sides!.football!.season!.age = 29;
  expect(heldUp(s)).toBeNull();
  const next = act(s, "age");
  expect(next.age).toBe(31);
  expect(next.log.some((e) => e.text.includes("without you"))).toBe(true);
});
// Good enough that somebody notices sooner or later.
function spotted(age: number, sport: Sport, skill: number, level: string) {
  for (let seed = 1; seed < 80; seed++) {
    const s = at(age, seed);
    own(s, sport).skills = Array(4).fill(skill);
    const end = finish(
      go(s, "side:" + sport, `side:${sport}:join:community`),
      sport,
    );
    if (end.sides![sport]!.offer?.level === level) return go(end, "side:back");
  }
  throw new Error("Nobody was watching");
}
it("scouts children for an academy, late starters for the league and over-45s for the country", () => {
  for (const sport of sports) {
    const child = {
      ...act(spotted(11, sport, 50, "academy"), "age"),
      choice: null,
      energy: 90,
    };
    expect(
      go(child, "side:" + sport, `side:${sport}:join:academy`).sides![sport]!
        .season!.level,
    ).toBe("academy");
    const late = {
      ...act(spotted(30, sport, 70, "national"), "age"),
      choice: null,
      energy: 90,
    };
    const page = go(late, "side:" + sport);
    if (sport === "football")
      expect(
        go(page, "side:football:contract").choice!.options["kick:transfer"],
      ).toBeDefined();
    else
      expect(
        page.choice!.options["side:basketball:join:national"],
      ).toBeDefined();
    const old = {
      ...act(spotted(50, sport, 70, "veterans"), "age"),
      choice: null,
      energy: 90,
    };
    go(old, "side:" + sport, `side:${sport}:join:veterans`);
  }
});
it("rejects damaged sporting lives", async () => {
  const s = go(
    at(12),
    "side:football",
    "side:football:join:community",
    "side:football:play",
  );
  const breaks: ((s: Life) => void)[] = [
    (x) => (x.sides!.football!.skills = [1, 2, 3]),
    (x) => (x.sides!.football!.season!.live!.scene = "nowhere"),
    (x) => (x.sides!.football!.season!.age = 13),
    (x) => (x.sides!.football!.past = [{} as never]),
  ];
  for (const harm of breaks) {
    const bad = structuredClone(s);
    harm(bad);
    await expect(restore(bad)).rejects.toThrow(/damaged/);
  }
});
