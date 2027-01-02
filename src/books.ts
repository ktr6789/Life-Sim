import type { Choice, Life } from "./life";
import { money } from "./relationships/shared";

const titles = {
  memoir: "Years in Yellow",
  mystery: "The Borrowed Alibi",
  fantasy: "A Lighthouse for Lost Moons",
};
export type Genre = keyof typeof titles;
// Parts two and three. A memoir covers one life, so it has no sequel.
const sequels: Partial<Record<Genre, string[]>> = {
  mystery: ["The Returned Alibi", "The Last Alibi"],
  fantasy: ["A Harbour for Lost Moons", "The Last Lost Moon"],
};
type Volume = { genre: Genre; part?: 2 | 3 };
type Draft = Volume & { revised: boolean };
type Edition = Volume & {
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
const titleOf = ({ genre, part }: Volume) =>
  part ? sequels[genre]![part - 2] : titles[genre];
const latest = (catalogue: Edition[], genre: Genre) =>
  catalogue.filter((e) => e.genre === genre).at(-1);
// The next part you can write. Selling all rights gives away the characters.
function nextPart(catalogue: Edition[], genre: Genre) {
  const last = latest(catalogue, genre);
  if (!last || last.deal === "sell") return null;
  const part = ((last.part ?? 1) + 1) as 2 | 3;
  return sequels[genre]?.[part - 2] ? part : null;
}
// Books in a series come out in order.
function follows(catalogue: Edition[], v: Volume) {
  if (!isGenre(v.genre)) return false;
  return v.part === undefined
    ? !latest(catalogue, v.genre)
    : v.part === nextPart(catalogue, v.genre);
}
export function validBooks(s: Life) {
  const b = s.books;
  if (b === undefined) return true;
  if (
    !b ||
    s.age < 18 ||
    !Array.isArray(b.catalogue) ||
    !natural(b.due) ||
    !natural(b.earned)
  )
    return false;
  const seen: Edition[] = [];
  let year = 17,
    earned = 0,
    due = 0;
  for (const e of b.catalogue) {
    if (
      !e ||
      !follows(seen, e) ||
      typeof e.deal !== "string" ||
      !Object.hasOwn(deals, e.deal) ||
      !natural(e.copies) ||
      !Number.isInteger(e.year) ||
      e.year <= year ||
      e.year > s.age
    )
      return false;
    year = e.year;
    seen.push(e);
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
      follows(seen, b.draft) &&
      typeof b.draft.revised === "boolean")
  );
}
export function adaptations(s: Life) {
  const options: Partial<Record<Genre, string>> = {};
  for (const e of s.books?.catalogue ?? [])
    if (e.deal !== "sell" && !e.part)
      options[e.genre] = titles[e.genre] + " · Adapt your book";
  return options;
}
export function bookStory(s: Life) {
  const b = s.books;
  if (!b?.catalogue.length) return "";
  const sales = b.catalogue.map(
    (e) =>
      titleOf(e) +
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
      titleOf(b.draft) +
      "” " +
      (b.draft.revised
        ? "has been revised. "
        : "is ready. One revision boosts sales. ") +
      "Revising or publishing takes 20 energy. Self-publish for $5 per copy or license print rights to Orchard Press for $2 per copy. Both keep screen rights. Royalties arrive next birthday. Selling all rights pays once and rules out an adaptation or sequel.";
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
    const genres = Object.keys(titles) as Genre[];
    const series = genres.flatMap((genre) => {
      const part = nextPart(b?.catalogue ?? [], genre);
      return part ? [{ genre, part }] : [];
    });
    text =
      !series.length && !genres.some(available)
        ? "You’ve published every book you can write. "
        : "A draft takes 40 energy, and it sells better the more skill and readers you have. ";
    if (series.length)
      text += "A sequel also brings back 40% of the last book’s readers. ";
    if (
      genres.some(
        (g) =>
          sequels[g] &&
          latest(b?.catalogue ?? [], g)?.deal === "sell" &&
          latest(b!.catalogue, g)!.part !== 3,
      )
    )
      text += "You can’t continue a story after you’ve sold the rights. ";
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
      for (const v of series)
        options["book:sequel:" + v.genre] =
          (v.part === 3 ? "Write the finale · " : "Write a sequel · ") +
          titleOf(v);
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
    const sequel = key.startsWith("sequel:");
    const genre = (sequel ? key.slice(7) : key) as Genre;
    const part = sequel ? nextPart(b.catalogue, genre) : null;
    s.energy -= 40;
    b.draft = { genre, revised: false, ...(part ? { part } : {}) };
    log(
      "You finished the first draft of “" +
        titleOf(b.draft) +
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
  const { genre, revised, part } = b.draft;
  const title = titleOf(b.draft);
  const returning = part ? latest(b.catalogue, genre)!.copies : 0;
  const deal = key as Edition["deal"];
  const copies =
    100 +
    s.skill * 5 +
    (revised ? 300 : 0) +
    b.catalogue.length * 80 +
    ((s.seed + s.age * 31) % 250) +
    Math.floor(returning * 0.4) +
    (deal === "self" ? 0 : 200);
  b.catalogue.push({
    year: s.age,
    genre,
    copies,
    deal,
    ...(part ? { part } : {}),
  });
  delete b.draft;
  s.cash += deals[deal];
  b.earned += Math.max(0, deals[deal]);
  b.due = copies * rate[deal];
  log(
    "“" +
      title +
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
