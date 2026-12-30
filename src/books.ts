import type { Choice, Life } from "./life";
import { money } from "./relationships/shared";

const titles = {
  memoir: "Years in Yellow",
  mystery: "The Borrowed Alibi",
  fantasy: "A Lighthouse for Lost Moons",
};
export type Genre = keyof typeof titles;
type Draft = { genre: Genre; revised: boolean };
type Edition = {
  genre: Genre;
  year: number;
  deal: "self" | "print" | "sell";
  copies: number;
};
export type Books = {
  draft?: Draft;
  catalogue: Edition[];
  due: number;
  earned: number;
};
const deals = { self: -600, print: 900, sell: 2200 };
const rate = { self: 5, print: 2, sell: 0 };
const back = { "book:back": "Back to life" };
const isGenre = (key: string) =>
  typeof key === "string" && Object.hasOwn(titles, key);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function validBooks(s: Life) {
  const b = s.books;
  if (b === undefined) return true;
  if (
    !b ||
    s.age < 18 ||
    !Array.isArray(b.catalogue) ||
    b.catalogue.length > Object.keys(titles).length ||
    !natural(b.due) ||
    !natural(b.earned)
  )
    return false;
  const seen = new Set<Genre>();
  let year = 17,
    earned = 0,
    due = 0;
  for (const e of b.catalogue) {
    if (
      !e ||
      !isGenre(e.genre) ||
      seen.has(e.genre) ||
      typeof e.deal !== "string" ||
      !Object.hasOwn(deals, e.deal) ||
      !natural(e.copies) ||
      !Number.isInteger(e.year) ||
      e.year <= year ||
      e.year > s.age
    )
      return false;
    year = e.year;
    seen.add(e.genre);
    earned += Math.max(0, deals[e.deal]);
    if (year < s.age) earned += rate[e.deal] * e.copies;
    else due = rate[e.deal] * e.copies;
  }
  if (
    b.due !== due ||
    b.earned !== earned ||
    (year === s.age && b.draft !== undefined)
  )
    return false;
  return (
    b.draft === undefined ||
    (!!b.draft &&
      isGenre(b.draft.genre) &&
      !seen.has(b.draft.genre) &&
      typeof b.draft.revised === "boolean")
  );
}
export function adaptations(s: Life) {
  const options: Partial<Record<Genre, string>> = {};
  for (const e of s.books?.catalogue ?? [])
    if (e.deal !== "sell")
      options[e.genre] = titles[e.genre] + " · Adapt your book";
  return options;
}
export function bookStory(s: Life) {
  const b = s.books;
  if (!b?.catalogue.length) return "";
  const sales = b.catalogue.map(
    (e) =>
      titles[e.genre] +
      " (" +
      e.copies +
      " copies, " +
      (e.deal === "sell"
        ? "all rights sold"
        : e.deal === "print"
          ? "print deal"
          : "self-published") +
      ")",
  );
  return (
    "Book sales · " +
    sales.join(", ") +
    ". Received " +
    money(b.earned) +
    ". Printing costs " +
    money(b.catalogue.filter((e) => e.deal === "self").length * -deals.self) +
    "."
  );
}
function inspiration(s: Life) {
  return [...s.log]
    .reverse()
    .find((e) => !e.private && e.age < s.age && e.text.trim());
}
export function bookPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const b = s.books;
  let text = "";
  if (b?.draft) {
    text =
      "“" +
      titles[b.draft.genre] +
      "” " +
      (b.draft.revised
        ? "has been revised. "
        : "is ready. One revision boosts sales. ") +
      "Revising or publishing takes 20 energy. Self-publish for $5 per copy or license print rights to Orchard Press for $2 per copy. Both keep screen rights. Royalties arrive next birthday. Selling all rights pays once and rules out an adaptation.";
    if (s.energy >= 20) {
      if (!b.draft.revised) options["book:revise"] = "Revise the manuscript";
      if (s.cash >= -deals.self)
        options["book:self"] = "Self-publish · pay $600";
      options["book:print"] = "License print rights · receive $900";
      options["book:sell"] = "Sell all rights · receive $2,200";
    }
  } else if (b?.catalogue.at(-1)?.year === s.age) {
    text =
      "Your next draft can start next year. " +
      (b.due ? "Royalties due then · " + money(b.due) + ". " : "");
  } else {
    const available = (genre: Genre) =>
      !b?.catalogue.some((e) => e.genre === genre);
    const memory = inspiration(s);
    text =
      b?.catalogue.length === Object.keys(titles).length
        ? "You’ve published all three books. "
        : "Draft a book for 40 energy. Your skills and existing readership help sales. ";
    if (available("memoir") && memory)
      text +=
        "Memoir opening from age " +
        memory.age +
        " · " +
        memory.text.slice(0, 160) +
        " ";
    if (s.energy >= 40) {
      if (available("memoir") && memory)
        options["book:memoir"] = "Write a memoir · " + titles.memoir;
      if (available("mystery"))
        options["book:mystery"] = "Write a mystery · " + titles.mystery;
      if (available("fantasy"))
        options["book:fantasy"] = "Write a fantasy · " + titles.fantasy;
    }
  }
  return {
    title: "Book publishing",
    text: [text.trim(), bookStory(s)].filter(Boolean).join(" "),
    options: { ...options, ...back },
  };
}
export function bookAction(s: Life, id: string) {
  if (s.age < 18 || !Object.hasOwn(bookPlan(s).options, id)) return false;
  if (id === "book:back") return true;
  const b: Books = (s.books ??= { catalogue: [], due: 0, earned: 0 });
  const log = (text: string) => s.log.push({ age: s.age, text });
  const key = id.slice(5);
  if (!b.draft) {
    const genre = key as Genre;
    s.energy -= 40;
    b.draft = { genre, revised: false };
    log(
      "You finished the first draft of “" +
        titles[genre] +
        "”." +
        (genre === "memoir"
          ? " You opened with a memory from age " + inspiration(s)!.age + "."
          : ""),
    );
    return true;
  }
  s.energy -= 20;
  if (key === "revise") {
    b.draft.revised = true;
    log("You cut the first chapter. The last sentence became the first line.");
    return true;
  }
  const { genre, revised } = b.draft;
  const deal = key as Edition["deal"];
  const copies =
    100 +
    s.skill * 5 +
    (revised ? 300 : 0) +
    b.catalogue.length * 80 +
    ((s.seed + s.age * 31) % 250) +
    (deal === "self" ? 0 : 200);
  b.catalogue.push({ year: s.age, genre, copies, deal });
  delete b.draft;
  s.cash += deals[deal];
  b.earned += Math.max(0, deals[deal]);
  b.due = copies * rate[deal];
  log(
    "“" +
      titles[genre] +
      "” sold " +
      copies +
      " copies. " +
      (b.due
        ? "You kept screen rights. Expect " + money(b.due) + " next year."
        : "You sold all rights for " + money(deals.sell) + "."),
  );
  return true;
}
export function bookYear(s: Life) {
  const b = s.books;
  if (!b?.due) return;
  s.cash += b.due;
  b.earned += b.due;
  s.log.push({
    age: s.age,
    text: "You received " + money(b.due) + " in book royalties.",
  });
  b.due = 0;
}
