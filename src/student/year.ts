import { qualificationAge } from "../schoolResults";
import type { Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import { digs, kinds, topics } from "./people";
import {
  begin,
  chance,
  charge,
  course,
  deed,
  elsewhere,
  enter,
  finish,
  firstOdds,
  fullTime,
  later,
  mixed,
  note,
  shift,
  subjects,
  tie,
  wins,
  youngKids,
} from "./state";

export const doctorFee = 900;
export const patience = 12;

// Runs once each birthday, before the year’s used activities are cleared.
export function studentYear(s: Life) {
  const taught = s.used.includes("uni:studied");
  const full = fullTime(s);
  if (!s.student && !((taught || full) && mixed(s))) return;
  if (s.age >= s.end) return;
  if (elsewhere(s)) return;
  const st = enter(s);
  if ((taught || full) && st.on) live(s);
  settle(s, full);
  research(s);
}

// What a year of it costs, and what a year of being that sort of person does.
function live(s: Life) {
  const st = begin(s);
  st.term = s.age;
  st.years = Math.min(100, st.years + 1);
  // The first year began when the course did.
  if (st.on!.from === s.age && s.age > 18) st.on!.from = s.age - 1;
  if (st.digs !== "home" && youngKids(s)) st.digs = "home";
  const rent = digs[st.digs].cost;
  if (rent) {
    const borrowed = charge(s, rent);
    deed(s, "lived:" + st.digs);
    if (borrowed)
      note(
        s,
        `Your room cost ${money(rent)} this year, and ${money(borrowed)} of it went on the student loan.`,
      );
  }
  // Everybody is pulled back towards the middle.
  shift(st, { mark: (54 - st.mark) / 4 });
  const kind = st.kind;
  if (!kind) {
    shift(st, { trouble: -4 });
    return;
  }
  const { year, lines } = kinds[kind];
  st.kinds[kind] = Math.min(100, (st.kinds[kind] ?? 0) + 1);
  shift(st, year);
  s.mood = clamp(s.mood + (year.cheer ?? 0));
  s.skill = clamp(s.skill + (year.skill ?? 0));
  s.fitness = clamp(s.fitness + (year.shape ?? 0));
  s.energy = clamp(s.energy - (year.tire ?? 0));
  if (year.cash && year.cash > 0) s.cash += year.cash;
  else if (year.cash) charge(s, -year.cash);
  if (year.house)
    for (const r of ["mate", "other"] as const) tie(s, r, year.house);
  if (year.rival) tie(s, "rival", year.rival);
  note(s, vary(s, [...lines]));
  if (
    st.on &&
    (st.trouble >= 70 || (kind === "cheat" && chance(s, "caught") < 0.18))
  )
    caught(s);
}
// Without a story mix nobody calls uninvited, so the office just writes.
function caught(s: Life) {
  if (mixed(s)) {
    later(s, "hearing", 0);
    return;
  }
  shift(begin(s), { mark: -15, trouble: -50 });
  note(
    s,
    "The office wrote to you about three of your essays. You’ve been given nought for them, and a leaflet.",
  );
}

// Notices however the course ended: finished, abandoned, or left behind for something else.
function settle(s: Life, full: boolean) {
  const st = begin(s);
  const on = st.on;
  if (!on) return;
  const done =
    on.track === "tech"
      ? full && s.age === qualificationAge(s)
      : s.memories.includes("degree:" + on.track);
  if (!done) {
    if (course(s)) return;
    finish(s, "dropped");
    deed(s, "dropped", subjects[on.track]);
    return;
  }
  const how = wins(s, "class", firstOdds(st))
    ? "first"
    : st.mark < 34
      ? "third"
      : "second";
  finish(s, how);
  deed(s, how, subjects[on.track]);
  s.skill = clamp(s.skill + (how === "first" ? 8 : how === "second" ? 3 : 0));
  s.mood = clamp(s.mood + (how === "first" ? 8 : how === "second" ? 2 : -4));
  note(
    s,
    how === "first"
      ? `The results went up on a board. You got a first in ${subjects[on.track]}. You read across from your name four times, with a finger.`
      : how === "second"
        ? `The results went up on a board. You got a second in ${subjects[on.track]}, like nearly everybody, which is what it’s for.`
        : `The results went up on a board. You got a third in ${subjects[on.track]}. Somebody patted you, and it was the caretaker.`,
  );
}

function research(s: Life) {
  const st = begin(s);
  const doc = st.doc;
  if (!doc) return;
  charge(s, doctorFee);
  s.energy = clamp(s.energy - 15);
  s.mood = clamp(s.mood - 3);
  doc.doubt = clamp(doc.doubt + (s.used.includes("quad:do:write") ? 2 : 9));
  if (s.age - doc.from >= patience) {
    deed(s, "gave up doctorate", topics[doc.topic]);
    delete st.doc;
    note(
      s,
      `They’ve closed your file on ${topics[doc.topic]}. It had been ${patience} years. You were allowed to keep the title page.`,
    );
  }
}
