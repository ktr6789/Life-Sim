import type { Life } from "../life";
import { closeSold, estateLines } from "./estate";
import {
  add,
  begin,
  bent,
  chance,
  deed,
  did,
  elsewhere,
  floor,
  forged,
  fortune,
  later,
  liquid,
  mixed,
  note,
  quietly,
  raise,
  roles,
  runningCost,
  thingIds,
  thingName,
  things,
  threshold,
  touchKids,
  touchPeer,
} from "./state";
import { clamp, money } from "../relationships/shared";
import { inside } from "../crime/state";
import { vary } from "../wording";
import { rescuer } from "./plan";

const step = (n: number) => Math.max(0, Math.round(n / 1000) * 1000);
// Runs once each birthday, after everybody else has been paid.
export function richYear(s: Life, worth: number) {
  if (s.age < 18 || s.age >= s.end) return;
  if (!s.rich) {
    if (!mixed(s) || elsewhere(s) || fortune(s, worth) < threshold) return;
    begin(s, worth);
    note(
      s,
      "You’re rich. Nobody rang a bell. You looked at the number, and it had a comma in a place where you’d never had one.",
      5,
    );
    return;
  }
  const r = s.rich;
  if (r.end) return;
  if (r.way) r.ways[r.way] = (r.ways[r.way] ?? 0) + 1;
  const { friend } = s.people;
  add(r, "shine", { showoff: 6, recluse: -8 }[r.way as string] ?? -2);
  add(r, "pull", r.way === "fixer" ? 5 : -2);
  add(r, "dirt", r.way === "fixer" ? 4 : -1);
  add(r, "grudge", -1);
  if (r.way === "hoarder" || r.way === "recluse")
    friend.trust = clamp(friend.trust - 2);
  if (r.way === "recluse") touchPeer(s, -1);
  if (r.kids === "spoil") touchKids(s, 2);
  if (r.kids === "none") touchKids(s, -2);
  if (r.town) r.town.faith = clamp(r.town.faith - 2);
  if (r.fund) r.fund.good = clamp(r.fund.good + 2);

  for (const id of thingIds) {
    const o = r.own[id];
    if (!o) continue;
    o.wear = clamp(
      o.wear +
        (r.posts.rooke ? 3 : 6) +
        (r.way === "hoarder" ? 3 : 0) +
        (elsewhere(s) ? 3 : 0),
    );
    if (id === "art") {
      if (!(o.known && forged(s)))
        o.value = step(o.value * (0.93 + chance(s, "art") * 0.16));
    } else o.value = step(o.value * (1 + things[id].drift));
    if (o.wear >= 75 && chance(s, "break:" + id) < 0.3) {
      o.value = step(o.value * 0.8);
      o.wear = 60;
      note(
        s,
        {
          house: `Part of ${thingName(s, id)} fell into another part.`,
          island: "The jetty’s gone. You’ve got a photograph of it, going.",
          yacht: `${thingName(s, id)[0].toUpperCase() + thingName(s, id).slice(1)} sprang a leak at a dinner. People thought that it was a feature.`,
          plane:
            "The door came off the plane. It was on the ground, and so was the door.",
          art: "There’s mould on the paintings. The heron’s arrived, in a way.",
          paper:
            "The Sentinel printed Tuesday’s paper on Wednesday, twice. Nobody rang.",
        }[id],
        -4,
      );
    }
  }
  const t = r.posts.tollemache;
  if (t && bent(s) && !did(r, "caught")) {
    const cut = Math.min(
      90000,
      Math.round((liquid(s) * (elsewhere(s) ? 0.04 : 0.02)) / 100) * 100,
      Math.max(0, s.cash),
    );
    s.cash -= cut;
    t.taken += cut;
  }
  const bills = runningCost(r);
  raise(s, bills);
  if (s.cash >= bills) {
    s.cash -= bills;
    if (bills >= 50000 && quietly(s, "being you", 6))
      note(
        s,
        vary(s, [
          `It cost ${money(bills)} this year just being you.`,
          `You spent ${money(bills)} on being you. You couldn’t say where it went. Somebody could.`,
        ]),
      );
  } else {
    // The last of it. Everybody who was paid to be here goes home.
    if (s.cash > 0) s.cash = 0;
    const staffed = roles.filter((id) => r.posts[id]);
    for (const id of staffed) {
      if (r.posts[id]!.trust >= 60) deed(s, "kept:" + id);
      delete r.posts[id];
    }
    delete r.way;
    if (r.kids === "spoil") delete r.kids;
    if (r.town) {
      delete r.town;
      deed(s, "closed");
      if (mixed(s)) later(s, "empty", 14);
    }
    if (staffed.length)
      note(
        s,
        "You couldn’t pay them. You told them all together, in the kitchen, and nobody said anything. Somebody finished the washing-up.",
        -12,
      );
    else if (bills)
      note(
        s,
        "The money for being you ran out in the autumn. You stopped being you, more or less, by the winter.",
        -6,
      );
  }
  if (r.grudge >= 70 && !did(r, "spoke") && chance(s, "strake") < 0.25) {
    const cost = Math.min(80000, Math.max(0, Math.floor(s.cash / 10)));
    s.cash -= cost;
    note(
      s,
      vary(s, [
        `Hespera Strake bought the firm that does your gutters, and closed it. It cost you ${money(cost)}. She sent a leaf.`,
        `Hespera Strake outbid you for something that you needed. It cost you ${money(cost)} to get another. Hers is on her drive, in a bow.`,
        `Hespera Strake hired your cook, for one day, to find out what you eat. Then she bought all of it. It cost you ${money(cost)}, and a very odd month.`,
      ]),
      -3,
    );
    add(r, "grudge", -12);
  }
  if (mixed(s)) {
    if (
      r.shore &&
      !r.due.some((d) => d.key === "leak") &&
      chance(s, "leak") < 0.05
    )
      later(s, "leak", 0);
    if (r.dirt >= 100) later(s, "inquiry", 0);
  }
  if (inside(s) && s.crime!.inside!.from >= s.age - 1 && r.posts.rooke)
    note(
      s,
      "Hildegard Rooke sends you the accounts every month, in prison, with the spoons listed. She’s never asked what you did.",
    );
  const total = fortune(s, worth) - bills;
  r.peak = Math.max(r.peak, Math.round(total));
  if (!r.fell && total < floor) {
    r.fell = s.age;
    note(
      s,
      `You aren’t rich any more. There wasn’t a day that it happened. ${r.peak >= 10000000 ? "It takes real work to lose that much." : "It went the way a bath does. Slowly, and then with a noise."}`,
      -10,
    );
    if (mixed(s)) {
      const kept =
        roles.some((id) => did(r, "kept:" + id)) ||
        roles.some((id) => (r.posts[id]?.trust ?? 0) >= 60) ||
        r.deeds.filter((d) => d.key === "paid").length >= 2;
      later(s, "fell1", 0);
      if (kept) rescuer(s);
      later(s, kept ? "rescue" : "cutoff", 2);
      if (did(r, "forced:house")) later(s, "openday", 4);
    }
  } else if (r.fell && total >= threshold) {
    delete r.fell;
    deed(s, "back");
    if (mixed(s)) later(s, "back", 0);
  }
}
export { closeSold, estateLines };
