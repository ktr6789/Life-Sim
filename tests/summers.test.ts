import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { summerBirthday } from "../src/summers";
import { answerScene, arrival, present, ready } from "../src/summers/events";
import { summerPlan, summerYear } from "../src/summers/index";
import { scenes } from "../src/summers/scenes";
import {
  canSummer,
  fee,
  host,
  validSummers,
  type Group,
  type Place,
  type Summers,
} from "../src/summers/state";
import { summerObituary, summerStories } from "../src/summers/story";

const clear = (s: Life): Life => ({
  ...s,
  choice: null,
  energy: 95,
  used: [],
});
const life = (seed = 7, age = 30): Life => {
  const s = clear(act(mixStories(start(seed, "Jo", 18)), "food"));
  return { ...s, age, end: 92, cash: 200000 };
};
const visits = (s: Life, from: number, who: Group[] = []) =>
  Array.from({ length: s.age - from + 1 }, (_, i) => ({
    age: from + i,
    who,
    ...(who.includes("peer") ? { peer: s.people.peer.name } : {}),
  }));
const guest = (place: Place, age = 30, seed = 7, from = age - 1): Life => {
  const s = life(seed, age);
  s.summers = {
    place,
    went: visits(s, from),
    edge: 45,
    yours: 70,
    deeds: [],
  };
  return s;
};
const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "save.json"));

it("lets you choose a place, take somebody and go once a year", async () => {
  let s = life();
  expect(actions(s)["same:home"]).toBe("The same two weeks");
  s = act(s, "same:home");
  s = act(s, "same:look:lake");
  expect(s.summers).toBeUndefined();
  const option = s.choice!.options["same:first:lake:friend"];
  expect(option).toContain(s.people.friend.name);
  expect(option).toContain("$280");
  const went = act(await restore(s), "same:first:lake:friend");
  expect(went.cash).toBe(s.cash - 280);
  expect(went.energy).toBe(s.energy - 15);
  expect(went.summers!.went).toEqual([{ age: 30, who: ["friend"] }]);
  expect(went.people.friend.closeness).toBeGreaterThan(
    s.people.friend.closeness,
  );
  // Whoever’s next door turns up straight away, and survives a reload.
  expect(went.choice!.title).toBe("Next door");
  const met = act(await restore(went), "same:ev:next:0");
  expect(validSummers(met)).toBe(true);
  // It was your holiday for the year, both ways round.
  expect(actions(met).holiday).toBeUndefined();
  const again = act(met, "same:home");
  expect(again.choice!.text).toContain("You’re there now");
  expect(Object.keys(again.choice!.options).join()).not.toContain("same:go");
  expect(act(again, "same:go:solo")).toBe(again);
  const used = { ...life(), used: ["holiday"] };
  expect(summerPlan(used, "bay").text).toContain("already been away");
});

it("says what it costs, and never charges what you haven’t got", () => {
  const s = { ...guest("hotel", 30, 7, 28), cash: 1000 };
  s.summers!.went.pop();
  const { options } = summerPlan(s);
  expect(options["same:go:solo"]).toContain("$900");
  expect(options["same:go:friend"]).toBeUndefined();
  expect(summerPlan(s).text).toContain("$1,260 with more of you");
  expect(fee({ place: "hotel", own: 30 }, 2)).toBeLessThan(
    fee({ place: "hotel" }, 0),
  );
  const broke = { ...s, cash: -50 };
  expect(Object.keys(summerPlan(broke).options)).toEqual(["same:back"]);
});

it("disappears in the end if nobody helps, and lasts if you do", () => {
  const left = (help: boolean) => {
    const s = guest("bay", 20);
    s.summers!.edge = 66;
    for (s.age = 21; s.age < 90 && s.summers!.edge; s.age++) {
      summerYear(s);
      if (help && s.summers!.edge)
        s.summers!.edge = Math.min(100, s.summers!.edge + 4);
    }
    return s.age;
  };
  expect(left(false)).toBeGreaterThan(45);
  expect(left(false)).toBeLessThan(75);
  expect(left(true)).toBe(90);
});

it("books itself every year, and stops when somebody’s missing", () => {
  let s = guest("lake", 30);
  s.summers!.went.at(-1)!.who = ["friend"];
  s.summers!.deeds = [{ key: "next", age: 30, answer: 0 }];
  s = act(s, "same:home");
  s = act(s, "same:every:friend");
  expect(s.summers!.every).toBe("friend");
  const next = { ...clear(s), age: 31 };
  summerYear(next);
  expect(next.summers!.went.at(-1)).toEqual({ age: 31, who: ["friend"] });
  expect(next.used).toContain("holiday");
  const apart = { ...clear(structuredClone(next)), age: 32 };
  apart.people.friend.trust = 5;
  summerYear(apart);
  expect(apart.summers!.every).toBeUndefined();
  expect(apart.summers!.went.at(-1)!.age).toBe(31);
  expect(apart.log.at(-1)!.text).toContain("didn’t send it back");
});

it("keeps what you left there until you go back, and posts the rest", () => {
  const s = guest("bay", 40, 7, 30);
  s.summers!.deeds = [
    { key: "next", age: 30, answer: 0 },
    { key: "jump", age: 34, answer: 0 },
  ];
  expect(ready(s, "station")).toBe(true);
  const away = structuredClone(s);
  away.summers!.went = away.summers!.went.filter((v) => v.age < 36);
  expect(ready(away, "station")).toBe(false);
  expect(present(away, "kept")!.text).toContain("empty since you stopped");
});

// Puts a life where a scene can happen, including whatever led to it.
function reach(key: string, seed: number): Life | null {
  const scene = scenes[key];
  const place = scene.at ?? (["bay", "lake", "hotel"] as const)[seed % 3];
  const whos: Group[][] = [[], ["friend"], ["kids"], ["folks"], ["peer"]];
  for (const age of [30, 42, 60, 76])
    for (const who of whos)
      for (const edge of [45, 0]) {
        const s = guest(
          place,
          age,
          seed,
          key === "young" ? 18 : Math.max(18, age - 25),
        );
        const q = s.summers!;
        q.edge = edge;
        s.dating = true;
        const bornAt = key === "marks" ? 7 : key === "sulk" ? 15 : 25;
        s.memories.push("child:arrival:" + Math.max(18, age - bornAt));
        s.raising = {
          ...(s.raising ?? {}),
          kids: {
            child: {
              since: age,
              warm: 60,
              trust: 60,
              free: 50,
              load: 0,
              styles: {},
              deeds: [],
            },
          },
        } as unknown as Life["raising"];
        q.went = visits(s, q.went[0].age, who);
        if (key === "wrong") q.went[0].peer = "Ngaio";
        if (key === "kept") q.went = q.went.slice(0, 4);
        if (key === "dog")
          s.pets = [
            {
              kind: "dog",
              arrival: age - 2,
              lastYear: age + 5,
              visits: 0,
              familyDay: false,
            },
          ];
        if (key === "side") {
          s.dating = false;
          s.memories.push("peer:lost:" + (age - 1));
        }
        if (["chair", "book"].includes(key))
          s.people.mum.lostAt = s.people.dad.lostAt = age - 1;
        const chain: string[] = [];
        for (let k = scene.after; k; k = scenes[k.key].after)
          chain.unshift(k.key);
        const ages: number[] = [];
        let at = age;
        for (const k of [key, ...[...chain].reverse()]) {
          ages.unshift(at);
          at -= scenes[k].after?.years ?? 0;
        }
        if (ages[0] < q.went[0].age) continue;
        chain.forEach((k, i) => {
          const link = scenes[chain[i + 1] ?? key].after!;
          q.deeds.push({
            key: k,
            age: ages[i],
            answer: link.answers?.[seed % link.answers.length] ?? seed % 2,
          });
        });
        if (q.deeds.some((d) => d.key === "last"))
          q.gone = { age, how: "lost" };
        if (ready(s, key) && validSummers(s)) return s;
      }
  return null;
}

it("plays every answer of every scene, keeps it valid and never leaves a dead end", () => {
  const missed: string[] = [];
  for (const key of Object.keys(scenes)) {
    let seen = 0;
    for (let seed = 1; seed < 30 && seen < 6; seed++) {
      const s = reach(key, seed);
      if (!s) continue;
      seen++;
      const { answers } = scenes[key].scene(s, s.summers!);
      expect(answers.length, key).toBeGreaterThan(1);
      for (let n = 0; n < answers.length; n++) {
        const t = structuredClone(s);
        const id = `same:ev:${key}:${n}`;
        expect(answerScene(t, id), id).toBe(true);
        expect(validSummers(t), id).toBe(true);
        expect(answerScene(t, id)).toBe(false);
        expect(t.log.at(-1)!.text).not.toMatch(/undefined|NaN|\$\{/);
        expect(summerObituary(t), id).toBeTruthy();
      }
      // Nobody is ever stuck, however poor or tired.
      const poor = present({ ...s, cash: -500, energy: 0 }, key)!;
      expect(Object.keys(poor.options).length, key).toBeGreaterThan(0);
      expect(poor.text, key).not.toMatch(/undefined|NaN|\$\{/);
      expect(poor.text.split(" ").length, key).toBeLessThan(75);
    }
    if (!seen) missed.push(key);
  }
  expect(missed).toEqual([]);
});

it("knows who has died, and who’s keeping it now", () => {
  const s = guest("hotel", 60, 7, 27);
  const q = s.summers!;
  expect(host(s, q).name).toBe("Celestine");
  q.deeds = [{ key: "young", age: 60, answer: 0 }];
  expect(host(s, q).name).toBe("Young Celestine");
  expect(ready({ ...s, age: 61 }, "view")).toBe(false);
  q.deeds = [
    { key: "next", age: 27, answer: 0 },
    { key: "offer", age: 40, answer: 1 },
    { key: "keys", age: 50, answer: 1 },
  ];
  expect(host(s, q).name).toBe("Bee");
  const fresh = guest("hotel", 50, 7, 30);
  fresh.summers!.deeds = [{ key: "offer", age: 40, answer: 1 }];
  const sold = structuredClone(fresh);
  expect(answerScene(sold, "same:ev:keys:2")).toBe(true);
  expect(sold.summers!.gone).toEqual({ age: 50, how: "sold" });
  expect(act(clear(sold), "same:home").choice!.text).toContain("It’s flats");
});

it("ends when the edge does, and carries on in a lay-by", () => {
  const s = guest("bay", 50, 7, 20);
  s.summers!.edge = 0;
  expect(arrival({ ...s, age: 51 })).toBeNull();
  expect(summerBirthday(s)!.title).toBe("The last night");
  answerScene(s, "same:ev:last:0");
  expect(validSummers(s)).toBe(true);
  expect(summerStories(s).join(" ")).toContain("last night");
  const later = { ...clear(s), age: 55 };
  expect(present(later, "layby")).not.toBeNull();
  answerScene(later, "same:ev:layby:0");
  expect(summerObituary(later)).toContain("lay-by");
});

it("rejects saves that could not have happened", () => {
  const ok = (change: (q: Summers) => void) => {
    const s = guest("bay", 40, 7, 35);
    change(s.summers!);
    return validSummers(s);
  };
  expect(ok(() => {})).toBe(true);
  expect(ok((q) => (q.edge = 101))).toBe(false);
  expect(ok((q) => (q.went = []))).toBe(false);
  expect(ok((q) => q.went.push({ age: 40, who: [] }))).toBe(false);
  expect(ok((q) => (q.went[0].who = ["peer"]))).toBe(false);
  expect(ok((q) => q.deeds.push({ key: "bell", age: 40, answer: 0 }))).toBe(
    false,
  );
  expect(ok((q) => q.deeds.push({ key: "stick", age: 34, answer: 0 }))).toBe(
    false,
  );
  expect(ok((q) => q.deeds.push({ key: "broom", age: 40, answer: 0 }))).toBe(
    false,
  );
});

it("keeps quiet in the fixed first life, near the end and when you’re away", () => {
  const s = guest("lake", 50, 7, 30);
  s.summers!.went = s.summers!.went.slice(0, 5);
  expect(summerBirthday(s)).not.toBeNull();
  expect(summerBirthday({ ...s, seed: 42 })).toBeNull();
  expect(summerBirthday({ ...s, end: 51 })).toBeNull();
  expect(canSummer({ ...s, age: 17 })).toBe(false);
  expect(validSummers(life())).toBe(true);
  expect(summerObituary(life())).toBeNull();
});
