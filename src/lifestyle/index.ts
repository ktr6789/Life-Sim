import { away } from "../crime/state";
import { richWorth } from "../rich/state";
import type { Choice, Life } from "../life";
import type { Pass } from "../turns";
import { inCare } from "../lateLife/state";
import { wipeMarket } from "../market/state";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { vary, lately } from "../wording";
import { trackRole } from "./career";
import { answerScene, dueYear, nextScene } from "./scenes";
import {
  inPlan,
  ladder,
  note,
  planYears,
  refused,
  rung,
  spending,
  styles,
  styleNow,
  uninvited,
  type Style,
} from "./state";

export { validLiving, refused, spending, type Living } from "./state";
export { promotion, promotionAdvice, trackRole } from "./career";
export { jobless, taxOn } from "./wages";

// What a month leaves after spending an amount on yourself.
export type Left = (cost: number) => number;
// A care home feeds you and takes most of your pension for it.
const applies = (s: Life) =>
  !!s.living &&
  s.age >= 18 &&
  s.age < s.end &&
  !away(s) &&
  !s.dropout &&
  !s.belief?.live &&
  !inCare(s);
export const lifestyle = (s: Life, left: Left): Style | null =>
  applies(s) ? styleNow(s, left) : null;
export function lifestyleCost(s: Life, left: Left) {
  const style = lifestyle(s, left);
  return style ? spending(s, style) : 0;
}
export function lifestyleLabel(s: Life, left: Left) {
  const style = lifestyle(s, left);
  return style
    ? `How you live · ${styles[style].name} · ${money(spending(s, style))}/mo`
    : null;
}
const serious = 6000;
const hopeless = 20000;
const balance = (n: number) =>
  money(Math.abs(n)) + (n < 0 ? " short" : " left");

export function lifestylePlan(s: Life, left: Left): Choice {
  const l = s.living!;
  const now = styleNow(s, left);
  const options: Record<string, string> = {};
  for (const id of ladder) {
    if (id === l.style) continue;
    const cost = spending(s, id);
    const rest = left(cost);
    // Living on credit has limits. Nobody lends you a butler.
    if (rung(id) > 1 && s.cash + 12 * rest < -10000) continue;
    options["life:set:" + id] =
      `${styles[id].name} · ${money(cost)}/mo · ${balance(rest)}`;
  }
  if (l.style) options["life:auto"] = "Go back to spending what I can afford";
  if (s.cash < 0) options["life:debt"] = `What I owe · ${money(-s.cash)}`;
  options["life:back"] = "Back to life";
  return {
    title: "How you live",
    text:
      `${styles[now].name}. ${styles[now].text} ` +
      (inPlan(s) && s.cash < 0
        ? "Your repayment plan keeps you on a careful budget. "
        : l.style
          ? "You chose this. It stays until you change it. "
          : "You haven’t chosen a level, so spending goes up and down with your income. ") +
      `This covers food, clothes and fun, on top of housing. Changes cost nothing. Going up later is easy and coming down is not.`,
    options,
  };
}

export function debtPlan(s: Life): Choice {
  const owed = -s.cash;
  const l = s.living!;
  const options: Record<string, string> = {};
  if (!inPlan(s))
    options["life:owe:plan"] =
      `Agree a repayment plan · no interest for ${planYears} years · careful living at most`;
  // A court would sell these first, so you may as well do it yourself.
  const assets =
    s.mortgage !== undefined ||
    !!s.rentals?.units.length ||
    !!s.empire?.firm ||
    richWorth(s) > 0;
  if (owed >= hopeless && !assets && !refused(s))
    options["life:owe:broke"] =
      "Declare bankruptcy · wipe it all · lose savings and shares · no home loan for 5 years";
  options["life:owe:drawer"] = "Put the letters in a drawer";
  return {
    title: "The letters with red on them",
    text:
      `You owe ${money(owed)}. ` +
      (inPlan(s)
        ? `It’s frozen until you’re ${l.plan}. Anything left over each month brings it down.`
        : `It grows by 12% a year${owed > interestLimit ? `, counted on ${money(interestLimit)} at most${written(s) ? ", and on nothing while you’ve got no wages" : ""}` : ""}. Anything left over each month brings it down.`) +
      (assets ? " Selling property or a company is another way out." : "") +
      (owed < hopeless
        ? ` Bankruptcy only makes sense above ${money(hopeless)}.`
        : ""),
    options,
  };
}
function settleDebt(s: Life, way: string) {
  const l = s.living!;
  if (s.cash >= 0 || !Object.hasOwn(debtPlan(s).options, "life:owe:" + way))
    return false;
  if (way === "plan") {
    l.plan = s.age + planYears;
    note(
      s,
      "You rang the number on the letter. A woman called Joyce froze the interest, asked what you spend on lunch and wrote it down.",
    );
  } else if (way === "broke") {
    const owed = -s.cash;
    s.cash = 0;
    l.broke = s.age;
    delete l.plan;
    delete l.style;
    if (s.bank) {
      s.bank.balance = s.bank.debt = 0;
      s.bank.auto = false;
    }
    if (s.portfolio) {
      s.portfolio.fund = s.portfolio.firm = 0;
      s.portfolio.auto = false;
      delete s.portfolio.issuer;
    }
    wipeMarket(s);
    s.mood = clamp(s.mood - 15);
    note(
      s,
      `You declared bankruptcy. ${money(owed)} disappeared in a room with a broken blind. They let you keep your shoes and your job. On the bus home you slept for the first time in months.`,
    );
  } else {
    s.mood = clamp(s.mood - 4);
    note(
      s,
      "You put the letters in the drawer with the others. The drawer doesn’t close any more.",
    );
  }
  return true;
}
export function lifestyleAction(s: Life, id: string, left: Left): boolean {
  if (id === "life:back") return true;
  if (!s.living) return false;
  const [, verb, arg = "", answer = ""] = id.split(":");
  if (verb === "ev") return answerScene(s, arg, answer);
  if (verb === "owe") return settleDebt(s, arg);
  if (verb === "debt") {
    s.choice = debtPlan(s);
    return s.cash < 0;
  }
  const before = styleNow(s, left);
  if (verb === "auto" || verb === "trim") delete s.living.style;
  else if (verb === "set" && Object.hasOwn(lifestylePlan(s, left).options, id))
    s.living.style = arg as Style;
  else return false;
  const after = styleNow(s, left);
  const change = Math.sign(rung(after) - rung(before));
  note(
    s,
    verb === "trim"
      ? "You went through the statement with a pen and cancelled things you’d forgotten you had. One of them was a magazine about boats."
      : change > 0
        ? vary(s, [
            `You decided to live a little. ${styles[after].name}, on ${money(spending(s, after))} a month.`,
            `You bought the good towels. You live on ${money(spending(s, after))} a month now.`,
          ])
        : change < 0
          ? vary(s, [
              `You cut back to ${money(spending(s, after))} a month. The gym asked you to reconsider in four separate emails.`,
              `You cut back to ${money(spending(s, after))} a month and learned nine things to do with a cabbage.`,
            ])
          : `You settled on ${money(spending(s, after))} a month for food, clothes and fun.`,
  );
  return true;
}

// Past this, nobody expects to be paid, so a debt can’t outgrow a whole life.
const interestLimit = 60000;
// Nor can it grow for ever on somebody with no wages and nothing to take.
const written = (s: Life) =>
  -s.cash >= interestLimit &&
  (!s.pay || s.age >= retirementAge) &&
  s.mortgage === undefined;
// Runs once each birthday, after the year’s money has been settled.
export function lifestyleYear(s: Life, style: Style | null) {
  const l = s.living;
  if (!l || s.age <= 18 || s.age >= s.end) return;
  trackRole(s);
  if (l.cut && s.age >= l.cut.until && !l.cut.hidden) delete l.cut;
  if (l.plan !== undefined && (s.cash >= 0 || s.age >= l.plan)) {
    delete l.plan;
    note(
      s,
      s.cash >= 0
        ? "Your last repayment went through. Joyce sent a card with a picture of a heron."
        : "Your repayment plan ran out before the debt did. The interest is back.",
    );
  }
  if (s.cash < 0 && !inPlan(s) && !away(s)) {
    const interest = written(s)
      ? 0
      : Math.round(Math.min(-s.cash, interestLimit) * 0.12);
    s.cash -= interest;
    if (-s.cash > interestLimit && !lately(s, "counted on what they think", 99))
      note(
        s,
        "The bank has sold what you owe to a man called Lester. The interest is only counted on what they think they’ll ever see again. Lester rings on Sundays. He mostly asks how you are.",
      );
    if (interest >= 50 && !lately(s, "interest", 7))
      note(
        s,
        vary(
          s,
          [
            `You were charged ${money(interest)} interest on what you owe.`,
            `The interest came to ${money(interest)} this year. It’s the only thing you own that grows.`,
            `You paid ${money(interest)} in interest, for having had no money in the first place.`,
          ],
          0,
        ),
      );
  }
  burn(s);
  dueYear(s);
  if (!style) return;
  const level = rung(style);
  l.years[level]++;
  const was = l.last;
  l.last = style;
  if (was && rung(was) - level >= 2)
    note(
      s,
      vary(s, [
        "Money got tighter fast. You still walk past the good butcher, but on the other side of the road.",
        "You gave up the nice version of everything in one month. The hardest was the bread.",
      ]),
    );
  live(s, level);
}
function live(s: Life, level: number) {
  const { friend, peer } = s.people;
  // Everyone gets used to comfort. It only lifts you so far.
  const lift = [-3, 0, 1, 2, 2, 1][level];
  if (lift > 0 ? s.mood < 78 + level * 2 : s.mood > 35)
    s.mood = clamp(s.mood + lift);
  const body = [s.age % 2 ? -1 : 0, 0, 0, s.age % 2, 0, -1][level];
  s.fitness = clamp(s.fitness + body);
  if (level === 0) friend.trust = clamp(friend.trust - 1);
  if (level === 3) friend.closeness = clamp(friend.closeness + 1);
  if (level >= 4) {
    friend.trust = clamp(friend.trust - 1);
    s.energy = clamp(s.energy + (level === 4 ? 5 : 15));
  }
  if (s.dating)
    peer.closeness = clamp(peer.closeness + [-2, 0, 0, 1, 1, 0][level]);
}
// Money you can’t bank gets spent on things you can’t explain.
function burn(s: Life) {
  const c = s.crime;
  if (!c || c.left !== undefined || away(s) || c.stash < 5000) return;
  const spent = Math.round((c.stash * 0.4) / 100) * 100;
  c.stash -= spent;
  if (lately(s, "of the hidden money", 4)) return;
  note(
    s,
    vary(s, [
      `${money(spent)} of the hidden money went this year on rounds, taxis and a watch you can’t wear anywhere.`,
      `You went through ${money(spent)} of the hidden money. You bought everyone dinner and paid a man called Lenny twice.`,
      `${money(spent)} of the hidden money went. Some was lent. Nobody has a note of it, including you.`,
    ]),
  );
}
export function lifestyleBirthday(s: Life, pass?: Pass): Choice | null {
  if (!uninvited(s) || away(s) || s.dropout || s.belief?.live) return null;
  if (
    s.cash <= -serious &&
    !inPlan(s) &&
    !lately(s, "the letters in the drawer", 4)
  )
    return debtPlan(s);
  return nextScene(s, pass);
}
export function lifestyleStories(s: Life) {
  const l = s.living;
  if (!l) return [];
  const total = l.years.reduce((a, b) => a + b, 0);
  if (total < 10) return [];
  const most = l.years.indexOf(Math.max(...l.years));
  const time = (n: number) => n + (n === 1 ? " year" : " years");
  const lines = [
    [
      `You spent ${time(l.years[0])} scraping by.`,
      `You lived carefully for ${time(l.years[1])} and always knew what things cost.`,
      `You lived comfortably for ${time(l.years[2])} and bought the good cheese.`,
      `You lived generously for ${time(l.years[3])}.`,
      `You lived lavishly for ${time(l.years[4])}.`,
      `You lived extravagantly for ${time(l.years[5])} and never found the good scissors.`,
    ][most],
  ];
  if (most > 0 && l.years[0] >= 5)
    lines.push(`Before or after that came ${time(l.years[0])} of scraping by.`);
  if (l.broke !== undefined)
    lines.push(`You went bankrupt at ${l.broke} and started again.`);
  return lines;
}
