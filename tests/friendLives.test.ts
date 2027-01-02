import { describe, expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { dead, feuds, pals, room } from "../src/friends/state";
import { mixStories } from "../src/storyMix";

function mixed(seed: number, rest: Partial<Life> = {}) {
  const s = act(start(seed, "Jo", 18), "food");
  Object.assign(s, { age: 19, used: [], energy: 85, mood: 60, choice: null });
  return mixStories(Object.assign(s, rest));
}
type Outcome = {
  scenes: number;
  years: number;
  met: number;
  now: number;
  bond: number;
  lone: number;
  feuds: number;
  rows: number;
  deaths: number;
  keys: string[];
};
// Plays one life from 19, seeing people about as often as that sort of friend would.
const effort: Record<string, number> = {
  loyal: 0.7,
  fun: 0.6,
  organiser: 0.6,
  rescuer: 0.6,
  user: 0.4,
  gossip: 0.5,
  vanisher: 0.1,
  loner: 0.05,
  quiet: 0,
};
function live(seed: number, way: string, until = 65): Outcome {
  let s = mixed(seed, { end: 92, cash: 8000, job: "Clerk", pay: 5200 });
  let n = seed * 7919 + way.length;
  const roll = () => {
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    return n / 4294967296;
  };
  const keys: string[] = [];
  const reply = (count = false) => {
    for (let i = 0; i < 6 && s.choice; i++) {
      const ids = Object.keys(s.choice.options);
      if (count && ids[0].startsWith("mate:ev:"))
        keys.push(ids[0].split(":")[2]);
      const next = act(s, ids[Math.floor(roll() * ids.length)]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s = { ...s, choice: null };
  };
  // The menu has its own tests, so these go straight to the button.
  const press = (id: string) => {
    const open = { title: "", text: "", options: { [id]: "" } };
    s = act({ ...s, choice: open }, id);
    reply();
  };
  if (way !== "quiet") press("mate:do:way-" + way);
  let lone = 0;
  while (s.age < until) {
    s.cash = Math.max(s.cash, 2000);
    if (roll() < effort[way] && s.energy >= 20 && room(s))
      press("mate:do:meet");
    for (const m of pals(s))
      if (roll() < effort[way] / 2 && s.energy >= 15)
        press("mate:do:see-" + m.id);
    const was = s.age;
    s = act({ ...s, choice: null }, "age");
    if (s.age === was && !s.choice) break;
    reply(true);
    lone += s.friends?.lone ?? 30;
  }
  const f = s.friends;
  const all = pals(s);
  return {
    scenes: keys.length,
    years: s.age - 19,
    met: (f?.mates.length ?? 1) - 1,
    now: all.length,
    bond: all.reduce((sum, m) => sum + m.bond, 0),
    lone: lone / (s.age - 19),
    feuds: feuds(s).length,
    rows: f?.mates.filter((m) => /row|foe/.test(m.gone?.how ?? "")).length ?? 0,
    deaths: dead(s).length,
    keys,
  };
}

const lives = 24;
const played: Record<string, Outcome[]> = {};
const mean = (way: string, of: (o: Outcome) => number) =>
  played[way].reduce((sum, o) => sum + of(o), 0) / lives;

describe("how friendships turn out", () => {
  // 24 lives lived nine ways is 216 lives.
  it.each(Object.keys(effort))(
    "plays lives as a friend who is %s",
    { timeout: 60000 },
    (way) => {
      played[way] = Array.from({ length: lives }, (_, n) => live(n + 1, way));
      const pace = mean(way, (o) => o.scenes / o.years);
      expect(pace).toBeGreaterThan(way === "quiet" ? 0.065 : 0.2);
      expect(pace).toBeLessThan(way === "quiet" ? 0.3 : 0.7);
      const orders = new Set(played[way].map((o) => o.keys.slice(0, 5).join()));
      expect(orders.size).toBeGreaterThan(20);
    },
  );

  it("makes each kind of friend a different life", () => {
    const now = (way: string) => mean(way, (o) => o.now);
    expect(now("loyal")).toBeGreaterThan(1.5 * now("user"));
    expect(now("organiser")).toBeGreaterThan(3 * now("vanisher"));
    expect(mean("user", (o) => o.rows)).toBeGreaterThan(
      2 * mean("loyal", (o) => o.rows),
    );
    expect(mean("vanisher", (o) => o.lone)).toBeGreaterThan(
      mean("loner", (o) => o.lone) + 15,
    );
    expect(mean("loyal", (o) => o.lone)).toBeLessThan(
      mean("quiet", (o) => o.lone),
    );
    const all = Object.values(played).flat();
    expect(all.filter((o) => o.feuds > 0).length).toBeGreaterThan(80);
    expect(all.filter((o) => o.deaths > 0).length).toBeGreaterThan(40);
    expect(new Set(all.flatMap((o) => o.keys)).size).toBeGreaterThan(60);
  });
});
