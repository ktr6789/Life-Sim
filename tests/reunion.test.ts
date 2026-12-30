import { expect, it } from "vitest";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { sharedMemories } from "../src/contactHistory";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const text = (s: Life) => s.log.map((e) => e.text).join("\n");
const mail = (s: Life) => actions(s)["mail:oldclass"];
const added = (after: Life, before: Life) =>
  after.log
    .slice(before.log.length)
    .map((e) => e.text)
    .join(" ");

// Seed 42 hears about the reunion at 45 and has until 48 to reply.
function adult(memories = ["fairGame"], change: Partial<Life> = {}): Life {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 45;
  s.home = "Studio";
  s.cash = 60000;
  s.memories = memories;
  return { ...s, ...change };
}
const trusting = (s: Life, trust: number): Life => ({
  ...s,
  people: { ...s.people, friend: { ...s.people.friend, trust } },
});
const answer = (s: Life, reply: string) =>
  act(act(s, "mail:oldclass"), "reply:" + reply);
const years = (s: Life, n: number) => {
  for (let i = 0; i < n; i++) s = act({ ...s, choice: null }, "age");
  return { ...s, choice: null };
};

it("writes once per life at an age between 43 and 50 set by the seed", async () => {
  const first = Array.from({ length: 16 }, (_, seed) => {
    const s = { ...adult(), seed };
    return Array.from({ length: 40 }, (_, i) => 30 + i).filter((age) =>
      mail({ ...s, age }),
    );
  });
  expect(first.map((ages) => ages[0])).toEqual(
    first.map((_, seed) => 43 + (seed % 8)),
  );
  expect(first.every((ages) => ages.length === 4)).toBe(true);
  const s = adult();
  const letter = await resume(act(s, "mail:oldclass"));
  expect(letter).toEqual(act(s, "mail:oldclass"));
  expect(letter.choice!.text).toContain("Someone found your school game");
  expect(letter.choice!.text).toContain("Reply before age 49");
  expect(act(letter, "reply:later")).toEqual(s);
  for (const reply of ["go", "organise", "send"]) {
    const done = await resume(act(letter, "reply:" + reply));
    expect(done.memories).toContain(`oldclass:${reply}:45`);
    expect(mail(done)).toBeUndefined();
    expect(mail(years(done, 2))).toBeUndefined();
  }
});

it("gives each reply its own cost, effect and result two years later", async () => {
  const s = adult(["fairGame"], { mood: 40 });
  const { trust, closeness } = s.people.friend;
  const results = new Set<string>();
  for (const [reply, energy, more, closer, mood, words] of [
    ["go", 20, 2, 8, 0, "stranger who said goodbye"],
    ["organise", 40, 10, 4, 0, "couldn’t find for the reunion"],
    ["send", 0, 0, 0, 5, "pages of corrections"],
  ] as const) {
    const done = answer(s, reply);
    expect(done.energy).toBe(s.energy - energy);
    expect(done.cash).toBe(s.cash);
    expect(done.mood).toBe(s.mood + mood);
    expect(done.people.friend.trust).toBe(trust + more);
    expect(done.people.friend.closeness).toBe(closeness + closer);
    const wait = await resume(years(done, 1));
    expect(text(wait)).not.toContain(words);
    const heard = await resume(years(wait, 1));
    const letters = heard.log.filter((e) => e.text.includes(words));
    expect(letters).toHaveLength(1);
    expect(letters[0].text).toContain("came back twice");
    results.add(letters[0].text);
    expect(
      years(heard, 3).log.filter((e) => e.text.includes(words)),
    ).toHaveLength(1);
    expect(sharedMemories(heard, "friend").join()).toContain(
      "a classmate you had forgotten",
    );
    expect(storySnapshot(heard).text).toContain("school reunion");
  }
  expect(results.size).toBe(3);
});

it.each([
  ["fairGame", "magpie game was set up"],
  ["fairFood", "back on toasties"],
  ["fairRun", "relay rematch"],
])("%s decides what everyone remembers", (key, words) => {
  const s = adult([key]);
  expect(added(answer(s, "go"), s)).toContain(words);
  expect(added(answer(s, "organise"), s)).toContain(words);
});

it("recalls a childhood that was really played", async () => {
  const wanted = ["map", "team", "coding", "tutor", "fairFood"];
  let s = start(42, "Jo");
  while (s.age < 18 || s.choice) {
    const options = s.choice && Object.keys(s.choice.options);
    s = options
      ? act(s, options.find((o) => wanted.includes(o)) ?? options.at(-1)!)
      : act(s, "age");
  }
  expect(s.memories).toEqual(expect.arrayContaining(wanted));
  const grown = await resume({ ...s, age: 45, home: "Studio", cash: 60000 });
  const scene = added(answer(grown, "go"), grown);
  expect(scene).toContain("back on toasties");
  expect(scene).toMatch(/deputy principal|chalk treasure map/);
});

it("remembers a class project the way it went", () => {
  const project = (...rest: string[]) => {
    const s = adult(["fairRun", "campus:design", "class:enter", ...rest]);
    return added(answer(s, "go"), s);
  };
  expect(project("class:share", "class:won")).toContain("first prize");
  expect(project("class:share")).toContain("paper medal");
  expect(project("class:compete")).toContain("who really drew the plans");
  expect(project("class:compete", "class:repair")).toContain("paper medal");
});

it("still tells a full story for a save that records nothing", async () => {
  const s = await resume(adult([]));
  expect(act(s, "mail:oldclass").choice!.text).toContain("class photo");
  const done = answer(s, "go");
  expect(added(done, s)).toContain("Nobody could name the kid");
  expect(text(years(done, 2))).toContain("eyes wide open");
  expect(text(done) + text(years(done, 2))).not.toMatch(/undefined| {2}/);
});

it("respects a guarded friend, an estranged one and a wedding", () => {
  const cool = trusting(adult(), 30);
  expect(act(cool, "mail:oldclass").choice!.text).toContain("still guarded");
  const went = answer(cool, "go");
  expect(went.people.friend.trust).toBe(31);
  expect(added(went, cool)).toContain("other side of the hall");
  expect(mail(trusting(adult(), 20))).toBeTruthy();
  expect(mail(trusting(adult(), 19))).toBeUndefined();
  const hurt = adult(["fairGame", "betrayed"]);
  expect(act(hurt, "mail:oldclass").choice!.text).toContain("still guarded");
  const sorry = adult(["fairGame", "betrayed", "apologised"]);
  expect(act(sorry, "mail:oldclass").choice!.text).not.toContain("guarded");
  const married = adult(["fairGame", "friend:wedding:card:33"]);
  expect(added(answer(married, "go"), married)).toContain("Noor came along");
  const single = adult();
  expect(added(answer(single, "go"), single)).not.toContain("Noor");
  const apart = trusting(answer(adult(), "organise"), 10);
  expect(text(years(apart, 2))).toContain("The two of you held the reunion");
});

it("hides what you can't manage and never takes energy or savings below zero", () => {
  const options = (s: Life) =>
    Object.keys(act(s, "mail:oldclass").choice!.options);
  const tired = adult(["fairGame"], { energy: 10 });
  expect(options(tired)).toEqual(["reply:send", "reply:later"]);
  expect(act(tired, "mail:oldclass").choice!.text).toContain(
    "Going takes 20 energy. You have 10 left.",
  );
  const some = adult(["fairGame"], { energy: 20, cash: -500 });
  expect(options(some)).toEqual(["reply:go", "reply:send", "reply:later"]);
  expect(answer(some, "go").energy).toBe(0);
  const away = ["fairGame", "city:arrival:30"];
  const far = adult(away, { cash: 600 });
  expect(act(far, "mail:oldclass").choice!.text).toContain("are $600.");
  expect(answer(far, "go").cash).toBe(0);
  expect(answer(far, "send").cash).toBe(600);
  const broke = adult(away, { cash: 599 });
  expect(options(broke)).toEqual(["reply:send", "reply:later"]);
  expect(act(broke, "mail:oldclass").choice!.text).toContain("more than");
  const north = adult(["fairGame", "city:newcastle"]);
  expect(answer(north, "go").cash).toBe(north.cash - 50);
});

it("expires quietly and leaves other lives and older saves alone", async () => {
  const s = adult();
  expect(canSkipYears(s)).toBe(true);
  const ignored = years(s, 4);
  expect(mail(ignored)).toBeUndefined();
  expect(text(ignored)).not.toContain("reunion");
  expect(ignored.memories.join()).not.toContain("oldclass");
  // An old save already past the window gets no letter and no result.
  const old = await resume({ ...s, age: 58 });
  expect(mail(old)).toBeUndefined();
  expect(text(years(old, 3))).not.toContain("reunion");
  const heir = {
    ...s,
    lineage: { generation: 2, entry: 30, inheritance: 0, memory: "A photo." },
  };
  expect(mail(heir)).toBeUndefined();
  expect(mail({ ...s, end: 45 })).toBeUndefined();
  // Damaged entries are ignored.
  expect(sharedMemories(adult(["oldclass:dance:45"]), "friend")).toEqual([]);
});

it("arrives during a skip without moving where the skip ends", () => {
  let beyond = 0;
  for (let seed = 40; seed < 48; seed++) {
    const s = { ...adult(), seed, age: 43 + (seed % 8) };
    const plain = act(s, "skipYears");
    const skipped = act(answer(s, "go"), "skipYears");
    expect(skipped.age).toBe(plain.age);
    expect(skipped.choice).toEqual(plain.choice);
    const heard = text(skipped).includes("stranger who said goodbye");
    expect(heard).toBe(skipped.age >= s.age + 2);
    if (skipped.age > s.age + 2) beyond++;
  }
  expect(beyond).toBeGreaterThan(0);
});
