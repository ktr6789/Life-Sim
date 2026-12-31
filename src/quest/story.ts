import type { Life } from "../life";
import { projects } from "./projects";
import { cast, endings } from "./state";
import { scenes } from "./scenes";
export function questStories(s: Life) {
  const q = s.quest;
  if (!q) return [];
  const lines = q.past.map(
    (h) =>
      "You spent " +
      (h.age - h.from + 1) +
      (h.age === h.from ? " year" : " years") +
      " on " +
      projects[h.kind].subject +
      " and " +
      endings[h.end] +
      ".",
  );
  for (const o of q.on ? [...q.past, q.on] : q.past) {
    const { r, p } = cast(s, o.kind);
    if (o.stole)
      lines.push(
        "You stole " + r + "’s work on " + projects[o.kind].subject + ".",
      );
    if (o.strings)
      lines.push(p + " backed your work on " + projects[o.kind].subject + ".");
  }
  for (const d of q.seen) {
    const scene = scenes[d.key];
    if (scene.when === "later")
      lines.push(
        "At " +
          d.age +
          ", " +
          projects[d.kind].subject +
          " came back into your life. " +
          scene.answers[d.answer][1],
      );
  }
  if (q.on)
    lines.push("You were still chasing " + projects[q.on.kind].subject + ".");
  return lines;
}
export function questNotice(s: Life) {
  const q = s.quest;
  if (!q) return null;
  const h = q.past.find((o) => o.end === "won") ?? q.past.at(-1);
  if (h)
    return (
      "Pursued " + projects[h.kind].subject + " and " + endings[h.end] + "."
    );
  return q.on ? "Never gave up on " + projects[q.on.kind].subject + "." : null;
}
