import { expect, it } from "vitest";
import { act, start, actions, canSkipYears, type Life } from "../src/life";
import { storySnapshot } from "../src/story";
function step(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
function councillor() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 19;
  const office = step(
    s,
    "publicLife",
    "civic:run",
    "civic:library",
    "civic:forum",
    "civic:back",
    "publicLife",
    "civic:library",
  );
  expect(office.civic?.project).toBe("library");
  office.age = 22;
  expect(
    act(office, "publicLife").choice?.options["civic:national"],
  ).toBeUndefined();
  return step(office, "age", "stay");
}
function campaign(s: Life, id = "party") {
  return step(s, "publicLife", "civic:national", "civic:" + id, "civic:back");
}
it("takes a completed council record to parliament, enacts cheaper tuition and finishes the term", () => {
  const s = councillor();
  expect(act(s, "publicLife").choice?.options["civic:national"]).toBeTruthy();
  const elected = campaign(s);
  expect(actions(elected).publicLife).toContain("Parliament");
  expect(canSkipYears(elected)).toBe(false);
  const vote = act(elected, "publicLife");
  expect(vote.choice?.options["civic:tuition"]).toBeTruthy();
  expect(vote.choice?.options["civic:pension"]).toBeUndefined();
  const law = act(vote, "civic:tuition");
  expect(act(law, "publicLife").choice?.options["civic:run"]).toBeUndefined();
  law.age = 25;
  const next = act(law, "age");
  expect(act(next, "publicLife").choice?.options["civic:run"]).toBeTruthy();
  expect(act(next, "university").choice?.options["uni:nursing"]).toContain(
    "$1,800",
  );
  expect(storySnapshot(next).text).toContain("annual university fees");
});
it("lets independents choose pensions and only pays retirees living under the law", () => {
  const s = councillor();
  s.memories.push("civic:kits", "friend:release");
  const won = campaign(s, "independent");
  const law = step(won, "publicLife", "civic:pension");
  law.age = 66;
  law.job = "Retired";
  law.pay = 3100;
  const offshore = structuredClone(law);
  offshore.memories.push("city:arrival:61");
  const before = structuredClone(law);
  before.memories = before.memories.filter((m) => !m.startsWith("law:"));
  expect(act(law, "age").cash - act(before, "age").cash).toBe(1200);
  expect(
    act(offshore, "age").log.some(
      (e) => e.age === 67 && e.text.includes("pension supplement"),
    ),
  ).toBe(false);
});
it("keeps a losing campaign out of office and validates the party fee on resume", () => {
  const s = councillor();
  s.seed = 4;
  s.memories = [];
  const menu = step(s, "publicLife", "civic:national");
  menu.cash = 0;
  expect(act(menu, "civic:party")).toBe(menu);
  const lost = campaign(s, "independent");
  expect(lost.parliament?.share).toBeLessThanOrEqual(50);
  expect(
    act(lost, "publicLife").choice?.options["civic:national"],
  ).toBeUndefined();
});
it("vacates the seat on a move before voting", () => {
  const s = act(campaign(councillor()), "age");
  const moved = step(s, "relocate", "city:go");
  expect(moved.parliament?.resigned).toBe(true);
  expect(
    act(moved, "publicLife").choice?.options["civic:tuition"],
  ).toBeUndefined();
});
