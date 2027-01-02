// Every option in the game is one line of text: “Name · detail · $60 · 20 energy”.
// This pulls it apart, so the name, the detail and the price can each look like what they are.
export type Tag = { text: string; kind: Kind };
export type Kind = "cost" | "gain" | "loss" | "energy" | "odds" | "plain";
export type Parts = {
  name: string;
  // In the order they were written, so read together they’re still the original line.
  rest: { text: string; tag?: Kind; join: string }[];
};

const amount = /\$[\d,]/;
// More of these is worse.
const worse =
  /strain|scandal|suspicion|exposure|heat|risk|wear|debt|stress|trouble|damage/i;
export function kindOf(text: string): Kind {
  if (/^-?\d+ energy( a year)?$/i.test(text)) return "energy";
  if (/%/.test(text)) return "odds";
  const sign = /^[a-z’ ]*([+−-])\d/i.exec(text)?.[1];
  if (sign && !amount.test(text))
    return (sign === "+") !== worse.test(text) ? "gain" : "loss";
  if (/\/mo (to keep|rent)\b/.test(text)) return "cost";
  if (amount.test(text))
    return /^(\+|earn|receive|pays?\b.*\$|get back|win|worth|keep)|\/mo\b|left\b|for you/i.test(
      text,
    )
      ? "gain"
      : "cost";
  return "plain";
}
const short = (text: string) => text.length <= 30 && !/[.!?“”]/.test(text);
const tagged = (text: string) =>
  short(text) && (/\d/.test(text) || /^free$/i.test(text));

export function split(label: string): Parts {
  const [name, ...more] = label.split(" · ");
  const rest: Parts["rest"] = [];
  for (const part of more) {
    // “reach +9, strain +16” is two things. “$1,200” isn’t.
    const bits = part.split(/, (?=\D)/);
    if (bits.length > 1 && bits.every(tagged))
      bits.forEach((text, i) =>
        rest.push({ text, tag: kindOf(text), join: i ? ", " : " · " }),
      );
    else
      rest.push({
        text: part,
        ...(tagged(part) ? { tag: kindOf(part) } : {}),
        join: " · ",
      });
  }
  return { name, rest };
}

// A paragraph that mixes sentences with figures, such as “Cash $400 · Owed $0. Solo work costs 20 energy.”
export type Piece =
  | { say: string }
  | { facts: { label: string; value: string; join: string; end: string }[] };
const pair = /^([A-Z][^$\d]{1,22}?) (-?\$[\d,]+|\d+(?:\/\d+)?%?)$/;
export function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  const last = () => out.at(-1);
  for (const sentence of text.match(
    /[^.!?]*(?:[.!?](?!\s|$)[^.!?]*)*(?:[.!?]+”?\s*|$)/g,
  ) ?? []) {
    if (!sentence) continue;
    const body = sentence.trimEnd().replace(/\.$/, "");
    const end = sentence.slice(body.length);
    const bits = body.split(" · ");
    const all =
      bits.length === 1
        ? pair.test(body)
        : bits.every((x) => x.length <= 34) && !/[“”?!]/.test(body);
    if (!all) {
      const prev = last();
      if (prev && "say" in prev) prev.say += sentence;
      else out.push({ say: sentence });
      continue;
    }
    const facts =
      bits.length === 2 && !/\d/.test(bits[0])
        ? [{ label: bits[0], value: bits[1], join: " · ", end }]
        : bits.map((bit, i) => {
            const both = pair.exec(bit);
            return {
              label: both?.[1] ?? "",
              value: both?.[2] ?? bit,
              join: both ? " " : "",
              end: i < bits.length - 1 ? " · " : end,
            };
          });
    const prev = last();
    if (prev && "facts" in prev) prev.facts.push(...facts);
    else out.push({ facts });
  }
  return out.flatMap((piece): Piece[] =>
    "say" in piece ? paragraphs(piece.say).map((say) => ({ say })) : [piece],
  );
}
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
// Anything short stays whole. Longer text breaks between sentences, never in the middle of what somebody is saying.
function paragraphs(text: string) {
  if (words(text) <= 50) return [text];
  const out = [""];
  let left = words(text);
  for (const sentence of text.match(/.*?[.!?]+”?(?:\s+|$)|.+$/gs) ?? [text]) {
    const now = out[out.length - 1];
    const open = now.split("“").length > now.split("”").length;
    if (words(now) >= 25 && left >= 10 && !open) out.push(sentence);
    else out[out.length - 1] += sentence;
    left -= words(sentence);
  }
  return out;
}
