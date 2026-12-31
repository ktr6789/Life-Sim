import type { Life } from "../life";
import { away } from "../crime/state";
import { childInfo } from "../relationships/parenting";
import { clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { lately, vary } from "../wording";
import {
  forecast,
  crashRisk,
  arises,
  partyChild,
  empireWorth,
  record,
  risk,
  share,
  trades,
  type Firm,
  type Issue,
} from "./state";

function trouble(s: Life, f: Firm): Issue | undefined {
  if (f.partner && f.years >= 2 && arises(s, "partner", 0.52, 0.16))
    return "betray";
  if (f.stage !== "private" && f.profit < 0 && arises(s, "vote", 0.85, 0.55))
    return "board";
  if (f.stage === "listed" && arises(s, "bid", 0.7, 0.18)) return "bid";
  if (
    f.staffed &&
    !lately(s, "The picket line", 10) &&
    !lately(s, "You broke the strike", 10) &&
    arises(s, "strike", 0.7, f.quality < 2 ? 0.34 : 0.09)
  )
    return "strike";
  if (
    !lately(s, trades[f.trade].harm, 10) &&
    arises(s, "harm", 0.75, f.quality < 2 ? 0.35 : 0.06)
  )
    return "harm";
  if (partyChild(s) && arises(s, "party", 0.8, 0.28)) return "birthday";
  if (
    !lately(s, "Quay Nine. Their director", 10) &&
    !lately(s, "you were still open", 10) &&
    arises(s, "rival", 0.6, 0.12)
  )
    return "sabotage";
}
export function closeFirm(s: Life, reason: string) {
  const e = s.empire!,
    f = e.firm!;
  const fine = f.heir ? 0 : Math.min(f.debt, Math.max(0, s.cash));
  s.cash -= fine;
  s.mood = clamp(s.mood - 12);
  record(
    s,
    reason +
      " " +
      trades[f.trade].name +
      " filed for bankruptcy." +
      (fine ? " The bank took " + money(fine) + " under your guarantee." : ""),
  );
  delete e.firm;
  e.moved = s.age;
}
export function empireYear(s: Life) {
  const e = s.empire,
    f = e?.firm;
  if (!e || !f) return;
  const t = trades[f.trade];
  const delegated = away(s) || f.ousted || !!f.heir;
  if (f.cash < 0) {
    closeFirm(s, "The receiver couldn’t wait.");
    return;
  }
  delete f.issue;
  f.years++;
  if (f.heir && arises(s, "heir", 0.55, 0.24)) {
    closeFirm(
      s,
      `${childInfo(s, f.heir)?.name} signed a ten-year lease on a warehouse with no truck access.`,
    );
    return;
  }
  if (f.sites >= 4 && arises(s, "crash", 0.75, crashRisk(f))) {
    closeFirm(
      s,
      "Your biggest customer collapsed on payday. The bank froze every account.",
    );
    return;
  }
  const bad = yearRoll(s, "empire:orders") * 100 < risk(s, f);
  const instalment = Math.min(5000, f.debt);
  f.profit = forecast(f, bad);
  f.debt -= instalment;
  f.cash += f.profit - instalment;
  const payout = Math.max(
    0,
    Math.min(f.cash - 10000 * f.sites, Math.floor(f.profit / 4)),
  );
  f.cash -= payout;
  const dividend = f.heir ? 0 : share(f, payout);
  s.cash += dividend;
  if (!delegated && !f.staffed) s.energy = clamp(s.energy - 15);
  // Ordinary years are in the accounts. The journal keeps the bad ones, and looks in on the rest.
  if (bad || f.cash < 0 || f.years < 2 || !lately(s, t.name + " · ", 4))
    s.log.push({
      age: s.age,
      text:
        `${t.name} · ${vary(s, bad ? t.loss : t.win)} ` +
        `${f.profit < 0 ? "Lost" : "Profit"} ${money(Math.abs(f.profit))}. ` +
        `${f.cash < 0 ? "Short by" : "Cash"} ${money(Math.abs(f.cash))}.` +
        (dividend ? " You received " + money(dividend) + "." : "") +
        (away(s) ? " The duty manager ran things while you were away." : ""),
    });
  if (f.cash < 0) {
    if (delegated || s.age >= s.end) {
      closeFirm(s, "The wages bounced.");
      return;
    }
    f.issue = "broke";
  } else if (!delegated && s.age < s.end) f.issue = trouble(s, f);
  // It’s asked about before the next birthday, so it doesn’t need announcing every time.
  if (f.issue && !lately(s, "needs an answer", 6))
    s.log.push({
      age: s.age,
      text: t.name + " needs an answer. Open Work → Business empire.",
    });
}
export function settleEstate(s: Life) {
  const e = s.empire;
  if (!e) return;
  const amount = empireWorth(s);
  s.cash += amount;
  if (e.firm && !e.firm.heir) {
    const f = e.firm;
    record(
      s,
      `At ${trades[f.trade].name}, ` +
        (f.quality >= 2
          ? "the crew kept your first payslip in a frame."
          : "the crew remembered the shifts you made them work."),
    );
    delete e.firm;
  }
  e.assets = e.assets.filter((a) => a === "gift");
  if (amount)
    record(
      s,
      "Your estate sold your stake and possessions for " + money(amount) + ".",
    );
}
export function familyFirm(parent: Life, next: Life, id: string | undefined) {
  const f = parent.empire?.firm;
  if (next !== parent && f?.heir && f.heir === id) {
    const firm = structuredClone(f);
    delete firm.heir;
    delete firm.asked;
    next.empire = { firm, moved: 0, assets: [], history: [] };
    record(
      next,
      "You’re still running " +
        trades[f.trade].name +
        ", the company your parent gave you.",
    );
  }
  return next;
}
