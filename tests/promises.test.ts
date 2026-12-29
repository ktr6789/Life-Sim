import { expect, it } from "vitest";
import { act, actions, start, canSkipYears } from "../src/life";
import { storySnapshot } from "../src/story";

function plans(child = false) {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  if (child) {
    s.age = 44;
    s.memories.push("child:arrival:26");
  }
  const id = child ? "mail:kit" : "mail:shop";
  const request = act(s, id);
  expect(request.choice?.options["reply:yes"]).toBeTruthy();
  const agreed = act(JSON.parse(JSON.stringify(request)), "reply:yes");
  expect(actions(agreed)[id]).toBeUndefined();
  const due = act(agreed, "skipYears");
  expect(due.age).toBe(s.age + 1);
  expect(canSkipYears(due)).toBe(false);
  return due;
}

it("a friend's new business can lead to a job after a kept promise", () => {
  const due = plans();
  const notice = act(due, "mail:shopDue");
  expect(act(notice, "reply:later")).toEqual(due);
  const help = act(JSON.parse(JSON.stringify(notice)), "reply:yes");
  expect(help.energy).toBe(due.energy - 40);
  expect(help.people.friend.trust).toBeGreaterThan(due.people.friend.trust);
  expect(actions(help)["mail:shopDue"]).toBeUndefined();
  expect(canSkipYears(help)).toBe(true);
  const paid = act(help, "age");
  expect(paid.cash).toBe(act(due, "age").cash + 800);
  expect(storySnapshot(paid).text).toContain("print shop");
  expect(
    act(paid, "age").log.filter((e) => e.text.includes("$800")),
  ).toHaveLength(1);
});

it("an early decline has no penalty and one favour cannot settle another", () => {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  const declined = act(act(s, "mail:shop"), "reply:no");
  expect(declined.people.friend).toEqual(s.people.friend);
  expect(actions(act(declined, "age"))["mail:shop"]).toBeUndefined();
  const both = { ...s, age: 36, memories: [...s.memories, "child:arrival:18"] };
  const first = act(act(both, "mail:shop"), "reply:yes");
  const due = act(act(act(first, "mail:kit"), "reply:yes"), "age");
  expect(actions(due)["mail:shopDue"]).toBeTruthy();
  const settled = act(act(due, "mail:kitDue"), "reply:yes");
  expect(actions(settled)["mail:shopDue"]).toBeTruthy();
  expect(canSkipYears(settled)).toBe(false);
});

it("renegotiating costs money but preserves trust, ignoring a commitment hurts it", () => {
  const due = plans();
  const tired = { ...due, energy: 0 };
  const message = act(tired, "mail:shopDue");
  expect(message.choice?.options["reply:yes"]).toBeUndefined();
  const arranged = act(message, "reply:change");
  expect(arranged.cash).toBe(due.cash - 300);
  expect(arranged.people.friend.trust).toBe(due.people.friend.trust);
  const missed = act(tired, "age");
  expect(missed.people.friend.trust).toBeLessThan(
    act(arranged, "age").people.friend.trust,
  );
  expect(actions(missed)["mail:shopDue"]).toBeUndefined();
  expect(storySnapshot(missed).text).toContain("missed");
});

it("an adult child can accept time instead of money, or ask for space after a missed promise", () => {
  const due = plans(true);
  const message = act(due, "mail:kitDue");
  expect(act(message, "reply:yes").cash).toBe(due.cash - 600);
  const short = { ...message, cash: 20 };
  expect(act(short, "reply:yes")).toBe(short);
  const help = act(short, "reply:change");
  expect(help.energy).toBe(due.energy - 20);
  const missed = act(due, "age");
  expect(actions(missed).child).toBeUndefined();
  expect(actions(act(missed, "age")).child).toBeTruthy();
  expect(storySnapshot(help).text).toContain("second-hand");
});
