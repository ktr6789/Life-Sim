import { communal } from "../belief/state";
import { away, inside } from "../crime/state";
import type { Life } from "../life";
import { careWindow } from "../relationships/parentCare";
import {
  city,
  clamp,
  familyParents,
  money,
  parentLabel,
} from "../relationships/shared";
import { serving } from "../politics/state";
import { retirementAge } from "../retirementWork";
import { yearRoll } from "../storyMix";
import { joys } from "./events";
import {
  atHome,
  backer,
  cheer,
  closeSide,
  content,
  earner,
  gain,
  homeJob,
  homePension,
  leaveHome,
  minors,
  note,
  partnerPay,
  shift,
  shopSize,
  sidelines,
  sideIncome,
  syncPartner,
} from "./state";

const drift = (now: number, to: number) => (to - now) * 0.25;

export function homeYear(s: Life) {
  const h = s.homeLife;
  if (!h) return;
  if (s.job === homeJob && h.since === undefined && !serving(s))
    h.since = s.age;
  if (!atHome(s) || communal(s)) leaveHome(s);
  syncPartner(s);
  if (h.saving && !earner(s)) delete h.saving;
  if (s.age >= s.end) {
    if (h.tin) {
      note(
        s,
        `They found ${money(h.tin)} behind the lentils. Nobody was surprised except by the amount.`,
      );
      s.cash += h.tin;
      h.tin = 0;
    }
    return;
  }
  if (!atHome(s)) {
    partnerBack(s);
    return;
  }
  if (away(s)) {
    if (h.side)
      closeSide(s, inside(s) ? "you were in prison" : "you were on the run");
    h.post = 0;
    shift(h, { house: drift(h.house, 10), standing: -10 });
    if (s.age <= retirementAge) h.gap++;
    return;
  }
  if (h.place !== city(s)) {
    h.place = city(s);
    h.post = 0;
    h.heat = 0;
    h.standing = Math.floor(h.standing / 4);
    if (h.side && h.side.size > 1) {
      if (h.side.size === shopSize)
        closeSide(s, "the customers were in the other city");
      else h.side.size = 1;
    }
    note(
      s,
      "Nobody in the new street knows you yet. You introduced yourself to a cat.",
    );
  }
  partnerBack(s);
  h.earned += 12 * sideIncome(s);
  if (h.saving) h.tin += 1200;
  if (s.age <= retirementAge && !h.cover && h.side?.size !== shopSize) h.gap++;
  if (h.family) {
    const id = backer(s);
    if (id) s.people[id].trust = clamp(s.people[id].trust - 2);
    if (!backer(s)) {
      delete h.family;
      note(s, "The money from your family stopped this year.");
    }
  }
  spendYear(s);
  careYear(s);
  shopYear(s);
  if (yearRoll(s, "hearth:joy") < 0.28) {
    const lines = joys(s);
    const open = lines
      .map((text, i) => ({ text, key: "joy:" + i }))
      .filter((x) => x.text && !h.seen.includes(x.key));
    if (open.length) {
      const x = open[Math.floor(yearRoll(s, "hearth:which") * open.length)];
      h.seen.push(x.key);
      cheer(s, 6);
      note(s, x.text);
    }
  }
  if (s.age >= 68 && h.standing >= 65 && !h.seen.includes("bench")) {
    h.seen.push("bench");
    cheer(s, 10);
    note(
      s,
      `They put up a sign at the end of the street. It says “${s.name}’s Corner”. You’ve asked them to fix the apostrophe, and they pointed out that it’s right.`,
    );
  }
}
function partnerBack(s: Life) {
  const h = s.homeLife!;
  const out = h.them?.out;
  if (out === undefined || s.age <= out || !earner(s)) return;
  if (s.age < out + 3 && yearRoll(s, "hearth:hired") >= 0.6) return;
  delete h.them!.out;
  if (atHome(s) && h.benefit) delete h.benefit;
  if (s.age < retirementAge)
    note(
      s,
      `${h.them!.name} found work again and earns ${money(partnerPay(s))} a month. ${atHome(s) ? "You got the kitchen back." : "You came home on the first night and nobody had cooked. You ate toast and felt rich."}`,
    );
}
function spendYear(s: Life) {
  const h = s.homeLife!;
  const kids = minors(s);
  if (h.focus === "kids" && !kids.length) {
    h.focus = "house";
    note(
      s,
      "The children don’t need your whole day any more. The house got it instead.",
    );
  }
  if (h.focus === "side" && !h.side) h.focus = "house";
  const f = h.focus;
  const was = h.house;
  const target =
    (f === "house" ? 84 : f === "rest" ? 8 : f === "side" ? 40 : 52) +
    Math.floor(h.skills.run / 6) -
    kids.length * 4;
  shift(h, {
    house: drift(h.house, clamp(target)),
    standing: drift(
      h.standing,
      f === "street" ? 90 : f === "rest" ? 10 : 25 + h.post * 15,
    ),
    heat: -4 + (h.post === 3 ? 3 : 0),
  });
  gain(h, "cook", f === "house" ? 5 : 2);
  gain(h, "run", f === "street" || f === "kids" ? 4 : 1);
  if (f === "house") gain(h, "mend", 5);
  if (f === "garden") {
    gain(h, "grow", 9);
    content(s, 3);
  }
  if (f === "side") gain(h, sidelines[h.side!.kind].skill, 8);
  if (f === "self") {
    s.fitness = clamp(s.fitness + 2);
    s.skill = clamp(s.skill + 2);
    content(s, 4);
  }
  if (f === "rest") content(s, 2);
  if (f === "street") content(s, 2);
  if (f === "kids") {
    content(s, 3);
    for (const c of kids) {
      const age = c.age - 1;
      if (age < 0 || s.used.includes(c.id)) continue;
      // Shapes the path they choose at 18, like an afternoon together does.
      const way = (s.seed + (c.id === "second" ? 1 : 0)) % 2;
      s.memories.push(`${c.id}:${way ? "stories" : "build"}:${age}`);
    }
  }
  if (h.house >= 70) content(s, 2);
  if (h.house < 20) content(s, -3);
  if (h.terms === "grudging") content(s, -3);
  const lodging = s.missing !== undefined && s.home === "Temporary room";
  if (was < 75 && h.house >= 75 && lodging)
    note(
      s,
      "The room is right. It’s only got one shelf, and you’ve done the shelf.",
    );
  else if (was < 75 && h.house >= 75)
    note(
      s,
      "The house is right. Everything has a place, and people who come for ten minutes stay for supper.",
    );
  if (was >= 25 && h.house < 25)
    note(
      s,
      "The house has started to slide. You washed a fork to eat with and put it back in the pile.",
    );
}
// Being at home means you’re the one who takes a parent to appointments.
function careYear(s: Life) {
  for (const id of familyParents(s)) {
    const parent = s.people[id];
    const left = parent.lostAt - s.age;
    const key = `${id}:care:${s.age - 1}`;
    if (
      left < 0 ||
      left >= careWindow ||
      (s.lineage && id === "mum") ||
      s.used.includes(id + ":arrange") ||
      s.memories.includes(key)
    )
      continue;
    s.memories.push(key);
    parent.closeness = clamp(parent.closeness + 5);
    if (left === careWindow - 1)
      note(
        s,
        `You were free on weekdays, so you did the appointments with ${s.lineage ? parent.name : parentLabel(s, id)}. You both pretended it was for the café.`,
      );
  }
}
function shopYear(s: Life) {
  if (s.homeLife!.side?.size !== shopSize) return;
  const luck = yearRoll(s, "hearth:shop");
  if (luck < 0.12) {
    s.cash -= 6000;
    cheer(s, -5);
    note(
      s,
      "A bad year at the shop. The road was dug up from May to October and it cost you $6,000.",
    );
  } else if (luck > 0.88) {
    s.cash += 5000;
    cheer(s, 4);
    note(
      s,
      "A good year at the shop. A magazine called it “hidden” and then everyone found it. You cleared an extra $5,000.",
    );
  }
}
// What reaching retirement age sounds like to someone who never had a boss.
export function homeRetirement(s: Life) {
  if (!atHome(s)) return null;
  return `You turned 65. The pension office says you’ve retired. Nobody has told the washing. You’ll get ${money(homePension(s))} a month.`;
}
