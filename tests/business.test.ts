import { exportBackup, readBackup } from "../src/save";
import { expect, it } from "vitest";
import {
  act,
  actions,
  start,
  canSkipYears,
  monthlyBalance,
  netWorth,
  type Life,
} from "../src/life";
import { storySnapshot } from "../src/story";

function manage(s: Life, command: string) {
  const plan = act(s, "business");
  expect(plan.choice?.options["firm:" + command]).toBeTruthy();
  const next = act(JSON.parse(JSON.stringify(plan)), "firm:" + command);
  return next.choice?.options["firm:back"] ? act(next, "firm:back") : next;
}
function founder(seed = 42) {
  const s = act(start(seed, "Jo", 18), "food");
  s.age = 32;
  s.cash = 5000;
  return manage(s, "open");
}
it("separates funding, founder equity, distributions and closure proceeds", () => {
  const s = manage(founder(), "hire");
  const offer = manage(s, "capital");
  expect(offer.choice?.text).toContain("60%");
  const funded = manage(offer, "accept");
  expect(funded.business).toMatchObject({ cash: 3800, stake: 60 });
  expect(funded.cash).toBe(s.cash);
  expect(netWorth(funded)).toBe(s.cash + 2280);
  const stable = manage(funded, "solo");
  const dividend = manage(stable, "draw");
  expect(dividend.cash).toBe(s.cash + 600);
  expect(netWorth(dividend)).toBe(netWorth(stable));
  const closed = manage(manage(dividend, "close"), "confirm");
  expect(closed.cash).toBe(s.cash + 2280);
  expect(
    act(manage(manage(closed, "open"), "hire"), "business").choice?.options[
      "firm:capital"
    ],
  ).toBeUndefined();
});
it("lets the founder delegate and return while a rescue leaves a minority holding", () => {
  const funded = manage(manage(manage(founder(), "hire"), "capital"), "accept");
  const delegated = manage(funded, "delegate");
  expect(
    act(delegated, "business").choice?.options["firm:solo"],
  ).toBeUndefined();
  expect(manage(delegated, "resume").business?.managed).toBe(false);
  const first = act(funded, "age");
  const second = act(first, "age");
  expect(second.business?.lost).toBe(true);
  const gap = act(second, "age");
  expect(gap.age).toBe(35);
  const blocked = act(gap, "age");
  expect(blocked.age).toBe(35);
  const offer = act(blocked, "firm:capital");
  expect(offer.choice?.text).toContain("35%");
  const rescued = act(
    act(JSON.parse(JSON.stringify(offer)), "firm:accept"),
    "firm:back",
  );
  expect(rescued.business).toMatchObject({
    stake: 35,
    managed: true,
    staffed: true,
    lost: false,
  });
  const options = act(rescued, "business").choice?.options;
  for (const id of ["resume", "solo", "close", "draw", "1600"])
    expect(options?.["firm:" + id]).toBeUndefined();
  const year = act(rescued, "age");
  expect(year.cash).toBe(rescued.cash + 12 * monthlyBalance(rescued) + 350);
  expect(storySnapshot(year).text).toContain("35%");
  const sold = manage(manage(year, "sell"), "exit");
  expect(sold.business).toBeUndefined();
  expect(sold.cash).toBe(netWorth(year));
});
it("protects wages before advancing and collects late bills once", () => {
  const s = manage(founder(), "hire");
  expect(s.cash).toBe(3000);
  expect(canSkipYears(s)).toBe(false);
  const review = act(s, "age");
  expect(review.age).toBe(32);
  expect(review.choice?.text).toContain("$1,050");
  expect(review.choice?.options["firm:fund"]).toContain("$1,150");
  expect(act(review, "firm:back")).toEqual(s);
  const funded = act(act(review, "firm:fund"), "firm:back");
  expect(funded.cash).toBe(1850);
  const next = act(funded, "age");
  expect(next.energy).toBe(funded.energy);
  expect(next.cash).toBe(1850 + 12 * monthlyBalance(funded));
  expect(next.business).toMatchObject({ cash: 0, due: 3600, lost: true });
  const down = act(next, "age");
  expect(down.business).toMatchObject({ cash: 1500, due: 0 });
  expect(act(down, "age").choice?.options["firm:fund"]).toContain("$600");
  const saved = manage(next, "recover");
  expect(saved.energy).toBe(next.energy - 40);
  expect(act(saved, "age").business?.cash).toBe(4650);
  expect(storySnapshot(saved).text).toContain("cleaning");
});
it("can cut shifts, reprice, draw and settle the remaining invoices on closure", () => {
  const s = founder();
  const solo = manage(manage(s, "hire"), "solo");
  const year = act(manage(solo, "1600"), "age");
  expect(year.energy).toBe(solo.energy - 20);
  expect(year.business).toMatchObject({ cash: 3550, due: 1600 });
  const draw = manage(year, "draw");
  expect(draw.cash).toBe(year.cash + 1000);
  const closed = manage(manage(draw, "close"), "confirm");
  expect(closed.cash).toBe(year.cash + 5150);
  expect(closed.business).toBeUndefined();
  expect(act(closed, "firm:confirm")).toEqual(closed);
  expect(canSkipYears(closed)).toBe(true);
});
it("checks cash again and permits recovery through an earlier favour", () => {
  expect(actions(start(42, "Jo", 0)).business).toBeUndefined();
  const offer = act(act(start(42, "Jo", 18), "food"), "business");
  offer.cash = 0;
  expect(act(offer, "firm:open")).toBe(offer);
  const next = act(founder(), "age");
  next.energy = 0;
  next.memories.push("promise:shop:kept");
  expect(manage(next, "recover").business?.lost).toBe(false);
});

async function restoreFirm(s: Life) {
  return readBackup(new File([await exportBackup(s)], "tideway.json"));
}
function rivalYear(seed = 42) {
  return act(manage(act(founder(seed), "age"), "recover"), "age");
}

it("settles a single service visit through quotes, payroll and the books", async () => {
  const s = rivalYear();
  expect(s.business?.rival).toBe("offer");
  const priced = manage(manage(s, "hire"), "1600");
  priced.business!.cash = 0;
  const plan = act(priced, "business");
  expect(plan.choice?.text).toContain("Profit $150");
  const booked = await restoreFirm(act(plan, "firm:service"));
  expect(booked.choice?.options["firm:fund"]).toContain("$150");
  expect(act(booked, "firm:service")).toEqual(booked);
  const blocked = act(act(booked, "firm:back"), "age");
  expect(blocked.age).toBe(s.age);
  const funded = act(act(blocked, "firm:fund"), "firm:back");
  expect(funded.cash).toBe(s.cash - 150);
  const year = act(funded, "age");
  expect(year.business).toMatchObject({ cash: 0, lost: false });
  expect(year.log.some((e) => e.text.includes("service visit kept"))).toBe(
    true,
  );
  const closed = manage(manage(year, "close"), "confirm");
  expect(storySnapshot(closed).text).toContain("service visit kept");
});

it("treats silence as holding steady and never rerolls or repeats the bid", async () => {
  const s = rivalYear();
  const year = act(await restoreFirm(s), "age");
  expect(year.business?.lost).toBe(true);
  expect(act(manage(s, "hold"), "age").business).toEqual(year.business);
  expect(storySnapshot(year).text).toContain("left Tideway for Bristle Bay");
  const recovered = act(manage(year, "recover"), "age");
  expect(recovered.business?.rival).toBeUndefined();
  expect(act(recovered, "age").business?.lost).toBe(false);
  const other = rivalYear(43);
  expect(act(other, "age").business?.lost).toBe(false);
});

it("introduces the bid after a legacy settlement and validates pending responses", async () => {
  const legacy = founder();
  legacy.business!.years = 8;
  const s = act(await restoreFirm(legacy), "age");
  expect(s.business?.rival).toBe("offer");
  for (const patch of [
    { rival: "free" },
    { rival: "offer", years: 1 },
    { rival: null },
  ]) {
    await expect(
      restoreFirm({ ...s, business: { ...s.business, ...patch } } as Life),
    ).rejects.toThrow();
  }
});

it("lets Rowan defend renewals under delegated or investor control", async () => {
  for (const stake of [35, 60] as const) {
    const s = founder();
    Object.assign(s.business!, {
      stake,
      managed: true,
      staffed: true,
      years: 1,
    });
    const bid = act(s, "age");
    expect(act(bid, "business").choice?.text).toContain("Bristle Bay");
    expect(
      act(bid, "business").choice?.options["firm:service"],
    ).toBeUndefined();
    if (stake === 60)
      expect(manage(manage(bid, "resume"), "service").business?.rival).toBe(
        "service",
      );
    const year = act(await restoreFirm(bid), "age");
    expect(year.business).toMatchObject({ lost: false, cash: 2300 });
    expect(storySnapshot(year).text).toContain("Rowan kept");
  }
});
