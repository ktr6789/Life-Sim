import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories, quietYear, yearRoll } from "../src/storyMix";
import { spyBirthday } from "../src/spy";
import { validSpy } from "../src/spy/state";
const life = (seed = 1): Life => ({
  ...act(mixStories(start(seed, "Jo", 18)), "food"),
  choice: null,
  energy: 100,
  cash: 50000,
});
const pick = (s: Life, ...ids: string[]) =>
  ids.reduce((prev, id) => {
    const next = act(prev, "spy:" + id);
    expect(next, id).not.toBe(prev);
    return next;
  }, s);
const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
it("offers a posting from 18 and persists the file", async () => {
  expect(actions({ ...life(), age: 17 })["spy:home"]).toBeUndefined();
  expect(actions(life())["spy:home"]).toBe("Spies and diplomats");
  const s = pick(life(), "home", "join:desk");
  expect((await resume(s)).spy).toEqual(s.spy);
});
const opened = (seed = 1) => pick(life(seed), "home", "join:desk");
const later = (s: Life) =>
  pick({ ...s, age: s.age + 1, energy: 100, choice: null }, "home");
it("solves all four leaks using only the accessible rota and photograph", async () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 100 && seen.size < 4; seed++) {
    let s = pick(opened(seed), "home:hunt", "hunt:pass");
    s = pick(later(s), "home:hunt", "hunt:photo");
    s = await resume(pick(later(s), "home:hunt"));
    const text = s.choice!.text;
    const shifts = [...text.matchAll(/(\w+) and (\w+) worked (\w+)s\./g)];
    const rooms = [...text.matchAll(/(\w+) and (\w+) used the (\w+) room/g)];
    const shift = shifts.find((m) =>
      text.includes("on the " + m[3] + " shift"),
    )!;
    const room = rooms.find((m) => text.includes("a " + m[3] + " wall"))!;
    const matches = shift
      .slice(1, 3)
      .filter((name) => room.slice(1, 3).includes(name));
    expect(matches).toHaveLength(1);
    const id = Object.entries(s.choice!.options).find(
      ([, label]) => label === "Accuse " + matches[0],
    )![0];
    expect(act(s, id).spy?.hunt).toBe("right");
    seen.add(matches[0]);
  }
  expect(seen.size).toBe(4);
});
it("keeps an inquiry through resignation, a busy year, a quiet year and a trial", async () => {
  let s = pick(opened(), "home:exit", "exit:sell");
  s = pick(
    later(s),
    "home:exit",
    "exit:again",
    "home:exit",
    "exit:quit",
    "close",
  );
  s.age += 2;
  s.pace = "quiet";
  while (!quietYear(s, true)) s.age++;
  s = await resume(s);
  s.choice = spyBirthday(s);
  expect(s.choice?.title).toBe("The second salary");
  s = await resume(pick(s, "event:admit"));
  expect(s.crime?.case?.kind).toBe("secrets");
  expect(s.spy?.inquiry).toBe(0);
});
it("keeps the danger warning and lets a source survive or die", async () => {
  let s = pick(opened(), "home:source0", "source0:ask");
  for (let i = 0; i < 2 && s.spy!.sources[0].risk < 2; i++)
    s = pick(later(s), "home:source0", "source0:send");
  s = await resume(pick(later(s), "home:source0"));
  expect(s.choice!.options["spy:source0:send"]).toContain("killed");
  expect(pick(s, "source0:out").spy?.sources[0].state).toBe("safe");
  const lost = pick(s, "source0:send");
  expect(lost.spy?.sources[0].state).toBe("dead");
  expect(lost.spy?.post).toBe("basement clerk");
  expect(pick(later(lost), "home:return").spy?.post).toBe("junior diplomat");
});
it("rejects malformed files without tying clearance to the current job", () => {
  const s = opened();
  s.job = "Retired";
  s.dating = false;
  expect(validSpy(s)).toBe(true);
  expect(validSpy({ ...s, spy: undefined })).toBe(true);
  for (const change of [
    { extra: true },
    { sources: [] },
    { sources: [null, null, null] },
    { sales: -1 },
    { pass: 1 },
    { post: "foreign" },
    { heat: 1.5 },
  ])
    expect(validSpy({ ...s, spy: { ...s.spy, ...change } } as Life)).toBe(
      false,
    );
});
it("earns an ambassadorship without recruiting, then loses the pension by releasing the file", async () => {
  let s = opened();
  for (const job of [
    "trade",
    "trade",
    "talk",
    "trade",
    "trade",
    "trade",
    "ambassador",
  ])
    s = pick(later(s), "home:official", "official:" + job);
  expect(s.spy?.post).toBe("ambassador");
  s.age = 29;
  s = pick(later(s), "home:exit", "exit:retire", "close");
  const plain = act({ ...s, spy: undefined }, "age");
  expect(act(s, "age").cash - plain.cash).toBe(4800);
  s.age = 44;
  s = await resume(s);
  s.choice = spyBirthday(s);
  expect(pick(s, "event:open").spy?.end).toBe("resigned");
});
it("keeps unsolicited visits out of old, fixed and quiet lives", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = pick(opened(seed), "close");
    expect(spyBirthday({ ...s, missing: undefined })).toBeNull();
    expect(spyBirthday({ ...s, seed: 42 })).toBeNull();
    s.pace = "quiet";
    if (quietYear(s, true)) expect(spyBirthday(s)).toBeNull();
  }
});
it("resumes every birthday and counts interruptions in mixed lives", async () => {
  const count = {
    joined: 0,
    events: 0,
    left: 0,
    later: 0,
    others: 0,
    unsolicited: 0,
  };
  const seen = new Set<string>();
  for (let seed = 1; seed <= 18; seed++) {
    const active = seed % 3 !== 0;
    let s = active ? pick(opened(seed), "close") : life(seed);
    while (s.age < s.end) {
      const age = s.age;
      if (
        active &&
        seed % 2 === 0 &&
        age >= 46 &&
        !s.spy?.end &&
        actions(s)["spy:home"]
      )
        s = pick(s, "home", "home:exit", "exit:quit", "close");
      if (active && !s.choice && actions(s)["spy:home"] && !s.spy?.end) {
        s = act(s, "spy:home");
        for (let n = 0; n < 4 && s.choice; n++) {
          const ids = Object.keys(s.choice.options).filter(
            (k) => !["spy:close", "spy:home", "spy:home:exit"].includes(k),
          );
          if (!ids.length) break;
          const id = ids[Math.floor(yearRoll(s, "test" + n) * ids.length)];
          const next = act(s, id);
          expect(next, id).not.toBe(s);
          s = next;
        }
        if (s.choice?.options["spy:close"]) s = act(s, "spy:close");
      }
      for (let n = 0; n < 50 && age === s.age; n++) {
        const ids = Object.keys(s.choice?.options ?? {});
        s = act(s, ids[0] ?? "age");
      }
      expect(s.age).toBeGreaterThan(age);
      const saved = await resume(s);
      expect(saved.spy).toEqual(s.spy);
      s = saved;
      if (s.spy?.end) count.left++;
      else if (active) count.joined++;
      else count.others++;
      for (let n = 0; n < 30 && s.choice && s.age < s.end; n++) {
        const ids = Object.keys(s.choice.options);
        if (ids[0].startsWith("spy:")) {
          seen.add(s.choice.title);
          if (s.spy?.end) count.later++;
          else if (active) count.events++;
          else count.unsolicited++;
        }
        const next = act(s, ids[0]);
        if (ids[0].startsWith("spy:")) expect(next, ids[0]).not.toBe(s);
        s = next;
      }
    }
  }
  console.log(
    count,
    seen.size,
    "distinct scenes",
    count.events / count.joined,
    "serving",
    count.later / count.left,
    "afterwards",
  );
  expect(count.unsolicited).toBe(0);
  expect(count.events).toBeGreaterThan(0);
}, 60000);
