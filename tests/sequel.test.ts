import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { adaptations } from "../src/books";
import { exportBackup, readBackup } from "../src/save";
import { storySnapshot } from "../src/story";

const restore = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function author(): Life {
  return {
    ...act(start(42, "Jo", 18), "food"),
    age: 31,
    skill: 40,
    cash: 20000,
  };
}
// Writes and publishes one book, then moves to the next birthday.
function publish(s: Life, book: string, deal = "print"): Life {
  const drafted = act(act(s, "books"), "book:" + book);
  expect(drafted.books?.draft, book).toBeTruthy();
  const out = act(act(drafted, "books"), "book:" + deal);
  const next = act(out, "age");
  return { ...next, choice: null, energy: 85 };
}
const options = (s: Life) => act(s, "books").choice!.options;

it("a mystery opens a sequel and then a finale", async () => {
  expect(options(author())["book:sequel:mystery"]).toBeUndefined();
  const one = publish(author(), "mystery");
  expect(options(one)["book:sequel:mystery"]).toContain("The Returned Alibi");
  const two = publish(one, "sequel:mystery");
  expect(options(two)["book:sequel:mystery"]).toContain("The Last Alibi");
  const three = publish(two, "sequel:mystery");
  expect(options(three)["book:sequel:mystery"]).toBeUndefined();
  expect(three.books?.catalogue).toHaveLength(3);
  expect(options(three)["book:fantasy"]).toBeTruthy();
  expect(await restore(three)).toEqual(three);
  const story = storySnapshot(three).text;
  for (const title of [
    "The Borrowed Alibi",
    "The Returned Alibi",
    "The Last Alibi",
  ])
    expect(story).toContain(title);
});

it("selling all rights gives away the characters", () => {
  const sold = publish(author(), "mystery", "sell");
  expect(options(sold)["book:sequel:mystery"]).toBeUndefined();
  expect(act(sold, "books").choice?.text).toContain("sold the rights");
  const second = publish(
    publish(author(), "fantasy"),
    "sequel:fantasy",
    "sell",
  );
  expect(options(second)["book:sequel:fantasy"]).toBeUndefined();
});

it("memoirs have no sequel", () => {
  const s = publish(author(), "memoir");
  expect(options(s)["book:sequel:memoir"]).toBeUndefined();
});

it("returning readers lift a sequel's sales", () => {
  const s = publish(author(), "mystery");
  const small = structuredClone(s);
  small.books!.catalogue[0].copies = 100;
  const sales = (life: Life) => {
    const draft = act(act(life, "books"), "book:sequel:mystery");
    return act(act(draft, "books"), "book:print").books!.catalogue[1].copies;
  };
  expect(sales(s) - sales(small)).toBe(
    Math.floor(s.books!.catalogue[0].copies * 0.4) - 40,
  );
});

it("film adaptations stay with the original book", () => {
  const s = publish(publish(author(), "mystery"), "sequel:mystery");
  expect(adaptations(s).mystery).toContain("The Borrowed Alibi");
});

it("a sequel draft survives a backup and impossible books are rejected", async () => {
  const s = publish(author(), "mystery");
  const draft = act(act(s, "books"), "book:sequel:mystery");
  expect(draft.log.at(-1)?.text).toContain("The Returned Alibi");
  expect(await restore(draft)).toEqual(draft);
  const b = draft.books!;
  for (const change of [
    { genre: "mystery", revised: false },
    { genre: "mystery", revised: false, part: 3 },
    { genre: "fantasy", revised: false, part: 2 },
    { genre: "memoir", revised: false, part: 2 },
    { genre: "mystery", revised: false, part: 1 },
  ])
    await expect(
      restore({ ...draft, books: { ...b, draft: change } } as Life),
    ).rejects.toThrow();
  const sold = structuredClone(draft);
  sold.books!.catalogue[0].deal = "sell";
  sold.books!.earned = 2200;
  await expect(restore(sold)).rejects.toThrow();
});
