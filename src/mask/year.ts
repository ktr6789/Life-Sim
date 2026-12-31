import { clamp, money } from "../relationships/shared";
import type { Life } from "../life";
import { vary } from "../wording";
import { lie } from "./kinds";
import {
  add,
  available,
  disgrace,
  later,
  mixed,
  note,
  risk,
  take,
  wins,
} from "./state";

// Runs once each birthday, before the year’s used activities are cleared.
export function conYear(s: Life) {
  const c = s.con;
  if (!c || s.age >= s.end || !available(s)) return;
  if (c.sham) {
    s.cash += c.sham.pay;
    s.mood = clamp(s.mood + 2);
  }
  const on = c.on;
  if (!on) {
    c.close = Math.max(0, c.close - 8);
    c.gift = Math.max(20, c.gift - 1);
    return;
  }
  const out = wins(s, "out", risk(s));
  const quiet = s.used.includes("mask:do:quiet");
  c.chum.bond = add(c.chum.bond, -3);
  if (!on.step) return;
  const wage = Math.round(
    lie(on.kind).wage * [0, 0, 0.2, 0.5, 1][on.step] * (quiet ? 0 : 1),
  );
  if (wage > 0) take(s, wage);
  else s.cash += wage;
  on.fray = add(
    on.fray,
    quiet
      ? 0
      : 3 +
          // Nobody can keep it all straight for ever.
          Math.min(9, (s.age - on.from) / 2) +
          (on.mark.way === "sharp" ? 3 : 0) -
          c.gift / 40,
  );
  c.close = add(c.close, quiet ? 0 : on.step >= 2 ? 3 : -2);
  // Who it’s being done to is what it does to you.
  s.mood = clamp(
    s.mood +
      (on.kind === "double"
        ? 5
        : { loves: -3, alone: -4, deserves: 3, sharp: 1, copies: 1 }[
            on.mark.way
          ]),
  );
  if (on.kind === "double" && s.dating)
    s.people.peer.trust = add(s.people.peer.trust, -2);
  if (on.step >= 2 && !out)
    note(
      s,
      vary(s, [...lie(on.kind).lines]) +
        (wage > 0
          ? ` It brought in ${money(wage)}.`
          : wage < 0
            ? ` It cost you ${money(-wage)}.`
            : ""),
    );
  if (out) came(s);
}
function came(s: Life) {
  const c = s.con!;
  const on = c.on!;
  if (mixed(s)) {
    later(s, "exposed", 0);
    return;
  }
  // Without a story mix nobody turns up uninvited, so it’s only a bad week.
  const cost = Math.round(Math.min(Math.max(0, s.cash), on.taken * 0.3));
  s.cash -= cost;
  on.fray = add(on.fray, -30);
  on.step = Math.max(0, on.step - 1);
  disgrace(s, 0.5);
  note(
    s,
    `Somebody asked ${on.mark.name} a question about you, and it went round.${cost ? ` It cost you ${money(cost)} to put right.` : ""} You’ve gone back a step.`,
  );
}
