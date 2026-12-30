import type { Life } from "./life";

// Amounts and ages change each year. Two lines that differ only in those still read the same.
const shape = (text: string) => text.replace(/[\d,]*\d/g, "#");
// Picks the wording this life has gone longest without, so routine moments don't keep repeating.
export function vary(
  s: Life,
  lines: string[],
  from = (s.seed + s.age) % lines.length,
) {
  let rest = [...lines.slice(from), ...lines.slice(0, from)];
  for (let i = s.log.length - 1; i >= 0 && rest.length > 1; i--) {
    const seen = shape(s.log[i].text);
    rest = rest.filter((line) => !seen.includes(shape(line)));
    if (!rest.length) break;
  }
  return rest[0] ?? lines[from];
}
// Whether the journal has mentioned something in the last few years.
export const lately = (s: Life, snippet: string, years: number) =>
  s.log.some((x) => x.age > s.age - years && x.text.includes(snippet));
