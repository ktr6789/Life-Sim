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
  const next = act(act(dinner, "age"), "decline");
  expect(
    act(next, "peer:plan").choice?.options["date:anniversary"],
  ).toBeUndefined();
  expect(dinner.dating).toBe(true);
  expect(dinner.people.peer.closeness).toBeGreaterThan(
    legacy.people.peer.closeness,
  );
});

function couple(seed = 42) {
  return act(act(act(meet(seed), "date"), "age"), "decline");
}

it("anniversary dinners use the real start age and the year's date", () => {
  const first = couple();
  const plan = act(first, "peer:plan");
  expect(plan.choice?.options["date:anniversary"]).toContain("1 year");
  expect(act(plan, "date:cancel")).toEqual(first);
  const dinner = act(JSON.parse(JSON.stringify(plan)), "date:anniversary");
  expect(dinner.cash).toBe(first.cash);
  expect(dinner.energy).toBe(first.energy - 20);
  expect(actions(dinner).date).toBeUndefined();
  expect(dinner.people.peer.closeness).toBeGreaterThan(
    first.people.peer.closeness,
  );
  const second = act(dinner, "age");
  expect(
    act(second, "peer:plan").choice?.options["date:anniversary"],
  ).toBeUndefined();
  let later = second;
  for (const id of ["date", "age", "date", "age", "studio", "date", "age"])
    later = act(later, id);
  expect(later.age).toBe(24);
  const fifth = act(later, "peer:plan");
  expect(fifth.choice?.options["date:anniversary"]).toContain("5 years");
  expect(act(fifth, "date:anniversary").log.at(-1)?.text).toContain("5 years");
  const single = act(act(later, "peer:breakup"), "peer:end");
  expect(act(single, "peer:plan")).toBe(single);
});

it("planning a date previews the cost and only spends the year's date when confirmed", () => {
  expect(actions(meet(42))["peer:plan"]).toBeUndefined();
  const s = couple();
  const plan = act(s, "peer:plan");
  expect(plan.choice?.options["date:pottery"]).toContain("$60");
  expect(act(plan, "date:cancel")).toEqual(s);
  const booked = act(JSON.parse(JSON.stringify(plan)), "date:pottery");
  expect(booked.cash).toBe(s.cash - 60);
  expect(booked.energy).toBe(s.energy - 20);
  expect(booked.people.peer.closeness).toBeGreaterThan(s.people.peer.closeness);
  expect(act(booked, "date")).toBe(booked);
  expect(act(booked, "peer:plan")).toBe(booked);
  expect(act(booked, "age").people.peer.closeness).toBe(
    booked.people.peer.closeness,
  );
  expect(actions(act(s, "date"))["peer:plan"]).toBeUndefined();
  const broke = act({ ...s, cash: 0 }, "peer:plan");
  expect(act(broke, "date:pottery")).toBe(broke);
  const picnic = act(broke, "date:picnic");
  expect(picnic.cash).toBe(0);
  expect(picnic.energy).toBe(s.energy - 20);
});

it("different partners hint at their favourite dates and notice when you listen", () => {
  const jamie = act(couple(42), "peer:plan");
  const other = act(couple(46), "peer:plan");
  expect(jamie.choice?.text).toContain("water");
  expect(other.choice?.text).toContain("clay");
  const picnic = act(jamie, "date:picnic");
  const classDate = act(jamie, "date:pottery");
  expect(picnic.people.peer.trust).toBeGreaterThan(classDate.people.peer.trust);
  expect(act(other, "date:pottery").people.peer.trust).toBeGreaterThan(
    act(other, "date:picnic").people.peer.trust,
  );
});

it("a partner remembers the first planned date and offers a free follow-up once", () => {
  const planned = act(act(couple(), "peer:plan"), "date:pottery");
  const invitation = act(JSON.parse(JSON.stringify(planned)), "age");
  expect(invitation.choice?.text).toContain("mug");
  const accept = act(invitation, "date:return");
  expect(accept.energy).toBe(invitation.energy - 20);
  expect(accept.cash).toBe(invitation.cash);
  expect(accept.log.at(-1)?.text).toContain("saucer");
  expect(actions(accept).date).toBeUndefined();
  expect(act(accept, "age").choice).toBeNull();
  const pass = act(invitation, "date:pass");
  expect(pass.people).toEqual(invitation.people);
  expect(actions(pass).date).toBeTruthy();
  expect(act(pass, "age").choice).toBeNull();
  const single = act(act(planned, "peer:breakup"), "peer:end");
  expect(act(single, "age").choice).toBeNull();
});

it("time together resets distance, and three quiet years prompt a partner conversation", () => {
  const start = couple();
  const chat = act(start, "peer:chat");
  expect(act(chat, "age").people.peer.closeness).toBe(
    chat.people.peer.closeness,
  );
  const walk = act(start, "peer:coast");
  expect(act(walk, "age").people.peer.closeness).toBe(
    walk.people.peer.closeness,
  );
  const quiet = act(act(start, "age"), "age");
  expect(quiet.choice).toBeNull();
  const moving = act(quiet, "age");
  expect(moving.choice?.options.studio).toBeTruthy();
  const check = act(act(moving, "stay"), "age");
  expect(check.choice?.options["peer:ritual"]).toBeTruthy();
  const together = act(check, "peer:ritual");
  expect(together.energy).toBe(check.energy - 20);
  expect(together.dating).toBe(true);
  const fair = act(together, "age");
  expect(fair.people.peer.closeness).toBe(together.people.peer.closeness);
  expect(act(act(act(fair, "passFair"), "age"), "age").choice).toBeNull();
});

it("a partner can leave over a missed promise, while time together keeps it", () => {
  let s = couple();
  for (const id of ["age", "age", "age", "stay", "age"]) s = act(s, id);
  const promise = act(s, "peer:promise");
  expect(promise.choice).toBeNull();
  const dinner = act(promise, "groupDinner");
  expect(dinner.choice?.text).toContain("one-on-one");
  const group = act(dinner, "dinner:potluck");
  expect(act(group, "age").dating).toBe(false);
  expect(act(act(group, "peer:chat"), "age").dating).toBe(true);
  const kept = act(act(promise, "peer:chat"), "age");
  expect(kept.dating).toBe(true);
  expect(kept.people.peer.trust).toBeGreaterThan(promise.people.peer.trust);
  const missed = act(JSON.parse(JSON.stringify(promise)), "age");
  expect(missed.dating).toBe(false);
  expect(
    missed.log.some((entry) => entry.text.includes("ended the relationship")),
  ).toBe(true);
  expect(missed.choice?.options.returnFair).toBeTruthy();
  const later = act(missed, "returnFair");
  expect(actions(later).date).toBeUndefined();
  expect(actions(act(later, "toggle")).ask).toBeUndefined();
  expect(actions(later)["peer:chat"]).toBeTruthy();
});

it("quiet years pause for anniversaries without spending the date or hiding earlier decisions", () => {
  let s = couple();
  for (const id of [
    "age",
    "age",
    "age",
    "stay",
    "age",
    "peer:ritual",
    "age",
    "passFair",
    "age",
    "age",
    "age",
  ])
    s = act(s, id);
  expect(s.age).toBe(28);
  const tenth = act(s, "skipYears");
  expect(tenth).toEqual(act(s, "age"));
  expect(tenth.age).toBe(29);
  expect(tenth.choice).toBeNull();
  expect(act(tenth, "peer:plan").choice?.options["date:anniversary"]).toContain(
    "10 years",
  );
  const night = act(tenth, "skipYears");
  expect(night.age).toBe(30);
  expect(night.choice?.options.rest).toBeTruthy();
  const next = act(act(night, "rest"), "skipYears");
  expect(next.age).toBe(34);
  expect(act(next, "peer:plan").choice?.options["date:anniversary"]).toContain(
    "15 years",
  );
});

it("a pending promise stops multi-year skips and cancelling a split returns to the conversation", () => {
  let s = act(start(42, "Jo", 18), "food");
  for (let i = 0; i < 24 && s.age < 30; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  const first = act(act(act(s, "rest"), "date"), "skipYears");
  expect(first.age).toBe(31);
  const talk = act(first, "skipYears");
  expect(talk.age).toBe(34);
  const confirm = act(talk, "peer:discussSplit");
  expect(confirm.choice?.options["peer:end"]).toBeTruthy();
  expect(act(confirm, "peer:resume")).toEqual(talk);
  expect(act(confirm, "peer:end").dating).toBe(false);
  const promise = act(talk, "peer:promise");
  expect(act(promise, "skipYears")).toBe(promise);
  const after = act(promise, "age");
  expect(after.age).toBe(35);
  expect(after.dating).toBe(false);
  expect(act(after, "skipYears").age).toBe(38);
});
