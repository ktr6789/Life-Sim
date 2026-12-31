import type { Choice, Life } from "../life";
import { elsewhere } from "../land/state";
import { atSea } from "../sea/state";
import { offWorld, whereabouts } from "../orbit/state";
import { begin, remember, inside } from "../crime/state";
import { arrest } from "../crime/law";
import { money, spendEnergy } from "../relationships/shared";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import { cases, ids, type CaseId } from "./cases";
import {
  note,
  finish,
  right,
  solved,
  tram,
  type Eye,
  type File,
  type Method,
  type End,
} from "./state";
import { reply } from "./events";
export { eyeBirthday } from "./events";
export type { Eye } from "./state";
export const canEye = (s: Life) =>
  s.age >= 18 && s.age < s.end && !elsewhere(s) && !s.eye?.end;
const exPolice = (s: Life) =>
  (s.service?.branch === "police" && !!s.service.left) ||
  s.service?.past.some((p) => p.branch === "police");
function link(s: Life, id: CaseId) {
  if (id === "cargo" && s.sea)
    return " You still know somebody on the wharf. The tide book costs no energy.";
  if (id === "votes" && (inOffice(s) || seated(s)))
    return " A reporter wants to know why an elected politician is counting the votes.";
  if (id === "lover" && s.lovers?.affair && s.dating && !s.lovers.open)
    return (
      " You recognise the waiter. He’s served you and " +
      s.lovers.affair.name +
      ". Asking him adds 15 to your own risk."
    );
  if (id === "lover") {
    const married = s.loveLife?.deeds.find(
      (d) => d.key === "other" || d.key === "told the spouse",
    );
    if (married?.name)
      return (
        " You remember " +
        married.name +
        " and the pale strip of skin where a wedding ring should have been."
      );
  }
  if (id === "glass" && s.con?.on)
    return " You make a living out of a lie yourself. You know what it costs to keep one going.";
  return "";
}
const fee = (q: Eye, id: CaseId) =>
  Math.round(
    (id === "cold" ? 12000 : id === "murder" ? 8000 : 1200 + solved(q) * 400) *
      (q.partner === "in" ? 0.5 : 1),
  );
const notebook = (id: CaseId, leads: number[]) =>
  leads
    .map((i) => {
      const [, text, source] = cases[id].leads[i];
      return " · " + source + " — " + text;
    })
    .join("");
const cost = (s: Life, f: File, i: number) =>
  f.id === "cargo" && s.sea && i === 2 ? 0 : s.eye!.contact && i === 1 ? 4 : 10;
function desk(s: Life, q: Eye, options: Record<string, string>) {
  let text =
    (q.partner === "in"
      ? "Dulcie has the desk. You’ve got the windowsill."
      : q.partner === "gone"
        ? "Dulcie’s name is still on the glass."
        : "The ceiling leaks into the in-tray.") +
    " " +
    solved(q) +
    " correct reports. You have three years per case. One lead a year alone, two with a partner.";
  if (q.partner === "solo" && !q.reports.some((r) => r.method === "sell"))
    options["eye:partner"] = "Take Dulcie on · split future fees";
  if (
    !q.contact &&
    q.review !== "refused" &&
    !q.reports.some((r) => r.method === "sell" || r.method === "plant")
  )
    options["eye:contact"] = "Meet Sergeant Fennick · cheaper second leads";
  if (!q.reports.some((r) => r.id === "cold")) {
    text +=
      " Cold file · " +
      cases.cold.client +
      notebook("cold", [0, 1, 2].slice(0, q.cold));
    if (q.cold < 3) {
      const age = q.from + 10 * q.cold;
      if (s.age < age) text += " Next release at " + age + ".";
      else if (s.energy >= 8)
        options["eye:archive"] = cases.cold.leads[q.cold][0] + " · 8 energy";
      else text += " You need 8 energy for the archive.";
    }
  }
  if (atSea(s)) text += " You’ve been at sea for most of this year.";
  else if (offWorld(s))
    text += ` You’ve been ${whereabouts(s)} for most of this year.`;
  else if (q.reports.at(-1)?.age === s.age)
    text += " Take another case next year.";
  else
    for (const id of ids) {
      if (q.reports.some((r) => r.id === id) || (id === "cold" && q.cold < 3))
        continue;
      if (id === "murder" && !q.contact && solved(q) < 3) {
        text += " For murder, meet Fennick or file three correct reports.";
        continue;
      }
      options["eye:take:" + id] =
        cases[id].title + " · your share " + money(fee(q, id));
    }
  if (q.partner === "in" && q.reports.length >= 2)
    options["eye:handed"] = "Hand the keys to Dulcie and leave";
  if (q.reports.length >= 3)
    options["eye:bought"] = "Sell out to Orpington · $18,000 and leave";
  if (solved(q) >= 6 && tram(q))
    options["eye:famous"] = "Go on tour with the tram case and leave";
  options["eye:retire"] = tram(q) ? "Retire" : "Retire with the tram file open";
  return text;
}
export function eyePlan(s: Life): Choice {
  const q = s.eye,
    f = q?.file,
    options: Record<string, string> = {};
  let text = "";
  if (!q) {
    text =
      "There’s a room above a locksmith’s. The previous tenant left you a desk and a case nobody wants. Pay as you go out of your fees. Keep your day job.";
    if (s.crime?.record.length)
      text +=
        " The locksmith remembers you from court. He asks which side you’re on now.";
    if (exPolice(s))
      text +=
        " Sergeant Fennick remembers you from the force. You can ring direct.";
    options["eye:open"] = "Put your name on the door";
  } else if (!f) text = desk(s, q, options);
  else {
    const c = cases[f.id];
    text =
      c.title +
      " · " +
      c.client +
      link(s, f.id) +
      " Your suspects are " +
      c.suspects.join(", ") +
      ". Last year to report at " +
      (f.from + 2) +
      "." +
      notebook(f.id, f.leads);
    if (f.pick < 0) {
      if (atSea(s)) text += " You’ve been at sea for most of this year.";
      else if (offWorld(s))
        text += ` You’ve been ${whereabouts(s)} for most of this year.`;
      else if (f.year !== s.age || f.count < (q.partner === "in" ? 2 : 1)) {
        c.leads.forEach(([label], i) => {
          if (f.leads.includes(i)) return;
          const effort = cost(s, f, i);
          if (s.energy >= effort)
            options["eye:lead:" + i] = label + " · " + effort + " energy";
          else text += " You need " + effort + " energy to follow this up.";
        });
      } else if (f.leads.length < 3) text += " More leads next year.";
      if (f.leads.length)
        c.suspects.forEach(
          (name, i) => (options["eye:name:" + i] = "Suspect " + name),
        );
      options["eye:drop"] = "Give the file to Orpington · no fee";
    } else {
      text +=
        " You suspect " +
        c.suspects[f.pick] +
        ". A false accusation costs $2,000. Two cost your licence. Orpington will pay extra for a signed statement, even a false one.";
      options["eye:report"] =
        (f.id === "glass"
          ? "Tell the client and the insurer · he could lose the shop"
          : "File your report") +
        " · " +
        money(fee(q, f.id)) +
        " if right";
      options["eye:hide"] = "Protect your suspect · say you found nothing";
      options["eye:sell"] =
        "Sell your notes to Orpington · $4,000, lose your contacts";
      options["eye:plant"] =
        "Plant evidence for Orpington · $9,000 · face a fraud charge and lose your licence";
      options["eye:back"] = "Think again";
    }
  }
  options["eye:close"] = "Close";
  return { title: "Private eye", text, options };
}
function closeFile(s: Life, method: Method) {
  const q = s.eye!,
    f = q.file!,
    c = cases[f.id],
    name = c.suspects[f.pick],
    pay = fee(q, f.id);
  const r = { id: f.id, age: s.age, pick: f.pick, method };
  q.reports.push(r);
  q.file = null;
  const title = c.title + " · ";
  if (method === "late")
    note(s, title + "Orpington took over. Your client stopped ringing.");
  if (method === "report") {
    if (right(r)) {
      s.cash += pay;
      note(
        s,
        title +
          "You named " +
          name +
          ". " +
          c.proof +
          " " +
          c.result +
          " You earned " +
          money(pay) +
          ".",
        5,
      );
    } else {
      s.cash -= 2000;
      note(
        s,
        title +
          "You named " +
          name +
          ". They lost work before the correction came out. You paid $2,000 in damages. It was " +
          c.suspects[c.answer] +
          ". " +
          c.proof,
        -6,
      );
      if (
        q.reports.filter((h) => h.method === "report" && !right(h)).length >= 2
      )
        finish(s, "struck");
    }
  }
  if (method === "hide")
    note(
      s,
      title +
        "You kept " +
        name +
        " out of it. " +
        (right(r)
          ? "You hid the right name. " + c.proof
          : "You covered for the wrong person. " + c.proof) +
        " Your client got a blank sheet.",
    );
  if (method === "sell" || method === "plant") {
    q.contact = false;
    if (q.partner === "in") {
      q.partner = "gone";
      note(s, "Dulcie took her name off the door and left you the rent book.");
    }
    if (method === "sell") {
      s.cash += 4000;
      note(
        s,
        title +
          "Orpington paid you $4,000. Your notes on " +
          name +
          " appeared in the evening paper.",
      );
    } else {
      s.cash += 9000;
      note(
        s,
        title +
          "Orpington paid you $9,000 to plant evidence against " +
          name +
          ". Fennick brought the original statement to court.",
      );
      finish(s, "struck");
      q.charged = true;
      remember(begin(s), "fraud", s.age);
      arrest(s, "fraud", 85);
    }
  }
}
export function reconcileEye(s: Life) {
  const q = s.eye!;
  if (s.crime?.case || s.crime?.run) return;
  q.charged = false;
  if (inside(s) && s.crime?.record.at(-1)?.kind === "fraud")
    finish(s, "prison");
}
export function eyeAction(s: Life, id: string) {
  if (id.startsWith("eye:event:")) return reply(s, id);
  if (!canEye(s) || !Object.hasOwn(eyePlan(s).options, id)) return false;
  const [, key, arg] = id.split(":");
  if (key === "close") return true;
  if (key === "open") {
    s.eye = {
      from: s.age,
      partner: "solo",
      contact: !!exPolice(s),
      cold: 0,
      file: null,
      reports: [],
      end: null,
      to: 0,
      charged: false,
      review: "none",
      later: "none",
      offer: "none",
    };
    note(
      s,
      "You opened a detective agency. The locksmith cut you two keys. One worked.",
    );
    return true;
  }
  const q = s.eye!,
    f = q.file!;
  switch (key) {
    case "partner":
      q.partner = "in";
      note(
        s,
        "Dulcie brought a second chair. She wants half, including on the easy ones.",
      );
      break;
    case "contact":
      q.contact = true;
      note(
        s,
        "Sergeant Fennick agreed to help with the second lead on each file. “If I see my name in print, that’s it.”",
      );
      break;
    case "archive":
      spendEnergy(s, 8);
      note(s, "The last tram · " + cases.cold.leads[q.cold++][1]);
      break;
    case "take": {
      const id = arg as CaseId;
      q.file = {
        id,
        from: s.age,
        year: s.age,
        count: 0,
        leads: id === "cold" ? [0, 1, 2] : [],
        pick: -1,
      };
      note(s, cases[id].title + " · " + cases[id].client + link(s, id));
      break;
    }
    case "lead": {
      const i = Number(arg);
      spendEnergy(s, cost(s, f, i));
      if (
        f.id === "lover" &&
        i === 0 &&
        s.lovers?.affair &&
        s.dating &&
        !s.lovers.open
      )
        s.lovers.risk = Math.min(100, s.lovers.risk + 15);
      if (f.year !== s.age) {
        f.year = s.age;
        f.count = 0;
      }
      f.count++;
      f.leads.push(i);
      note(
        s,
        cases[f.id].title +
          " · " +
          (f.count === 2 ? "Dulcie rang. " : "") +
          cases[f.id].leads[i][1],
      );
      break;
    }
    case "name":
    case "back":
      f.pick = key === "back" ? -1 : Number(arg);
      s.choice = eyePlan(s);
      break;
    case "drop":
      closeFile(s, "late");
      break;
    case "report":
    case "sell":
    case "plant":
    case "hide":
      closeFile(s, key);
      break;
    default: {
      const end =
        key === "retire" ? (tram(q) ? "retired" : "unsolved") : (key as End);
      if (end === "bought") s.cash += 18000;
      finish(s, end);
    }
  }
  return true;
}
export function eyeYear(s: Life) {
  const q = s.eye,
    f = q?.file;
  if (!q || !f || s.age <= f.from + 2) return;
  q.file = null;
  q.reports.push({ id: f.id, age: f.from + 2, method: "late", pick: -1 });
  note(
    s,
    cases[f.id].title + " · Your three years were up. Orpington got the file.",
    -2,
  );
}
