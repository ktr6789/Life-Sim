import { act, start, netWorth, actions, type Life } from "../src/life";
import { expect, it } from "vitest";
import { storySnapshot } from "../src/story";
function writer() {
  const s = act(start(42, "Jo", 18), "food");
  s.age = 32;
  s.log.push(
    { age: 29, text: "We painted a yellow doorway." },
    { age: 30, text: "Hidden memory", private: true },
  );
  return s;
}
function play(s: Life, ...ids: string[]) {
  return ids.reduce((p, id) => act(JSON.parse(JSON.stringify(p)), id), s);
}
it("turns a public memory into a memoir, retains screen rights and pays once", () => {
  const s = writer();
  expect(actions(s).books).toBeTruthy();
  const plan = act(s, "books");
  expect(plan.choice?.text).toContain("yellow doorway");
  expect(plan.choice?.text).not.toContain("Hidden memory");
  const draft = play(plan, "book:memoir");
  expect(draft.energy).toBe(s.energy - 40);
  const published = play(draft, "books", "book:print");
  expect(published.cash).toBe(s.cash + 900);
  expect(published.books?.due).toBeGreaterThan(0);
  expect(netWorth(published)).toBe(netWorth(s) + 900 + published.books!.due);
  expect(
    play(published, "books").choice?.options["book:mystery"],
  ).toBeUndefined();
  const paid = act(published, "age");
  expect(paid.cash).toBe(act(s, "age").cash + 900 + published.books!.due);
  expect(paid.books?.due).toBe(0);
  expect(
    act(paid, "age").log.filter((e) => e.text.includes("book royalties")),
  ).toHaveLength(1);
  const movie = play(
    paid,
    "film",
    "film:memoir",
    "film:crew",
    "film",
    "film:license",
  );
  expect(movie.studio?.credit).toContain("Years in Yellow");
  expect(storySnapshot(movie).text).toContain("Book sales");
  expect(storySnapshot(movie).text).not.toContain("Hidden memory");
  expect(act(paid, "publicLife").choice?.options["civic:ad"]).toBeTruthy();
});
it("selling all rights excludes a film and pays a flat fee", () => {
  const s = writer();
  const sold = play(s, "books", "book:mystery", "books", "book:sell");
  expect(sold.cash).toBe(s.cash + 2200);
  expect(sold.books?.due).toBe(0);
  expect(act(sold, "film").choice?.options["film:mystery"]).toBeUndefined();
  expect(
    play(sold, "age", "books").choice?.options["book:mystery"],
  ).toBeUndefined();
});
it("checks the print budget again, supports revision and preserves rights after a second release", () => {
  const draft = play(
    writer(),
    "books",
    "book:mystery",
    "books",
    "book:revise",
    "age",
  );
  expect(act(draft, "books").choice?.options["book:revise"]).toBeUndefined();
  const menu = act(draft, "books");
  menu.cash = 0;
  expect(act(menu, "book:self")).toBe(menu);
  const first = play(draft, "books", "book:self");
  expect(first.cash).toBe(draft.cash - 600);
  const next = play(first, "age", "books", "book:memoir", "books", "book:sell");
  expect(next.books?.catalogue).toHaveLength(2);
  expect(act(next, "film").choice?.options["film:mystery"]).toBeTruthy();
  expect(act(next, "film").choice?.options["film:memoir"]).toBeUndefined();
});
it("validates optional publishing records and refuses mismatched royalty totals", async () => {
  const { validBooks } = await import("../src/books");
  const s = writer();
  expect(validBooks(s)).toBe(true);
  const p = play(s, "books", "book:fantasy", "books", "book:self");
  expect(validBooks(p)).toBe(true);
  expect(validBooks(act(p, "age"))).toBe(true);
  p.books!.due++;
  expect(validBooks(p)).toBe(false);
});
