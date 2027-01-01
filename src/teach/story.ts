import type { Life } from "../life";
import { schools, endings, isPupil } from "./state";
import { fate } from "./pupils";
import { roles } from "./scenes";
export function teachStories(s: Life) {
  const t = s.teach;
  if (!t) return [];
  if (t.studying)
    return ["At " + t.from + " you started evening classes in teaching."];
  const out = ["At " + t.from + " you joined " + schools[t.school] + "."];
  if (t.head) out.push("At " + t.head + " you took the headship.");
  for (const e of t.history)
    if (e.again && isPupil(e.id))
      out.push(
        e.again -
          e.age +
          " years after your lesson, you met " +
          e.id +
          " again as " +
          (fate(e.id, e.first)?.[0] ??
            (e.id === "Ida"
              ? "an MP"
              : "a " + roles[e.id as keyof typeof roles])) +
          ".",
      );
  for (const e of t.history)
    if (e.later)
      out.push("At " + e.later + " you saw " + e.id + " for a third time.");
  if (t.end) out.push("At " + t.to + " you " + endings[t.end] + ".");
  if (t.reunion)
    out.push(
      t.reunion === "went"
        ? "At the reunion the whole class answered to your name."
        : "You missed the reunion. The class marked you absent.",
    );
  return out;
}
export function teachNotice(s: Life) {
  const t = s.teach;
  if (!t || t.studying) return null;
  const face = t.history.find((e) => e.again);
  return (
    (t.head ? "Head" : "Teacher") +
    " at " +
    schools[t.school] +
    ". " +
    (t.end ? "You " + endings[t.end] + ". " : "") +
    (face
      ? face.id +
        " knew your face after " +
        (face.again! - face.age) +
        " years."
      : "")
  );
}
