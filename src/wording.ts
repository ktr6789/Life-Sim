import type { Life } from "./life";

// Amounts and ages change each year. Two lines that differ only in those still read the same.
const shape = (text: string) => text.replace(/[\d,]*\d/g, "#");
// The same sentence about somebody else reads the same too. The longest sentence is the one people remember.
const nameless = (text: string) =>
  shape(text).replace(/\p{Lu}\p{L}*(?: \p{Lu}\p{L}*)*/gu, "@");
const heart = (text: string) =>
  nameless(text)
    .split(/(?<=[.?!]”?) /)
    .reduce((a, b) => (b.length > a.length ? b : a));
// Picks the wording this life has gone longest without, so routine moments don't keep repeating.
export function vary(
  s: Life,
  lines: string[],
  from = (s.seed + s.age) % lines.length,
) {
  // Older saves and the shared starter life keep the lines they would have had.
  const mixed = s.missing !== undefined && s.seed !== 42;
  const whole = mixed ? nameless : shape;
  const core = mixed ? heart : shape;
  let rest = [...lines.slice(from), ...lines.slice(0, from)];
  const known = new Map(rest.map((line) => [line, core(line)]));
  for (let i = s.log.length - 1; i >= 0 && rest.length > 1; i--) {
    const seen = whole(s.log[i].text);
    rest = rest.filter((line) => !seen.includes(known.get(line)!));
    if (!rest.length) break;
  }
  return rest[0] ?? lines[from];
}
// Whether the journal has mentioned something in the last few years.
export const lately = (s: Life, snippet: string, years: number) =>
  s.log.some((x) => x.age > s.age - years && x.text.includes(snippet));
// Folds a routine line into the last one like it, so a habit reads as one entry with a running total.
// `match` captures the total, as the first number in the line.
export function tally(
  s: Life,
  match: RegExp,
  amount: number,
  years: number,
  text: (total: number) => string,
) {
  let at = s.log.length - 1;
  while (
    at >= 0 &&
    s.log[at].age > s.age - years &&
    !match.test(s.log[at].text)
  )
    at--;
  const last = at >= 0 && s.log[at].age > s.age - years ? s.log[at] : undefined;
  const before = last
    ? Number(match.exec(last.text)![1].replace(/\D/g, ""))
    : 0;
  if (last) s.log.splice(at, 1);
  s.log.push({ age: s.age, text: text(before + amount) });
}
