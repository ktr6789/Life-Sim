import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { sharedMemories } from "../src/contactHistory";

it("first pay brings an optional message from a present parent and one delayed match", () => {
  const s = act(start(42, "Jo", 18, "dad"), "trade");
  const msg = act(s, "mail:pay");
  expect(msg.choice?.text).toContain("Dad");
  expect(act(msg, "reply:later")).toEqual(s);
  const declined = act(msg, "reply:no");
  expect(actions(declined)["mail:pay"]).toBeUndefined();
  expect(declined.cash).toBe(s.cash);
  const saved = act(JSON.parse(JSON.stringify(msg)), "reply:yes");
  expect(saved.cash).toBe(s.cash - 200);
  const year = act(saved, "age");
  expect(year.cash).toBe(act(s, "age").cash + 200);
  expect(sharedMemories(year, "dad").join()).toContain("matched");
  expect(sharedMemories(year, "mum")).toEqual([]);
  expect(
    act(year, "age").log.filter((x) => x.text.includes("matched")),
  ).toHaveLength(1);
  expect(
    act({ ...s, cash: 100 }, "mail:pay").choice?.options["reply:yes"],
  ).toBeUndefined();
  expect(actions({ ...s, age: 23 })["mail:pay"]).toBeUndefined();
});

it("a friend can prepare you for reapplication while the job is still open", () => {
  const s = act(start(41, "Jo", 18), "food");
  s.age = 43;
  s.skill = 20;
  s.people.friend.trust = 42;
  const lost = act(act(s, "age"), "redundancy");
  const ready = act(act(lost, "mail:lead"), "reply:yes");
  expect(ready.skill).toBe(40);
  expect(ready.energy).toBe(lost.energy - 20);
  expect(act(ready, "apply").pay).toBe(3400);
  expect(actions(ready)["mail:lead"]).toBeUndefined();
  expect(actions({ ...lost, energy: 0 })["mail:lead"]).toBeTruthy();
  expect(
    act({ ...lost, energy: 0 }, "mail:lead").choice?.options["reply:yes"],
  ).toBeUndefined();
});

it("a co-parent offers a break even after separation", () => {
  const s = act(act(act(start(42, "Jo", 18), "food"), "age"), "date");
  s.age = 26;
  const plan = act(act(s, "family"), "child:welcome");
  const split = act(act(plan, "peer:breakup"), "peer:end");
  const born = act(split, "age");
  const rested = act(act(born, "mail:rest"), "reply:yes");
  expect(rested.energy).toBe(100);
  expect(rested.dating).toBe(false);
  expect(actions(rested)["mail:rest"]).toBeUndefined();
});

it("a retirement favour returns a personal message on the next quiet skip", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 64;
  const retired = act(s, "age");
  const joined = act(act(retired, "mail:library"), "reply:yes");
  expect(joined.energy).toBe(retired.energy - 20);
  const later = act(joined, "skipYears");
  expect(
    later.log.some((e) => e.age === 66 && e.text.includes("library card")),
  ).toBe(true);
  expect(sharedMemories(later, "friend").join()).toContain("library");
});
