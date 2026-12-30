import { expect, it } from "vitest";
import { act, actions, canSkipYears, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const routes = [
  ["move", 65, 56, 60, "postie", "carried your lamp", "a sock on the bird"],
  ["ask", 85, 50, 56, "knocked back", "a warm loaf", "once more for luck"],
  ["praise", 85, 46, 56, "everything twice", "her best towels", "be lonely"],
] as const;

function tenant(extra: Partial<Life> = {}): Life {
  return {
    ...act(start(42, "Jo", 18), "food"),
    age: 30,
    home: "Studio",
    movedIn: 28,
    pay: 6000,
    cash: 90000,
    mood: 50,
    energy: 85,
    ...extra,
  };
}
async function resume(s: Life) {
  return readBackup(new File([await exportBackup(s)], "life.json"));
}
function answer(s: Life, id: string) {
  return act(act(s, "neighbour"), "wall:" + id);
}
// Plays on to an age, leaving every unrelated birthday decision out.
function until(s: Life, age: number) {
  while (s.age < age) s = act({ ...s, choice: null }, "age");
  return { ...s, choice: null };
}
const count = (s: Life, text: string) =>
  s.log.filter((entry) => entry.text.includes(text)).length;

it("records the move at 23 and introduces Magda two years later", () => {
  let s = act(start(42, "Jo", 18), "food");
  s = act(until(s, 22), "age");
  expect(s.movedIn).toBeUndefined();
  s = act(s, "stay");
  expect(s.movedIn).toBe(23);
  expect(actions(until(s, 24)).neighbour).toBeUndefined();
  expect(actions(until(s, 25)).neighbour).toBe("A cuckoo next door");
});

it("loads an old save unchanged and counts from its next birthday", async () => {
  const old = tenant();
  delete old.movedIn;
  const s = await resume(old);
  expect(s).toEqual(old);
  expect(act(s, "neighbour")).toBe(s);
  const next = until(s, 31);
  expect(next.movedIn).toBe(31);
  expect(actions(until(next, 32)).neighbour).toBeUndefined();
  expect(actions(until(next, 33)).neighbour).toBeDefined();
});

it("leaves the decision open for free and never blocks a skip", async () => {
  const s = tenant();
  const open = await resume(act(s, "neighbour"));
  expect(open.choice?.title).toBe("A cuckoo next door");
  expect(act(open, "wall:later")).toEqual(s);
  expect(canSkipYears(s)).toBe(true);
  expect(actions(until(s, 36)).neighbour).toBeDefined();
  expect(until(s, 36).log.some((e) => e.text.includes("Magda"))).toBe(false);
});

it.each(routes)(
  "remembers %s, then helps on moving day",
  async (id, energy, mood, after, news, helps) => {
    const first = answer(tenant(), id);
    expect(first).toMatchObject({ energy, mood, cash: 90000 });
    expect(actions(first).neighbour).toBeUndefined();
    expect(count(until(first, 31), news)).toBe(0);
    const s = await resume(until(first, 32));
    expect(count(s, news)).toBe(1);
    // Unrelated birthdays can move mood too, so compare with a life without her.
    const plain = until(tenant({ mood }), 32);
    expect(s.mood - plain.mood).toBe(after - mood);
    expect(storySnapshot(s).text).toContain(news);

    const packed = act({ ...s, energy: 85, mood: 50 }, "relocate");
    const moved = await resume(act(packed, "city:go"));
    expect(moved).toMatchObject({ movedIn: 32, mood: 54, energy: 65 });
    expect(count(moved, helps)).toBe(1);
    const later = until(moved, 45);
    expect(count(later, "Magda")).toBe(count(moved, "Magda"));
    expect(actions(later).neighbour).toBeUndefined();
    expect(storySnapshot(later).text).toContain(helps);
  },
);

it.each(routes)(
  "says goodbye once if you stay after %s",
  async (id, _energy, _mood, _later, news, _helps, leaves) => {
    const s = await resume(until(answer(tenant(), id), 38));
    expect(s.neighbour?.left).toBe(38);
    expect(count(s, leaves)).toBe(1);
    expect(storySnapshot(s).text).toContain(news);
    const moved = act(act({ ...s, energy: 85 }, "relocate"), "city:go");
    expect(moved.movedIn).toBe(38);
    expect(count(moved, "Magda")).toBe(count(s, "Magda"));
  },
);

it("waves you off when you leave before the news", async () => {
  const s = answer(tenant(), "ask");
  const moved = await resume(act(act(s, "relocate"), "city:go"));
  expect(count(moved, "ten past four")).toBe(1);
  const later = storySnapshot(until(moved, 34)).text;
  expect(later).toContain("ten past four");
  expect(later).not.toContain("knocked back");
});

it("gives the same result when quiet years are skipped", () => {
  const s = answer(tenant(), "praise");
  const skipped = act(s, "skipYears");
  expect(skipped.age).toBeGreaterThanOrEqual(32);
  expect(count(skipped, "everything twice")).toBe(1);
});

it("counts buying and selling the flat as moves", async () => {
  const s = answer(tenant({ pay: 9000 }), "ask");
  const bought = act(act(s, "property"), "unit:buy");
  expect(bought).toMatchObject({ movedIn: 30, neighbour: { left: 30 } });
  const owner = tenant({ ...bought, age: 33, neighbour: undefined });
  delete owner.neighbour;
  const settled = answer(owner, "move");
  const sold = act(act(await resume(settled), "property"), "unit:sell");
  expect(sold).toMatchObject({ movedIn: 33, neighbour: { left: 33 } });
});

it("closes quietly in temporary housing and starts a new count each stay", async () => {
  const s = { ...answer(tenant(), "ask"), cash: 0, pay: 0 };
  const room = act(act(s, "age"), "temporary");
  expect(room).toMatchObject({
    age: 31,
    home: "Temporary room",
    movedIn: 30,
    neighbour: { left: 30 },
  });
  await expect(resume(room)).resolves.toEqual(room);
  const long = tenant({ home: "Temporary room", movedIn: 25 });
  expect(actions(long).neighbour).toBeUndefined();
});

it("keeps the neighbour through a breakup and leaves when moving in together", () => {
  const couple = tenant({
    dating: true,
    home: "Studio with Alex",
    memories: ["fairGame", "peer:since:25"],
  });
  couple.people.peer.name = "Alex";
  const s = answer(couple, "ask");
  const alone = act(act(s, "peer:breakup"), "peer:end");
  expect(alone.home).toBe("Studio");
  expect(alone.neighbour?.left).toBeUndefined();
  expect(alone.movedIn).toBe(28);

  const single = { ...s, home: "Studio" };
  single.people.peer.closeness = 90;
  single.people.peer.trust = 90;
  const together = act(act(single, "move"), "together");
  expect(together.home).toBe("Studio with Alex");
  expect(together).toMatchObject({ movedIn: 30, neighbour: { left: 30 } });
});

it("hides the heavy lifting from tired players and rejects its action", () => {
  const s = act(tenant({ energy: 10 }), "neighbour");
  expect(s.choice?.options).not.toHaveProperty("wall:move");
  expect(s.choice?.text).toContain("You have 10 left");
  expect(act(s, "wall:move")).toBe(s);
  expect(act(s, "wall:ask").energy).toBe(10);
  expect(act(tenant({ mood: 2 }), "neighbour").choice?.options).toHaveProperty(
    "wall:praise",
    "Tell her you love it · free · −2 mood",
  );
});

it("ends with the life and starts afresh for a child", async () => {
  const s = answer(tenant({ end: 32 }), "move");
  s.memories.push("child:arrival:18", "child:name:Robin");
  const done = until(s, 32);
  expect(actions(done)).toEqual({});
  expect(storySnapshot(done).text).not.toContain("postie");
  await expect(resume(done)).resolves.toEqual(done);
  const parent = { ...done, age: 40, end: 40 };
  const child = act(parent, "continueChild");
  expect(child).not.toBe(parent);
  expect(child.neighbour).toBeUndefined();
  expect(child.movedIn).toBe(child.age);
});

it("rejects damaged records", async () => {
  const s = until(answer(tenant(), "ask"), 33);
  const n = s.neighbour!;
  for (const bad of [
    { movedIn: 34 },
    { movedIn: 17 },
    { movedIn: "28" },
    { movedIn: undefined },
    { movedIn: 29 },
    { neighbour: null },
    { neighbour: { ...n, plan: "constructor" } },
    { neighbour: { ...n, age: 34 } },
    { neighbour: { ...n, age: 30.5 } },
    { neighbour: { ...n, left: 29 } },
    { neighbour: { ...n, left: 34 } },
    { age: 38 },
  ])
    await expect(resume({ ...s, ...bad } as Life)).rejects.toThrow(/damaged/);
});
