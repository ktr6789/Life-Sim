import { expect, it } from "vitest";
import {
  act,
  actions,
  start,
  housingPreview,
  monthlyBalance,
} from "../src/life";
import { sharedMemories } from "../src/contactHistory";
import { currentHousing } from "../src/relationships/shared";

function pair() {
  const s = act(act(act(start(42, "Jo", 18), "food"), "age"), "date");
  s.age = 26;
  s.energy = 85;
  s.used = [];
  return act(s, "peer:chat");
}
function wedding() {
  const proposal = act(pair(), "propose");
  expect(proposal.choice?.options["vows:ask"]).toBeTruthy();
  const engaged = act(JSON.parse(JSON.stringify(proposal)), "vows:ask");
  expect(actions(engaged).propose).toBeUndefined();
  return act(engaged, "wedding");
}

it("partners can decline, then reconsider in a later year", () => {
  const s = pair();
  s.people.peer.closeness = 30;
  const no = act(act(s, "propose"), "vows:ask");
  expect(no.log.at(-1)?.text).toContain("more time");
  expect(actions(no).propose).toBeUndefined();
  expect(actions(no).wedding).toBeUndefined();
  expect(act(no, "move").choice?.options.together).toBeUndefined();
  expect(actions(act(no, "age")).propose).toBeTruthy();
});

it("a ceremony can wait or stay free and does not silently move either partner", () => {
  const pending = wedding();
  const later = act(pending, "vows:later");
  expect(actions(later).wedding).toBeTruthy();
  const small = act(pending, "vows:quiet");
  expect(small.home).toBe("Family home");
  expect(small.cash).toBe(pending.cash);
  expect(actions(small).wedding).toBeUndefined();
  expect(act({ ...pending, cash: 100 }, "vows:hall").cash).toBe(100);
  expect(
    act({ ...later, cash: 100 }, "wedding").choice?.options["vows:hall"],
  ).toBeUndefined();
  const party = act(JSON.parse(JSON.stringify(pending)), "vows:hall");
  expect(party.cash).toBe(pending.cash - 1500);
  expect(sharedMemories(party, "peer").join()).toContain("hall");
});

it("sharing a studio is independent of marriage and the remaining tenant covers full rent", () => {
  for (const s of [pair(), act(wedding(), "vows:quiet")]) {
    const options = act(s, "move");
    expect(options.choice?.options.together).toBeTruthy();
    const home = act(options, "together");
    expect(monthlyBalance(home)).toBe(housingPreview(s, "together"));
    expect(currentHousing(home)).toBe("together");
    const split = act(home, "peer:breakup");
    expect(split.choice?.text).toContain("$3,000");
    expect(act(split, "peer:cancel")).toEqual(home);
    const apart = act(JSON.parse(JSON.stringify(split)), "peer:end");
    expect(apart.home).toBe("Studio");
    expect(monthlyBalance(apart)).toBe(400);
    expect(actions(apart).wedding).toBeUndefined();
    expect(
      act(act(apart, "age"), "move").choice?.options.together,
    ).toBeUndefined();
  }
});

it("a broken promise ends the shared tenancy even when the partner leaves first", () => {
  const home = act(act(pair(), "move"), "together");
  home.memories.push("peer:promise");
  home.used = [];
  const left = act(home, "age");
  expect(left.dating).toBe(false);
  expect(left.home).toBe("Studio");
  expect(left.cash).toBe(home.cash + 12 * monthlyBalance(home));
});

it("an older partner save can plan a future without inventing an anniversary", () => {
  const s = pair();
  s.memories = s.memories.filter((key) => !key.startsWith("peer:since:"));
  expect(actions(s).propose).toBeTruthy();
  expect(actions(s).family).toBeTruthy();
  expect(act(s, "move").choice?.options.together).toBeTruthy();
  expect(
    act(s, "peer:plan").choice?.options["date:anniversary"],
  ).toBeUndefined();
});
