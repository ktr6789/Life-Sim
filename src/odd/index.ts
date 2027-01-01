import type { Life, Choice } from "../life";
import { clamp, money } from "../relationships/shared";
import { localPay } from "../relocation";
import { giveUpWork } from "../orbit/effects";
import { yearRoll, quietYear } from "../storyMix";
import {
  canOdd,
  here,
  trades,
  failures,
  ends,
  leave,
  note,
  type Trade,
  type Odd,
} from "./state";
import { scenes, echoes, memories, type Scene } from "./scenes";

const jobs = Object.keys(trades) as Trade[];
const danger = {
  auction: "fake",
  firm: "takeover",
  light: "blackout",
  cards: "lawsuit",
  doors: "complaint",
};
const blocked = (m: Odd, t: Trade) =>
  m.exits.includes(failures[t]) ||
  (t === "light" && m.exits.includes("timer")) ||
  (t === "firm" && m.exits.includes("sold"));
export function oddPlan(s: Life): Choice {
  const m = s.odd,
    t = m?.trade;
  const options: Record<string, string> = {};
  let text =
    "Replace your job. Pay for training and work one special shift a year. Town trust and skill follow you. At 100 risk you lose the trade.";
  if (m) {
    text = "Town trust " + m.name + " · Skill " + m.skill + ". ";
    if (t) {
      text += trades[t][0] + " · " + danger[t] + " risk " + m.risk + "/100. ";
      if (m.risk >= 65) text += "At 100 you lose this trade. ";
      if (t === "light")
        text += 12 - m.years + " years left. Solitude costs 3 mood a year.";
      if (m.shift !== s.age && s.energy >= 5)
        options["odd:shift"] = trades[t][4] + " · 5 energy";
      if (t === "firm" && m.years >= 3)
        options["odd:sell"] = "Sell to Spruce · leave · earn $18,000";
      options["odd:leave"] = "Leave this trade";
    } else text += "You " + ends[m.exits.at(-1)!] + ".";
  }
  if (s.age <= 60 && m?.moved !== s.age) {
    if (s.energy < 20) text += " Training takes 20 energy.";
    for (const k of jobs) {
      const [name, pay, price] = trades[k];
      if (
        k !== t &&
        (!m || !blocked(m, k)) &&
        s.cash >= price &&
        s.energy >= 20
      )
        options["odd:join:" + k] =
          name +
          " · " +
          money(localPay(s, pay)) +
          "/month · " +
          money(price) +
          " · 20 energy";
    }
    if (!Object.keys(options).some((k) => k.includes("join")) && s.cash < 120)
      text += " Training starts at $120.";
  }
  options["odd:close"] = "Back";
  return {
    title: "Odd trades",
    text: text.trim().replaceAll("  ", " "),
    options,
  };
}
type Move = [string, string, number, number, number];
function shift(s: Life) {
  const m = s.odd!,
    t = m.trade!;
  const hot = yearRoll(s, "odd:room") < 0.5;
  const doors = m.years >= 3 ? 8 : 4;
  const shifts: Record<Trade, [string, Move, Move]> = {
    auction: [
      hot
        ? "Bo counts three dealers looking under the vase."
        : "Bo sees one paddle. The bidder keeps looking at the bus stop.",
      [
        "Set a low reserve",
        "The first bid came before you drew breath.",
        hot ? 750 : 450,
        4,
        -10,
      ],
      [
        "Hold out for double",
        hot
          ? "The dealers chased each other past the reserve."
          : "The bidder caught the bus.",
        hot ? 2100 : 0,
        -3,
        15,
      ],
    ],
    firm: [
      "Kit can take a free funeral this week. Spruce offers cash for every family you send across.",
      [
        "Carry for Kit",
        "Kit stitched your initials inside the good coat.",
        0,
        9,
        -20,
      ],
      [
        "Refer to Spruce",
        "The family got a bill for opening the door.",
        1600,
        -6,
        25,
      ],
    ],
    light: [
      hot
        ? "Len hears the bearing grind in the fog."
        : "Clear skies. Len offers to cover while you ferry supplies.",
      [
        "Stay and grease the wheel",
        "The beam ran smooth until dawn.",
        0,
        3,
        -30,
      ],
      [
        "Run the ferry",
        "Len radioed twice about the smell of hot metal.",
        1800,
        0,
        hot ? 40 : 15,
      ],
    ],
    cards: [
      hot
        ? "Dot has brought a friend with a folded betting slip."
        : "Dot has brought a friend with a folded resignation letter.",
      ["Explain the magnets", "Dot palmed one for next time.", 250, 6, -15],
      [
        "Guarantee a change",
        "The friend asked you to put it in writing.",
        1400,
        -4,
        30,
      ],
    ],
    doors: [
      doors +
        " doors. Two vans have tools under blankets. Rae leaves the boxes blank.",
      [
        "Overlook two vans",
        "You heard both engines start behind you.",
        450 * (doors - 2),
        5,
        -10,
      ],
      [
        "Take all " + doors,
        "Rae ticked the boxes. Somebody wrote down your plate.",
        450 * doors,
        -8,
        25,
      ],
    ],
  };
  const [text, safe, bold] = shifts[t];
  const odds = Math.min(
    95,
    40 + Math.floor((m.skill + m.name) / 4) + (m.years >= 3 ? 10 : 0),
  );
  const options: Record<string, string> = {};
  for (const [i, [label, , cash, trust, risk]] of [safe, bold].entries()) {
    options["odd:do:" + i] = [
      label,
      cash ? "earn " + money(cash) : "",
      trust ? "trust " + signed(trust) : "",
      risk > 0 ? odds + "% avoid +" + risk + " risk" : "risk " + risk,
      "skill +4",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  return { choice: { title: trades[t][4], text, options }, safe, bold, odds };
}
const signed = (n: number) => (n > 0 ? "+" + n : String(n));
function event(s: Life, key: string): Scene {
  if (key.startsWith("again:")) {
    const k = key.slice(6),
      [, a, b, [title, ...answers]] = echoes[k];
    return [
      title,
      s.odd!.seen.find((x) => x.key === k)!.answer ? b : a,
      ...answers,
    ];
  }
  return scenes[key] ?? memories[key];
}
function visit(s: Life, key: string): Choice {
  const [title, text, a, , b] = event(s, key);
  return {
    title,
    text,
    options: {
      ["odd:event:" + key + ":0"]: a + " · town trust +4",
      ["odd:event:" + key + ":1"]: b + " · mood +3",
    },
  };
}
export function oddBirthday(s: Life): Choice | null {
  const m = s.odd;
  if (
    !m ||
    !here(s) ||
    s.seed === 42 ||
    s.missing === undefined ||
    s.late?.due.length ||
    m.seen.at(-1)?.age === s.age
  )
    return null;
  const fresh = (k: string) => !m.seen.some((x) => x.key === k);
  for (const { key, age } of m.seen)
    if (echoes[key] && age + echoes[key][0] <= s.age && fresh("again:" + key))
      return visit(s, "again:" + key);
  if (
    quietYear(s, !!m.trade) ||
    yearRoll(s, "odd:visit") >= (m.trade ? 0.24 : 0.075)
  )
    return null;
  const pool = m.trade
    ? Object.keys(scenes).filter((k) => k.startsWith(m.trade + "_") && fresh(k))
    : jobs.filter(
        (k) =>
          fresh(k) &&
          m.exits.some(
            (e) =>
              e === k ||
              e === failures[k] ||
              (k === "firm" && e === "sold") ||
              (k === "light" && e === "timer"),
          ),
      );
  return pool.length
    ? visit(s, pool[Math.floor(yearRoll(s, "odd:which") * pool.length)])
    : null;
}
export function oddAction(s: Life, id: string) {
  const [, key, arg] = id.split(":");
  if (key === "event") {
    if (!oddBirthday(s)?.options[id]) return false;
    const k = id.slice(10, -2),
      answer = Number(id.at(-1)),
      m = s.odd!;
    note(s, event(s, k)[answer ? 5 : 3]);
    m.seen.push({ key: k, age: s.age, answer });
    if (answer) s.mood = clamp(s.mood + 3);
    else m.name = clamp(m.name + 4);
    return true;
  }
  if (!canOdd(s)) return false;
  if (key === "do") {
    const m = s.odd!,
      t = m.trade!;
    const { safe, bold, odds, choice } = shift(s);
    if (!choice.options[id] || m.shift !== s.age) return false;
    const [, line, cash, trust, risk] = arg === "0" ? safe : bold;
    s.cash += cash;
    m.name = clamp(m.name + trust);
    m.skill = clamp(m.skill + 4);
    const hit = risk < 0 || yearRoll(s, "odd:loss") * 100 >= odds;
    if (hit) m.risk = clamp(m.risk + risk);
    note(
      s,
      line +
        (cash ? " You earned " + money(cash) + "." : "") +
        (hit && risk > 0 ? " Risk rose to " + m.risk + "." : ""),
    );
    if (m.risk === 100) leave(s, failures[t]);
    return true;
  }
  if (!oddPlan(s).options[id]) return false;
  if (key === "close") return true;
  if (key === "join") {
    const t = arg as Trade,
      [name, pay, fee, line] = trades[t];
    const m: Odd = (s.odd ??= {
      from: s.age,
      moved: s.age,
      years: 0,
      skill: 0,
      name: 40,
      risk: 0,
      exits: [],
      seen: [],
    });
    if (m.trade) leave(s, m.trade);
    giveUpWork(s);
    m.trade = t;
    m.moved = s.age;
    m.years = 0;
    m.risk = 20;
    s.job = name;
    s.pay = localPay(s, pay);
    s.cash -= fee;
    s.energy -= 20;
    note(
      s,
      name +
        ". " +
        line +
        (m.exits.length
          ? m.name >= 50
            ? " Someone in town put in a good word."
            : " Your old customers recognise you."
          : ""),
    );
  } else if (key === "shift") {
    s.energy -= 5;
    s.odd!.shift = s.age;
    s.choice = shift(s).choice;
  } else if (key === "sell") {
    s.cash += 18000;
    leave(s, "sold");
  } else leave(s, s.odd!.trade!);
  return true;
}
