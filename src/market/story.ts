import type { Life } from "../life";
import { money } from "../relationships/shared";
import { items } from "./items";
import { homes } from "./prices";
import { cast, did, ends, profit, type Call } from "./state";

const what = (c: Call) =>
  c.id === "homes" ? homes.name.toLowerCase() : items[c.id].name;
export function marketNotice(s: Life) {
  const m = s.market;
  if (!m) return null;
  if (m.end === "loved")
    return "Ran the dullest fund in the country. The church was full.";
  if (did(s, "exposed") || did(s, "confessed"))
    return "Looked after other people’s money, until somebody added it up.";
  if (did(s, "famous"))
    return "Was right about the home loans, once, in public.";
  if (m.end === "taught")
    return "Taught a great many people to read the second page.";
  if (m.end === "banned" || m.end === "prison")
    return "Was asked, in writing, to stay away from the markets.";
  if (did(s, "fund"))
    return "Had a fund, with a name on the door, spelled right the second time.";
  const calls = m.calls.length;
  if (calls < 5) return null;
  return profit(m) + m.fees >= 0
    ? "Played the markets and came out ahead, and never once said by how much."
    : "Played the markets. The markets were better at it.";
}
export function marketStories(s: Life) {
  const m = s.market;
  if (!m) return [];
  const { client, rival, mentor } = cast(s);
  const lines: string[] = [];
  const total = profit(m);
  lines.push(
    `You started betting on prices at ${m.from}. ` +
      (total
        ? `It ${total < 0 ? "cost" : "made"} you ${money(Math.abs(total))}`
        : "It neither made nor cost you anything") +
      (m.fees ? `, and paid you ${money(m.fees)} in wages and fees.` : "."),
  );
  const best = m.calls.reduce<Call | null>(
    (a, b) => (!a || b.gain > a.gain ? b : a),
    null,
  );
  const worst = m.calls.reduce<Call | null>(
    (a, b) => (!a || b.gain < a.gain ? b : a),
    null,
  );
  if (best && best.gain >= 500)
    lines.push(
      `Your best bet was on ${what(best)} at ${best.age}. It made ${money(best.gain)}.`,
    );
  if (worst && worst.gain <= -500)
    lines.push(
      `Your worst was ${what(worst)} at ${worst.age}. It cost ${money(-worst.gain)}.`,
    );
  const clients = did(s, "clients");
  if (clients)
    lines.push(
      `At ${clients.age} ${client} gave you everything they had to look after.`,
    );
  const fund = did(s, "fund");
  if (fund)
    lines.push(`At ${fund.age} you started a fund with your name on the door.`);
  const famous = did(s, "famous");
  if (famous)
    lines.push(
      `At ${famous.age} you bet against everybody’s home loans, and everybody lost.`,
    );
  if (did(s, "invented"))
    lines.push(
      did(s, "filled")
        ? "You sent out statements that weren’t true, and then quietly made them true."
        : "You sent out statements that weren’t true.",
    );
  if (did(s, "inside"))
    lines.push(
      "You once bet on something you’d been told, and it was the only sure thing you ever had.",
    );
  if (did(s, "reported"))
    lines.push("You reported somebody for offering you a sure thing.");
  if (did(s, "hired"))
    lines.push(`You gave ${rival} a desk after years on opposite sides.`);
  const why = ["money", "right", "stop"].find((k) => did(s, "why:" + k));
  if (why)
    lines.push(
      `You told ${mentor} you did it ${{ money: "for the money", right: "to be right", stop: "because you couldn’t stop" }[why]}.`,
    );
  if (did(s, "sorry"))
    lines.push(
      "Decades later you said sorry to somebody who’d lost everything, and they let you buy lunch.",
    );
  if (m.end) lines.push(`At ${m.to} you ${ends[m.end]}.`);
  return lines;
}
