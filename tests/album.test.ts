import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
const song = (s: Life, ...ids: string[]) =>
  ids.reduce((life, id) => act(life, "song:" + id), act(s, "music"));
// Releases one single a year without the birthday events other tests cover.
function artist(
  singles: ("indie" | "label")[],
  { seed = 42, kind = "solo", skill = 40 } = {},
) {
  let s: Life = {
    ...act(start(seed, "Jo", 18), "food"),
    age: 31,
    skill,
    cash: 20000,
  };
  for (const deal of singles) {
    s = act(song(s, kind, deal), "song:back");
    s = { ...s, age: s.age + 1, used: [], energy: 85 };
  }
  return s;
}
const four = ["indie", "indie", "indie", "indie"] as const;

it("four singles unlock one album, with both versions priced", () => {
  const early = song(artist(["indie", "indie", "indie"]));
  expect(early.choice?.text).toContain("3 of 4 singles");
  expect(early.choice?.options["song:rough"]).toBeUndefined();
  const s = artist([...four]);
  const offer = song(s);
  expect(offer.choice?.options["song:rough"]).toContain("$1,000");
  expect(offer.choice?.options["song:strings"]).toContain("$1,800");
  const album = act(offer, "song:rough");
  expect(album.cash).toBe(s.cash - 1000);
  expect(album.energy).toBe(s.energy - 40);
  expect(album.music!.albums).toHaveLength(1);
  expect(album.choice?.options["song:rough"]).toBeUndefined();
  expect(album.choice?.text).toContain("0 of 4 singles");
  for (const change of [{ cash: 999 }, { energy: 39 }]) {
    const short = song({ ...s, ...change });
    expect(act(short, "song:rough")).toBe(short);
  }
});

it("songs owned by the label must be licensed back", () => {
  const s = artist(["label", "indie", "label", "indie"]);
  const offer = song(s);
  expect(offer.choice?.options["song:rough"]).toContain("$1,400");
  expect(offer.choice?.text).toContain("Pocket Sky");
  expect(act(offer, "song:rough").cash).toBe(s.cash - 1400);
});

it("raw takes win more fans while strings raise the quality", () => {
  const offer = song(artist([...four]));
  const rough = act(offer, "song:rough"),
    strings = act(offer, "song:strings");
  expect(strings.music!.albums![0].quality).toBe(
    rough.music!.albums![0].quality + 15,
  );
  expect(rough.mood).toBeGreaterThanOrEqual(strings.mood);
  const gain = (s: Life) =>
    s.music!.fans - offer.music!.fans - (s.music!.albums![0].award ? 1000 : 0);
  expect(gain(rough)).toBeGreaterThan(gain(strings));
});

it("pays album sales once and halves the share from duo songs", () => {
  const album = act(song(artist([...four]), "rough"), "song:back");
  const due = album.music!.albums![0].due;
  expect(due).toBeGreaterThan(0);
  const plain = structuredClone(album);
  plain.music!.albums![0].due = 0;
  const paid = act(album, "age");
  expect(paid.cash).toBe(act(plain, "age").cash + due);
  expect(paid.music!.albums![0].due).toBe(0);
  const duo = artist([...four], { kind: "duo" });
  const solo = structuredClone(duo);
  for (const r of solo.music!.catalogue) r.duo = false;
  expect(song(duo, "rough").music!.albums![0].due).toBe(
    Math.floor(song(solo, "rough").music!.albums![0].due / 2),
  );
});

it("the award follows the odds shown", () => {
  let wins = 0,
    chance = 0;
  for (let seed = 0; seed < 500; seed++) {
    const s = artist([...four], { seed });
    for (const r of s.music!.catalogue) r.quality = 60;
    const offer = song(s);
    chance = Number(offer.choice!.text.match(/(\d+)% with strings/)![1]);
    if (act(offer, "song:strings").music!.albums![0].award) wins++;
  }
  expect(chance).toBe(25);
  expect(Math.abs(wins / 5 - chance)).toBeLessThan(6);
});

it("albums survive a backup and appear in the life story", async () => {
  const s = act(song(artist([...four]), "strings"), "song:back");
  expect(await restore(s)).toEqual(s);
  const album = s.music!.albums![0];
  expect(storySnapshot(s).text).toContain("“" + album.title + "”");
  const plain = artist([...four]);
  expect(await restore(plain)).toEqual(plain);
  for (const albums of [
    [album, album],
    [{ ...album, age: 99 }],
    [{ ...album, quality: 101 }],
    [{ ...album, due: -1 }],
    [{ ...album, title: 3 }],
    [null],
    null,
  ])
    await expect(
      restore({ ...s, music: { ...s.music!, albums } } as Life),
    ).rejects.toThrow();
});
