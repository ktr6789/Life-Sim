import { Fragment } from "react";
import { children } from "../relationships/parenting";
import { contacts, known } from "../relationships/shared";
import type { Life } from "../life";

const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Everyone whose name stands out in the journal.
export function namesIn(s: Life) {
  const all = [
    ...contacts.filter((id) => known(s, id)).map((id) => s.people[id].name),
    s.sibling?.name,
    ...children(s).map((child) => child.name),
    ...(s.friends?.mates ?? []).map((mate) => mate.name),
  ].filter((name): name is string => !!name && /^\p{Lu}/u.test(name));
  return [...new Set(all)].sort((a, b) => b.length - a.length);
}
// What they are to you, which decides the colour their name is written in.
export function kindsOf(s: Life): Record<string, string> {
  return Object.fromEntries([
    ...(s.friends?.mates ?? []).map((mate) => [mate.name, "pal"]),
    [s.people.friend.name, "pal"],
    [s.people.peer.name, s.dating ? "love" : "pal"],
    ...[
      s.people.mum.name,
      s.people.dad.name,
      s.sibling?.name,
      ...children(s).map((child) => child.name),
    ].map((name) => [name, "kin"]),
  ]);
}
export const pattern = (names: string[]) =>
  new RegExp(
    "(-?\\$\\d+(?:,\\d{3})*" +
      (names.length
        ? "|(?<![\\p{L}\\p{N}])(?:" +
          names.map(escape).join("|") +
          ")(?![\\p{L}\\p{N}])"
        : "") +
      ")",
    "gu",
  );
const out =
  /\b(cost|costs|costing|lost|lose|losing|spent|spend|paid|pay|owe|owed|owing|fee|fees|fine|fined|bill|short|debt|gave|lent|took from|stolen)\b/i;
const into =
  /\b(saved|save|earned|earn|won|win|received|made|cleared|inherited|raised|profit|sold|put away|paid you|gave you|left you|repaid|refund|refunded|bonus)\b/i;
// Which way money went, from the words around it. Plain when it isn’t clear.
export function money(sentence: string) {
  const gain = into.test(sentence),
    loss = out.test(
      sentence.replace(/paid you|gave you|everything was paid/gi, ""),
    );
  return gain === loss ? "sum" : gain ? "sum up" : "sum down";
}
const sums = /(-?\$\d+(?:,\d{3})*)/;
// Any line with money in it. Green comes to you, red leaves you, and blue is just an amount.
export function Cash({ text, as }: { text: string; as?: string }) {
  return text.split(sums).map((part, i) =>
    i % 2 ? (
      <b key={i} className={as ?? money(text)}>
        {part}
      </b>
    ) : (
      part
    ),
  );
}
export function Words({
  text,
  find,
  kinds = {},
}: {
  text: string;
  find: RegExp;
  kinds?: Record<string, string>;
}) {
  return text.split(/(?<=[.!?]”?\s)/).map((sentence, i) => (
    <Fragment key={i}>
      {sentence.split(find).map((part, j) =>
        j % 2 === 0 ? (
          part
        ) : (
          <b
            key={j}
            className={
              /^-?\$/.test(part)
                ? money(sentence)
                : "name " + (kinds[part] ?? "")
            }
          >
            {part}
          </b>
        ),
      )}
    </Fragment>
  ));
}
