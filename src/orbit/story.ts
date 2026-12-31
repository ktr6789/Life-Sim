import type { Life } from "../life";
import { count } from "./context";
import { did, ends, flights, flown, onStaff, title, type Orbit } from "./state";

const times = (n: number) =>
  n === 1 ? "once" : n === 2 ? "twice" : `${count(n).toLowerCase()} times`;
// For the finder.
export function orbitNote(s: Life) {
  const o = s.orbit;
  if (!o || o.end) return null;
  if (o.aboard)
    return o.aboard.kind === "orbit"
      ? "You’re aboard Perch"
      : "You’re at Halfway Station until spring";
  if (o.seat !== undefined) return "There’s a seat with your name on it";
  if (onStaff(s)) return title(o)!;
  return flown(o)
    ? "You’ve been, and you’re back"
    : o.tries
      ? `Turned down ${times(o.tries)}`
      : `Training ${o.ready}/100`;
}
const ices = (o: Orbit) => flights(o, "ice").length;
export function orbitStories(s: Life): string[] {
  const o = s.orbit;
  if (!o) return [];
  const up = flights(o, "orbit");
  const lines = [`At ${o.from} you started on the long way up.`];
  const got = did(o, "in");
  if (o.tries)
    lines.push(
      `You applied to the Southern Space Office ${times(o.tries)}${got ? `, and got in at ${got.age}` : ""}.`,
    );
  if (got && !flown(o)) lines.push("You trained for years, and never went up.");
  if (up.length)
    lines.push(
      `You lived aboard Perch ${times(up.length)}, first at ${up[0].age}.${did(o, "lost:tibby") ? " Not everybody came home." : ""}`,
    );
  if (flights(o, "hop").length)
    lines.push("You went up for eleven minutes with Upward.");
  if (ices(o)) lines.push(`You wintered at Halfway Station ${times(ices(o))}.`);
  for (const [key, line] of Object.entries({
    saved: "You pulled Tibby Rowntree through a closing door.",
    shut: "You let the door do its job, and Tibby Rowntree was behind it.",
    martin:
      "You went out on a rope for a man called Martin, and brought him in.",
    sabotage: "You used the pin.",
    valve: "You left a valve open, and told nobody.",
    blamed: "You left a valve open, and wrote down somebody else’s name.",
    owned: "You left a valve open, and woke everybody up to say so.",
    hid: "You told Dr Arai there was nothing to know.",
    sold: "You sold a friend’s secret to the Dispatch.",
    spanner: "You lost a spanner. It’s still up there.",
    straight: "You told everybody that you’d never gone.",
    refused: "They picked you, and you said no.",
  }))
    if (did(o, key)) lines.push(line);
  if (o.end)
    lines.push(
      o.end.how === "lost"
        ? `At ${o.end.age} you didn’t come back.`
        : `At ${o.end.age} you ${ends[o.end.how]}.`,
    );
  return lines;
}
// What they’d put you down as. Only a post you’d kept for a good while counts.
export function orbitTrade(s: Life) {
  const o = s.orbit;
  if (!o) return null;
  if (flown(o)) return "was an astronaut";
  const got = did(o, "in");
  if (got && (o.end?.age ?? s.age) - got.age >= 8)
    return "trained as an astronaut";
  return null;
}
// What the paper would know.
export function orbitNotice(s: Life) {
  const o = s.orbit;
  if (!o) return null;
  const up = flights(o, "orbit").length;
  if (o.end?.how === "lost") return "Has a name in a corridor, by the lifts.";
  if (did(o, "smeared")) return null;
  if (up)
    return (
      `Lived in space ${times(up)}, and was mostly asked about the toilet.` +
      (did(o, "told valve")
        ? " Owned up about the valve."
        : did(o, "saved")
          ? " Tibby Rowntree has asked for it to be put in that she’s still got the hand."
          : did(o, "lost:tibby")
            ? " Rang Mr Rowntree every year on the same day."
            : "")
    );
  if (flights(o, "hop").length) return "Went to space for eleven minutes.";
  if (ices(o))
    return `Spent ${ices(o) === 1 ? "a winter" : ices(o) + " winters"} at the bottom of the world, and never again complained about soup.`;
  if (o.end?.how === "chair") return "Ran the Space Office.";
  if (o.end?.how === "voice")
    return "Was the voice that a number of astronauts still hear.";
  if (did(o, "boast") && !did(o, "straight"))
    return "Was an astronaut. The paper regrets that this could not be confirmed.";
  if (o.tries) return "Nearly went to space.";
  return null;
}
// How the life ended, if it ended up there.
export const orbitDeath = (s: Life) =>
  s.orbit?.end?.how === "lost"
    ? "They’ve put your name in the corridor by the lifts. Somebody’s already hung it crooked. There’s a man in a good coat who comes in on Thursdays, and he straightens it with the others."
    : null;
