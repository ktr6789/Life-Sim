import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { answer, available, scene } from "./events";
import {
  canLab,
  firstFind,
  fields,
  finish,
  labNotice,
  note,
  odds,
  roll,
  routes,
  stop,
  type Field,
  type Lab,
} from "./state";

const cost = 15;
function entry(s: Life, f: Field): Choice {
  const options: Record<string, string> = {};
  for (const [key, [name, funds, evidence, team, price]] of Object.entries(
    routes,
  )) {
    if ((price && price > s.cash) || s.energy < cost) continue;
    const risk =
      key === "fake"
        ? " · 8% yearly audit"
        : key === "firm"
          ? " · silence clause"
          : "";
    options[`lab:join:${key}:${f}`] =
      `${name}${risk} · funds +${funds}, evidence +${evidence}, team +${team}${price ? " · " + money(price) : ""} · ${cost} energy`;
  }
  options["lab:back"] = "Back";
  return {
    title: fields[f][0],
    text:
      fields[f][1] +
      " " +
      (s.energy < cost
        ? "Come back with 15 energy."
        : "One project for life. Rent takes 3 funds a year. Publish at 40 evidence. A strong team helps with grants and checks. Checks take 5 to 35 years. Research stops at 65."),
    options,
  };
}
type Job = [string, number, () => void];
function jobs(s: Life, m: Lab) {
  const list: Record<string, Job> = {};
  if (m.end || m.retired) return list;
  if (m.last !== s.age) {
    const boost = m.route === "phd" ? 14 : 10;
    const grant = Math.min(95, 50 + Math.floor(m.team / 2));
    if (m.funds >= 4)
      list.care = [
        `Careful experiment · funds -4 · evidence +${boost}`,
        20,
        () => {
          m.funds -= 4;
          m.evidence = clamp(m.evidence + boost);
          note(s, "Two sets of readings agreed down to the smudge.");
        },
      ];
    if (m.funds >= 2)
      list.wild = [
        "Wild idea · funds -2 · 45% evidence +24, otherwise -4",
        15,
        () => {
          const hit = roll(s, "idea") < 45;
          m.bold = true;
          m.funds -= 2;
          m.evidence = clamp(m.evidence + (hit ? 24 : -4));
          note(
            s,
            hit
              ? "They laughed at your talk. The odd result came back twice."
              : "The audience laughed. You found the mistake on the bus.",
          );
        },
      ];
    list.grant = [
      `Write a grant · ${grant}% funds +28`,
      12,
      () => {
        const won = roll(s, "grant") < grant;
        if (won) m.funds = clamp(m.funds + 28);
        note(
          s,
          won
            ? "The grant came with a pen chained to the envelope."
            : "The panel praised your margins and sent no money.",
        );
      },
    ];
    list.teach = [
      "Teach · team +12 · earn $600",
      15,
      () => {
        m.lessons++;
        m.team = clamp(m.team + 12);
        s.cash += 600;
        note(s, "You taught a class to spot a bad graph. They spotted yours.");
      },
    ];
    if (!m.due)
      list.tidy = [
        "Tidy the numbers · fake data · evidence +25",
        8,
        () => {
          m.evidence = clamp(m.evidence + 25);
          m.dirty = true;
          note(
            s,
            "You made up the last column. Another team asked for a copy.",
          );
        },
      ];
    if (!m.sealed && !m.due)
      list.deal = [
        "Sign a silence clause · funds +40",
        0,
        () => {
          m.sealed = true;
          m.funds = clamp(m.funds + 40);
          note(s, "The company bought the right to bury the answer.");
        },
      ];
    if (m.funds < 20 && s.cash >= 500)
      list.pay = [
        "Pay the rent yourself · funds +12 · $500",
        0,
        () => {
          s.cash -= 500;
          m.funds += 12;
          note(s, "Your name appeared on the list of private donors.");
        },
      ];
    if (!m.due && m.evidence >= 40)
      list.publish = [
        `Publish · ${m.dirty ? "will retract" : m.sealed ? "company owns results" : odds(m) + "% confirmed"} · 5 to 35 years`,
        10,
        () => {
          m.paper = s.age;
          m.due = s.age + 5 + Math.floor((roll(s, "delay") * 31) / 100);
          note(
            s,
            fields[m.field][2] +
              " That was your claim. Another lab agreed to check it.",
          );
        },
      ];
  }
  if (m.sealed || m.seen.trial === 1)
    list.tell = [
      "Blow the whistle · leave the lab",
      0,
      () => finish(s, "whistle"),
    ];
  if (m.due)
    list.stop = [
      "Retire while the paper is checked",
      0,
      () => {
        m.retired = true;
        note(s, "You left the lab a forwarding address.");
      },
    ];
  else list.stop = ["Leave research for good", 0, () => finish(s, stop(m))];
  return list;
}
export function labPlan(s: Life): Choice {
  const m = s.lab;
  const options: Record<string, string> = {};
  let text = "Pick one question. You can keep your day job.";
  if (!m) {
    for (const [k, [name, q]] of Object.entries(fields))
      options["lab:field:" + k] = name + " · " + q;
  } else if (m.end) text = labNotice(s)!;
  else if (m.retired)
    text = fields[m.field][2] + " Another lab is checking your claim.";
  else {
    const [, q, , boss, rival, tech, student] = fields[m.field];
    const next =
      m.last === s.age
        ? "More work next year."
        : m.funds < 6
          ? "Rent costs 3 funds each year. Miss it and the lab closes."
          : m.due
            ? "Other labs are checking your paper."
            : m.evidence < 40
              ? "Publish at 40 evidence."
              : "Your paper is ready.";
    text = `${q} Funds ${m.funds} · evidence ${m.evidence} · team ${m.team}. ${next}`;
    if (m.from === s.age && m.last === undefined)
      text += ` ${boss} supervises. ${tech} runs the bench. ${student} studies with you. ${rival} wants the same answer.`;
    if (m.due)
      text += m.dirty
        ? " A retraction is coming."
        : m.sealed
          ? " The company owns the findings."
          : ` Chance of confirmation now ${odds(m)}%.`;
    if (m.route === "fake")
      text += " Each year a check can end your career (8%).";
    if (!m.due && s.age - m.from >= 11)
      text += ` ${rival} has a 5% chance each year of publishing first.`;
    for (const [key, [label, n]] of Object.entries(jobs(s, m)))
      if (n <= s.energy)
        options["lab:" + key] = label + (n ? " · " + n + " energy" : "");
  }
  options["lab:close"] = "Back";
  return { title: "Science", text, options };
}
export function labAction(s: Life, id: string) {
  if (!canLab(s)) return false;
  const [, key, arg, f] = id.split(":");
  if (key === "event") {
    const m = s.lab;
    if (
      !m ||
      m.told === s.age ||
      Object.hasOwn(m.seen, arg) ||
      !Object.hasOwn(available(m), arg) ||
      !Object.hasOwn(scene(m, arg).options, id)
    )
      return false;
  } else if (key === "join") {
    if (
      s.lab ||
      !Object.hasOwn(fields, f) ||
      !Object.hasOwn(entry(s, f as Field).options, id)
    )
      return false;
  } else if (key === "back") {
    if (s.lab || id !== "lab:back") return false;
  } else if (!Object.hasOwn(labPlan(s).options, id)) return false;
  if (key === "close") return true;
  if (key === "back") s.choice = labPlan(s);
  else if (key === "field") s.choice = entry(s, arg as Field);
  else if (key === "join") {
    const route = arg as Lab["route"];
    const [, funds, evidence, team, price] = routes[route];
    s.cash -= price;
    s.energy -= cost;
    s.lab = {
      route,
      field: f as Field,
      from: s.age,
      funds,
      evidence,
      team,
      dirty: false,
      sealed: route === "firm",
      bold: false,
      lessons: 0,
      seen: {},
    };
    const boss = fields[s.lab.field][3];
    const beginnings = {
      shed: `You wrote from your shed. Professor ${boss} sent a lab key taped to a postcard.`,
      wash: `You washed glassware until ${boss} noticed your sums on the drying rack.`,
      fake: `${boss} admired the gold seal on your invented degree.`,
      firm: "You signed the silence clause. Even the waste bins had locks.",
      phd: `You began a doctorate under ${boss}. Your desk had a former student's shopping list in it.`,
    };
    note(s, beginnings[route] + " " + fields[s.lab.field][1]);
  } else if (key === "event") answer(s, arg, f === "0" ? 0 : 1);
  else {
    const m = s.lab!;
    const job = jobs(s, m)[key];
    if (!job || job[1] > s.energy) return false;
    const before = m.evidence;
    s.energy -= job[1];
    job[2]();
    m.last = s.age;
    if (
      before < 20 &&
      m.evidence >= 20 &&
      !m.dirty &&
      !s.log.some((e) => e.text === firstFind[m.field])
    )
      note(s, firstFind[m.field]);
  }
  return true;
}
