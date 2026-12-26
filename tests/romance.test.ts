import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";

function meet(seed: number) {
  return act(act(start(seed, "Jo", 18), "trade"), "age");
}

it("a clear no stands even after growing closer, without closing off friendship", () => {
  const met = meet(43);
  const no = act(met, "date");
  expect(no.dating).toBe(false);
  expect(no.people.peer).toEqual(met.people.peer);
  expect(no.log.at(-1)?.text).toContain("friends");
  const friends = act(act(no, "peer:chat"), "peer:coast");
  const next = act(act(JSON.parse(JSON.stringify(friends)), "age"), "host");
  expect(act(next, "date")).toBe(next);
  expect(actions(next)["peer:chat"]).toBeTruthy();
  expect(actions(act(next, "toggle")).ask).toBeUndefined();
  expect(act(next, "age").choice?.options["peer:join"]).toBeTruthy();
  expect(act(meet(42), "date").dating).toBe(true);
});

it("a cautious peer can ask later and the player can decline without losing the friendship", () => {
  const wait = act(meet(44), "date");
  expect(wait.dating).toBe(false);
  const next = act(act(wait, "age"), "decline");
  expect(act(next, "date")).toBe(next);
  expect(act(next, "age").choice).toBeNull();
  const close = act(act(next, "peer:chat"), "peer:trivia");
  const offer = act(close, "age");
  expect(offer.choice?.options["peer:acceptDate"]).toBeTruthy();
  const decline = act(offer, "peer:friendsOnly");
  expect(decline.people.peer).toEqual(close.people.peer);
  expect(decline.dating).toBe(false);
  expect(actions(decline).date).toBeUndefined();
  expect(act(decline, "age").choice?.options["peer:join"]).toBeTruthy();
  const accept = act(JSON.parse(JSON.stringify(offer)), "peer:acceptDate");
  expect(accept.dating).toBe(true);
  expect(accept.energy).toBe(offer.energy - 20);
  expect(act(accept, "date")).toBe(accept);
  expect(actions(accept).ask).toBeUndefined();
  expect(act(accept, "age").choice?.options["peer:join"]).toBeTruthy();
});

it("ending a relationship needs confirmation, works at low energy and preserves platonic options", () => {
  const couple = act(act(meet(42), "date"), "toggle");
  const tired = act(act(act(couple, "visit"), "run"), "peer:chat");
  expect(tired.energy).toBe(5);
  const pending = act(tired, "peer:breakup");
  expect(pending.dating).toBe(true);
  expect(pending.choice?.options["peer:end"]).toBeTruthy();
  expect(act(pending, "peer:cancel")).toEqual(tired);
  const ex = act(JSON.parse(JSON.stringify(pending)), "peer:end");
  expect(ex.energy).toBe(tired.energy);
  expect(ex.dating).toBe(false);
  const later = act(act(ex, "age"), "host");
  expect(actions(later).ask).toBeUndefined();
  expect(actions(later).date).toBeUndefined();
  expect(actions(later)["peer:chat"]).toBeTruthy();
  expect(act(later, "peer:end")).toBe(later);
  expect(act(later, "sex")).toBe(later);
});

it("an existing saved partner remains a partner even if the seed now prefers friendship", () => {
  const legacy = { ...meet(43), dating: true };
  const dinner = act(legacy, "date");
  expect(dinner.dating).toBe(true);
  expect(dinner.people.peer.closeness).toBeGreaterThan(
    legacy.people.peer.closeness,
  );
});
