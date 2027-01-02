import { luck } from "./luck";
import type { Life, Choice } from "./life";
import { money, city, clamp } from "./relationships/shared";
type Demo = { title: string; duo: boolean; quality: number };
type Release = Demo & {
  age: number;
  label: boolean;
  balance: number;
  paid: number;
  debut: number;
  listeners: number;
};
type Album = {
  title: string;
  age: number;
  quality: number;
  award: boolean;
  // Sales owed on the next birthday.
  due: number;
};
export type Music = {
  // Album n collects the nth group of four singles in release order.
  albums?: Album[];
  demo?: Demo;
  catalogue: Release[];
  shows: number;
  fans: number;
  tourAge?: number;
  breakUntil?: number;
  income: number;
  costs: number;
};
function validDemo(d: Demo) {
  return (
    !!d &&
    typeof d.title === "string" &&
    typeof d.duo === "boolean" &&
    Number.isInteger(d.quality) &&
    d.quality >= 0 &&
    d.quality <= 100
  );
}
const tracks = 4;
function validAlbums(s: Life, m: Music) {
  return (
    m.albums === undefined ||
    (Array.isArray(m.albums) &&
      m.albums.length * tracks <= m.catalogue.length &&
      m.albums.every(
        (a, i) =>
          !!a &&
          typeof a.title === "string" &&
          typeof a.award === "boolean" &&
          Number.isInteger(a.age) &&
          a.age >= m.catalogue[(i + 1) * tracks - 1].age &&
          a.age <= s.age &&
          Number.isInteger(a.quality) &&
          a.quality >= 0 &&
          a.quality <= 100 &&
          Number.isSafeInteger(a.due) &&
          a.due >= 0,
      ))
  );
}
export function validMusic(s: Life) {
  const m = s.music;
  return (
    m === undefined ||
    (!!m &&
      s.age >= 18 &&
      [m.shows, m.fans, m.income, m.costs].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) &&
      (m.demo === undefined || validDemo(m.demo)) &&
      (m.tourAge === undefined ||
        (Number.isInteger(m.tourAge) && m.tourAge <= s.age)) &&
      (m.breakUntil === undefined ||
        (Number.isInteger(m.breakUntil) && m.breakUntil <= s.age + 2)) &&
      Array.isArray(m.catalogue) &&
      m.catalogue.every(
        (r, i) =>
          validDemo(r) &&
          Number.isInteger(r.age) &&
          r.age >= 18 &&
          r.age <= s.age &&
          (!i || r.age > m.catalogue[i - 1].age) &&
          typeof r.label === "boolean" &&
          [r.paid, r.balance, r.listeners, r.debut].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
          ) &&
          r.balance <= 1500 &&
          r.debut >= 1 &&
          r.debut <= 100,
      ) &&
      validAlbums(s, m))
  );
}
function title(s: Life) {
  const starts = [
    "Bright",
    "Paper",
    "Midnight",
    "Borrowed",
    "Velvet",
    "Hidden",
    "Electric",
    "Summer",
    "Quiet",
    "Distant",
  ];
  const ends = [
    "Bridges",
    "Windows",
    "Ferries",
    "Shadows",
    "Letters",
    "Kites",
    "Gardens",
    "Tides",
    "Maps",
    "Sparks",
  ];
  const i = (s.seed + (s.music?.catalogue.length ?? 0) * 37) % 100;
  return starts[i % 10] + " " + ends[Math.floor(i / 10)];
}
const split = (duo: boolean, n: number) => (duo ? Math.floor(n / 2) : n);
const back = { "song:back": "Back to life" };
const newArtist = (): Music => ({
  catalogue: [],
  shows: 0,
  fans: 0,
  income: 0,
  costs: 0,
});
function credit(s: Life, d: Demo) {
  return d.duo ? " with " + s.people.friend.name : " solo";
}
function recordLine(s: Life, r: Release) {
  return (
    "Age " +
    r.age +
    " · “" +
    r.title +
    "”" +
    credit(s, r) +
    " · chart debut #" +
    r.debut +
    " · " +
    (r.label
      ? "Pocket Sky owns the master. Advance left to recoup " +
        money(r.balance) +
        "."
      : r.duo
        ? "Shared master."
        : "You own the master.") +
    " Royalties paid to you " +
    money(r.paid) +
    "."
  );
}
const pressing = 1000,
  orchestra = 800,
  licence = 200,
  stringsGain = 15;
const awardChance = (quality: number) => Math.max(0, quality - 50);
function nextAlbum(m: Music) {
  const from = (m.albums?.length ?? 0) * tracks;
  const songs = m.catalogue.slice(from, from + tracks);
  if (songs.length < tracks) return { ready: false as const, songs };
  const best = songs.reduce((a, b) => (b.quality > a.quality ? b : a));
  const quality = Math.floor(
    songs.reduce((sum, r) => sum + r.quality, 0) / tracks,
  );
  const licensed = songs.filter((r) => r.label).length;
  return {
    ready: true as const,
    songs,
    licensed,
    title: best.title + " and Other Songs",
    quality,
    polished: clamp(quality + stringsGain),
    cost: pressing + licensed * licence,
  };
}
function albumText(m: Music) {
  const album = nextAlbum(m);
  if (!album.ready)
    return `Your next album has ${album.songs.length} of ${tracks} singles. `;
  return (
    `Four singles are ready for an album. Raw takes win more fans and lift your mood. Strings cost ${money(orchestra)} more and improve the sound. Your chance of the Soundings album award is ${awardChance(album.quality)}% raw or ${awardChance(album.polished)}% with strings. Sales arrive next birthday, with half the share on duo songs. ` +
    (album.licensed
      ? `Pocket Sky charges ${money(licence)} for each of the ${album.licensed} ${album.licensed === 1 ? "recording" : "recordings"} it owns. `
      : "")
  );
}
function pressAlbum(s: Life, m: Music, strings: boolean) {
  const album = nextAlbum(m);
  if (!album.ready) return;
  const quality = strings ? album.polished : album.quality;
  const cost = album.cost + (strings ? orchestra : 0);
  const share =
    album.songs.reduce((sum, r) => sum + (r.duo ? 0.5 : 1), 0) / tracks;
  const due = Math.floor((quality * 40 + m.fans * 2) * share);
  const award = luck(s, 3) < awardChance(quality);
  s.cash -= cost;
  s.energy -= 40;
  s.mood = clamp(s.mood + (strings ? 4 : 8));
  m.costs += cost;
  m.fans += (strings ? 200 : 400) + (award ? 1000 : 0);
  (m.albums ??= []).push({
    title: album.title,
    age: s.age,
    quality,
    award,
    due,
  });
  s.log.push({
    age: s.age,
    text:
      `You released the album “${album.title}”. ` +
      (strings
        ? "The cellist asked to keep the sheet music."
        : "You left in the kettle that clicks off during the last chorus.") +
      (award ? " It won the Soundings album award." : "") +
      ` Expect ${money(due)} in sales next year.`,
  });
}
export function musicStory(s: Life) {
  const m = s.music;
  if (!m) return [];
  return [
    m.shows +
      " live shows · " +
      m.fans +
      " fans · Music income " +
      money(m.income) +
      " · Costs " +
      money(m.costs) +
      ".",
    ...(m.albums ?? []).map(
      (a) =>
        `Age ${a.age} · Album “${a.title}”` +
        (a.award ? " · Soundings album award." : "."),
    ),
    ...m.catalogue.map((r) => recordLine(s, r)),
  ];
}
function liveDuo(s: Life) {
  const m = s.music;
  return !!m?.catalogue.at(-1)?.duo && !m.breakUntil;
}
function showPay(s: Life, tour: boolean) {
  const audience = Math.min(1200, s.music?.fans ?? 0);
  return split(liveDuo(s), (tour ? 4 : 1) * (200 + audience));
}
export function musicPlan(s: Life, page?: number): Choice {
  const m = s.music ?? newArtist();
  const last = m.catalogue.at(-1);
  const options: Record<string, string> = {};
  if (page !== undefined) {
    if (page > 0) options["song:newer"] = "Newer releases";
    if ((page + 1) * 3 < m.catalogue.length)
      options["song:older"] = "Older releases";
    return {
      title: "Discography",
      musicPage: page,
      text: [...m.catalogue]
        .reverse()
        .slice(3 * page, 3 * page + 3)
        .map((r) => recordLine(s, r))
        .join(" "),
      options: { ...options, "song:menu": "Music career", ...back },
    };
  }
  const friend = s.people.friend.name;
  let text = "";
  if (m.demo) {
    const d = m.demo;
    text =
      "“" +
      d.title +
      "”" +
      credit(s, d) +
      ". Go independent and you pay for distribution, but you keep the master and the royalties. Pocket Sky would double your first audience and own the master, and your 30% royalty would pay back the advance on this recording first. " +
      (d.duo
        ? "You split costs and earnings equally, and the amounts below are your share. "
        : "") +
      "Releasing it · 20 energy.";
    if (s.energy >= 20) {
      if (s.cash >= split(d.duo, 600))
        options["song:indie"] =
          "Release independently · " + money(split(d.duo, 600));
      options["song:label"] =
        "Sign with Pocket Sky · " + money(split(d.duo, 1500)) + " advance";
    } else text += " Come back with 20 energy.";
  } else {
    text =
      "You can record one single a year, and skill and good company both help it chart. ";
    if (last?.age !== s.age && s.energy >= 20) {
      options["song:solo"] = "Record solo · 20 energy";
      if (
        s.people.friend.trust >= 40 &&
        (!m.breakUntil || s.age >= m.breakUntil)
      )
        options["song:duo"] = "Record with " + friend + " · 20 energy";
    }
    if (m.breakUntil)
      text +=
        friend +
        (s.age < m.breakUntil
          ? " needs a break until age " + m.breakUntil + ". "
          : " is open to recording together again. ");
    if (last) {
      const album = nextAlbum(m);
      text += albumText(m);
      if (album.ready && s.energy >= 40) {
        if (s.cash >= album.cost)
          options["song:rough"] =
            "Album with raw takes · " + money(album.cost) + " · 40 energy";
        if (s.cash >= album.cost + orchestra)
          options["song:strings"] =
            "Album with strings · " +
            money(album.cost + orchestra) +
            " · 40 energy";
      }
      const cost = split(liveDuo(s), 800);
      text +=
        "Latest single · “" +
        last.title +
        "” · #" +
        last.debut +
        ". " +
        m.fans +
        " fans. " +
        (s.muse?.stopped
          ? "You don’t play live any more. "
          : "One live booking each year. Two consecutive duo tours mean a year apart. ");
      if (!s.muse?.stopped && !s.used.includes("music:live")) {
        if (s.energy >= 20)
          options["song:local"] =
            "Play in " +
            city(s) +
            " · " +
            money(showPay(s, false)) +
            " · 20 energy";
        if (s.energy >= 40 && s.cash >= cost)
          options["song:tour"] =
            "Tour four venues · spend " +
            money(cost) +
            " · earn " +
            money(showPay(s, true)) +
            " · 40 energy";
      }
    }
  }
  if (last) options["song:records"] = "Discography";
  return {
    title: m.demo ? "Release a single" : "Music career",
    text,
    options: { ...options, ...back },
  };
}
export function perform(s: Life, id: string, page?: number) {
  if (s.age < 18 || !Object.hasOwn(musicPlan(s, page).options, id))
    return false;
  if (id === "song:back") return true;
  if (id === "song:menu" || id === "song:records" || page !== undefined) {
    s.choice = musicPlan(
      s,
      id === "song:menu"
        ? undefined
        : id === "song:records"
          ? 0
          : page! + (id === "song:older" ? 1 : -1),
    );
    return true;
  }
  const m = (s.music ??= newArtist());
  const note = (text: string) => s.log.push({ age: s.age, text });
  const friend = s.people.friend;
  if (id === "song:rough" || id === "song:strings") {
    pressAlbum(s, m, id === "song:strings");
    s.choice = musicPlan(s);
    return true;
  }
  if (id === "song:solo" || id === "song:duo") {
    const duo = id === "song:duo";
    const reunion = duo && !!m.breakUntil;
    if (duo) {
      delete m.breakUntil;
      friend.trust = clamp(friend.trust + 4);
    }
    s.energy -= 20;
    m.demo = {
      duo,
      title: title(s),
      quality: clamp(
        20 +
          Math.floor(s.skill / 2) +
          (duo ? 20 : 0) +
          ((s.seed + s.age * 7) % 15),
      ),
    };
    note(
      (reunion ? "You reunited with " + friend.name + ". " : "") +
        "You recorded “" +
        m.demo.title +
        "”" +
        credit(s, m.demo) +
        ".",
    );
    s.choice = musicPlan(s);
    return true;
  }
  if (m.demo) {
    const d = m.demo,
      label = id === "song:label";
    const balance = label ? split(d.duo, 1500) : 0;
    const cost = label ? 0 : split(d.duo, 600);
    const listeners = (500 + d.quality * 20 + m.fans) * (label ? 2 : 1);
    const debut = Math.max(1, 100 - Math.floor(listeners / 60));
    s.cash += balance - cost;
    s.energy -= 20;
    m.costs += cost;
    m.income += balance;
    m.fans += Math.floor(listeners / 15);
    m.catalogue.push({
      ...d,
      label,
      balance,
      age: s.age,
      listeners,
      debut,
      paid: 0,
    });
    delete m.demo;
    note(
      "“" +
        d.title +
        "” debuted at #" +
        debut +
        " on the Soundings chart. " +
        (label
          ? "Pocket Sky paid you " + money(balance) + " upfront."
          : "You kept the recording rights."),
    );
  } else {
    const tour = id === "song:tour",
      duo = liveDuo(s);
    const pay = showPay(s, tour),
      cost = tour ? split(duo, 800) : 0;
    m.shows += tour ? 4 : 1;
    m.fans += tour ? 300 : 60;
    m.income += pay;
    m.costs += cost;
    s.energy -= tour ? 40 : 20;
    s.cash += pay - cost;
    s.used.push("music:live");
    if (duo && !s.memories.includes("music:duoStage"))
      s.memories.push("music:duoStage");
    note(
      (tour
        ? "You played four venues. At the last stop, the crowd kept singing after the lights came up."
        : "You played a sold-out room in " + city(s) + ".") +
        " Your share after costs was " +
        money(pay - cost) +
        ".",
    );
    if (tour && duo) {
      if (m.tourAge === s.age - 1) {
        m.breakUntil = s.age + 2;
        note(
          friend.name +
            " packed the last case. “I need a year at home. You can still play our songs on your own.”",
        );
      }
      m.tourAge = s.age;
    }
  }
  s.choice = musicPlan(s);
  return true;
}
export function musicYear(s: Life) {
  const m = s.music;
  if (!m) return;
  let total = 0;
  for (const r of m.catalogue) {
    const years = s.age - r.age;
    if (years <= 0 || years > 5) continue;
    const gross = Math.floor(r.listeners / 2 ** (years - 1));
    const royalty = split(r.duo, r.label ? Math.floor(gross * 0.3) : gross);
    const offset = Math.min(r.balance, royalty);
    r.balance -= offset;
    r.paid += royalty - offset;
    total += royalty - offset;
  }
  for (const album of m.albums ?? []) {
    if (album.age >= s.age) continue;
    total += album.due;
    album.due = 0;
  }
  if (total) {
    m.income += total;
    s.cash += total;
    s.log.push({
      age: s.age,
      text: "Your recordings earned you " + money(total) + " in royalties.",
    });
  }
}
