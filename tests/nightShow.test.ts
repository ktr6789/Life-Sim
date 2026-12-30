import { expect, it } from "vitest";
import { careers } from "../src/careers";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { nightShowSummary, type NightShow } from "../src/nightShow";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

function producer(rank = 1): Life {
  const [job, pay] = careers.radio[rank];
  return {
    ...act(start(41, "Jo", 18), "food"),
    track: "radio",
    age: 32,
    end: 90,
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
function pick(s: Life, id: string) {
  return act(act(s, "nightShow"), "night:" + id);
}
// Other birthday decisions aren't part of this story.
function birthday(s: Life) {
  return act({ ...s, choice: null }, "age");
}
function until(s: Life, age: number) {
  while (s.age < age) {
    const next = birthday(s);
    // A paused birthday would otherwise loop forever.
    if (next.age === s.age) throw Error("Stuck at " + s.age);
    s = next;
  }
  return { ...s, choice: null };
}
const count = (s: Life, text: string) =>
  s.log.filter((entry) => entry.text.includes(text)).length;

it("loads old radio saves unchanged and offers the slot only to working producers and above", async () => {
  for (const rank of [0, 1, 2, 3]) {
    const old = producer(rank);
    const s = await resume(old);
    expect(s).toEqual(old);
    expect(birthday(s)).toEqual(birthday(old));
    expect(birthday(s)).not.toHaveProperty("nightShow");
    if (rank === 0) expect(act(s, "nightShow")).toBe(s);
    else {
      expect(actions(s).nightShow).toBe("The two o’clock slot");
      const open = await resume(act(s, "nightShow"));
      expect(act(open, "night:later")).toEqual(s);
    }
  }
  for (const s of [
    { ...producer(), pay: 0 },
    { ...producer(), track: "food" },
    { ...producer(), age: 63 },
  ])
    expect(act(s, "nightShow")).toBe(s);
});

const shows = [
  ["manuals", 0, 0, 4, "in your voice", "never got that far"],
  ["lost", 10, 0, 8, "green hatchback", "the other one"],
  ["questions", 20, 10, 0, "best view in town", "sleeping better"],
] as const;
const slots = [
  ["evening", 10, 6, 0, "good morning", "sound taller"],
  ["stay", 0, 0, 4, "weather report", "tells the radio"],
  ["share", 20, 0, 8, "leaned in for change", "second chair"],
] as const;
it.each(shows.flatMap((a) => slots.map((b) => [a, b] as const)))(
  "follows route %#",
  async (
    [show, cost, skill, mood, news, enclosed],
    [slot, energy, skill2, mood2, reply, letter],
  ) => {
    const s = { ...producer(), energy: cost };
    const first = pick(s, show);
    expect(first).toMatchObject({
      energy: 0,
      skill: s.skill,
      mood: s.mood,
      cash: s.cash,
      pay: s.pay,
    });
    expect(act(first, "nightShow")).toBe(first);
    expect(canSkipYears(first)).toBe(canSkipYears(s));
    expect(nightShowSummary(first)).toContain("journal at 34");

    const early = birthday(await resume(first));
    expect(early.nightShow!.news).toBeUndefined();
    const next = birthday(await resume(early));
    expect(next).toEqual(birthday(early));
    // The same birthday without the show isolates its reward.
    const plain = { ...early };
    delete plain.nightShow;
    const control = birthday(plain);
    expect(next.skill - control.skill).toBe(skill);
    expect(next.mood - control.mood).toBe(mood);
    expect(next.energy).toBe(control.energy);
    expect(next.cash).toBe(control.cash);
    expect(next.choice).toEqual(control.choice);
    expect(canSkipYears(next)).toBe(canSkipYears(control));
    expect(count(next, news)).toBe(1);

    const ready = { ...next, choice: null, energy, skill: 50, mood: 50 };
    const open = await resume(act(ready, "nightShow"));
    expect(open.choice?.title).toBe("A better hour");
    expect(open.choice?.text).not.toContain("  ");
    expect(act(open, "night:later")).toEqual(ready);
    const done = act(open, "night:" + slot);
    expect(done).toMatchObject({
      energy: 0,
      skill: 50 + skill2,
      mood: 50 + mood2,
      cash: ready.cash,
      pay: ready.pay,
    });
    expect(done.log.at(-1)?.text).toContain(reply);
    expect(act(done, "nightShow")).toBe(done);

    const waiting = until(done, 38);
    expect(count(waiting, letter)).toBe(0);
    const called = until(await resume(waiting), 41);
    expect(called.nightShow!.called).toBe(39);
    expect(count(called, letter)).toBe(1);
    expect(count(called, enclosed)).toBe(1);
    expect(actions(called).nightShow).toBeUndefined();
    const story = storySnapshot(await resume(called)).text;
    for (const text of [first.log.at(-1)!.text, news, reply, letter, enclosed])
      expect(story).toContain(text);
    expect(story).not.toContain("  ");
  },
);

it("explains costs, caps gains and refuses stale choices", () => {
  const tired = act({ ...producer(), energy: 9 }, "nightShow");
  expect(Object.keys(tired.choice!.options)).toEqual([
    "night:manuals",
    "night:later",
  ]);
  expect(tired.choice!.text).toContain(
    "Looking up the answers takes 20 energy",
  );
  expect(tired.choice!.text).not.toContain("  ");
  const open = act({ ...producer(), energy: 20 }, "nightShow");
  expect(act({ ...open, energy: 19 }, "night:questions").nightShow).toBe(
    undefined,
  );
  expect(act(open, "night:stay")).toBe(open);
  const first = act(open, "night:questions");
  const next = until({ ...first, skill: 99, energy: 80 }, 34);
  expect(next.skill).toBe(100);
  const full = act({ ...next, energy: 20, skill: 99, mood: 98 }, "nightShow");
  expect(full.choice!.options["night:evening"]).toContain("+1 skill");
  expect(full.choice!.options["night:evening"]).not.toContain("skills");
  expect(full.choice!.options["night:share"]).toContain("+2 mood");
  expect(act(full, "night:share").mood).toBe(100);
  const weary = act({ ...next, energy: 0 }, "nightShow");
  expect(Object.keys(weary.choice!.options)).toEqual([
    "night:stay",
    "night:later",
  ]);
});

it("reports during Skip quiet years and keeps the offer for later", () => {
  const first = pick({ ...producer(), age: 50 }, "manuals");
  let s = first;
  expect(canSkipYears(s)).toBe(true);
  while (s.age < 60 && canSkipYears(s)) {
    const next = act(s, "skipYears");
    expect(next.age).toBeGreaterThan(s.age);
    s = next;
  }
  expect(s.age).toBeGreaterThan(52);
  // Skipping can run through retirement, when the unanswered offer lapses.
  expect(s.nightShow).toEqual({
    job: 0,
    age: 50,
    show: "manuals",
    news: 52,
    called: 65,
  });
  expect(count(s, "in your voice")).toBe(1);
  expect(count(s, "isn’t as good as you")).toBe(1);
  expect(actions({ ...s, choice: null }).nightShow).toBeUndefined();
  // An unanswered offer never expires while the player stays.
  const waiting = until(first, 60);
  expect(waiting.nightShow!.called).toBeUndefined();
  expect(pick({ ...waiting, energy: 0 }, "stay").nightShow!.reply).toEqual({
    age: 60,
    slot: "stay",
  });
});

it("holds the news through redundancy, rehire and promotion", async () => {
  const first = pick({ ...producer(), age: 43, skill: 90 }, "lost");
  const lost = act(birthday(first), "redundancy");
  expect(lost.pay).toBe(0);
  expect(nightShowSummary(lost)).toContain("back to rain until");
  const out = await resume(birthday(lost));
  expect(out.age).toBe(45);
  expect(out.nightShow!.news).toBeUndefined();
  expect(actions(out).nightShow).toBeUndefined();
  const hired = act({ ...out, choice: null }, "apply");
  expect(hired.pay).toBeGreaterThan(0);
  const higher = act(hired, "raise");
  expect(higher.rank).toBe(2);
  const back = until(higher, 46);
  expect(back.nightShow!.news).toBe(46);
  expect(pick(back, "stay").log.at(-1)?.text).toContain("weather report");
});

function switchCareer(s: Life) {
  s = act(act(s, "retrain"), "learn:food");
  s = act(act({ ...birthday(s), choice: null }, "retrain"), "learn:placement");
  return act(act(s, "retrain"), "learn:accept");
}

it("closes quietly if the player leaves before any news", async () => {
  const first = pick(producer(), "lost");
  const switched = switchCareer(first);
  expect(switched.track).toBe("food");
  const back = {
    ...producer(),
    age: 36,
    pastJobs: [...switched.pastJobs!, { track: "food", from: 0, rank: 0 }],
    nightShow: first.nightShow,
  };
  // Out of work from 63, so the news never had its birthday.
  const retired = until(
    {
      ...pick({ ...producer(), age: 62 }, "lost"),
      pay: 0,
      job: "Unemployed",
      cash: 200000,
    },
    65,
  );
  expect(retired.job).toBe("Retired");
  const dying = until({ ...first, age: 33, end: 34 }, 34);
  for (const state of [switched, back, retired, dying]) {
    const s = await resume(state);
    expect(actions(s).nightShow).toBeUndefined();
    expect(birthday(s).nightShow).toEqual(state.nightShow);
    expect(state.nightShow!.news).toBeUndefined();
    expect(storySnapshot(s).text).toContain("single brown glove");
  }
  expect(storySnapshot(switched).text).toContain("after you left radio");
});

it("sends the letter after a career change or retirement", async () => {
  const heard = until(pick(producer(), "questions"), 34);
  const answered = switchCareer(pick({ ...heard, energy: 80 }, "evening"));
  expect(answered.track).toBe("food");
  const moved = until(await resume(answered), 40);
  expect(moved.nightShow!.called).toBe(39);
  expect(count(moved, "sound taller")).toBe(1);

  // Leaving without an answer brings a different letter.
  const silent = switchCareer({ ...heard, energy: 80 });
  expect(actions(silent).nightShow).toBeUndefined();
  const later = await resume(until(silent, 41));
  expect(later.nightShow!.called).toBe(39);
  expect(count(later, "isn’t as good as you")).toBe(1);

  // The latest possible start still hears back, answers and gets a letter.
  const late = until(pick({ ...producer(), age: 62 }, "manuals"), 64);
  expect(late.nightShow!.news).toBe(64);
  const retired = await resume(until(pick(late, "stay"), 70));
  expect(retired.job).toBe("Retired");
  expect(retired.nightShow!.called).toBe(69);
  expect(count(retired, "tells the radio")).toBe(1);
  const short = until({ ...pick(late, "stay"), end: 69 }, 69);
  expect(short.nightShow!.called).toBeUndefined();
});

it("rejects impossible records through backup import", async () => {
  const n: NightShow = {
    job: 0,
    age: 32,
    show: "lost",
    news: 34,
    reply: { age: 35, slot: "share" },
    called: 40,
  };
  const s = { ...producer(), age: 45, nightShow: n };
  expect(await resume(s)).toEqual(s);
  const { reply: _, ...unanswered } = n;
  const left = {
    ...s,
    track: "food",
    job: "Barista",
    rank: 0,
    pastJobs: [{ track: "radio", from: 0, rank: 1 }],
  };
  await expect(
    resume({ ...left, nightShow: unanswered }),
  ).resolves.toBeTruthy();
  for (const nightShow of [
    null,
    {},
    { ...n, job: 1 },
    { ...n, age: 32.5 },
    { ...n, age: 46 },
    { ...n, show: "constructor" },
    { ...n, news: undefined },
    { ...n, news: 33 },
    { ...n, news: 36 },
    { ...n, reply: null },
    { ...n, reply: { age: 33, slot: "share" } },
    { ...n, reply: { age: 35, slot: "constructor" } },
    { ...n, called: 39 },
    { ...n, called: 46 },
    unanswered,
  ])
    await expect(resume({ ...s, nightShow } as Life)).rejects.toThrow(
      /damaged/,
    );
  for (const bad of [
    { ...s, rank: 0 },
    { ...s, track: "food" },
  ])
    await expect(resume(bad)).rejects.toThrow(/damaged/);
});
