import { it, expect } from "vitest";
import { act, start, monthlyBalance, type Life } from "../src/life";
import { storySnapshot } from "../src/story";

function adult() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 31;
  return s;
}
function post(s: Life, ...keys: string[]) {
  let r = act(s, "social");
  for (const key of [...keys, "back"]) {
    const id = "feed:" + key;
    expect(r.choice?.options[id], id).toBeTruthy();
    r = act(JSON.parse(JSON.stringify(r)), id);
  }
  return r;
}
it("keeps a school friend's reply private and limits posts each year", () => {
  const s = adult();
  s.age = 14;
  expect(act(s, "social").choice?.options["feed:city"]).toBeUndefined();
  const p = post(s, "private");
  expect(p.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
  expect(p.channel?.followers).toBe(0);
  expect(act(p, "social").choice?.options["feed:private"]).toBeUndefined();
  expect(storySnapshot(p).text).not.toContain("Dayline");
});
it("streams released work, moderates chat and earns a public sponsorship", () => {
  const s = adult();
  expect(act(s, "social").choice?.options["feed:music"]).toBeUndefined();
  const demo = act(act(s, "music"), "song:solo");
  const single = act(act(demo, "song:indie"), "song:back");
  const stream = post(single, "music", "live", "filter");
  expect(stream.cash).toBeGreaterThan(single.cash);
  expect(stream.energy).toBe(single.energy - 40);
  expect(stream.channel?.latest).toContain(single.music!.catalogue[0].title);
  expect(storySnapshot(stream).text).toContain("Dayline");
  expect(act(stream, "social").choice?.options["feed:city"]).toBeUndefined();
  const p = post(adult(), "city", "live", "open");
  expect(p.channel?.spam).toBe(true);
  const clean = post(p, "block");
  expect(clean.channel?.spam).toBe(false);
  expect(act(clean, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
});
it("pays an editor once for three future posts, with a stop option", () => {
  const p = post(adult(), "city", "clip", "hire");
  expect(p.cash).toBe(1800);
  const first = act(p, "age");
  expect(first.channel?.posts).toBe(2);
  expect(first.cash).toBe(
    p.cash + 12 * monthlyBalance(p) + first.channel!.income,
  );
  const stopped = act(post(first, "stop"), "age");
  expect(stopped.channel?.posts).toBe(2);
  const end = act(act(first, "age"), "age");
  expect(end.channel?.posts).toBe(4);
  expect(end.channel?.income).toBeGreaterThan(0);
  expect(act(end, "age").channel?.posts).toBe(4);
});
