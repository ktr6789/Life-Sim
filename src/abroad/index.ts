import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { roadName } from "../belief/state";
import { changeHome } from "../neighbours";
import { movePolitics } from "../politics/state";
import { leaveDistrict } from "../relocation";
import { city, clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { income } from "../workload";
import { vary } from "../wording";
import {
  dependants,
  localBudget,
  localYear,
  projects,
  returnRoom,
  risk,
  setJob,
  settle,
  wage,
} from "./local";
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
import {
  farAnswer,
  farStay,
  farYear,
  fromHome,
  goodbye,
  metThere,
  parted,
} from "./partner";
import { event, sceneFor } from "./scenes";

// Anywhere with people who’d notice you’d gone. A private faith travels.
const needed = (s: Life) =>
  !!s.belief?.road && !["quiet", "against"].includes(s.belief.road);
function move(s: Life) {
  leaveDistrict(s);
  movePolitics(s);
  changeHome(s);
  s.used.push("move");
}
function home(s: Life, a: Stay, ending: NonNullable<Stay["ending"]>) {
  const left = metThere(s, a);
  a.to = s.age;
  a.ending = ending;
  if (ending === "flight") {
    if (left) parted(s, a);
    note(
      s,
      "You left your luggage in the hall. Somebody else will have to settle the rent.",
    );
    return;
  }
  returnRoom(s);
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
          : vary(
              s,
              [
                "your old room had a tenant.",
                "nobody had noticed you were gone except the library.",
                "the man at the kiosk asked where you’d been. You told him, and he gave you the wrong paper.",
                "you stood at the wrong bus stop for forty minutes. It had been the right one when you left.",
              ],
              0,
            )) +
      (a.roots > 55
        ? " You woke up homesick for " + places[a.place].name + "."
        : ""),
    forced ? -18 : a.roots > 55 ? -5 : 4,
  );
  if (left && ending !== "returned") parted(s, a);
}
export function abroadYear(s: Life) {
  farYear(s);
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
      "Your visa ran out. Your employer struck you off the books. Check Somewhere else for day work and the risk of removal.",
      -6,
    );
  } else if (a.status === "overstayed" && wins(s, "removal", risk(a))) {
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
  localYear(s, a);
}
// Out of the country in a hurry, with nothing stamped. Only for people with nowhere else to go.
export const canFlee = (s: Life) =>
  !current(s) &&
  !s.late?.place &&
  !s.dropout &&
  !needed(s) &&
  s.mortgage === undefined &&
  !s.crime?.case &&
  !away(s);
export function flee(s: Life, place: Place) {
  const family = dependants(s) > 0;
  const past = s.abroad
    ?.slice()
    .reverse()
    .find((x) => x.place === place);
  move(s);
  const stay: Stay = {
    place,
    reason: "escape",
    from: s.age,
    last: s.age,
    status: "permit",
    until: s.age + 6,
    language: past?.language ?? 0,
    roots: 5,
    sent: 0,
    visits: 0,
    rank: 0,
    family: family ? "together" : "alone",
    contact: 20,
    alias: 0,
    shop: 0,
    welcome: 0,
    reunion: 0,
    friend: s.abroad?.at(-1)?.friend ?? "stranger",
    seen: [],
  };
  (s.abroad ??= []).push(stay);
  settle(s, stay);
}
type Menu = { choice: Choice; run: Record<string, () => void> };
function plan(s: Life, destination?: Place, reason?: Reason): Menu {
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
      "You give up your room and job in " +
      city(s) +
      ". A refusal costs $100 and this year’s attempt.";
    const block =
      s.late?.place || s.dropout
        ? "Leave your current living arrangement first."
        : needed(s)
          ? "They need you at " + roadName(s) + ". Leave there first."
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
      text = block + fromHome(s, add);
      return menu();
    }
    if (!destination) {
      text +=
        " The move takes 20 energy and ends any public office or local business. Pensions carry on, and the fare home is paid. You’d come back to a temporary room and look for work.";
      for (const key of Object.keys(places) as Place[]) {
        const p = places[key];
        add(
          key,
          p.name +
            " · from " +
            money(p.fare) +
            " · rent " +
            money(p.rent) +
            "/mo",
          () => {
            s.choice = plan(s, key).choice;
          },
        );
      }
      text += fromHome(s, add);
      return menu();
    }
    const p = places[destination];
    title = p.name;
    text += ` Rent’s ${money(p.rent)} a month and everything else ${money(p.food)}.`;
    if (s.age < retirementAge)
      text += ` Only a work permit comes with a job, as a ${p.jobs[0].toLowerCase()} on ${money(p.pay)} a month before tax.`;
    const dear: string[] = [];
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
      if (reason && why !== reason) continue;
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
        dear.push(`${label} ${money(cost)}`);
        continue;
      }
      const family = dependants(s);
      if (family && !reason) {
        add(destination + ":" + why, offer, () => {
          s.choice = plan(s, destination, why).choice;
        });
        continue;
      }
      if (family)
        text +=
          " " +
          offer +
          ". Family costs $800 each plus $200 rent each per month. You can send for them later. Time apart costs trust and closeness.";
      const depart = (together: boolean) => {
        s.used.push("abroad:plan");
        if (!wins(s, "entry:" + destination + why, odds)) {
          s.cash -= 100;
          note(
            s,
            vary(
              s,
              [
                "The refusal arrived with a receipt for $100. Both sheets were stamped APPROVED FOR POSTAGE.",
                "They turned you down. It cost $100. The officer said that your photograph looked like somebody who was going to be turned down.",
                "It was a no, and $100. There was a survey in the envelope, asking how you’d found it.",
              ],
              0,
            ),
            -4,
          );
          return;
        }
        s.cash -= cost + (together ? 800 * family : 0);
        s.energy -= 20;
        move(s);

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
          family: !family ? "alone" : together ? "together" : "apart",
          contact: 20,
          alias: 0,
          shop: 0,
          welcome: 0,
          reunion: 0,
          friend: s.abroad?.at(-1)?.friend ?? "stranger",
          seen: [],
        };
        // Whoever stayed behind there is where you left them.
        const waiting = farStay(s)?.place === destination;
        if (waiting) {
          stay.love = { name: s.people.peer.name, how: "there", age: s.age };
          stay.roots = clamp(stay.roots + 15);
          s.people.peer.closeness = clamp(s.people.peer.closeness + 15);
          s.people.peer.trust = clamp(s.people.peer.trust + 6);
        }
        (s.abroad ??= []).push(stay);
        settle(s, stay);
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
              work:
                "You started as " +
                p.jobs[0] +
                ". Your old references stayed in the case.",
              study:
                "Your first essay comes back covered in tiny, courteous corrections.",
              love:
                s.people.peer.name +
                (waiting
                  ? " had kept your side of the bed for your coat."
                  : together
                    ? " has already picked a side of the bed."
                    : " waved until the glass doors shut."),
              debts:
                "The bank found your new number before your family did. You still owe every dollar.",
              retire: "You spend Monday watching other people go to work.",
            }[why],
          3,
        );
      };
      const route = destination + ":" + why;
      if (!family) add(route, offer, () => depart(false));
      else {
        if (s.cash >= cost + 800 * family)
          add(
            route + ":together",
            "Bring the family · " + money(cost + 800 * family),
            () => depart(true),
          );
        add(route + ":apart", "Go alone · " + money(cost), () => depart(false));
      }
    }
    if (dear.length) text += ` You can’t afford · ${dear.join(", ")}.`;
    if (debt)
      text += " Borrow the escape fare even below zero. Debts follow you.";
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
        : " · " + risk(a) + "% risk of removal each year") +
    `. Out of 100, your language is ${a.language}, local ties ${a.roots} and ${p.local}’s trust ${a.contact}. ` +
    localBudget(s) +
    (used
      ? " You’ve made this year’s plan."
      : years < 2
        ? " You can carry out one plan a year."
        : "");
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
      const onCredit = target === "permit" && s.cash < 300;
      doPlan(
        "papers",
        (target === "permit" && a.status === "permit"
          ? "Renew permit"
          : "Apply · " + target) +
          " · " +
          odds +
          "%" +
          (onCredit ? " · $300 on credit" : ""),
        () => {
          if (onCredit) s.cash -= 300;
          if (!wins(s, "papers", odds)) {
            note(
              s,
              vary(
                s,
                [
                  "They sent the application back. The witness to your signature needs a witness.",
                  "They returned your application. The photograph was the right size. Your head wasn’t.",
                  "Application refused. The box marked OPTIONAL had been compulsory since March.",
                  "They sent your papers back in the envelope you’d addressed so hopefully to yourself.",
                ],
                0,
              ),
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
                : vary(
                    s,
                    [
                      "Your permit came through. Three more years.",
                      "A stamp bought you three more years. You put the kettle on.",
                      "Three years on the new permit. You wrote the expiry date on the fridge.",
                      "They approved your permit for three years. You finally unpacked the last bag.",
                    ],
                    0,
                  ),
            8,
          );
        },
        onCredit ? 0 : 300,
      );
    }
    // Only the next step, and only until you can take it.
    if (target === "permit")
      text +=
        a.status === "permit"
          ? " Residency takes four years and 30 language."
          : " After a permit comes residency, at four years and 30 language.";
    else if (target === "citizen" && (years < 8 || a.language < 60))
      text += " Citizenship takes eight years and 60 language.";
    if (target !== "permit" && s.cash < 300) text += " Papers cost $300.";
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
  const wait = a.hired !== undefined && s.age - a.hired < a.rank * 2;
  if (wait && a.rank < 3 && s.age < retirementAge)
    text += " Next opening at " + (a.hired! + a.rank * 2) + ".";
  if (
    !wait &&
    legal &&
    a.status !== "visitor" &&
    a.rank < 3 &&
    s.age < retirementAge
  ) {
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
      p.jobs[a.rank] +
        " · " +
        odds +
        "% · " +
        money(income(s, wage(a, a.rank + 1))) +
        "/mo after tax",
      () => {
        if (!wins(s, "job", odds)) {
          note(
            s,
            "Your qualifications need translating. So does the list of approved translators.",
            -3,
          );
          return;
        }
        setJob(s, a, a.rank + 1);
        s.skill = clamp(s.skill + 4);
        note(
          s,
          "You started as " +
            s.job +
            ". " +
            [
              "",
              "You took the badge home. It says TRAINEE.",
              "You now train the person who turned you down.",
              "Forty people asked you what to do. You had to ask where the switches were.",
            ][a.rank],
          5,
        );
      },
    );
  }
  if (a.rank)
    doPlan("quit", "Resign · lose your pay", () => {
      setJob(s, a, 0);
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
          : vary(
              s,
              [
                "You own twelve chairs now. On Sunday you had to borrow two.",
                "You sent the neighbours home with leftovers. By Tuesday every container was back, full of something different.",
                "Somebody brought a folding table to supper. Nobody took it home.",
                "You cooked for the neighbours. The last two stayed to dry up and missed the last bus.",
                "The new neighbour brought a dish you knew from home. You both claimed the other one had it wrong.",
                "You put the pot in the middle and handed out spoons. For once you heard the clock tick.",
              ],
              0,
            ),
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
  if (legal)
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
  projects(s, a, doPlan, () => home(s, a, "funeral"));
  const child = a.family !== "apart" && brood(s).find((c) => present(s, c));
  if (child)
    doPlan("read", "Read with " + child.name + " in both languages", () => {
      shift(s, child, { warm: 6, trust: 4 });
      a.language = clamp(a.language + 8);
      note(s, child.name + " corrected the wolf’s accent.", 5);
    });
  const there = metThere(s, a);
  add(
    "return",
    "Move back to " +
      city(s) +
      " · fare paid" +
      (a.rank ? " · lose this job" : "") +
      " · to a temporary room",
    () => {
      if (there) s.choice = bye!.choice;
      else home(s, a, "returned");
    },
  );
  const bye = there ? goodbye(s, a, () => home(s, a, "returned")) : undefined;
  if (bye) Object.assign(run, bye.run);
  return menu();
}
export { atDistance, farBirthday } from "./partner";
export function abroadPlan(s: Life) {
  return plan(s).choice;
}
export function abroadAction(s: Life, id: string) {
  const [key, arg, extra, overflow] = id.slice(prefix.length).split(":");
  if (overflow !== undefined || s.age < 18 || away(s)) return false;
  if (key === "event" && arg) return event(s, arg);
  if (key === "back" && !current(s)) {
    s.choice = abroadPlan(s);
    return true;
  }
  const route = id.slice(prefix.length);
  if (key === "love") return farAnswer(s, arg);
  const menu = plan(
    s,
    arg && Object.hasOwn(places, key) ? (key as Place) : undefined,
    extra && reasons.includes(arg as Reason) ? (arg as Reason) : undefined,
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
