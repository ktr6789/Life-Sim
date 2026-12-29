import { it, expect } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { beneficiary } from "../src/laterLife";
import { storySnapshot } from "../src/story";
const run = (s: Life, ...ids: string[]) => ids.reduce(act, s);
function single() {
  const s = act(start(1, "Tess", 18), "food");
  s.age = 28;
  s.home = "Studio";
  return s;
}
it("meets a match after rejection without erasing the first friendship", () => {
  const original = act(single(), "date");
  expect(original.memories).toContain("peer:friendsOnly");
  const profile = run(original, "introductions", "meet:outdoors", "meet:kai");
  expect(profile.choice?.title).toContain("Kai");
  const match = act(JSON.parse(JSON.stringify(profile)), "meet:message:kai");
  expect(match.people.peer.name).toBe("Kai");
  expect(match.dating).toBe(false);
  expect(match.memories).not.toContain("peer:friendsOnly");
  const couple = act(match, "date");
  expect(couple.dating).toBe(true);
  expect(actions(couple).introductions).toBeUndefined();
  const split = run(couple, "peer:breakup", "peer:end", "switch:original");
  expect(split.people.peer).toEqual(original.people.peer);
  expect(actions(split).date).toBeUndefined();
  expect(act(split, "switch:kai").memories).toContain("peer:end");
});
it("keeps a former spouse's memories, childcare and will separate after a new match", () => {
  const s = single();
  s.age = 67;
  s.memories.push(
    "peer:end",
    "peer:divorce",
    "peer:since:41",
    "vows:quiet",
    "will:partner",
    "child:arrival:66",
    "anniversary:10",
  );
  const original = s.people.peer.name;
  const next = run(s, "introductions", "meet:ren", "meet:message:ren", "date");
  expect(next.people.peer.name).toBe("Ren");
  expect(next.dating).toBe(true);
  expect(next.memories).not.toContain("vows:quiet");
  expect(beneficiary(next)).toBe(original);
  expect(actions(next).care).toContain(original);
  expect(act(next, "mail:rest").choice?.text).toContain(original);
  expect(run(next, "care", "child:schooldays").log.at(-1)?.text).toContain(
    original,
  );
  expect(storySnapshot(next).text).toContain("You divorced");
  expect(storySnapshot(next).text).toContain("10 years together");
  expect(storySnapshot(next).text).toContain("at 66 with " + original);
  const adopted = structuredClone(next);
  adopted.memories = adopted.memories.filter(
    (key) => !key.startsWith("child:arrival:"),
  );
  adopted.memories.push("child:arrival:31");
  adopted.memories.push("adopt:joint");
  expect(storySnapshot(adopted).text).toContain("at age 44 with " + original);
  expect(beneficiary(run(next, "will", "will:partner"))).toBe("Ren");
  next.end = 90;
  next.age = next.end;
  expect(act(next, "continueChild").people.dad.name).toBe(original);
});
it("does not replace a contact on cancel or let children browse", () => {
  const s = single();
  expect(run(s, "introductions", "meet:kai", "meet:later")).toEqual(s);
  expect(actions(start(2, "Lee", 18)).introductions).toBeUndefined();
  expect(act(s, "meet:message:ren")).toBe(s);
});
