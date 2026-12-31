import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  missWork,
  workCost,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

const names = [
  "The Damp Cardigans",
  "Night Bus Choir",
  "Mild Peril",
  "Soup Weather",
  "Eleven Chairs",
  "The Apologies",
];
const players = {
  moss: { name: "Moss", plays: "drums" },
  ines: { name: "Ines", plays: "guitar" },
  tobe: { name: "Tobe", plays: "bass" },
};
type Mate = keyof typeof players;
const mates = Object.keys(players) as Mate[];
const exits = ["left", "solo", "fired", "died"] as const;
export type Band = {
  // How the person closest to you took it.
  tie?: Tie;
  name: number;
  since: number;
  // The year of the latest gig, rehearsal, album or day off. Zero means none yet.
  acted: number;
  tight: number;
  fans: number;
  albums: number;
  hits: number;
  // How each bandmate feels about you, from 0 to 10, and when they left.
  mates: Record<
    Mate,
    { mood: number; gone?: { age: number; why: (typeof exits)[number] } }
  >;
  credit?: "shared" | "mine";
  trouble?: { age: number; how: "talk" | "cover" | "fire" };
  offer?: { age: number; blessed: boolean };
  split?: number;
  reunion?: number;
};
const fromAge = 16,
  maxTight = 10,
  maxFans = 200000,
  albumTight = 4,
  albumCost = 800,
  // Recording uses up the songs you have rehearsed.
  albumSongs = 2,
  troubleAfter = 2,
  troubleChance = 35,
  offerFans = 3000,
  offerChance = 40,
  wait = 2,
  thanksWait = 3,
  reunionWait = 8,
  tourUntil = 65,
  lastShow = 75;
const energy = { rehearse: 20, local: 25, tour: 45, album: 30, off: 10 };

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validBand(s: Life) {
  const b = s.band;
  if (b === undefined) return true;
  if (!b || !b.mates || !whole(b.since, fromAge, s.age)) return false;
  const year = (n: unknown) => whole(n, b.since, s.age);
  return (
    validTie(s, b.tie, b.since) &&
    whole(b.name, 0, names.length - 1) &&
    (b.acted === 0 || year(b.acted)) &&
    whole(b.tight, 0, maxTight) &&
    whole(b.fans, 0, maxFans) &&
    whole(b.albums, 0, s.age - b.since + 1) &&
    whole(b.hits, 0, b.albums) &&
    Object.keys(b.mates).length === mates.length &&
    mates.every((id) => {
      const m = b.mates[id];
      return (
        !!m &&
        whole(m.mood, 0, 10) &&
        (m.gone === undefined ||
          (!!m.gone && year(m.gone.age) && exits.includes(m.gone.why)))
      );
    }) &&
    (b.credit === undefined ||
      (b.hits > 0 && ["shared", "mine"].includes(b.credit))) &&
    (b.trouble === undefined ||
      (!!b.trouble &&
        year(b.trouble.age) &&
        ["talk", "cover", "fire"].includes(b.trouble.how))) &&
    (b.offer === undefined ||
      (!!b.offer &&
        year(b.offer.age) &&
        typeof b.offer.blessed === "boolean")) &&
    (b.split === undefined
      ? here(b).length > 1 && b.reunion === undefined
      : year(b.split)) &&
    (b.reunion === undefined || whole(b.reunion, b.split! + reunionWait, s.age))
  );
}
export const canBand = (s: Life) => s.age >= fromAge;
const here = (b: Band) => mates.filter((id) => !b.mates[id].gone);
const cap = (b: Band) => maxTight - 2 * (mates.length - here(b).length);
const list = (ids: Mate[]) => {
  const all = ids.map((id) => players[id].name);
  return all.length > 1
    ? all.slice(0, -1).join(", ") + " and " + all.at(-1)
    : (all[0] ?? "nobody");
};
const feeling = (mood: number) =>
  mood >= 8
    ? "loves this band"
    : mood >= 5
      ? "is happy enough"
      : mood >= 3
        ? "has started sighing"
        : "is close to leaving";
const inTrouble = (s: Life, b: Band) =>
  !b.trouble &&
  !b.mates.tobe.gone &&
  s.age >= b.since + troubleAfter &&
  luck(s, 63) < troubleChance;
const hasOffer = (s: Life, b: Band) =>
  !b.offer &&
  !b.mates.ines.gone &&
  b.fans >= offerFans &&
  luck(s, 64) < offerChance;
// Everyone splits the fee for playing, including you.
const share = (b: Band, pay: number) =>
  Math.round(pay / (here(b).length + 1) / 10) * 10;
const localPay = (b: Band) => share(b, 1000 + b.fans / 10);
const tourPay = (b: Band) => share(b, 1000 + b.fans);
// Royalties depend on who is named as the writer.
const royalty = (b: Band) =>
  Math.round((b.fans * b.hits * (b.credit === "mine" ? 0.12 : 0.03)) / 10) * 10;
const willing = (b: Band) =>
  mates.filter(
    (id) => b.mates[id].gone?.why !== "died" && b.mates[id].mood >= 3,
  );
const reunionPay = (b: Band) =>
  Math.round((2000 + (b.fans * willing(b).length) / 4) / 100) * 100;
const canReunite = (s: Life, b: Band) =>
  b.split !== undefined &&
  !b.reunion &&
  s.age >= b.split + reunionWait &&
  s.age <= lastShow &&
  willing(b).length > 0;

const busy = (s: Life, b: Band) =>
  b.split === undefined && s.age >= b.since + 3;
const voice: Voice = {
  id: "band",
  asks: (n) =>
    `${n} knows all your songs, because you practise them instead of talking.`,
  invite: (n) => `Ask ${n} to look after the door`,
  came: (n) =>
    `${n} runs the door now and has never once let Moss’s cousin in free.`,
  refused: (n) =>
    `${n} listened to a whole rehearsal, kindly, and asked not to do that again.`,
};
export function bandPlan(s: Life): Choice {
  const b = s.band;
  const options: Record<string, string> = {};
  const back = { "band:back": "Put the guitar down" };
  if (!b) {
    const first = luck(s, 65);
    for (let i = 0; i < 3; i++) {
      const n = (first + i) % names.length;
      options["band:form:" + n] = `Call it ${names[n]}`;
    }
    return {
      title: "Start a band",
      text: "Moss has drums and a van. Ines plays guitar better than anyone you know, and knows it. Tobe owns a bass and most of a strap. They can practise on Thursdays. You need a name.",
      options: { ...options, ...back },
    };
  }
  const name = names[b.name];
  const text = [];
  if (b.split !== undefined) {
    text.push(
      `${name} split up when you were ${b.split}. ${b.fans.toLocaleString("en-AU")} people still remember you.`,
    );
    if (b.reunion) text.push("The reunion happened, and once was right.");
    else if (canReunite(s, b)) {
      const said = willing(b);
      const no = mates.filter(
        (id) => !said.includes(id) && b.mates[id].gone?.why !== "died",
      );
      text.push(
        `${list(said)} would play one more show.${no.length ? ` ${list(no)} won’t answer.` : ""}`,
      );
      if (s.energy >= energy.tour)
        options["band:reunite"] =
          `Play a reunion show · ${money(reunionPay(b))} · ${energy.tour} energy`;
    } else if (s.age > lastShow)
      text.push("The songs are for other people to play now.");
    else if (s.age >= b.split + reunionWait)
      text.push("Nobody will play with you again.");
    else text.push("It is too soon for a reunion.");
    return {
      title: name,
      text: text.join(" "),
      options: { ...options, ...back },
    };
  }
  text.push(
    `${b.fans.toLocaleString("en-AU")} fans. Playing together: ${b.tight} of ${cap(b)}.`,
  );
  text.push(
    here(b)
      .map((id) => `${players[id].name} ${feeling(b.mates[id].mood)}.`)
      .join(" "),
  );
  const home = tieMenu(s, b.tie, busy(s, b), voice);
  text.push(...home.text);
  Object.assign(options, home.options);
  if (inTrouble(s, b)) {
    text.push(
      "Tobe has missed three Thursdays and came to the fourth in one shoe, smelling of last night.",
    );
    options["band:tobe:talk"] = "Talk to Tobe and find him help";
    options["band:tobe:cover"] = "Cover for Tobe and say nothing";
    options["band:tobe:fire"] = "Ask Tobe to leave";
  }
  if (hasOffer(s, b)) {
    text.push(
      "A label wants Ines on her own. She tells you before she answers.",
    );
    options["band:ines:bless"] = "Tell Ines to take it";
    options["band:ines:stay"] = "Ask Ines to stay";
  }
  if (b.hits && !b.credit) {
    text.push(
      "Your hit needs a name on it. Royalties go to the writer, and everyone helped.",
    );
    options["band:credit:shared"] = "Credit the whole band";
    options["band:credit:mine"] = "Credit yourself · four times the royalties";
  }
  if (b.acted === s.age) text.push("Thursdays start again next year.");
  else {
    text.push("Pick one plan for the year.");
    if (s.energy >= energy.rehearse && b.tight < cap(b))
      options["band:rehearse"] =
        `Rehearse · ${energy.rehearse} energy · +1 playing together`;
    if (s.energy >= energy.local)
      options["band:local"] =
        `Play local shows · ${money(localPay(b))} · ${energy.local} energy`;
    if (s.energy >= energy.tour && s.age >= 18 && s.age <= tourUntil)
      options["band:tour"] =
        `Tour in the van · ${money(tourPay(b))} · ${energy.tour} energy · tempers fray${workCost(s)}`;
    if (s.energy >= energy.album && s.cash >= albumCost) {
      if (b.tight >= albumTight && !(b.hits && !b.credit))
        options["band:album"] =
          `Record an album · ${money(albumCost)} · ${energy.album} energy · ${hitChance(b)}% chance of a hit`;
    }
    if (s.energy >= energy.off)
      options["band:off"] =
        `Take everyone to the beach · ${energy.off} energy · spirits lift`;
    if (b.tight < albumTight)
      text.push(`You can record once you reach ${albumTight} together.`);
  }
  options["band:split"] = "Split up the band";
  return {
    title: name,
    text: text.join(" "),
    options: { ...options, ...back },
  };
}
const hitChance = (b: Band) => Math.min(70, 5 * b.tight);
function lose(
  s: Life,
  b: Band,
  id: Mate,
  why: (typeof exits)[number],
  text: string,
) {
  b.mates[id].gone = { age: s.age, why };
  b.tight = Math.min(b.tight, cap(b));
  s.log.push({ age: s.age, text });
}
function feel(b: Band, by: number, ids = here(b)) {
  for (const id of ids)
    b.mates[id].mood = Math.min(10, Math.max(0, b.mates[id].mood + by));
}
// Bandmates with nothing left to give walk out, and one bandmate isn’t a band.
function settle(s: Life, b: Band) {
  const reasons = {
    moss: "Moss left the band and took the van. He was polite about it, which was worse.",
    ines: "Ines left the band in the middle of a song. It was a good place to stop.",
    tobe: "Tobe left the band. He forgot his bass, then sent for it, then forgot again.",
  };
  for (const id of here(b))
    if (!b.mates[id].mood) lose(s, b, id, "left", reasons[id]);
  if (here(b).length < 2 && b.split === undefined) {
    b.split = s.age;
    s.log.push({
      age: s.age,
      text: `${names[b.name]} split up. There weren’t enough of you left to disagree.`,
    });
  }
}
const grow = (b: Band, by: number) =>
  (b.fans = Math.min(maxFans, Math.max(0, Math.round(b.fans + by))));
export function playBand(s: Life, id: string) {
  if (!canBand(s) || !Object.hasOwn(bandPlan(s).options, id)) return false;
  if (id === "band:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const [, action, key] = id.split(":");
  if (action === "form") {
    s.band = {
      name: Number(key),
      since: s.age,
      acted: 0,
      tight: 1,
      fans: 0,
      albums: 0,
      hits: 0,
      mates: { moss: { mood: 6 }, ines: { mood: 6 }, tobe: { mood: 6 } },
    };
    note(
      `You started a band called ${names[Number(key)]}. The first rehearsal was mostly about the name.`,
    );
    return true;
  }
  const b = s.band!;
  const name = names[b.name];
  if (action === "tie") {
    b.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "tobe") {
    b.trouble = { age: s.age, how: key as "talk" | "cover" | "fire" };
    if (key === "fire") {
      feel(b, -1, ["moss"]);
      b.mates.tobe.mood = Math.max(0, b.mates.tobe.mood - 2);
      lose(
        s,
        b,
        "tobe",
        "fired",
        "You asked Tobe to leave. He said he understood and shook everyone’s hand twice.",
      );
    } else
      note(
        key === "talk"
          ? "You drove Tobe to someone who could help and waited in the car park for three hours."
          : "You told everyone that Tobe had a cold. He thanked you and borrowed forty dollars.",
      );
    settle(s, b);
  } else if (action === "ines") {
    const blessed = key === "bless";
    b.offer = { age: s.age, blessed };
    if (blessed) {
      feel(b, 3, ["ines"]);
      lose(
        s,
        b,
        "ines",
        "solo",
        "You told Ines to take the deal. She left you her second-best guitar and her worst advice.",
      );
      settle(s, b);
    } else {
      feel(b, -3, ["ines"]);
      note(
        "You asked Ines to stay. She did, and played everything slightly too fast.",
      );
      settle(s, b);
    }
  } else if (action === "credit") {
    b.credit = key as "shared" | "mine";
    feel(b, key === "shared" ? 2 : -4);
    note(
      key === "shared"
        ? `You put every name on the song.${b.mates.tobe.gone ? " It took a while to agree on the order." : " Tobe spelled his wrong."}`
        : "You put your own name on the song. The next rehearsal was very punctual and very quiet.",
    );
    settle(s, b);
  } else if (action === "split") {
    b.split = s.age;
    mood(-5);
    note(
      `You split up ${name}. ${b.mates.moss.gone ? "There was no van to argue over. Moss had taken it years ago." : "Moss asked who would get the van, although it had always been his."}`,
    );
  } else if (action === "reunite") {
    const came = willing(b);
    s.energy -= energy.tour;
    s.cash += reunionPay(b);
    b.reunion = s.age;
    mood(10);
    note(
      `${name} played one more show, with ${list(came)}. You all knew the words, and the front row knew them better.` +
        (b.mates.tobe.gone?.why === "died"
          ? " You left a gap where the bass should be."
          : ""),
    );
  } else {
    b.acted = s.age;
    s.energy -= energy[action as keyof typeof energy];
    if (action === "rehearse") {
      b.tight++;
      note(
        `${name} rehearsed all year above a tyre shop. One song now has an ending.`,
      );
    } else if (action === "off") {
      feel(b, 2);
      mood(4);
      note(
        `You took ${name} to the beach. Nobody mentioned music until the drive home.`,
      );
    } else if (action === "local") {
      const pay = localPay(b);
      s.cash += pay;
      grow(b, 60 + 25 * b.tight + b.fans / 20);
      mood(3);
      note(
        `${name} played local shows and you took home ${money(pay)}. A man at the bar asked for the same song nine times.`,
      );
    } else if (action === "tour") {
      const pay = tourPay(b);
      const crowd = here(b).length === 3 ? "Four" : "Three";
      s.cash += pay;
      missWork(s);
      grow(b, 200 + 60 * b.tight + b.fans / 10);
      feel(b, -2);
      mood(2);
      note(
        `${name} toured in ${b.mates.moss.gone ? "a borrowed" : "Moss’s"} van and you earned ${money(pay)}. ${crowd} people, eleven towns and one phone charger.`,
      );
      settle(s, b);
    } else {
      const hit = luck(s, 66) < hitChance(b);
      s.cash -= albumCost;
      b.albums++;
      b.tight -= albumSongs;
      if (hit) {
        b.hits++;
        grow(b, 1500 + b.fans / 2);
        feel(b, 1);
        mood(8);
      } else {
        grow(b, b.fans / 20);
        feel(b, -1);
      }
      note(
        hit
          ? `${name} recorded an album with a hit on it. You heard it in a supermarket and stood there until it finished.`
          : `${name} recorded an album. A reviewer called it “definitely an album.”`,
      );
      settle(s, b);
    }
  }
  return true;
}
export function bandYear(s: Life) {
  const b = s.band;
  if (!b) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  if (b.hits) s.cash += royalty(b);
  tieYear(s, b.tie, busy(s, b));
  const t = b.trouble;
  if (t && s.age === t.age + wait) {
    const roll = luck(s, 67);
    if (t.how === "fire")
      note(
        "Tobe sent you a loaf of bread. He bakes now, and it was good bread.",
      );
    else if (b.mates.tobe.gone) {
      // He left for another reason before the news could matter.
    } else if (t.how === "talk") {
      if (roll < 70) {
        feel(b, 3, ["tobe"]);
        note(
          "Tobe has been sober for two years. He is on time now, and unbearable about it.",
        );
      } else
        lose(
          s,
          b,
          "tobe",
          "left",
          "Tobe stopped answering. You kept his strap on the hook by the door.",
        );
    } else if (roll < 35) {
      lose(
        s,
        b,
        "tobe",
        "died",
        "Tobe died in the spring. He was alone and it was preventable. You played at the funeral and nobody could find the tempo.",
      );
      mood(-20);
    } else {
      feel(
        b,
        -2,
        here(b).filter((id) => id !== "tobe"),
      );
      note(
        "Tobe is no better, and everyone knows you have been covering for him.",
      );
    }
  }
  const o = b.offer;
  if (o && !o.blessed && s.age === o.age + 1 && !b.mates.ines.gone) {
    if (luck(s, 68) < 50)
      lose(
        s,
        b,
        "ines",
        "solo",
        "Ines signed the deal after all. You found out from a poster.",
      );
  }
  if (o?.blessed && s.age === o.age + thanksWait) {
    grow(b, b.fans * 0.3);
    mood(5);
    note(
      `Ines thanked ${names[b.name]} on her first album. New people came to hear where she had started.`,
    );
  }
  if (b.split === undefined) {
    settle(s, b);
    if (b.split === undefined && s.age >= lastShow) {
      b.split = s.age;
      mood(6);
      note(
        `${names[b.name]} played a last show, sitting down. Nobody wanted to be the one to stop, so you all stopped together.`,
      );
    }
    if (b.acted < s.age - 1) feel(b, -1);
  }
  if (b.acted < s.age - 1) grow(b, -b.fans * 0.08);
}
export function bandStory(s: Life) {
  const b = s.band;
  if (!b?.acted) return null;
  const years = (b.split ?? s.age) - b.since;
  return (
    `You played in ${names[b.name]}${years > 1 ? ` for ${years} years` : ""}` +
    (b.hits
      ? ` and had ${b.hits === 1 ? "a hit album" : b.hits + " hit albums"}`
      : "") +
    (b.reunion ? `, then reunited at ${b.reunion}` : "") +
    "."
  );
}
