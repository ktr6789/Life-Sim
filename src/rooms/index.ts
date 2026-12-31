import type { Choice, Life } from "../life";
import { quietYear } from "../storyMix";
import { scenes } from "./scenes";
import { arises, begin, chance, deed, later, mixed, where } from "./state";

export {
  bigWorth,
  reconcileRooms,
  upkeep,
  validRooms,
  type Rooms,
} from "./state";

const prefix = "rooms:";
export function present(s: Life, key: string): Choice | null {
  if (!Object.hasOwn(scenes, key)) return null;
  const { title, text, answers } = scenes[key].scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers)
        .filter(([, x]) => x.when !== false && s.energy >= (x.tire ?? 0))
        .map(([id, x]) => [
          `${prefix}${key}:${id}`,
          x.label + (x.tire ? ` · ${x.tire} energy` : ""),
        ]),
    ),
  };
}
const fits = (s: Life, key: string) => {
  const x = scenes[key];
  const at = where(s);
  return !!at && x.at.includes(at) && (!x.when || x.when(s));
};
// Called on a birthday with nothing else waiting. What you set going comes back first.
export function roomsBirthday(s: Life): Choice | null {
  if (!mixed(s) || s.age < 19 || s.age >= s.end - 1) return null;
  const show = (key: string) => {
    const r = begin(s);
    r.last = s.age;
    r.due = r.due.filter((d) => d.key !== key);
    if (!r.seen.includes(key)) r.seen.push(key);
    return present(s, key);
  };
  const ready = s.rooms?.due.find((d) => d.age <= s.age && fits(s, d.key));
  if (ready) return show(ready.key);
  if (quietYear(s, false)) return null;
  if (s.rooms?.last !== undefined && s.age - s.rooms.last < 4) return null;
  const list = Object.keys(scenes).filter(
    (key) =>
      !scenes[key].forced &&
      !s.rooms?.seen.includes(key) &&
      arises(s, key) &&
      fits(s, key),
  );
  return list.length
    ? show(list[Math.floor(chance(s, "order") * list.length)])
    : null;
}
export function roomsAction(s: Life, id: string) {
  const [, key, reply, extra] = id.split(":");
  if (extra !== undefined || !Object.hasOwn(scenes, key)) return false;
  if (!Object.hasOwn(present(s, key)!.options, id)) return false;
  const x = scenes[key].scene(s).answers[reply];
  s.energy -= x.tire ?? 0;
  const at = s.log.length;
  const said = x.run?.();
  if (x.deed) deed(s, x.deed);
  if (x.due) later(s, ...x.due);
  s.log.splice(at, 0, { age: s.age, text: said || x.say });

  return true;
}
const lines: Record<string, string> = {
  lodger:
    "You let the locked room to somebody who only came home by moonlight.",
  shut: "There was a room at the farm that you never went into again.",
  bunk: "For a season you shared a bunk with somebody you’d never met.",
  bunkmate:
    "You found the person whose pillow you’d shared, and you’d have known them anywhere.",
  meter:
    "You signed for the electricity in a house that wasn’t yours, in your own name.",
  milk: "You lived with a friend for longer than most people live with anybody.",
  cupboard:
    "A friend found your money in the airing cupboard, and folded the towels back over it.",
  wall: "You learned a language through a wall.",
  initials: "You left your initials under a windowsill in a monastery.",
  officer:
    "You did the washing-up for years beside the officer who’d arrested you.",
  big: "You lived in a big house, mostly in its kitchen.",
  judge: "You had a judge round for dinner.",
};
export const roomsStories = (s: Life) =>
  (s.rooms?.deeds ?? []).flatMap((d) =>
    Object.hasOwn(lines, d) ? [lines[d]] : [],
  );
