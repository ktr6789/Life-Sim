import type { Life, Choice } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { elsewhere } from "../land/state";
import { cases } from "./cases";
import { complaint, endings, note, type End } from "./state";
const echoes: Record<End, string> = {
  famous:
    "The museum has made a copy of your office. There’s a queue to sit in your chair.",
  bought:
    "Orpington is selling your old notes by the box. One still smells of damp.",
  handed: "Dulcie has sent you a key. The office is coming down on Monday.",
  prison:
    "The prison library wants your casebooks. Somebody has written ‘fiction’ on the order.",
  struck:
    "The licensing board teaches a class on your reports. You’re week one.",
  unsolved:
    "The tram depot is closing. The daughter’s letters are still in the lost property office.",
  retired:
    "The locksmith’s grandson found your old sign under the floorboards of the shop.",
};
export function eyeBirthday(s: Life): Choice | null {
  return scene(s, false);
}
// Changing the pace in Settings must not withdraw an offer already on screen.
function scene(s: Life, pending: boolean): Choice | null {
  const q = s.eye;
  if (
    !q ||
    s.missing === undefined ||
    s.seed === 42 ||
    elsewhere(s) ||
    s.late?.due.length ||
    q.charged
  )
    return null;
  const r = complaint(q);
  if (r && q.review === "none" && s.age >= r.age + 3)
    return {
      title: "A copy for the file",
      text:
        cases[r.id].title +
        " · " +
        (r.method === "hide"
          ? "Your client has found the name you left out."
          : r.method === "sell"
            ? "The person in the paper has your receipt."
            : "The person you named still can’t get regular work.") +
        " There’s a request for a public correction.",
      options: {
        "eye:event:paid": "Pay $1,200 to print the whole story",
        "eye:event:refused": "Refuse · lose Fennick’s help",
      },
    };
  if (q.end && q.later === "none" && s.age >= q.to + 20)
    return {
      title: "The second key",
      text:
        "You were " +
        q.to +
        " when you " +
        endings[q.end] +
        ". " +
        echoes[q.end] +
        " The local archive wants your side of it.",
      options: {
        "eye:event:public": "Give a recorded interview",
        "eye:event:private": "Keep the names to yourself",
      },
    };
  if (
    q.end ||
    q.offer !== "none" ||
    q.partner !== "in" ||
    !q.reports.length ||
    (!pending && quietYear(s, true)) ||
    yearRoll(s, "eye:offer") >= 0.25
  )
    return null;
  return {
    title: "A chair by a window",
    text: "Orpington has offered Dulcie her own office. She’s brought the letter in. “I’ve never had a window I could open.”",
    options: {
      "eye:event:yes": "Spend $900 fixing up the office together",
      "eye:event:no": "Wish her luck · work alone",
    },
  };
}
export function reply(s: Life, id: string) {
  if (!Object.hasOwn(scene(s, true)?.options ?? {}, id)) return false;
  const q = s.eye!;
  switch (id.split(":")[2]) {
    case "paid":
      q.review = "paid";
      s.cash -= 1200;
      note(
        s,
        "You paid $1,200 for a correction. It ran where the crossword normally went.",
      );
      break;
    case "refused":
      q.review = "refused";
      q.contact = false;
      note(
        s,
        "You refused to correct the record. Fennick won’t take your calls.",
      );
      break;
    case "public":
      q.later = "public";
      note(
        s,
        "You talked for three hours about the agency. They kept the bit about the keys.",
        3,
      );
      break;
    case "private":
      q.later = "private";
      note(s, "You sent the archive a photograph of a closed door.");
      break;
    case "yes":
      q.offer = "yes";
      s.cash -= 900;
      note(
        s,
        "You spent $900 on the office. Dulcie opened the window. You could hear every word from the street.",
        3,
      );
      break;
    case "no":
      q.offer = "no";
      q.partner = "gone";
      note(s, "Dulcie went to Orpington. She took the good chair.", -2);
  }
  return true;
}
