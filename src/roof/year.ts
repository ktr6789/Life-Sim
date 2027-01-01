import type { Life } from "../life";
import { clamp, currentHousing, spendEnergy } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import {
  available,
  leave,
  locals,
  note,
  people,
  record,
  reconcileRoof,
  squat,
  ways,
} from "./state";
import { displace, letting } from "./projects";

export function roofYear(s: Life) {
  const r = s.roof;
  if (!r) return;
  reconcileRoof(s);
  if (!available(s)) return;
  if (r.way) {
    const [, , cheer, good, heat, tired] = ways[r.way];
    r.years[r.way] = (r.years[r.way] ?? 0) + 1;
    r.good = clamp(r.good + good);
    r.heat = clamp(r.heat + heat);
    s.mood = clamp(s.mood + cheer);
    if (tired < 0) s.energy = clamp(s.energy - tired);
    else spendEnergy(s, tired);
    if (r.way === "hoard") s.fitness = clamp(s.fitness - 2);
    if (r.way === "clean") s.fitness = clamp(s.fitness + 1);
    if (r.way === "open")
      s.people.friend.trust = clamp(s.people.friend.trust + 2);
    if (r.way === "quiet")
      s.people.friend.trust = clamp(s.people.friend.trust - 2);
    if (currentHousing(s) === "together")
      s.people.peer.trust = clamp(s.people.peer.trust + good);
  } else r.heat = clamp(r.heat - 4);
  if (r.won.includes("chair")) r.good = clamp(r.good + 4);
  if (r.won.includes("works")) s.mood = clamp(s.mood + 3);
  const m = r.mate;
  if (m) {
    const name = people[m.id][0];
    m.bond = clamp(
      m.bond +
        (r.way === "party" || r.way === "hoard"
          ? -9
          : r.way === "open"
            ? 4
            : -1),
    );
    if (m.bond < 15 || yearRoll(s, "roof:exit") < 0.06) {
      note(
        s,
        name +
          (m.bond < 15
            ? " can’t stand another year with you."
            : " got a place with a bath."),
        -2,
      );
      leave(s);
    } else if (yearRoll(s, "roof:debt") < 0.3 && m.debt < 1800) {
      m.debt += 300;
      s.cash -= 300;
      note(
        s,
        name +
          " came up $300 short. You covered it. Total owing $" +
          m.debt +
          ".",
        -1,
      );
    } else if (m.debt && m.bond >= 60) {
      m.debt -= 300;
      s.cash += 300;
      note(s, name + " put $300 under your door.", 2);
    }
  }
  if (r.won.includes("slum")) {
    const u = letting(s);
    if (u) {
      u.wear++;
      u.term--;
      s.cash += 900;
      note(
        s,
        "You pocketed $900 meant for repairs at " +
          u.place +
          " studio " +
          u.id +
          ".",
      );
      if (!u.term) {
        note(s, u.tenant + " left early. The letting is vacant.");
        u.tenant = "";
      }
      if (yearRoll(s, "roof:fine") < 0.27) {
        s.cash -= 4500;
        record(s, "fine");
        note(
          s,
          "An inspector put a finger through the kitchen wall. The fine was $4,500.",
          -4,
        );
      }
    }
  }
  if (s.home === squat && yearRoll(s, "roof:clear") < 0.24) {
    note(
      s,
      "The printworks is going to be luxury flats. You watched your shelf go into a skip and took a temporary room.",
      -7,
    );
    displace(s);
  } else if (
    currentHousing(s) === "studio" &&
    r.heat >= 60 &&
    yearRoll(s, "roof:notice") < r.heat / 100
  ) {
    note(
      s,
      locals(s).agent +
        " brought a folder of complaints to the hearing. You came out with a week to pack and a temporary room.",
      -8,
    );
    displace(s);
  }
}
