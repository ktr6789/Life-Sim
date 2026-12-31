import type { Life } from "../life";
import { children } from "../relationships/parenting";
import { money, clamp } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import {
  childrenAtHome,
  partyChild,
  record,
  share,
  trades,
  value,
  type Firm,
} from "./state";
import { closeFirm } from "./year";

export type Offer = (id: string, label: string, run: () => void) => void;
export function dispute(s: Life, f: Firm, offer: Offer) {
  const e = s.empire!,
    t = trades[f.trade];
  function resolve(text: string, by = 0, cost = 0) {
    f.cash -= cost;
    f.quality = Math.max(0, Math.min(3, f.quality + by));
    delete f.issue;
    record(s, text);
  }
  function pay(cost: number, label: string, text: string) {
    if (f.cash >= cost)
      offer("pay", label + " · Company pays " + money(cost), () =>
        resolve(text, 1, cost),
      );
    else if (s.cash >= cost)
      offer("pay", label + " · Pay " + money(cost) + " yourself", () => {
        s.cash -= cost;
        resolve(text, 1);
      });
  }
  function oust() {
    f.ousted = true;
    resolve(
      "The board sacked you from " +
        t.name +
        ". You kept your shares. Your pass stopped working before lunch.",
    );
  }
  switch (f.issue) {
    case "broke": {
      const cost = 5000 - f.cash;
      if (s.cash >= cost)
        offer(
          "rescue",
          "Cover the gap and leave $5,000 · Pay " + money(cost),
          () => {
            s.cash -= cost;
            f.cash += cost;
            resolve("You paid the crew out of your own savings.");
          },
        );
      offer(
        "fold",
        "File for bankruptcy · Lose your stake and up to " +
          money(f.debt) +
          " in cash",
        () => closeFirm(s, "You signed the last payslip."),
      );
      return (
        "Payroll is short by " +
        money(-f.cash) +
        ". A rescue costs " +
        money(cost) +
        "."
      );
    }
    case "strike":
      pay(
        3000 * f.sites,
        "Pay the missing overtime",
        "You paid the overtime. The picket line turned into a queue for the kettle.",
      );
      offer("lock", "Lock them out · Lose your team and goodwill", () => {
        f.staffed = false;
        f.profit = 0;
        resolve(
          "You broke the strike. Nobody came back for Monday’s shift.",
          -2,
        );
      });
      return "Your team is on strike. The time clock has been rounding every shift down.";
    case "harm":
      pay(
        6000 * f.sites,
        "Recall the product and cover treatment",
        t.harm + " You called every customer yourself.",
      );
      offer(
        "deny",
        "Blame the supplier · Lose goodwill and your upgrade",
        () => {
          f.upgraded = false;
          f.profit = 0;
          resolve(
            t.harm +
              " You denied responsibility. A nurse read your letter on the news.",
            -2,
          );
        },
      );
      return t.harm + " The supplier warned you in March.";
    case "birthday": {
      // They can turn 18 while you’re abroad and the question waits.
      const name = (
        partyChild(s) ??
        childrenAtHome(s)[0] ??
        children(s).at(-1) ?? { name: "Your child" }
      ).name;
      offer("cake", "Leave on time · Miss the order", () => {
        s.mood = clamp(s.mood + 5);
        resolve(
          "You got to " + name + "’s birthday before the candles melted.",
          1,
        );
      });
      offer("work", "Work late · Company earns $8,000 · Lose 8 mood", () => {
        s.mood = clamp(s.mood - 8);
        f.cash += 8000;
        resolve(
          "You worked through " +
            name +
            "’s birthday. Your slice was in the fridge with a fork already in it.",
          -1,
        );
      });
      return (
        name + "’s party starts at four. A customer needs a quote by five."
      );
    }
    case "sabotage":
      pay(
        4000,
        "Hire an investigator",
        "You traced the fake cancellations to Quay Nine. Their director apologised in print.",
      );
      offer("ignore", "Rebuild the order book · Lose goodwill", () => {
        f.profit = 0;
        resolve(
          "You spent the winter explaining that you were still open.",
          -1,
        );
      });
      return "Quay Nine sent your customers a convincing notice of your liquidation.";
    case "betray":
      pay(
        10000,
        "Buy out your co-founder",
        "Dev diverted orders to their own company. You bought out Dev. They left with the coffee machine and no clients.",
      );
      offer(
        "split",
        "Let Dev leave with half the sites, rounded down, and half the cash",
        () => {
          f.sites = Math.ceil(f.sites / 2);
          f.cash = Math.ceil(f.cash / 2);
          f.profit = 0;
          resolve(
            "Dev copied the client list and opened across the road. You changed the locks.",
          );
        },
      );
      return "Your co-founder Dev has been diverting orders to their own company.";
    case "board":
      offer("quit", "Step down · Keep your shares", oust);
      offer("fight", "Force a vote · 40% chance to stay", () =>
        yearRoll(s, "empire:board") < 0.4
          ? resolve(
              "You survived the board vote by one hand. It belonged to the night supervisor.",
            )
          : oust(),
      );
      return "Your investors want a new chief executive. Your name is missing from next month’s roster.";
    case "bid": {
      const price = share(f, Math.floor(value(f) * 1.2));
      function sell() {
        s.cash += price;
        record(
          s,
          "Quay Nine took over " +
            t.name +
            ". You received " +
            money(price) +
            ".",
        );
        delete e.firm;
        e.moved = s.age;
      }
      offer("accept", "Accept " + money(price), sell);
      offer(
        "resist",
        "Fight the bid · 55% chance of a forced sale for " + money(price),
        () =>
          yearRoll(s, "empire:defence") < 0.55
            ? sell()
            : resolve(
                "You fought off a hostile takeover. The staff bought enough shares to swing the vote.",
              ),
      );
      return "Quay Nine went straight to your shareholders with a hostile bid.";
    }
    default:
      return "";
  }
}
