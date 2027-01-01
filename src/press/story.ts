import type { Life } from "../life";
import { desks, endings, printed, wrong } from "./state";
import { leads } from "./leads";
export function pressNotice(s: Life) {
  const q = s.press;
  if (!q) return null;
  const first = printed(q)[0];
  return (
    "Reporter. " +
    (first ? "Remembered for ‘" + leads[first.id].title + "’. " : "") +
    (q.source === "safe"
      ? "You went to prison to keep a name out of print. "
      : "") +
    (q.end ? "You " + endings[q.end] + "." : desks[q.desk] + ".")
  );
}
export function pressStories(s: Life) {
  const q = s.press;
  if (!q) return [];
  const out = [
    "You took up reporting at " +
      q.from +
      ". Stories published · " +
      printed(q).length +
      ".",
  ];
  const bad = q.clips.find((r) => wrong(s, r));
  if (bad)
    out.push(
      "You got ‘" +
        leads[bad.id].title +
        "’ wrong." +
        (q.corrected ? " You corrected the record." : ""),
    );
  const t = q.run;
  if (t?.trips)
    out.push(
      "Assignments in Orra · " +
        t.trips +
        "." +
        (t.captured ? " You came home from captivity." : ""),
    );
  if (t?.answers.photo?.first)
    out.push("Your photograph won the Glass Plate. Seli’s family had to move.");
  if (t?.answers.camera?.first) out.push("You apologised on live television.");
  if (t?.answers.ledger) out.push("Bev checked every story you filed.");
  if (t?.answers.last?.first && q.end !== "last")
    out.push("You came back for one last piece.");
  if (q.returned) out.push("You returned the Brass Nib.");
  else if (q.seen.includes("award")) out.push("You won the Brass Nib.");
  if (q.source === "out") out.push("Merritt stopped taking your calls.");
  if (q.source === "safe")
    out.push("You went to prison for protecting Merritt.");
  if (q.end) out.push("At " + q.to + " you " + endings[q.end] + ".");
  return out;
}
