import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function engineer(rank = 2): Life {
  const [job, pay] = careers.tech[rank];
  return {
    ...act(start(41, "Jo", 18), "tech"),
    age: rank ? 32 : 19,
    rank,
    job,
    pay,
    skill: 50,
    mood: 50,
    cash: 20000,
  };
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
const open = (s: Life) => act(s, "oldProgram");
const pick = (s: Life, id: string) => act(open(s), "program:" + id);
const birthday = (s: Life) => act({ ...s, choice: null }, "age");

it("loads old tech saves at every rank and only offers working engineers a start through 63", async () => {
  for (const rank of careers.tech.keys()) {
    const old = engineer(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    expect(birthday(s)).not.toHaveProperty("oldProgram");
    if (rank < 2) expect(open(s)).toBe(s);
    else {
      expect(actions(s).oldProgram).toBe("The spare label");
      expect(act(await resume(open(s)), "program:later")).toEqual(s);
    }
  }
  for (const s of [
    { ...engineer(), pay: 0 },
    { ...engineer(), track: "trade" },
    { ...engineer(), age: 64 },
  ])
    expect(open(s)).toBe(s);
});

it.each([
  ["labels", 10, "red gumboot", "staff", "Dot’s handwriting"],
  ["photos", 20, "stuffed goose", "visitors", "pencil"],
] as const)(
  "follows %s through both decisions and a postcard after retirement",
  async (plan, cost, result, reply, card) => {
    const s = { ...engineer(), age: 63, energy: cost };
    const first = pick(s, plan);
    expect(first).toMatchObject({
      energy: 0,
      cash: s.cash,
      skill: 50,
      mood: 50,
    });
    expect(open(first)).toBe(first);
    const next = birthday(await resume(first));
    expect(next.log.filter((l) => l.text.includes(result))).toHaveLength(1);
    const ready = { ...next, choice: null, energy: 5 };
    const choice = await resume(open(ready));
    expect(choice.choice?.text).toContain(result);
    expect(act(choice, "program:later")).toEqual(ready);
    const done = act(choice, "program:" + reply);
    expect(done.energy).toBe(0);
    expect(open(done)).toBe(done);
    let retired = await resume(done);
    for (let i = 0; i < 4; i++) retired = birthday(retired);
    expect(retired.job).toBe("Retired");
    expect(
      birthday(retired).log.filter((l) => l.text.includes(card)),
    ).toHaveLength(1);
    const story = storySnapshot(await resume(retired)).text;
    for (const text of [
      first.log.at(-1)!.text,
      result,
      done.log.at(-1)!.text,
      card,
    ])
      expect(story).toContain(text);
    const short = birthday({
      ...retired,
      age: 67,
      end: 68,
      log: retired.log.filter((l) => l.age < 68),
    });
    expect(storySnapshot(short).text).not.toContain(card);
  },
);
it("respects low energy and rejects a stale choice", () => {
  const s = { ...engineer(), energy: 9 };
  expect(Object.keys(open(s).choice!.options)).toEqual(["program:later"]);
  expect(open(s).choice!.text).not.toContain("  ");
  const stale = { ...open(engineer()), energy: 19 };
  expect(act(stale, "program:photos")).toBe(stale);
  const next = { ...birthday(pick(engineer(), "labels")), energy: 0 };
  expect(Object.keys(open(next).choice!.options)).toEqual(["program:later"]);
  expect(pick(next, "later")).toEqual(next);
});
it("uses only recorded game and speciality history", () => {
  const s = engineer();
  expect(open(s).choice!.text).not.toMatch(/released|Accessibility|Security/);
  for (const id of ["access", "security"]) {
    const specialist = act(act(s, "speciality"), "special:" + id);
    const text = open({
      ...specialist,
      memories: [...s.memories, "friend:release"],
    }).choice!.text;
    expect(text).toContain("released");
    expect(text).toContain(id === "access" ? "Accessibility" : "Security");
    expect(text).not.toContain("  ");
  }
});
it("leaves skips and birthday choices alone and resumes after rehire", async () => {
  const first = pick(engineer(), "labels");
  expect(canSkipYears(birthday(first))).toBe(true);
  const skipped = act(first, "skipYears");
  expect(skipped.age).toBeGreaterThan(33);
  expect(actions({ ...skipped, choice: null }).oldProgram).toBe(
    "Dot’s exhibition",
  );
  const later = { ...engineer(), age: 43, skill: 90 };
  const review = birthday(pick(later, "photos"));
  expect(review.choice).toEqual(birthday(later).choice);
  const lost = act(review, "redundancy");
  expect(lost.pay).toBe(0);
  expect(open(lost)).toBe(lost);
  const hired = act(await resume(lost), "apply");
  expect(actions(hired).oldProgram).toBe("Dot’s exhibition");
});
it("ties the reply to one career but still delivers personal mail", async () => {
  const ready = birthday(pick(engineer(), "labels"));
  const answered = pick(ready, "staff");
  expect(answered.oldProgram?.reply?.id).toBe("staff");
  for (const s of [ready, answered]) {
    const away = {
      ...s,
      track: "food",
      rank: 1,
      pastJobs: [{ track: "tech", rank: 2, from: 0 }],
      age: 36,
    };
    const back = {
      ...s,
      age: 36,
      pastJobs: [...away.pastJobs, { track: "food", rank: 1, from: 0 }],
    };
    for (const state of [away, back]) {
      const saved = await resume(state);
      expect(open(saved)).toBe(saved);
      expect(
        storySnapshot(birthday(saved)).text.includes("Dot’s handwriting"),
      ).toBe(s !== ready);
    }
  }
});
it("rejects impossible program histories at import", async () => {
  const s = pick(birthday(pick(engineer(), "labels")), "staff");
  const a = s.oldProgram!;
  for (const oldProgram of [
    null,
    {},
    { ...a, job: 1 },
    { ...a, age: 31.5 },
    { ...a, age: 34 },
    { ...a, plan: "constructor" },
    { ...a, reply: null },
    { ...a, reply: { age: 32, id: "staff" } },
    { ...a, reply: { age: 34, id: "staff" } },
    { ...a, reply: { age: 33, id: "constructor" } },
  ])
    await expect(resume({ ...s, oldProgram } as Life)).rejects.toThrow(
      /damaged/,
    );
  for (const bad of [
    { ...s, rank: 1 },
    { ...s, track: "trade" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
