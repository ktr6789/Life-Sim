import type { Life, Choice } from "./life";
import { city, money, clamp } from "./relationships/shared";

import { adaptations, type Genre } from "./books";
export type Subject = Genre | "city" | "club" | "game" | "shop";
type Cut = { title: string; quality: number };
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
    (f.credit === undefined || typeof f.credit === "string") &&
    (f.cut === undefined ||
      (!!f.cut &&
        typeof f.cut.title === "string" &&
        Number.isInteger(f.cut.quality) &&
        f.cut.quality >= 0 &&
        f.cut.quality <= 100))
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
export function filmStory(s: Life) {
  const f = s.studio;
  if (!f?.credit) return null;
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
    "."
  );
}
export function filmPlan(s: Life, subject?: Subject): Choice {
  const f = s.studio ?? initial;
  const options: Record<string, string> = {};
  if (f.cut) {
    if (s.energy >= 20) {
      options["film:stream"] = "Publish on Lantern Reel";
      options["film:license"] = "License exclusively · " + money(license);
      options["film:private"] = "Screen for " + s.people.friend.name + " only";
    }
    return {
      title: "Release your short",
      text:
        "“" +
        f.cut.title +
        "” is ready. Spend 20 energy to release it. Grow a following with uncertain royalties next year, take a fixed fee now or keep it between friends. You can save the cut for later.",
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
        "”. Choose a release in Things to do.",
    );
    return true;
  }
  if (!f.cut) return false;
  const { title, quality } = f.cut;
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
    s.cash += license;
    f.income += license;
    log(
      "The neighbourhood cinema licensed “" +
        title +
        "” for " +
        money(license) +
        ".",
    );
  } else {
    f.streams++;
    const reach = 10 + ((s.seed * 17 + s.age * 29) % 90);
    const views = quality * reach + f.followers * 2;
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
export function filmYear(s: Life) {
  const f = s.studio;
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
