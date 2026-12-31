import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const feed = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "feed:" + id), act(s, "social"));
function creator(followers = 800, seed = 42): Life {
  const s = act(
    feed({ ...act(start(seed, "Jo", 18), "food"), age: 31 }, "food", "clip"),
    "feed:back",
  );
  return {
    ...s,
    age: 32,
    energy: 85,
    used: [],
    channel: { ...s.channel!, followers },
  };
}
const close = (s: Life) => act(s, "feed:back");
const birthday = (s: Life) => act(close(s), "age");

it("a sponsor calls at 500 followers and returns after three years", () => {
  expect(feed(creator(499)).choice?.options["feed:offer"]).toBeUndefined();
  const s = creator();
  const offer = feed(s, "offer");
  expect(offer.choice?.text).toContain("50%");
  expect(close(offer)).toEqual(s);
  const signed = close(act(offer, "feed:label"));
  expect(signed.cash).toBe(s.cash + 800);
  expect(signed.energy).toBe(s.energy - 20);
  const at = (age: number) =>
    feed({ ...signed, age, energy: 85 }).choice?.options["feed:offer"];
  expect(at(34)).toBeUndefined();
  expect(at(35)).toBeTruthy();
  expect(
    feed({ ...s, energy: 19 }).choice?.options["feed:offer"],
  ).toBeUndefined();
});

it("the offer leaves the year's post available", () => {
  const signed = feed(creator(), "offer", "label");
  expect(signed.choice?.options["feed:food"]).toBeTruthy();
});

it("hiding the advert pays double and is found out half the time", () => {
  let exposed = 0;
  for (let seed = 0; seed < 500; seed++) {
    const s = creator(800, seed);
    const hidden = feed(s, "offer", "hide");
    expect(hidden.cash).toBe(s.cash + 1600);
    const next = birthday(hidden);
    if (next.channel!.deal!.stage === "exposed") {
      exposed++;
      expect(next.channel!.followers).toBe(400);
    } else expect(next.channel!.followers).toBe(800);
    const later = act({ ...next, choice: null }, "age");
    expect(later.channel!.followers).toBe(next.channel!.followers);
  }
  expect(Math.abs(exposed / 5 - 50)).toBeLessThan(7);
});

function caught() {
  for (let seed = 0; seed < 100; seed++) {
    const s = birthday(feed(creator(801, seed), "offer", "hide"));
    if (s.channel!.deal!.stage === "exposed") return { ...s, choice: null };
  }
  throw Error("No exposed seed");
}

it("an apology wins back half of the lost followers once", async () => {
  const s = caught();
  expect(s.channel!.followers).toBe(400);
  expect(await restore(s)).toEqual(s);
  const sorry = feed(s, "sorry");
  expect(sorry.channel!.followers).toBe(600);
  expect(sorry.energy).toBe(s.energy - 20);
  expect(sorry.choice?.options["feed:sorry"]).toBeUndefined();
  expect(storySnapshot(sorry).text).toContain("hidden advert");
});

it("an honest review earns followers instead of money", () => {
  const s = creator();
  const review = feed(s, "offer", "review");
  expect(review.cash).toBe(s.cash);
  expect(review.channel!.followers).toBe(1000);
});

it("a pending offer survives a backup and invalid deals are rejected", async () => {
  const s = creator();
  expect(await restore(s)).toEqual(s);
  const offer = feed(s, "offer");
  expect(act(await restore(offer), "feed:hide")).toEqual(
    act(offer, "feed:hide"),
  );
  const hidden = close(act(offer, "feed:hide"));
  expect(await restore(hidden)).toEqual(hidden);
  for (const deal of [
    { age: 40, stage: "open" },
    { age: 12, stage: "open" },
    { age: 31, stage: "hidden" },
    { age: 31, stage: "exposed" },
    { age: 32, stage: "exposed", lost: 5 },
    { age: 32, stage: "secret" },
    null,
  ])
    await expect(
      restore({ ...s, channel: { ...s.channel!, deal } } as Life),
    ).rejects.toThrow();
});
