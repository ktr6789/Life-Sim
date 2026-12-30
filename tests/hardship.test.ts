import { expect, it } from "vitest";
import { act, actions, monthlyBalance, start } from "../src/life";
import { currentHousing } from "../src/relationships/shared";

function short() {
  const s = act(start(41, "Jo", 18), "food");
  s.age = 43;
  s.home = "Studio";
  s.cash = 1000;
  const offer = act(s, "age");
  return act(offer, "redundancy");
}

it("pauses before rent goes unpaid, with a way back to Work", () => {
  const s = short();
  const notice = act(s, "age");
  expect(notice.age).toBe(44);
  expect(notice.cash).toBe(s.cash);
  expect(notice.choice?.options.reviewBudget).toBeTruthy();
  const back = act(notice, "reviewBudget");
  expect(back).toEqual(s);
  expect(actions(back).apply).toBeTruthy();
  expect(act({ ...s, cash: 36000 }, "age").age).toBe(45);
});

it("temporary housing lasts a year, then you can return to a regular home after rehire", () => {
  const s = short();
  const notice = act(s, "age");
  const room = act(JSON.parse(JSON.stringify(notice)), "temporary");
  expect(room.age).toBe(45);
  expect(currentHousing(room)).toBe("temporary");
  expect(room.cash).toBe(s.cash - 12 * 650);
  expect(actions(room)["friend:chores"]).toBeUndefined();
  const hired = act(room, "apply");
  expect(monthlyBalance(hired)).toBe(2750);
  const exit = act(hired, "age");
  expect(exit.choice?.options.temporary).toBeUndefined();
  expect(exit.choice?.options.studio).toBeTruthy();
  const home = act(exit, "studio");
  expect(home.home).toBe("Studio");
  expect(home.cash).toBe(hired.cash + 4800);
  expect(home.age).toBe(46);
});

it("emergency help covers only a room shortfall, with the option to renew", () => {
  const s = { ...short(), cash: 100, energy: 0 };
  const room = act(act(s, "age"), "temporary");
  expect(room.cash).toBe(0);
  expect(room.log.some((entry) => entry.text.includes("$7,700"))).toBe(true);
  const renew = act(room, "age");
  expect(renew.choice?.options.temporary).toBeTruthy();
  expect(act(renew, "temporary").cash).toBe(0);
});

it("a quiet skip pauses before a shortfall and an explicit arrears choice advances only once", () => {
  const s = {
    ...short(),
    age: 55,
    job: "Retired",
    pay: 2600,
    cash: 6000,
    seed: 42,
  };
  // The first skip stops at 56 for a parent. The bill is reviewed on the next.
  const news = act(s, "skipYears");
  expect(news.age).toBe(56);
  expect(news.choice).toBeNull();
  const notice = act(news, "skipYears");
  expect(notice.age).toBe(56);
  expect(notice.cash).toBe(1200);
  const debt = act(notice, "arrears");
  expect(debt.age).toBe(57);
  expect(debt.cash).toBe(-3600);
});
