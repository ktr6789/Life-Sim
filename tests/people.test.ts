import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";

it("the closer parent follows up on a recording promise even after a reload", () => {
  let s = act(act(start(42, "Jo", 18), "food"), "dad:time");
  for (let i = 0; i < 30 && s.age < 38; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  expect(s.choice?.options["dad:record"]).toBeTruthy();
  const promised = act(s, "dad:record");
  const follow = act(JSON.parse(JSON.stringify(promised)), "skipYears");
  expect(follow.age).toBe(40);
  expect(follow).toEqual(act(act(promised, "age"), "age"));
  expect(act(follow, "mum:finish")).toBe(follow);
  const kept = act(follow, "dad:finish");
  const missed = act(follow, "dad:cancel");
  expect(kept.energy).toBe(45);
  expect(missed.energy).toBe(85);
  expect(kept.people.dad.trust).toBeGreaterThan(s.people.dad.trust);
  expect(missed.people.dad.trust).toBeLessThan(s.people.dad.trust);
  expect(missed.people.mum).toEqual(s.people.mum);
  expect(act(kept, "dad:finish")).toBe(kept);
  expect(act(kept, "skipYears").choice?.options.mentor).toBeTruthy();
  const remember = (life: typeof s) => {
    const retired = act(act(act(life, "skipYears"), "mentor"), "skipYears");
    return act(retired, "dad:remember").log.at(-1)?.text;
  };
  expect(remember(kept)).toContain("Dad's voice");
  expect(remember(missed)).not.toContain("Dad's voice");
});

it("a peer can become a trusted friend without dating, and only after you meet", () => {
  const young = act(start(42, "Jo", 18), "trade");
  expect(act(young, "peer:chat")).toBe(young);
  const met = act(young, "age");
  const chat = act(met, "peer:chat");
  expect(chat.people.peer.trust).toBeGreaterThan(met.people.peer.trust);
  expect(chat.people.peer.closeness).toBeGreaterThan(met.people.peer.closeness);
  expect(chat.dating).toBe(false);
  expect(actions(act(chat, "toggle")).ask).toBeUndefined();
  expect(act(chat, "peer:chat")).toBe(chat);
});

it("parents offer advice into adulthood and are remembered after they die", () => {
  let s = act(start(42, "Jo", 18), "food");
  expect(actions(s)["dad:advice"]).toBeTruthy();
  const advice = act(s, "dad:advice");
  expect(advice.skill).toBeGreaterThan(s.skill);
  s = advice;
  for (let i = 0; i < 80 && s.age < 65; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  expect(s.age).toBe(65);
  expect(s.log.filter((x) => x.text.includes("passed away"))).toHaveLength(2);
  expect(act(s, "mum:time")).toBe(s);
  expect(act(s, "dad:advice")).toBe(s);
  expect(act(s, "dad:remember").mood).toBeGreaterThan(s.mood);
});

it("a school friend can confide in you, remember a betrayal and withdraw the housing invitation", () => {
  const s = act(start(42, "Jo", 18), "trade");
  const secret = act(s, "friend:talk");
  expect(secret.choice?.options["friend:keep"]).toBeTruthy();
  const housing = (answer: string) => {
    let next = act(secret, answer);
    for (const id of ["age", "age", "host", "age", "age", "age"])
      next = act(next, id);
    return next;
  };
  expect(housing("friend:keep").choice?.options.share).toBeTruthy();
  expect(housing("friend:betray").choice?.options.share).toBeUndefined();
  const fallout = act(secret, "friend:betray");
  expect(actions(fallout)["friend:repair"]).toBeTruthy();
  expect(act(fallout, "friend:repair").people.friend.trust).toBeLessThan(
    s.people.friend.trust,
  );
});

function atNine() {
  let s = act(act(start(42, "Jo"), "startSchool"), "map");
  for (let i = 0; i < 4; i++) s = act(s, "age");
  return act(s, "team");
}

it("a cautious parent can negotiate an outing, a broken promise damages only that bond and needs repair", () => {
  const s = atNine();
  const ask = act(s, "mum:outing");
  expect(ask.choice?.options["mum:negotiate"]).toBeTruthy();
  expect(act(ask, "age")).toBe(ask);
  const agreed = act(ask, "mum:negotiate");
  expect(agreed.people.mum.trust).toBeGreaterThan(s.people.mum.trust);
  expect(act(agreed, "dad:outing")).toBe(agreed);
  const broken = act(JSON.parse(JSON.stringify(ask)), "mum:sneak");
  expect(broken.people.mum.trust).toBeLessThan(s.people.mum.trust);
  expect(broken.people.dad).toEqual(s.people.dad);
  expect(act(broken, "mum:money").cash).toBe(0);
  const repaired = act(broken, "mum:repair");
  expect(repaired.people.mum.trust).toBeGreaterThan(broken.people.mum.trust);
  expect(repaired.people.mum.trust).toBeLessThan(s.people.mum.trust);
  expect(act(s, "dad:outing").choice?.options["dad:go"]).toBeTruthy();
  const paid = act(s, "dad:money");
  expect(paid.cash).toBe(20);
  expect(act(paid, "mum:money")).toBe(paid);
});

it("a child can bond with one parent independently before meeting classmates", () => {
  const s = start(42, "Jo");
  expect(actions(s)["mum:time"]).toBeTruthy();
  expect(actions(s)["dad:time"]).toBeTruthy();
  const next = act(s, "mum:time");
  expect(next.people.mum.closeness).toBeGreaterThan(s.people.mum.closeness);
  expect(next.people.dad).toEqual(s.people.dad);
  expect(next.energy).toBe(s.energy - 20);
  expect(act(next, "mum:time")).toBe(next);
  expect(act(next, "visit")).toBe(next);
  expect(act(next, "skipSchool").people.mum).toEqual(next.people.mum);
  expect(act(next, "startSchool").people.mum).toEqual(next.people.mum);
});
