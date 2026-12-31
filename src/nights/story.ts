import type { Life } from "../life";
import { money } from "../relationships/shared";
import {
  aliasOf,
  did,
  ends,
  kinds,
  note,
  projectIds,
  projects,
  rank,
  whys,
} from "./state";
import { outToTown } from "./who";

const span = (n: number) => (n === 1 ? "a year" : `${n} years`);
// For the finder, and only with the switch on.
export function nightNote(s: Life) {
  const n = s.nights;
  if (!s.nsfw || !n || n.end) return null;
  return n.kind === "page"
    ? `You have ${rank(n)} and ${n.crowd} subscribers`
    : `${kinds[n.kind].place[0].toUpperCase() + kinds[n.kind].place.slice(1)} · ${rank(n)}`;
}
export function nightStories(s: Life): string[] {
  const n = s.nights;
  if (!n) return [];
  if (!s.nsfw)
    return [
      n.end
        ? `You did private work for ${span(Math.max(1, n.years))}, and gave it up at ${n.end.age}.`
        : `You took up private work at ${n.from}.`,
    ];
  const kept = Object.values(n.rules).filter((r) => r.kept && !r.broke).length;
  const strict = Object.keys(n.rules).length;
  const well = n.knows.filter((k) => k.took === "well").length;
  const told = n.knows.filter((k) => k.how === "told").length;
  return [
    `At ${n.from} you started working nights. ${whys[n.why].line}`,
    ...(n.years
      ? [
          `You ${kinds[n.kind].did} for ${span(n.years)}${n.alias === "own" ? ", under your own name" : ` as ${aliasOf(n)}`}, and made ${money(n.made)}${n.books === "straight" && !n.owed ? ", with tax paid" : ""}.`,
        ]
      : []),
    ...(strict
      ? [
          `You wrote ${strict === 1 ? "one rule" : strict + " rules"} for yourself.${kept ? ` ${kept === 1 ? "One of them was" : kept + " of them were"} leaned on, and held.` : ""}`,
        ]
      : []),
    outToTown(s)
      ? "In the end everybody knew."
      : n.knows.length
        ? `${n.knows.length === 1 ? "One person" : n.knows.length + " people"} knew. You told ${told === n.knows.length ? (told === 1 ? "them" : "all of them") : told || "none"}${told === n.knows.length ? "" : " of them"} yourself.${well ? ` It went well ${well === 1 ? "once" : well + " times"}.` : ""}`
        : "Nobody ever knew.",
    ...projectIds.filter((id) => did(n, id)).map((id) => projects[id].done),
    ...(did(n, "stood there") || did(n, "coat")
      ? ["You helped Ilona get out of the place behind the tyre depot."]
      : []),
    ...(n.end ? [`At ${n.end.age} you ${ends[n.end.how]}.`] : []),
  ];
}
// The obituary only says what the people reading it already knew.
export function nightNotice(s: Life) {
  const n = s.nights;
  if (!n?.years) return null;
  if (outToTown(s))
    return did(n, "law")
      ? "Changed a law. Several people have asked to stand up when it’s mentioned."
      : did(n, "coop")
        ? "Gave a business to the people who worked in it. They’ve closed for the day."
        : n.end?.how === "book"
          ? "Wrote one book. The library has it behind the desk."
          : `Worked nights for ${span(n.years)}, and never said sorry for it.`;
  const near = n.knows.filter(
    (k) => !["bank", "landlord", "boss"].includes(k.who),
  );
  if (near.length)
    return near.some((k) => k.took === "well")
      ? `Worked nights for ${span(n.years)}. The family would like it known that they knew.`
      : "Worked nights for a time. The family would rather leave it there.";
  return null;
}
// Who turns up at the back, for anybody who’d know what they were looking at.
export function nightRites(s: Life) {
  const n = s.nights;
  if (!n?.years || !s.nsfw) return;
  note(
    s,
    did(n, "safe")
      ? "There was a wreath from H. Bramble. Nobody in the family knew an H. Bramble. It was the biggest one there."
      : n.mates >= 55
        ? "Eleven people whom nobody knew sat in the back row, in very good shoes. One had brought her own chair. They said that they were from the choir."
        : n.knows.length
          ? "Somebody at the back was in sunglasses, in the rain. They left before the sandwiches, and they’d signed the book “a colleague”."
          : "A woman nobody recognised stood across the road for the whole of it. She said to a passer-by that she must have got the wrong funeral, and she waited until the end.",
  );
}
