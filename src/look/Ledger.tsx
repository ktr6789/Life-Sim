import { Children, type ReactNode } from "react";
import { money, netWorth, type Life } from "../life";
import { sumClass } from "./Label";

// One line of the bank book: what it is on the left, how much on the right.
export function Line({ children }: { children: ReactNode }) {
  const text = Children.toArray(children).join("");
  const at = text.indexOf(" · ");
  if (at < 0) return <p>{text}</p>;
  // Some are written with the amount first.
  const [a, b] = [text.slice(0, at), text.slice(at + 3)];
  return (
    <p className="ledger">
      <span>{a}</span>
      <span className="hidden"> · </span>
      <b className={sumClass(a, b)}>{b}</b>
    </p>
  );
}
// Money in against money out, at a glance. The lines underneath say the same in words,
// so this is drawn by the stylesheet and screen readers only hear it once.
export function MoneyTop({
  life: s,
  monthly,
  spent,
}: {
  life: Life;
  monthly: number | null;
  spent: number;
}) {
  const most = Math.max(monthly ?? 0, spent, 1);
  return (
    <section className="hero">
      <span
        className={s.cash < 0 ? "purse owed" : "purse"}
        data-text={money(s.cash)}
      />
      {monthly !== null && (
        <div className="in-out" aria-hidden="true">
          <span>In</span>
          <i
            className="in"
            style={{ width: (72 * Math.max(0, monthly)) / most + "%" }}
          />
          <span>Out</span>
          <i className="out" style={{ width: (72 * spent) / most + "%" }} />
        </div>
      )}
      {monthly !== null && netWorth(s) !== s.cash && (
        <small
          data-text={
            "Everything you own, less what you owe, is worth " +
            money(netWorth(s))
          }
        />
      )}
    </section>
  );
}
