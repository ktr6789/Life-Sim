import type { Choice, Life } from "../life";
import { ownership } from "../business";
import { inside } from "../crime/state";
import { children, childInfo } from "../relationships/parenting";
import { city, money, clamp } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { dispute, type Offer } from "./issues";
import {
  forecast,
  crashRisk,
  luxuries,
  record,
  risk,
  share,
  stake,
  trades,
  value,
  type Empire,
  type Firm,
  type Luxury,
  type Trade,
} from "./state";

function openings(s: Life, e: Empire, offer: Offer) {
  for (const key of Object.keys(trades) as Trade[]) {
    const t = trades[key],
      used = key === "shop";
    if (
      key === "clean" &&
      (!s.business ||
        s.business.years < 2 ||
        ownership(s.business) <= 50 ||
        s.business.managed)
    )
      continue;
    const firm: Firm = {
      trade: key,
      cash: used ? 3000 : Math.floor(t.price * 0.75),
      profit: 0,
      debt: used ? 15000 : 0,
      sites: used ? 2 : 1,
      years: 0,
      staffed: used,
      upgraded: false,
      quality: used ? 1 : 2,
      stage: "private",
      ousted: false,
      partner: key === "code",
    };
    if (s.cash < t.price) continue;
    offer(
      key,
      `${used ? "Buy" : "Start"} ${t.name} · ${t.kind} · ${money(t.price)} · ${risk(s, firm)}% risk of losing ${money(-forecast(firm, true))}` +
        (used ? " · $15,000 guaranteed debt" : "") +
        (firm.partner ? " · With Dev, who could steal clients" : ""),
      () => {
        s.cash -= t.price;
        e.firm = firm;
        e.moved = s.age;
        record(
          s,
          used
            ? "You bought two failing Bent Peg shops. The first envelope held a demand for payment."
            : key === "clean"
              ? "You spun off Tideway Commercial. The original round kept its own books."
              : `You opened ${t.name} in ${city(s)}` +
                (firm.partner ? " with your co-founder Dev." : "."),
        );
      },
    );
  }
  return "One decision a year. A skeleton crew costs 15 energy a year. You keep 75% of the price as company cash. Losses can wipe it out. Bent Peg starts with $3,000 and owes $5,000 a year plus 10% interest. Start a restaurant for $8,000, a builder for $12,000 or software for $16,000. Buy Bent Peg for $4,000. A separate $5,000 franchise is available after two years managing Tideway.";
}
function management(s: Life, e: Empire, f: Firm, offer: Offer) {
  const t = trades[f.trade],
    price = share(f, value(f));
  if (f.heir)
    return (
      childInfo(s, f.heir)?.name +
      " owns your stake in " +
      t.name +
      ". You’ll hear how they get on."
    );
  const summary =
    `${t.name} · ${f.sites} ${f.sites === 1 ? "site" : "sites"} · ${f.staffed ? "Staffed" : "Skeleton crew"} · Cash ${money(f.cash)} · Debt ${money(f.debt)} · Last profit ${money(f.profit)} · Your ${stake(f)}% is worth ${money(price)}. Annual loss risk in ${city(s)}: ${risk(s, f)}% to lose ${money(-forecast(f, true))}, otherwise earn ${money(forecast(f, false))}.` +
    (f.debt ? " Repay $5,000 principal this year." : "") +
    (f.sites >= 4
      ? ` In 75% of lives there’s a separate ${crashRisk(f) * 100}% annual risk of losing everything in a crash.`
      : "");
  if (e.moved === s.age) return summary + " You’ve made this year’s decision.";
  function move(id: string, label: string, run: () => void) {
    offer(id, label, () => {
      e.moved = s.age;
      run();
    });
  }
  move("sell", "Sell your stake for " + money(price), () => {
    record(
      s,
      `You sold your ${stake(f)}% of ${t.name} for ${money(price)}. ` +
        (f.quality >= 2
          ? "The crew carried you out on a chair."
          : "Nobody signed the card."),
    );
    s.cash += price;
    delete e.firm;
  });
  if (f.ousted)
    return (
      summary + " The board runs the company. You still collect dividends."
    );
  function spend(id: string, label: string, cost: number, run: () => void) {
    if (f.cash >= cost)
      move(id, label + " · Company pays " + money(cost), () => {
        f.cash -= cost;
        run();
      });
  }
  if (!f.staffed)
    spend("hire", "Hire a team · Save 15 energy a year", 3000, () => {
      f.staffed = true;
      record(
        s,
        "You hired a crew at " +
          t.name +
          ". For once you went home before the last bus.",
      );
    });
  if (!f.upgraded)
    spend(
      "upgrade",
      t.project + " · 40% more at stake, 6 points less risk",
      8000,
      () => {
        f.upgraded = true;
        record(
          s,
          "You put $8,000 into " +
            t.name +
            ". Your new equipment arrived in eleven boxes.",
        );
      },
    );
  if (s.cash >= 10000)
    move("fund", "Put in $10,000 of your savings", () => {
      s.cash -= 10000;
      f.cash += 10000;
      record(s, "You put another $10,000 into " + t.name + ".");
    });
  if (!f.debt)
    move(
      "loan",
      "Borrow $20,000 · Guarantee it personally · Repay $5,000 a year plus 10% interest on the balance",
      () => {
        f.debt = 20000;
        f.cash += 20000;
        record(s, "You guaranteed a $20,000 loan for " + t.name + ".");
      },
    );
  if (f.stage === "private" && f.profit > 0)
    move(
      "funded",
      "Take $45,000 for 40% · Up to 55% chance of a board vote after a loss",
      () => {
        f.stage = "funded";
        f.cash += 45000;
        record(
          s,
          "You sold 40% of " +
            t.name +
            " for working capital. The investors got two board seats.",
        );
      },
    );
  if (f.staffed) {
    if (f.sites < 10000)
      spend("site", "Open another site", 15000, () => {
        f.sites++;
        record(s, `You opened site ${f.sites} for ${t.name}.`);
      });
    if (f.sites <= 5000 && f.sites >= 2) {
      const cost = 16000 * f.sites;
      spend(
        "rival",
        "Buy a rival · Double your sites · 25% chance half the new sites walk, rounded up",
        cost,
        () => {
          const lost = yearRoll(s, "empire:merger") < 0.25;
          f.sites += lost ? Math.floor(f.sites / 2) : f.sites;
          record(
            s,
            `You bought a rival. ${lost ? "Some of the managers walked." : "Every branch stayed."} You now have ${f.sites} sites.`,
          );
        },
      );
    }
    if (f.sites >= 12 && f.stage !== "listed" && f.profit > 0)
      move(
        "list",
        "Go public · Raise $1m · Keep 35% · Double good years · Up to 55% chance of a board vote after a loss and 18% annual takeover risk",
        () => {
          f.stage = "listed";
          f.cash += 1000000;
          record(
            s,
            "You took " +
              t.name +
              " public. The exchange gave you a brass bell. The cleaners asked for earplugs.",
          );
        },
      );
  }
  if (f.quality < 3)
    spend(
      "safety",
      "Pay for safer shifts · Cut loss risk by 6 points",
      4000 * f.sites,
      () => {
        f.quality++;
        record(
          s,
          "You paid for double cover on the late shift at " + t.name + ".",
        );
      },
    );
  if (f.quality > 0)
    move(
      "cut",
      "Skip checks · Gain $3,000 per site · Add 6 points of loss risk and up to 35% annual risk of injuries",
      () => {
        f.quality--;
        f.cash += 3000 * f.sites;
        record(
          s,
          "You signed off the checks at " +
            t.name +
            " without leaving your desk.",
        );
      },
    );
  if (!f.asked)
    for (const c of children(s).filter((c) => c.age >= 18)) {
      const odds = f.quality >= 2 ? 65 : 30;
      move(
        "give" + c.id,
        `Give your stake to ${c.name} · ${odds}% chance they accept · Up to 24% annual risk they lose it all`,
        () => {
          f.asked = c.id;
          if (yearRoll(s, "empire:" + c.id) * 100 < odds) {
            f.heir = c.id;
            record(
              s,
              `You gave ${c.name} your stake in ${t.name}. They moved your desk out that afternoon.`,
            );
          } else
            record(
              s,
              `${c.name} turned down ${t.name}. “I’ve got a job I like.”`,
            );
        },
      );
    }
  return (
    summary +
    " Outside investors consider profitable firms. Hire for $3,000 to expand. New sites cost $15,000. Buy rivals from two sites. List after a profit with twelve staffed sites."
  );
}
function menu(s: Life) {
  const e: Empire = s.empire ?? { assets: [], history: [], moved: 0 };
  const options: Record<string, string> = {};
  const commands = new Map<string, () => void>();
  const offer: Offer = (id, label, run) => {
    options["corp:" + id] = label;
    commands.set("corp:" + id, run);
  };
  const f = e.firm;
  const text = f?.issue
    ? dispute(s, f, offer)
    : f
      ? management(s, e, f, offer)
      : e.moved === s.age
        ? "You can start again next year."
        : openings(s, e, offer);
  if (!f?.issue) {
    for (const key of Object.keys(luxuries) as Luxury[]) {
      const a = luxuries[key];
      if (!e.assets.includes(key) && s.cash >= a.price)
        offer(
          key,
          (key === "gift" ? "Fund " : "Buy ") + a.name + " · " + money(a.price),
          () => {
            s.cash -= a.price;
            e.assets.push(key);
            s.mood = clamp(s.mood + 8);
            record(s, a.story);
          },
        );
    }
    offer("back", "Back", () => {});
  }
  const choice: Choice = {
    title: f?.issue ? trades[f.trade].name + " needs you" : "Business empire",
    text,
    options,
  };
  return { choice, commands, e };
}
export const empirePlan = (s: Life) => menu(s).choice;
export function empireAction(s: Life, id: string) {
  if (inside(s) || s.age < 18) return false;
  const { commands, e } = menu(s);
  const run = commands.get(id);
  if (!run) return false;
  if (id === "corp:back") return true;
  s.empire = e;
  const betrayal = e.firm?.issue === "betray";
  run();
  if (betrayal && e.firm) e.firm.partner = false;
  return true;
}
