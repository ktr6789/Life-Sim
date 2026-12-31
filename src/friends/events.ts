import { quietYear } from "../storyMix";
import type { Pass } from "../turns";
import type { Choice, Life } from "../life";
import { away, inside } from "../crime/state";
import { inCare } from "../lateLife/state";
import { money } from "../relationships/shared";
import { foeStories } from "./foes";
import { groupStories } from "./group";
import { lifeStories } from "./lives";
import { meetStories } from "./meet";
import type { Way } from "./people";
import {
  arises,
  begin,
  chance,
  closest,
  foe,
  mate,
  mateAge,
  mixed,
  near,
  note,
  old,
  percent,
  short,
  so,
  wins,
  type Changes,
  type Foe,
  type Mate,
} from "./state";
import { tieStories } from "./ties";
import { togetherStories } from "./together";
import { wayStories } from "./ways";

type Text = string | (() => string);
// What you pay up front is on the button, and an answer you can’t afford is hidden.
export type Stake = { cost?: number; tire?: number };
export type Answer = {
  // A null label hides an answer that isn’t possible in this life.
  label: string | null;
  stake: Stake;
  odds?: number;
  good: [Changes, Text];
  bad?: [Changes, Text];
};
export const a = (
  label: string | null,
  change: Changes & Stake,
  text: Text,
): Answer => {
  const { cost, tire, ...rest } = change;
  return { label, stake: { cost, tire }, good: [rest, text] };
};
export const bet = (
  label: string | null,
  odds: number,
  stake: Stake,
  good: [Changes, Text],
  bad: [Changes, Text],
): Answer => ({ label, stake, odds: percent(odds), good, bad });

// Everyone a scene can be about. Scenes only read what they ask for.
export type Cast = {
  m: Mate;
  n: string;
  // Somebody else in the circle. Your school friend, when there’s nobody else.
  o: Mate;
  on: string;
  e: Foe;
  en: string;
};
export type Scene = {
  title: string;
  text: string;
  answers: Record<string, Answer>;
};
export type Place = "home" | "inside" | "adrift" | "care";
export type Story = {
  // Forced scenes only appear when something puts them in the due list.
  forced?: boolean;
  // Follows from something already under way, so it never waits for a turn.
  soon?: boolean;
  places?: Place[];
  // Your age when it can happen.
  ages?: [number, number];
  // Which friend it can be about. Leave it out for scenes about you or the group.
  who?: (s: Life, m: Mate) => boolean;
  // Where to look for them. Friends who could come round tonight, unless it says otherwise.
  pool?: (s: Life) => Mate[];
  foe?: boolean;
  // The kinds of friend it suits.
  style?: Way[];
  // The share of lives that include it, then the chance each eligible year.
  odds?: number;
  yearly?: number;
  when?: (s: Life) => boolean;
  scene: (s: Life, x: Cast) => Scene;
};
const stories = (): Record<string, Story> => ({
  ...meetStories,
  ...groupStories,
  ...togetherStories,
  ...lifeStories,
  ...wayStories,
  ...tieStories,
  ...foeStories,
});
export const storyKeys = () => Object.keys(stories());
export const storyOf = (key: string): Story | undefined =>
  Object.hasOwn(stories(), key) ? stories()[key] : undefined;

function cast(s: Life, id?: string): Cast {
  const m = (id && mate(s, id)) || old(s);
  const e = foe(s) ?? s.friends!.foes.at(-1);
  const o = closest(s, m) ?? old(s);
  return {
    m,
    n: m.name,
    o,
    on: o.name,
    e: e!,
    en: e ? short(e) : "",
  };
}
const placed = (s: Life): Place =>
  inside(s) ? "inside" : s.dropout ? "adrift" : inCare(s) ? "care" : "home";
const subjects = (s: Life, x: Story) =>
  x.who ? (x.pool ?? near)(s).filter((m) => x.who!(s, m)) : [];
export function fits(s: Life, x: Story) {
  return (
    (x.places ?? ["home"]).includes(placed(s)) &&
    (!x.ages || (s.age >= x.ages[0] && s.age <= x.ages[1])) &&
    (!x.foe || !!foe(s)) &&
    (!x.when || x.when(s)) &&
    (!x.who || subjects(s, x).length > 0)
  );
}
export function subject(s: Life, key: string, x: Story) {
  const all = subjects(s, x);
  return all[Math.floor(chance(s, "who:" + key) * all.length)]?.id;
}
function label(s: Life, x: Answer) {
  if (x.label === null) return null;
  const { cost, tire } = x.stake;
  if ((cost ?? 0) > Math.max(0, s.cash) || (tire ?? 0) > s.energy) return null;
  return [
    x.label,
    x.odds === undefined ? "" : x.odds + "%",
    cost ? money(cost) : "",
    tire ? tire + " energy" : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
export function present(s: Life, key: string, id?: string): Choice | null {
  const x = storyOf(key);
  if (!x) return null;
  begin(s);
  const { title, text, answers } = x.scene(s, cast(s, id));
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([reply, it]) => {
        const words = label(s, it);
        return words === null
          ? []
          : [[`mate:ev:${key}:${id ?? "-"}:${reply}`, words]];
      }),
    ),
  };
}
export function answer(s: Life, key: string, who: string, reply: string) {
  const x = storyOf(key);
  if (!x || !s.friends || (who !== "-" && !mate(s, who))) return false;
  const id = who === "-" ? undefined : who;
  const { answers } = x.scene(s, cast(s, id));
  if (!Object.hasOwn(answers, reply)) return false;
  const it = answers[reply];
  if (label(s, it) === null) return false;
  const [change, text] =
    it.bad && !wins(s, "bet:" + key, it.odds!) ? it.bad : it.good;
  const { cost = 0, tire } = it.stake;
  s.cash -= cost;
  if (tire) s.energy -= tire;
  if (cost && x.foe && foe(s)) foe(s)!.cost += cost;
  const at = s.log.length;
  so(s, change, id ? mate(s, id) : undefined);
  // The answer reads first, then whatever it set off.
  s.log.splice(at, 0, {
    age: s.age,
    text: typeof text === "string" ? text : text(),
  });
  return true;
}

// Someone who has chosen what kind of friend to be, or done something about it lately, hears more.
export const active = (s: Life) =>
  !!s.friends &&
  (s.friends.way !== undefined ||
    (s.friends.tried !== undefined && s.age - s.friends.tried <= 1));

// Called on a birthday with nothing else waiting. A full year holds back the quieter lives.
// Without a pass, it decides for itself whether the year is quiet.
export function mateBirthday(
  s: Life,
  full = false,
  pass?: Pass,
): Choice | null {
  if (s.age < mateAge || s.age >= s.end || (away(s) && !inside(s))) return null;
  if (!s.friends && !mixed(s)) return null;
  // Something later life has already promised comes first.
  if (s.late?.due.length) return null;
  const show = (key: string, id?: string) => {
    begin(s).last = s.age;
    return present(s, key, id);
  };
  // Whatever you set going comes back first. A scene from home waits until you’re home.
  for (const entry of [...(s.friends?.due ?? [])]) {
    const [key, id] = entry.split("@");
    const x = storyOf(key);
    if (x && !(x.places ?? ["home"]).includes(placed(s))) continue;
    const f = begin(s);
    f.due = f.due.filter((k) => k !== entry);
    if (!x || (x.foe && !foe(s)) || (x.when && !x.when(s))) continue;
    // Nobody keeps a service waiting for you to come home from another country.
    const died = id && key.startsWith("wake") ? mate(s, id)?.gone?.age : null;
    if (died && s.age - died > 1) continue;
    if (id ? !mate(s, id) : x.who && !subject(s, key, x)) continue;
    return show(key, id ?? (x.who ? subject(s, key, x) : undefined));
  }
  const busy = active(s);
  const now = pass === "owed";
  if (!mixed(s) || (!pass && quietYear(s, busy))) return null;
  const gap = s.friends?.last === undefined ? 9 : s.age - s.friends.last;
  if (
    !now &&
    (busy
      ? chance(s, "pace") > (gap < 2 ? 0.4 : 0.9)
      : full || gap < 5 || chance(s, "pace") > 0.5)
  )
    return null;
  const way = s.friends?.way;
  // Reading a scene needs a circle, even an empty one. Nothing is kept unless one arrives.
  const fresh = !s.friends;
  begin(s);
  const suits = (x: Story) => !!way && !!x.style?.includes(way);
  const ready = Object.entries(stories()).filter(
    ([key, x]) =>
      !x.forced &&
      (!now || x.soon) &&
      // Scenes about one kind of friend wait for somebody who has been one.
      (!x.style || suits(x)) &&
      fits(s, x) &&
      arises(
        s,
        key,
        suits(x) ? 1 : (x.odds ?? 0.7),
        (x.yearly ?? 0.22) * (busy ? 1.3 : 1) * (suits(x) ? 1.6 : 1),
      ),
  );
  if (!ready.length) {
    if (fresh) delete s.friends;
    return null;
  }
  // The year decides which of several goes first, so lives don’t share an order.
  const [key, x] = ready[Math.floor(chance(s, "order") * ready.length)];
  begin(s).seen.push(key);
  return show(key, x.who ? subject(s, key, x) : undefined);
}
export { note };
