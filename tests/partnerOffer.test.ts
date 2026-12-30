import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const texts = (s: Life) => s.log.map((e) => e.text).join("\n");
// Seed 42 opens the offer at 32.
function couple(trust = 60, change: Partial<Life> = {}): Life {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 33;
  s.cash = 20000;
  s.dating = true;
  s.memories.push("peer:since:25", "peer:ritual");
  s.people.peer = { ...s.people.peer, trust, closeness: 60 };
  return { ...s, ...change };
}
const answer = (s: Life, reply: string) =>
  act(act(s, "mail:offer"), "reply:" + reply);
const years = (s: Life, n: number) => {
  for (let i = 0; i < n; i++) s = act({ ...s, choice: null }, "age");
  return s;
};

it("only an established couple gets the offer, and it can wait", async () => {
  const s = couple();
  expect(actions(s)["mail:offer"]).toContain("job offer");
  const letter = await resume(act(s, "mail:offer"));
  expect(letter.choice?.text).toContain("lighthouse");
  expect(act(letter, "reply:later").memories).toEqual(s.memories);
  for (const change of [
    { dating: false },
    { age: 31 },
    { age: 38 },
    { memories: [...s.memories, "peer:promise"] },
  ])
    expect(actions({ ...s, ...change })["mail:offer"]).toBeUndefined();
  const stretched = act({ ...s, cash: 100, energy: 30 }, "mail:offer");
  expect(Object.keys(stretched.choice!.options)).toEqual([
    "reply:stay",
    "reply:later",
  ]);
});

it.each([
  ["apart", -1500, 0, [-6, 8], [8, 10], "two suitcases"],
  ["home", 0, -40, [4, 4], [10, 8], "slept for a weekend"],
  ["stay", 0, 0, [0, -10], [0, -4], "allowed to be sad"],
] as const)(
  "%s changes the couple now and again two years later",
  async (reply, cash, energy, now, later, line) => {
    const s = couple();
    const done = answer(s, reply);
    expect(done.cash).toBe(s.cash + cash);
    expect(done.energy).toBe(s.energy + energy);
    const change = (life: Life) => [
      life.people.peer.closeness - 60,
      life.people.peer.trust - 60,
    ];
    expect(change(done)).toEqual(now);
    expect(actions(done)["mail:offer"]).toBeUndefined();
    const wait = years(await resume(done), 1);
    expect(texts(wait)).not.toContain(line);
    const back = await resume(years(wait, 1));
    expect(texts(back)).toContain(line);
    expect(change(back)).toEqual(later);
    expect(storySnapshot(back).text).toContain("dream job");
  },
);

it("a partner who doesn't trust you goes anyway", () => {
  const s = couple(49);
  expect(act(s, "mail:offer").choice?.text).toContain("will go even if");
  const gone = answer(s, "stay");
  expect(texts(gone)).toContain("They packed anyway");
  expect(gone.people.peer.trust).toBe(44);
  expect(texts(years(gone, 2))).toContain("came home early");
  expect(answer(couple(50), "stay").people.peer.trust).toBe(40);
});

it("a breakup ends the story and the memory stays with that partner", () => {
  const s = answer(couple(), "home");
  const apart = act(act(s, "peer:breakup"), "peer:end");
  expect(apart.dating).toBe(false);
  const later = years(apart, 2);
  expect(texts(later)).not.toContain("slept for a weekend");
  const met = act(
    act(act({ ...later, energy: 85 }, "introductions"), "meet:sol"),
    "meet:message:sol",
  );
  expect(met.people.peer.name).toBe("Sol");
  expect(met.memories.some((k) => k.startsWith("peer:offer:"))).toBe(false);
  const next = { ...met, dating: true, age: 34 };
  expect(act(next, "mail:offer").choice?.text).toContain("desert observatory");
});
