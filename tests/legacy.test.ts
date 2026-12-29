import { it, expect } from "vitest";
import { act, actions, start, nextRole, careerPath } from "../src/life";
import { storySnapshot } from "../src/story";
import { childInfo } from "../src/relationships/parenting";
function parent() {
  const p = act(start(42, "Jo", 18), "food");
  p.age = p.end;
  p.cash = 48000;
  p.memories.push("child:arrival:32", "will:child", "city:newcastle");
  p.log.push({ age: 25, text: "private test entry", private: true });
  return p;
}
it.each([
  ["child:stories:5", "radio"],
  ["child:build:5", "boats"],
  ["", "marine"],
])(
  "continue the child's own path %s without cloning the parent",
  (memory, track) => {
    const p = parent();
    if (memory) p.memories.push(memory);
    const c = act(JSON.parse(JSON.stringify(p)), "continueChild");
    expect(c.age).toBe(childInfo(p)!.age);
    expect(c.name).toBe(childInfo(p)!.name);
    expect(c.track).toBe(track);
    expect(c.lineage?.inheritance).toBe(48000);
    expect(c.cash).toBe(50400);
    expect(c.memories).toContain("city:newcastle");
    expect(c.memories).not.toContain("will:child");
    expect(c.log.some((e) => e.text.includes("private test"))).toBe(false);
    expect(c.people.mum.name).toBe("Jo");
    expect(actions(c)["mum:remember"]).toBeTruthy();
    expect(actions(c)["mum:time"]).toBeUndefined();
    expect(c.people.dad.name).toBe(p.people.peer.name);
    expect(careerPath(c).at(-1)).toBe(c.job);
    expect(nextRole(c)).toBeTruthy();
    expect(act(c, "continueChild")).toBe(c);
    expect(act(c, "age").age).toBe(c.age + 1);
    expect(storySnapshot(c).text).toContain("Jo");
  },
);
it("respects the named beneficiary even for a namesake and does not pass on debt", () => {
  const p = parent();
  p.memories = p.memories.filter((m) => m !== "will:child");
  p.memories.push("will:friend", "adopt:solo");
  p.people.friend.name = childInfo(p)!.name;
  const c = act(p, "continueChild");
  expect(c.cash).toBe(2400);
  expect(actions(c)["dad:time"]).toBeUndefined();
  expect(actions(c)["dad:remember"]).toBeUndefined();
  p.cash = -400;
  p.memories.push("will:child");
  expect(act(p, "continueChild").cash).toBe(2400);
});
it("requires a finished parent and an adult child, preserves sandbox mode and avoids calls from deceased parents", () => {
  const p = parent();
  p.memories = ["child:arrival:" + (p.end - 17)];
  expect(act(p, "continueChild")).toBe(p);
  p.memories = ["child:arrival:" + (p.end - 37), "adopt:solo"];
  p.sandbox = { promotion: "normal" };
  const c = act(p, "continueChild");
  expect(c.sandbox).toBeTruthy();
  expect(act(c, "age").choice?.options["mum:record"]).toBeUndefined();
  p.age--;
  expect(act(p, "continueChild")).toBe(p);
});
it.each(["child:stories:8", "child:build:7", ""])(
  "plays one assignment per promoted role in %s",
  (key) => {
    for (const rank of [1, 2, 3]) {
      const p = parent();
      if (key) p.memories.push(key);
      const c = act(p, "continueChild");
      c.rank = rank;
      const offer = act(c, "assignment");
      expect(offer.choice?.options["assignment:cover"]).toBeTruthy();
      const result = act(offer, "assignment:cover");
      expect(result.cash).toBe(c.cash + 600);
      expect(actions(result).assignment).toBeUndefined();
    }
  },
);
