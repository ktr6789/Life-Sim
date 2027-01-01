import type { Life } from "../life";
import { schools, endings, isPupil } from "./state";
import { roles } from "./scenes";
export function teachStories(s: Life) {
  const t = s.teach;
  if (!t) return [];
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
          (e.id === "Ida" ? "an " : "a ") +
          roles[e.id] +
          ".",
      );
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
  if (!t) return null;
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
