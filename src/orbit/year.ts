import type { Choice, Life } from "../life";
import { retirementAge } from "../retirementWork";
import { vary } from "../wording";
import { present } from "./events";
import {
  add,
  chance,
  did,
  finish,
  flights,
  lastFlight,
  flown,
  later,
  mixed,
  note,
  onStaff,
  setPost,
  title,
} from "./state";

const years = {
  corps: [
    "Bridie Strood’s changed the name of waiting. It’s “readiness” now.",
    "Somebody’s written OR NOT under the sign that says THE SKY’S THE LIMIT. The writing’s very like Rask’s.",
    "There was a new carpet. In a carpet warehouse. They had to order it in.",
    "You’ve had your blood taken nineteen times this year. You’ve started to wonder what they’re making.",
    "The canteen named a sandwich after the programme. It’s been delayed.",
    "You’ve been measured for a chair that goes in a capsule that hasn’t been built. You’ve been told not to put on weight, or lose any.",
    "Somebody asked what you do, at a wedding, and you said “carpets”. It was a lovely evening.",
    "There’s been a memo about the memos.",
  ],
  chair: [
    "You signed your name four thousand times. It’s stopped looking like a name.",
    "You found one of Bridie Strood’s lists behind the radiator. It says “Milk. Budget. Be kinder to Neville.”",
    "The minister changed. The new one wants to know what the worms are for.",
  ],
  control: [
    "Nothing went wrong, all year, and you all went home every morning exhausted by it.",
    "You’ve seen eleven thousand sunrises on a screen this year. You’ve seen two out of a window.",
    "Somebody’s put a cushion on your chair. Nobody’s owned up. It’s stopped the squeak, and you miss it.",
    "They’ve moved the coffee machine, and the whole of row two has asked for counselling.",
    "The big screen went blank for a day. Somebody drew the station on the wall in pencil, and moved it round with a rubber.",
  ],
  upward: [
    "Rex Halcyon’s had the shed painted black, so that it looks faster.",
    "The rocket’s been renamed for the fourth time. It’s Courage. It’s still got Value on the other side.",
    "You were all given shares in a smaller rocket.",
    "Rex Halcyon’s replaced the word “crash” in all the documents. It’s “early arrival”.",
    "There’s a new slogan over the door. It says WHY NOT? You’ve been keeping a list.",
  ],
};
export function orbitYear(s: Life) {
  const o = s.orbit;
  if (!o || s.age >= s.end) return;
  add(o, "body", s.age >= 50 ? -3 : s.age >= 38 ? -2 : -1);
  if (s.age === 70 && o.trips.length) later(s, "wheelchair", 0);
  if (s.age === 74 && flown(o)) later(s, "coldfeet", 0);
  if (o.end) return;
  add(o, "ready", o.post === "corps" ? -4 : -3);
  if (!onStaff(s)) {
    add(o, "favour", o.favour > 22 ? -3 : 0);
    if (s.age === retirementAge && o.post) old(s);
    return;
  }
  if (s.age === retirementAge) return old(s);
  add(o, "favour", o.favour > 45 ? -3 : -1);
  if (o.post === "corps") {
    if (!o.rank && s.age - o.since >= 2) {
      setPost(s, "corps", 1);
      note(
        s,
        "Two years. They gave you a silver pin the size of a fingernail. You’re an astronaut. You haven’t been anywhere. It’s like being a sailor in a car park.",
        8,
      );
    } else if (o.rank === 1 && flown(o)) {
      setPost(s, "corps", 2);
      note(
        s,
        "The pin’s gold now. It’s the same size. You’re a senior astronaut, and new people go quiet when you sit down.",
        5,
      );
    }
    if (s.age >= lastFlight) {
      delete o.seat;
      if (!mixed(s)) return old(s);
      return later(s, "lastlist", 0);
    }
    if (o.body < 32) later(s, "ground", 0);
    if (o.body < 32 && !mixed(s)) delete o.seat;
  } else if (o.post === "control" && !o.rank && s.age - o.since >= 4) {
    setPost(s, "control", 1);
    note(
      s,
      "You’re a senior flight controller. You get to say “go”, and you get to say “no”.",
      4,
    );
  } else if (o.post === "upward" && !o.rank && s.age - o.since >= 3) {
    setPost(s, "upward", 1);
    note(
      s,
      "Upward’s made you launch supervisor. The last three have all left, and one of them left a note.",
      4,
    );
  }
  if (chance(s, "line") < 0.3) note(s, vary(s, years[o.post!]));
}
// Sixty-five comes for everybody, whatever they’re sitting on.
function old(s: Life) {
  const o = s.orbit!;
  const post = o.post!;
  const how =
    post === "chair"
      ? "chair"
      : post === "control"
        ? "voice"
        : flown(o)
          ? "hung"
          : post === "corps"
            ? "nearly"
            : "shares";
  const line = {
    chair:
      "You put the biro down in the middle of the desk, and closed the door, and it was somebody else’s.",
    voice:
      "You took off the headset for the last time. There were twenty-nine other people in the room, and for once they all stopped talking.",
    hung: "They kept your suit. It’s on the hook, with your name. You asked if you could try it on, one more time, and they turned round.",
    nearly:
      "You were an astronaut for years, and you never went. They gave you a clock. You’re told that it’s been up.",
    shares:
      "Upward gave you a party, a badge and a cheque for $8,000. Rex Halcyon made the speech, and it was about Rex Halcyon.",
  }[how];
  if (how === "shares") s.cash += 8000;
  finish(s, how as "chair");
  note(s, line);
}
// Ending the year up there brings you down first. The birthday waits until you’re home.
export function comingDown(s: Life): Choice | null {
  const a = s.orbit?.aboard;
  return a ? present(s, a.kind === "orbit" ? "down" : "springplane") : null;
}
export { did, flights, title };
