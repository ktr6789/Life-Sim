import { it, expect } from "vitest";
import { act, actions, start, monthlyBalance, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function artist() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 31;
  s.cash = 10000;
  s.skill = 40;
  return s;
}
function music(s: Life, ...commands: string[]) {
  let r = act(s, "music");
  for (const key of commands) {
    const id = "song:" + key;
    expect(r.choice?.options[id], id).toBeTruthy();
    r = act(JSON.parse(JSON.stringify(r)), id);
  }
  return r.choice?.options["song:back"] ? act(r, "song:back") : r;
}
it("keeps the master or recoups a label advance only from that release", () => {
  const s = artist();
  const demo = music(s, "solo");
  expect(demo.energy).toBe(65);
  const indie = music(demo, "indie");
  const deal = music(demo, "label");
  expect(indie.cash).toBe(s.cash - 600);
  expect(deal.cash).toBe(s.cash + 1500);
  expect(deal.music?.catalogue[0].balance).toBe(1500);
  expect(act(indie, "music").choice?.options["song:solo"]).toBeUndefined();
  const next = act(indie, "age");
  expect(next.cash).toBe(
    indie.cash + 12 * monthlyBalance(indie) + next.music!.catalogue[0].paid,
  );
  expect(next.music!.catalogue[0].paid).toBeGreaterThan(0);
  const label = act(deal, "age");
  expect(label.music!.catalogue[0].balance).toBeLessThan(1500);
  expect(label.cash).toBe(deal.cash + 12 * monthlyBalance(deal));
  const later = act(music(label, "solo", "indie"), "age");
  expect(later.music?.catalogue[1].paid).toBeGreaterThan(0);
  expect(storySnapshot(later).text).toContain(later.music!.catalogue[0].title);
  expect(act(later, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
});
it("shares a duo release, takes one tour each year and respects a break before reuniting", () => {
  const s = artist();
  const duo = music(s, "duo", "indie");
  expect(duo.cash).toBe(s.cash - 300);
  const trip = music(duo, "tour");
  expect(trip.music?.shows).toBe(4);
  expect(trip.energy).toBe(5);
  const second = music(act(trip, "age"), "tour");
  expect(second.music?.breakUntil).toBe(34);
  const solo = act(second, "age");
  expect(act(solo, "music").choice?.options["song:duo"]).toBeUndefined();
  expect(act(solo, "music").choice?.options["song:solo"]).toBeTruthy();
  const reunion = music(act(solo, "age"), "duo");
  expect(reunion.log.at(-1)?.text).toContain("reunited");
  expect(storySnapshot(reunion).text).toContain(s.people.friend.name);
});
it("guards age, affordability and a saved decision after a birthday", () => {
  expect(actions(start(1, "Jo")).music).toBeUndefined();
  const s = artist();
  s.cash = 0;
  s.people.friend.trust = 5;
  expect(act(s, "music").choice?.options["song:duo"]).toBeUndefined();
  const demo = music(s, "solo");
  expect(act(demo, "music").choice?.options["song:indie"]).toBeUndefined();
  const later = act(demo, "age");
  const label = music(later, "label");
  expect(label.music?.catalogue[0].age).toBe(later.age);
  expect(act(label, "song:label")).toBe(label);
});
