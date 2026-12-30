import type { Life, Choice } from "./life";
import { city, money, clamp } from "./relationships/shared";

import { adaptations, type Genre } from "./books";
export type Subject = Genre | "city" | "club" | "game" | "shop";
const results = ["won", "selected", "rejected"] as const;
type Festival = {
  year: number;
  // Missing until the jury replies on the next birthday.
  result?: (typeof results)[number];
  recut?: boolean;
};
type Cut = { title: string; quality: number; festival?: Festival };
export type Studio = {
  cut?: Cut;
  last: number;
  followers: number;
  due: number;
  income: number;
  spent: number;
  streams: number;
  licenses: number;
  privateShows: number;
  credit?: string;
  prizes?: number;
  selections?: number;
};
const initial: Studio = {
  last: 0,
  followers: 0,
  due: 0,
  income: 0,
  spent: 0,
  streams: 0,
  licenses: 0,
  privateShows: 0,
};
const crew = 600,
  license = 800;
const back = { "film:back": "Back to life" };
const entryFee = 80,
  prize = 1500,
  recutGain = 15;
const awaiting = (cut: Cut) => !!cut.festival && !cut.festival.result;
export const awaitingFestival = (s: Life) =>
  !!s.studio?.cut && awaiting(s.studio.cut);
// The top prize is part of the overall chance of selection.
const winChance = (quality: number) =>
  Math.min(quality, 40, Math.max(5, quality - 50));
const reputation = (cut: Cut) =>
  cut.festival?.result === "won"
    ? 2
    : cut.festival?.result === "selected"
      ? 1.5
      : 1;
function validFestival(s: Life, entry?: Festival) {
  if (entry === undefined) return true;
  return (
    !!entry &&
    Number.isInteger(entry.year) &&
    entry.year >= 18 &&
    (entry.result === undefined
      ? entry.year === s.age
      : entry.year < s.age && results.includes(entry.result)) &&
    (entry.recut === undefined ||
      (entry.recut === true && entry.result === "rejected"))
  );
}

export function validStudio(s: Life) {
  const f = s.studio;
  if (f === undefined) return true;
  return (
    !!f &&
    s.age >= 18 &&
    [
      f.last,
      f.followers,
      f.due,
      f.income,
      f.spent,
      f.streams,
      f.licenses,
      f.privateShows,
    ].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    f.last <= s.age &&
    [f.prizes, f.selections].every(
      (n) => n === undefined || (Number.isSafeInteger(n) && n > 0),
    ) &&
    (f.credit === undefined || typeof f.credit === "string") &&
    (f.cut === undefined ||
      (!!f.cut &&
        typeof f.cut.title === "string" &&
        Number.isInteger(f.cut.quality) &&
        f.cut.quality >= 0 &&
        f.cut.quality <= 100 &&
        validFestival(s, f.cut.festival)))
  );
}
function subjects(s: Life) {
  const list: Partial<Record<Subject, string>> = {
    city:
      city(s) === "Wellington"
        ? "Steps to the Sea · Wellington in the wind"
        : city(s) === "Sydney"
          ? "Last Ferry · Sydney after dark"
          : "Salt on the Windows · Newcastle at dawn",
  };
  if (s.football?.seasons)
    list.club = "Six Saturdays · Inside " + s.football.club;
  if (s.memories.includes("friend:release"))
    list.game = "One More Build · Making your game";
  if (s.business?.years) list.shop = "Before Opening · A year at Tideway";
  return { ...list, ...adaptations(s) };
}
function festivalRecord(f: Studio) {
  const honours = [];
  if (f.prizes)
    honours.push(f.prizes + (f.prizes === 1 ? " prize" : " prizes"));
  if (f.selections)
    honours.push(
      f.selections + (f.selections === 1 ? " selection" : " selections"),
    );
  return honours.length
    ? "Tin Roof Festival · " + honours.join(" · ") + "."
    : "";
}
export function filmStory(s: Life) {
  const f = s.studio;
  if (!f) return null;
  const festival = festivalRecord(f);
  if (!f.credit) return festival || null;
  return (
    "Your latest public film was “" +
    f.credit +
    "”. " +
    f.licenses +
    " licensed · " +
    f.streams +
    " on Lantern Reel · " +
    f.followers +
    " followers. Film income " +
    money(f.income) +
    " · Production costs " +
    money(f.spent) +
    "." +
    (festival && " " + festival)
  );
}
export function filmPlan(s: Life, subject?: Subject): Choice {
  const f = s.studio ?? initial;
  const options: Record<string, string> = {};
  if (f.cut && awaiting(f.cut))
    return {
      title: "At the Tin Roof Festival",
      text:
        "The jury has “" +
        f.cut.title +
        "”. Their answer arrives on your next birthday. You can release the film after that.",
      options: back,
    };
  if (f.cut) {
    const { festival, quality } = f.cut;
    const next = !festival
      ? `Or spend ${money(entryFee)} and 20 energy on a festival entry first. You have a ${quality}% chance of selection, including a ${winChance(quality)}% chance of the top prize. Either raises the licence fee and online audience. The answer takes a year.`
      : festival.result !== "rejected"
        ? "Its festival screening raises the licence fee and online audience."
        : festival.recut
          ? "You have already used the jury’s notes."
          : "The jury suggested a shorter opening. You can use their notes to improve the film once.";
    if (!festival && s.energy >= 20 && s.cash >= entryFee)
      options["film:festival"] =
        "Enter the Tin Roof Festival · " + money(entryFee);
    if (festival?.result === "rejected" && !festival.recut && s.energy >= 20)
      options["film:recut"] = "Recut with the jury’s notes · 20 energy";
    if (s.energy >= 20) {
      options["film:stream"] = "Publish on Lantern Reel";
      options["film:license"] =
        "License exclusively · " + money(license * reputation(f.cut));
      options["film:private"] = "Screen for " + s.people.friend.name + " only";
    }
    return {
      title: "Release your short",
      text:
        "“" +
        f.cut.title +
        "” is ready. Spend 20 energy to release it. Grow a following with uncertain royalties next year, take a fixed fee now or keep it between friends. You can save the cut for later. " +
        next,
      options: { ...options, ...back },
    };
  }
  const available = subjects(s);
  if (subject && Object.hasOwn(available, subject)) {
    if (s.energy >= 40)
      options["film:solo"] = "Shoot on your phone · 40 energy";
    if (s.energy >= 20 && s.cash >= crew)
      options["film:crew"] = "Hire a crew · " + money(crew) + " · 20 energy";
    return {
      title: "Plan the shoot",
      subject,
      text:
        available[subject] +
        ". A crew improves the sound and saves time. Your skill shapes the edit. Release the film for another 20 energy now or in a later year.",
      options: { ...options, ...back },
    };
  }
  if (f.last !== s.age)
    for (const [key, title] of Object.entries(available))
      options["film:" + key] = title;
  return {
    title: "Short films",
    text:
      (f.last === s.age
        ? "Your next shoot can start next year. "
        : "Choose a subject. Books with screen rights, football, game releases and running a company unlock new stories. ") +
      (filmStory(s) ?? "") +
      (f.due ? " Expected royalties · " + money(f.due) + "." : ""),
    options: { ...options, ...back },
  };
}

export function filmAction(s: Life, id: string, subject?: Subject) {
  if (s.age < 18 || !Object.hasOwn(filmPlan(s, subject).options, id))
    return false;
  if (id === "film:back") return true;
  const key = id.slice(5);
  if (Object.hasOwn(subjects(s), key)) {
    s.choice = filmPlan(s, key as Subject);
    return true;
  }
  const f = (s.studio ??= { ...initial });
  const log = (text: string) => s.log.push({ age: s.age, text });
  if (subject && (id === "film:crew" || id === "film:solo")) {
    const hired = id === "film:crew";
    const cost = hired ? crew : 0;
    s.cash -= cost;
    f.spent += cost;
    s.energy -= hired ? 20 : 40;
    f.cut = {
      title: subjects(s)[subject]!,
      quality: clamp(20 + Math.floor(s.skill / 2) + (hired ? 30 : 0)),
    };
    log(
      "You finished editing “" +
        f.cut.title +
        "”. Choose a release in Activities.",
    );
    return true;
  }
  if (!f.cut) return false;
  if (id === "film:festival") {
    s.cash -= entryFee;
    f.spent += entryFee;
    s.energy -= 20;
    f.cut.festival = { year: s.age };
    log("You entered “" + f.cut.title + "” in the Tin Roof Festival.");
    return true;
  }
  if (id === "film:recut") {
    s.energy -= 20;
    f.cut.quality = clamp(f.cut.quality + recutGain);
    f.cut.festival!.recut = true;
    log(
      "You cut the first minute of “" +
        f.cut.title +
        "”. The film now starts with the door already open.",
    );
    return true;
  }
  const { title, quality } = f.cut;
  const boost = reputation(f.cut);
  delete f.cut;
  f.last = s.age;
  s.energy -= 20;
  if (id === "film:private") {
    f.privateShows++;
    s.people.friend.trust = clamp(s.people.friend.trust + 8);
    log(
      s.people.friend.name +
        " stayed after the credits and asked to watch the opening shot again.",
    );
    return true;
  }
  f.credit = title;
  if (id === "film:license") {
    f.licenses++;
    const fee = license * boost;
    s.cash += fee;
    f.income += fee;
    log(
      "The neighbourhood cinema licensed “" +
        title +
        "” for " +
        money(fee) +
        ".",
    );
  } else {
    f.streams++;
    const reach = 10 + ((s.seed * 17 + s.age * 29) % 90);
    const views = Math.floor(quality * reach * boost) + f.followers * 2;
    f.followers += Math.floor(views / 15);
    f.due = Math.floor(views / 4);
    log(
      "“" +
        title +
        "” found " +
        views +
        " viewers on Lantern Reel. You now have " +
        f.followers +
        " followers. Expect " +
        money(f.due) +
        " next year.",
    );
  }
  return true;
}
// Mixes the seed and age so one year's result says nothing about the next.
function juryRoll(s: Life) {
  let x = Math.imul(s.seed + 1, 73856093) ^ Math.imul(s.age, 19349663);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return ((x ^ (x >>> 16)) >>> 0) % 100;
}
function juryReply(s: Life, f: Studio, cut: Cut) {
  const roll = juryRoll(s);
  const result =
    roll < winChance(cut.quality)
      ? "won"
      : roll < cut.quality
        ? "selected"
        : "rejected";
  cut.festival!.result = result;
  if (result === "won") {
    s.cash += prize;
    f.income += prize;
    f.prizes = (f.prizes ?? 0) + 1;
  } else if (result === "selected") f.selections = (f.selections ?? 0) + 1;
  s.log.push({
    age: s.age,
    text:
      "“" +
      cut.title +
      "” " +
      (result === "won"
        ? "won the top prize at the Tin Roof Festival. Rain drowned out your speech. You earned " +
          money(prize) +
          "."
        : result === "selected"
          ? "screened at the Tin Roof Festival. Someone in the third row laughed in all the right places."
          : "missed out on the Tin Roof Festival. The jury sent back a page of careful notes."),
  });
}
export function filmYear(s: Life) {
  const f = s.studio;
  if (f?.cut && awaiting(f.cut)) juryReply(s, f, f.cut);
  if (!f?.due) return;
  s.cash += f.due;
  f.income += f.due;
  s.log.push({
    age: s.age,
    text:
      "Lantern Reel paid " +
      money(f.due) +
      " in royalties for “" +
      f.credit +
      "”.",
  });
  f.due = 0;
}
