import { expect, it } from "vitest";
import { act, actions, monthlyBalance, start } from "../src/life";
import { storySnapshot } from "../src/story";

function retired() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 74;
  s.home = "Studio";
  s.job = "Retired";
  s.pay = 3100;
  s.cash = 24000;
  return s;
}

it("care plans trade energy for living expenses and can be revised", () => {
  const s = act(act(retired(), "age"), "age");
  expect(s.choice?.options["support:paid"]).toBeTruthy();
  const paid = act(JSON.parse(JSON.stringify(s)), "support:paid");
  expect(monthlyBalance(paid)).toBe(-300);
  expect(actions(paid).support).toBeUndefined();
  const next = act(paid, "age");
  expect(next.cash).toBe(s.cash - 3600);
  expect(next.energy).toBe(100);
  const change = act(next, "support");
  expect(act(change, "support:later")).toEqual(next);
  const independent = act(change, "support:solo");
  expect(monthlyBalance(independent)).toBe(100);
  expect(act(independent, "age").energy).toBe(65);
});

it("a close friend can share errands, including without a partner or child", () => {
  const s = retired();
  s.people.friend.closeness = 70;
  const older = act(act(s, "age"), "age");
  const help = act(older, "support:circle");
  expect(act(help, "age").energy).toBe(85);
  expect(monthlyBalance(help)).toBe(100);
  expect(storySnapshot(help).text).toContain("errands");
});

it("a will can be changed without spending savings, and distributes final cash only once", () => {
  const s = retired();
  const plan = act(s, "will");
  expect(plan.choice?.options["will:child"]).toBeUndefined();
  expect(plan.choice?.options["will:partner"]).toBeUndefined();
  const signed = act(plan, "will:friend");
  expect(signed.cash).toBe(s.cash);
  const revised = act(act(act(signed, "age"), "will"), "will:school");
  expect(revised.memories).not.toContain("will:friend");
  revised.age = revised.end - 1;
  const end = act(revised, "age");
  expect(end.choice).toBeNull();
  expect(storySnapshot(end).text).toContain("$26,400 went to your old school");
  expect(storySnapshot({ ...end, cash: -500 }).text).toContain(
    "no savings to distribute",
  );
});

it("a later birthday prompts an unsigned plan, and named recipients remain clear after separation", () => {
  const s = retired();
  s.age = 79;
  s.dating = true;
  s.memories.push("peer:ritual", "child:arrival:26");
  const plan = act(s, "age");
  expect(plan.choice?.options["will:child"]).toContain("Kit");
  const named = act(plan, "will:partner");
  const split = act(act(named, "peer:breakup"), "peer:end");
  const final = act({ ...split, age: split.end - 1 }, "age");
  expect(storySnapshot(final).text).toContain("went to Jamie");
  expect(
    act(act(split, "age"), "will").choice?.options["will:partner"],
  ).toBeUndefined();
});
it("a letter survives resuming at 85 and appears in the finished story", () => {
  const s = retired();
  s.age = 84;
  s.end = 86;
  const prompt = act(s, "age");
  expect(prompt.choice?.options["farewell:friend"]).toContain("Maya");
  const letter = act(JSON.parse(JSON.stringify(prompt)), "farewell:friend");
  expect(storySnapshot(act(letter, "age")).text).toContain("wrote to Maya");
});
