import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { changeHome } from "../neighbours";
import { movePolitics } from "../politics/state";
import { leaveDistrict } from "../relocation";
import { city, clamp, currentHousing, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { takeHome } from "../lifestyle/wages";
import { brood, present, shift } from "../raising/state";
import {
  current,
  note,
  parent,
  places,
  prefix,
  reasons,
  wins,
  type Place,
  type Reason,
  type Stay,
} from "./state";
import { event, sceneFor } from "./scenes";

function move(s: Life) {
  leaveDistrict(s);
  movePolitics(s);
  changeHome(s);
  s.used.push("move");
}
function home(s: Life, a: Stay, ending: NonNullable<Stay["ending"]>) {
  a.to = s.age;
  a.ending = ending;
  if (ending === "flight") {
    note(
      s,
      "You left your luggage in the hall. Somebody else will have to settle the rent.",
    );
    return;
  }
  move(s);
  const forced = ending === "removed";
  const friend = s.people.friend;
  note(
    s,
    (forced
      ? "Two officers took you to the plane. Your washing was still out in " +
        places[a.place].name +
        ". "
      : "You used the return half of the ticket. ") +
      "Back in " +
      city(s) +
      ", " +
      (a.visits || friend.trust >= 55
        ? friend.name + " met you with the spare key. It no longer fitted."
        : s.age - a.from >= 5
          ? "the tram ran straight through the site of your old kitchen."
          : "your old room had a tenant.") +
      (a.roots > 55
        ? " You woke up homesick for " + places[a.place].name + "."
        : ""),
    forced ? -18 : a.roots > 55 ? -5 : 4,
  );
}
export function abroadYear(s: Life) {
  const a = current(s);
  if (!a) return;
  if (away(s)) {
    home(s, a, "flight");
    return;
  }
  if (s.age >= s.end) return;
  if ((a.status === "visitor" || a.status === "permit") && s.age > a.until) {
    a.status = "overstayed";
    note(
      s,
      "Your visa ran out. You can ask for a permit or leave. Each further year carries a 35% chance of removal.",
      -6,
    );
  } else if (a.status === "overstayed" && wins(s, "removal", 35)) {
    home(s, a, "removed");
    return;
  }
  if ((a.status === "permit" || a.status === "visitor") && s.age === a.until)
    note(
      s,
      "Your papers expire this year. Apply in Somewhere else or use your return ticket.",
    );
  if (a.language < 60) a.language++;
  if (a.roots < 20) s.mood = clamp(s.mood - 2);
  if (a.rank && a.status !== "overstayed" && s.age <= retirementAge) {
    const income = takeHome(s, places[a.place].pay * a.rank);
    s.cash += income;
    if (a.rank === 3) s.skill = clamp(s.skill + 1);
    if (s.age === retirementAge || s.age === a.from + 1)
      note(
        s,
        "Your " +
          ["", "packing", "dispatch", "supervising"][a.rank] +
          " shifts brought in " +
          money(income) +
          (s.age === retirementAge ? ". You handed in the locker key." : "."),
      );
  }
}
type Menu = { choice: Choice; run: Record<string, () => void> };
function plan(s: Life, destination?: Place): Menu {
  const options: Record<string, string> = {};
  const run: Menu["run"] = {};
  let title = "Somewhere else",
    text = "";
  const add = (key: string, label: string, fn: () => void) => {
    options[prefix + key] = label;
    run[key] = fn;
  };
  const menu = () => {
    add("close", "Close", () => {});
    return { choice: { title, text, options }, run };
  };
  const a = current(s);
  const used = s.used.includes("abroad:plan");
  if (!a) {
    text =
      "Your job and household budget stay on the books in " +
      city(s) +
      ". Fares include the journey back. Moving costs 20 energy, ends public office and costs local clients. A refusal costs $100 and this year’s attempt.";
    const block =
      s.late?.place || s.dropout
        ? "Leave your current living arrangement first."
        : used || s.used.includes("move")
          ? "Try again next year."
          : s.mortgage !== undefined
            ? "Sell your flat first."
            : s.crime?.case
              ? "Settle the court case first."
              : s.energy < 20
                ? "Rest until you have 20 energy."
                : "";
    if (block) {
      text = block;
      return menu();
    }
    if (!destination) {
      for (const key of Object.keys(places) as Place[]) {
        const p = places[key];
        add(
          key,
          p.name +
            " · from " +
            money(p.fare) +
            " · shifts from " +
            money(p.pay) +
            "/yr",
          () => {
            s.choice = plan(s, key).choice;
          },
        );
      }
      return menu();
    }
    const p = places[destination];
    title = p.name;
    const past = s.abroad
      ?.slice()
      .reverse()
      .find((x) => x.place === destination);
    const citizen = past?.status === "citizen";
    const experience = past?.language ?? 0;
    const debt = s.cash < 0 || (s.bank?.debt ?? 0) > 0;
    const routes: Record<Reason, [string, number, number, number]> = {
      adventure: ["Adventure", 0, 100, 1],
      escape: ["A clean break", 200, 88, 2],
      work: ["Work", 600, 50 + Math.floor(s.skill / 3), 3],
      study: ["Study", 1500, 80, 4],
      love: ["Love", 400, 45 + Math.floor(s.people.peer.trust / 2), 4],
      debts: ["Get away from debts", 0, 65, 1],
      retire: ["Retire", 900, 85, 6],
    };
    for (const why of reasons) {
      if (
        (why === "retire" && s.age < retirementAge) ||
        (why === "love" && !s.dating) ||
        (why === "debts" && !debt) ||
        (why === "work" && s.age >= retirementAge)
      )
        continue;
      const [label, fee, base, years] = routes[why];
      const cost = p.fare + fee;
      const odds =
        citizen || why === "adventure"
          ? 100
          : Math.max(
              5,
              Math.min(
                98,
                base +
                  p.bonus +
                  Math.floor(experience / 5) -
                  Math.floor((s.crime?.heat ?? 0) / 3) -
                  (past?.ending === "removed" ? 30 : 0),
              ),
            );
      const status = citizen ? "citizen" : years <= 2 ? "visitor" : "permit";
      const short = cost > s.cash && why !== "debts";
      const offer =
        label +
        " · " +
        money(cost) +
        " · " +
        status +
        (citizen ? "" : " for " + years + (years === 1 ? " year" : " years")) +
        " · " +
        odds +
        "%";
      if (short) {
        text += " " + offer + " (short " + money(cost - s.cash) + ").";
        continue;
      }
      add(destination + ":" + why, offer, () => {
        s.used.push("abroad:plan");
        if (!wins(s, "entry:" + destination + why, odds)) {
          s.cash -= 100;
          note(
            s,
            "The refusal arrived with a receipt for $100. Both sheets were stamped APPROVED FOR POSTAGE.",
            -4,
          );
          return;
        }
        s.cash -= cost;
        s.energy -= 20;
        move(s);
        if (["stay", "share"].includes(currentHousing(s)))
          s.home = "Temporary room";
        s.people.friend.trust = clamp(s.people.friend.trust - 8);
        const stay: Stay = {
          place: destination,
          reason: why,
          from: s.age,
          last: s.age,
          status,
          until: s.age + years,
          language: clamp(experience + (why === "study" ? 25 : 0)),
          roots: past ? Math.floor(past.roots / 2) : why === "love" ? 24 : 5,
          sent: 0,
          visits: 0,
          rank: why === "work" ? 1 : 0,
          friend: s.abroad?.at(-1)?.friend ?? "stranger",
          seen: [],
        };
        (s.abroad ??= []).push(stay);
        if (why === "study") s.skill = clamp(s.skill + 6);
        if (why === "love")
          s.people.peer.closeness = clamp(s.people.peer.closeness + 6);
        note(
          s,
          "You moved to " +
            p.name +
            ". " +
            p.first +
            " " +
            {
              adventure:
                "Your return ticket is good for longer than your visa.",
              escape: "You give the neighbours your middle name.",
              work: "Your first job here is packing boxes after work.",
              study:
                "Your first essay comes back covered in tiny, courteous corrections.",
              love:
                s.people.peer.name + " has already picked a side of the bed.",
              debts:
                "The bank found your new number before your family did. You still owe every dollar.",
              retire: "You spend Monday watching other people go to work.",
            }[why],
          3,
        );
      });
    }
    if (debt)
      text +=
        " You can put a debt escape fare on your account, even below zero. Debts follow you.";
    add("back", "Compare places", () => {
      s.choice = abroadPlan(s);
    });
    return menu();
  }
  const p = places[a.place];
  const years = s.age - a.from;
  const limited = a.status === "visitor" || a.status === "permit";
  const legal = a.status !== "overstayed";
  title = p.name;
  text =
    "Year " +
    (years + 1) +
    " · " +
    a.status +
    (limited
      ? " through age " + a.until
      : legal
        ? ""
        : " · 35% risk of removal each year") +
    ". Language " +
    a.language +
    "/100. Local ties " +
    a.roots +
    "/100. " +
    (a.rank && legal && s.age < retirementAge
      ? "Extra shifts bring in " +
        money(takeHome(s, p.pay * a.rank)) +
        " a year. "
      : "") +
    (used ? "You’ve made this year’s plan." : "Choose one plan this year.");
  function doPlan(key: string, label: string, fn: () => void, cost = 0) {
    if (used || (cost && s.cash < cost)) return;
    add(key, label + (cost ? " · " + money(cost) : ""), () => {
      s.used.push("abroad:plan");
      s.cash -= cost;
      fn();
    });
  }
  if (limited || !legal || a.status === "resident") {
    const target =
      a.status === "resident"
        ? "citizen"
        : a.status === "permit" && years >= 4 && a.language >= 30
          ? "resident"
          : "permit";
    if (target !== "citizen" || (years >= 8 && a.language >= 60)) {
      const odds = Math.min(
        98,
        Math.round(
          (legal ? 60 : 28) +
            p.bonus +
            a.language / 4 +
            a.roots / 5 +
            a.rank * 4,
        ),
      );
      doPlan(
        "papers",
        (target === "permit" && a.status === "permit"
          ? "Renew permit"
          : "Apply · " + target) +
          " · " +
          odds +
          "%",
        () => {
          if (!wins(s, "papers", odds)) {
            note(
              s,
              "They sent the application back. The witness to your signature needs a witness.",
              -4,
            );
            return;
          }
          a.status = target;
          a.until = s.age + 3;
          note(
            s,
            target === "citizen"
              ? "At the citizenship ceremony you knew the second verse. The minister had it written on a cuff."
              : target === "resident"
                ? "The clerk crossed out the box marked DATE OF DEPARTURE. You waited for them to put it back."
                : "Your permit came through. Three more years.",
            8,
          );
        },
        300,
      );
    }
    text +=
      " Papers cost $300. Residency takes four years, a permit and 30 language. Citizenship takes eight years, residency and 60 language.";
  }
  if (a.language < 100)
    doPlan("class", "Evening language class", () => {
      a.language = clamp(a.language + 18);
      s.skill = clamp(s.skill + 2);
      note(
        s,
        a.language < 50
          ? "You asked for a roll of stamps and got invited to a christening."
          : "You made the class laugh on purpose.",
        3,
      );
    });
  if (legal && a.status !== "visitor" && a.rank < 3 && s.age < retirementAge) {
    const odds = Math.min(
      95,
      Math.round(
        55 +
          p.bonus +
          s.skill / 4 +
          a.language / 3 -
          20 * a.rank +
          (s.pay ? 5 : 0),
      ),
    );
    doPlan(
      "job",
      ["Pack boxes", "Run dispatch", "Supervise the depot"][a.rank] +
        " · " +
        odds +
        "% · " +
        money(takeHome(s, p.pay * (a.rank + 1))) +
        "/yr",
      () => {
        if (!wins(s, "job", odds)) {
          note(
            s,
            "Your qualifications need translating. So does the list of approved translators.",
            -3,
          );
          return;
        }
        a.rank++;
        s.skill = clamp(s.skill + 4);
        note(
          s,
          [
            "",
            "They put you on packing. You used to sign the orders.",
            "You put the whole south coast on one van and got it there by lunch.",
            "Forty people now ask you what to do. On Monday you had to ask where the switches were.",
          ][a.rank],
          5,
        );
      },
    );
  }
  if (a.rank)
    doPlan("quit", "Give up the extra shifts", () => {
      a.rank = 0;
      note(s, "You have your evenings back.", 5);
    });
  doPlan(
    "club",
    a.friend === "stranger"
      ? "Join the supper club"
      : "Cook for the neighbours",
    () => {
      a.roots = clamp(a.roots + 16);
      const first = a.friend === "stranger";
      if (first) a.friend = "close";
      note(
        s,
        first
          ? "Kit is here for six months. They show you where to buy a decent pan."
          : "You own twelve chairs now. On Sunday you had to borrow two.",
        6,
      );
    },
  );
  const id = parent(s);
  if (id)
    doPlan(
      "send",
      "Send money to " + s.people[id].name,
      () => {
        a.sent += 600;
        s.people[id].trust = clamp(s.people[id].trust + 8);
        note(
          s,
          a.sent === 600
            ? "They said to keep it. Then the boiler went."
            : "The receipt went in the biscuit tin with the others.",
        );
      },
      600,
    );
  doPlan(
    "visit",
    "Visit " + city(s),
    () => {
      a.visits++;
      s.people.friend.trust = clamp(s.people.friend.trust + 10);
      if (id) s.people[id].closeness = clamp(s.people[id].closeness + 12);
      note(
        s,
        a.visits === 1
          ? "You came home with an empty case and took half the supermarket back."
          : "You knew which bus to catch this time.",
        8,
      );
    },
    Math.floor(p.fare / 2),
  );
  const child = brood(s).find((c) => present(s, c));
  if (child)
    doPlan("read", "Read with " + child.name + " in both languages", () => {
      shift(s, child, { warm: 6, trust: 4 });
      a.language = clamp(a.language + 8);
      note(s, child.name + " corrected the wolf’s accent.", 5);
    });
  add("return", "Move back to " + city(s) + " · fare paid", () =>
    home(s, a, "returned"),
  );
  return menu();
}
export function abroadPlan(s: Life) {
  return plan(s).choice;
}
export function abroadAction(s: Life, id: string) {
  const [key, arg, extra] = id.slice(prefix.length).split(":");
  if (extra !== undefined || s.age < 18 || away(s)) return false;
  if (key === "event" && arg) return event(s, arg);
  const route = id.slice(prefix.length);
  const menu = plan(
    s,
    arg && Object.hasOwn(places, key) ? (key as Place) : undefined,
  );
  if (!Object.hasOwn(menu.run, route)) return false;
  menu.run[route]();
  return true;
}
export function abroadBirthday(s: Life, wait: boolean) {
  if (
    wait ||
    s.late?.due.length ||
    s.seed === 42 ||
    s.missing === undefined ||
    away(s)
  )
    return null;
  const a = current(s);
  return a ? sceneFor(s, a) : null;
}
