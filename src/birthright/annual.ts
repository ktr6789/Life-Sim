import type { Life } from "../life";
import { away } from "../crime/state";
import { serving } from "../politics/state";
import { money, clamp } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { type Birthright, lead, note } from "./state";
export function annual(s: Life, b: Birthright, probate: boolean) {
  if (s.age < 19 || away(s)) return;
  const h = b.history!;
  if (b.kind === "hard" && h.book?.[1] === 1 && h.interest?.[1] !== 0) {
    const paid = yearRoll(s, "collections") < 0.7;
    const net = paid ? 12500 : -Math.min(10000, Math.max(0, s.cash));
    s.cash += net;
    if (!paid) s.mood = clamp(s.mood - 5);
    note(
      s,
      paid
        ? "The loan book brought in $12,500."
        : "Three borrowers vanished. You lost " + money(-net) + ".",
    );
  }
  if (b.status !== "open" || probate) return;
  if (b.kind === "famous" && h.return?.[1] === 0 && s.age - h.return[0] <= 12) {
    const fee = h.repeat?.[1] === 1 ? 12000 : 85000;
    s.cash += fee;
    note(
      s,
      "The comeback went out again. Your writing share was " + money(fee) + ".",
    );
  }
  if (s.dropout) return;
  if (
    b.kind === "old" &&
    b.standing >= 40 &&
    s.people[lead(s)].trust >= 40 &&
    b.balance
  ) {
    const allowance = Math.min(b.balance, 90000);
    b.balance -= allowance;
    s.cash += allowance;
    note(s, "The trustees released " + money(allowance) + " for the year.");
  }
  if (b.kind === "royal" && b.standing >= 50 && !serving(s)) {
    s.cash += 180000;
    note(s, "Orra paid your $180,000 household allowance.");
  }
}
