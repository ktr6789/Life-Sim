import type { Life, Choice } from "../life";
import { begin } from "../crime/state";
import { arrest } from "../crime/law";
import { flown } from "../orbit/state";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { canHaul, finish, fresh, note, type Haul } from "./state";
import {
  routes,
  loads,
  flying,
  illicit,
  schedules,
  type Route,
  type Load,
  type Run,
} from "./routes";
import { dispatch, delivery } from "./dispatch";
import { haulBirthday } from "./events";
export { haulBirthday, canHaul, type Haul };

export function haulYear(s: Life) {
  const q = s.haul;
  if (!q || q.end) return;
  q.tired = Math.max(0, q.tired - 1);
  if (!q.debt) return;
  if (s.cash < 4000) {
    q.debt = q.fleet = 0;
    finish(s, "broke");
  } else {
    s.cash -= 4000;
    q.debt -= 4000;
    note(
      s,
      "The bank took $4,000 for the lorry. " +
        (q.debt ? money(q.debt) + " left to pay." : "The lorry is yours."),
    );
  }
}
function hearing(s: Life): Choice {
  const q = s.haul!,
    r = q.runs.at(-1)!;
  return {
    title: "The public hearing",
    text:
      (r.result === "death"
        ? "One person died. The clerk reads their name before yours. "
        : "The injured passenger is still off work. ") +
      (r.hours === "fake"
        ? "The chair has two different copies of your hours. "
        : "The chair asks when you last slept. ") +
      "The room waits for you to answer.",
    options: {
      "haul:evidence":
        "Give the full account · three years off work" +
        (q.licence === "fake" && flying(r.route) ? " · fraud charge" : ""),
      "haul:surrender": "Surrender your licences for good",
    },
  };
}
function charge(s: Life) {
  begin(s);
  arrest(s, "fraud", 80);
}
function qualify(q: Haul, r: Route) {
  const air = q.runs.filter(
    (t) => flying(t.route) && t.result === "paid",
  ).length;
  if (flying(r))
    return (
      q.licence !== "none" &&
      air >= (r === "night" ? 1 : r === "captain" ? 4 : r === "jet" ? 3 : 0)
    );
  return (
    r === "van" ||
    (q.lorry &&
      (r !== "ice" ||
        q.runs.some((t) => t.route === "long" && t.result === "paid")))
  );
}
function offers(s: Life, q: Haul, r: Route): Load[] {
  return routes[r][4].filter((l) => {
    if (
      (l === "fish" && !s.sea?.trips) ||
      (l === "payroll" && (!s.empire?.firm || s.empire.firm.heir))
    )
      return false;
    if (
      (l === "locust" && q.answers.drift?.yes === false) ||
      (l === "jets" && q.answers.list?.yes)
    )
      return false;
    if (l === "convoy" && q.answers.vic && !q.answers.vic.yes) return false;
    return !q.runs.some(
      (t) =>
        t.load === l &&
        ["lift", "convoy", "hearts", "maid"].includes(l) &&
        t.result === "paid",
    );
  });
}
function terms(
  s: Life,
  q: Haul,
  route: Route,
  load: Load,
  hours: Run["hours"],
) {
  const [, miles, rate, risk] = routes[route];
  const air = flying(route),
    falsePapers = air && q.licence === "fake";
  const rig = route === "long" || route === "ice" ? q.fleet : 0;
  const pay =
    miles * rate +
    loads[load][2] +
    rig * 2600 +
    (hours === "rest" ? 0 : hours === "late" ? 1600 : 3600);
  const crash = Math.max(
    0,
    risk +
      (hours === "rest" ? 0 : hours === "late" ? 5 : 13) +
      q.tired * 3 +
      (falsePapers ? 5 : 0) -
      (q.answers.pair?.yes ? 2 : 0) -
      (route === "ice" && q.answers.buoy?.yes ? 3 : 0),
  );
  const caught =
    (illicit.includes(load) ? (q.answers.bell?.yes ? 35 : 20) : 0) +
    (falsePapers ? 20 : 0) +
    (hours === "fake" ? 10 : 0);
  const cost =
    (hours === "rest" ? 20 : hours === "late" ? 30 : 35) + (q.injured ? 5 : 0);
  const tired =
    hours === "rest" ? 0 : Math.min(4, q.tired + (hours === "late" ? 2 : 4));
  const home = hours === "rest" ? 2 : hours === "late" ? -4 : -8;
  const label =
    {
      rest: "Sleep between shifts",
      late: "Extra shift",
      fake: "Fake hours",
    }[hours] +
    " · +" +
    money(pay) +
    (crash
      ? " · " + crash + "% crash" + (q.injured ? "" : " (8% injury)")
      : "") +
    (caught ? " · " + caught + "% caught" : "") +
    (s.dating ? " · home" + (home > 0 ? "+" : "") + home : "") +
    " · " +
    cost +
    " energy";
  function run() {
    const draw = yearRoll(s, "haul:run") * 100;
    const result =
      draw < crash
        ? yearRoll(s, "haul:fatal") < 0.2
          ? "death"
          : "crash"
        : draw < crash + caught
          ? "caught"
          : "paid";
    q.runs.push({ age: s.age, route, load, hours, result });
    q.tired = tired;
    spendEnergy(s, cost);
    if (s.dating)
      s.people.peer.closeness = clamp(s.people.peer.closeness + home);
    if (result === "paid") {
      s.cash += pay;
      note(
        s,
        delivery(q, load, loads[load][1]) + " You earned " + money(pay) + ".",
      );
      if (s.dating && home < 0)
        note(
          s,
          s.people.peer.name +
            " stopped setting a place for you on work nights.",
        );
    } else if (result === "caught") {
      q.ban = s.age + 2;
      note(
        s,
        "Bell asked for your papers. This time she kept them. No pay and a two-year ban.",
      );
      if (falsePapers || hours === "fake") {
        if (falsePapers) q.licence = "none";
        charge(s);
      } else {
        const c = begin(s);
        c.heat = clamp(c.heat + 15);
      }
    } else {
      if (!q.injured && yearRoll(s, "haul:injury") < 0.08) {
        q.injured = s.age;
        s.fitness = clamp(s.fitness - 25);
        note(s, "Your knee never fully healed. Every run takes 5 more energy.");
      }
      s.mood = clamp(s.mood - (result === "death" ? 30 : 12));
      note(
        s,
        (air
          ? "Your plane came down short of the runway. "
          : "You crossed the centre line and hit a car. ") +
          (result === "death"
            ? "One person died."
            : "A passenger was taken to hospital."),
      );
      s.choice = hearing(s);
    }
  }
  return { label, run, cost, pay };
}
// Build the menu and its effects together so the price shown is the price taken.
function menu(s: Life, route?: Route, load?: Load) {
  const q = s.haul ?? fresh(s.age);
  const options: Record<string, string> = {},
    effects = new Map<string, () => void>();
  function add(
    id: string,
    label: string,
    effect: () => void,
    cost = 0,
    price = 0,
  ) {
    if (cost > s.energy || (price > 0 && price > s.cash)) return;
    options["haul:" + id] =
      label +
      (price ? " · " + money(price) : "") +
      (cost ? " · " + cost + " energy" : "");
    effects.set("haul:" + id, () => {
      if (!id.startsWith("route:") && !id.startsWith("load:") && id !== "back")
        s.haul = q;
      spendEnergy(s, cost);
      s.cash -= price;
      effect();
    });
  }
  let title = "Lorries and planes",
    text = "";
  const free = q.ban <= s.age && q.runs.at(-1)?.age !== s.age;
  const ready =
    (free || (q.licence === "fake" && q.runs.at(-1)?.age !== s.age)) &&
    s.energy >= (q.injured ? 25 : 20);
  if (route) {
    if (
      !ready ||
      !Object.hasOwn(routes, route) ||
      (q.ban > s.age && !flying(route)) ||
      !qualify(q, route)
    )
      return null;
    const [name, miles, rate] = routes[route];
    title = name;
    text =
      miles.toLocaleString("en-AU") + " miles at " + money(rate) + " a mile.";
    const list = offers(s, q, route);
    if (load) {
      if (!list.includes(load)) return null;
      title = loads[load][0];
      text =
        dispatch(q, route, load) +
        (q.runs.length
          ? ""
          : " A crash brings a hearing, and one in five kills somebody. Getting hurt costs 25 fitness and 5 extra energy a run. Getting caught costs the pay and two years. False records mean court.");
      for (const h of schedules) {
        const t = terms(s, q, route, load, h);
        if (s.energy >= t.cost)
          add("run:" + route + ":" + load + ":" + h, t.label, t.run);
      }
    } else {
      text += " Dot from dispatch reads you the jobs.";
      for (const l of list)
        add(
          "load:" + route + ":" + l,
          loads[l][0] +
            " · earn " +
            money(terms(s, q, route, l, "rest").pay) +
            (illicit.includes(l) ? " · illegal" : ""),
          () => {
            s.choice = menu(s, route, l)!.choice;
          },
        );
    }
    add("back", "Back to routes", () => {
      s.choice = haulPlan(s);
    });
  } else {
    const air = q.runs.filter(
      (t) => flying(t.route) && t.result === "paid",
    ).length;
    const lesson =
      s.service?.unit === "air" || (s.orbit && flown(s.orbit)) ? 6000 : 18000;
    text =
      "One contract a year. Keep 20 energy for the run. Lorry licence $1,200. Flying lessons " +
      money(lesson) +
      ". Lost sleep raises crash risk. Extra shifts cost time at home.";
    if (s.haul)
      text =
        q.ban > s.age
          ? "Banned until " + q.ban + "."
          : !free
            ? "You’ve done this year’s run."
            : q.tired
              ? "Lost sleep adds " + q.tired * 3 + "% crash risk."
              : q.debt
                ? money(q.debt) + " left on the rig."
                : q.licence !== "none" && air < 4
                  ? "Paid flights " +
                    air +
                    ". Freight needs one, jets three and captain four."
                  : q.lorry && !qualify(q, "ice")
                    ? "Finish a cross-country run to unlock ice roads."
                    : "One contract this year.";
    text = text.trim();
    if (q.injured) text += " Your knee adds 5 energy per run.";
    if (ready)
      for (const r of Object.keys(routes) as Route[])
        if (
          qualify(q, r) &&
          offers(s, q, r).length &&
          (q.ban <= s.age || flying(r))
        ) {
          const [name, miles, rate] = routes[r];
          add(
            "route:" + r,
            name +
              " · " +
              miles.toLocaleString("en-AU") +
              " miles at " +
              money(rate) +
              " a mile",
            () => {
              s.choice = menu(s, r)!.choice;
            },
          );
        }
    const again = (line: string) => {
      note(s, line);
      s.choice = haulPlan(s);
    };
    if (q.ban <= s.age && !q.lorry)
      add(
        "licence",
        "Take the lorry test",
        () => {
          q.lorry = true;
          again(
            "You passed. Vic shook your hand and asked which side you drove on.",
          );
        },
        10,
        1200,
      );
    if (q.ban <= s.age && q.licence !== "real")
      add(
        "lessons",
        "Flying lessons" +
          (lesson === 6000 ? " · credit for crew training" : ""),
        () => {
          q.licence = "real";
          again(
            "Your instructor got out. The empty seat beside you weighed a ton.",
          );
        },
        25,
        lesson,
      );
    if (q.licence === "none" || (q.ban > s.age && q.licence === "real"))
      add(
        "forge",
        "Forged licence · +20% caught, +5% crash",
        () => {
          q.licence = "fake";
          again(
            "The photograph was yours. The licence number belonged to a dead instructor.",
          );
        },
        10,
        2500,
      );
    if (
      q.lorry &&
      !q.fleet &&
      q.runs.some((t) => t.route === "long" && t.result === "paid")
    )
      add(
        "rig",
        "Rig · six $4,000 payments · +$2,600 long/ice",
        () => {
          q.fleet = 1;
          q.debt = 24000;
          again(
            "Vic showed you where the previous owner had pencilled the height of each of his children.",
          );
        },
        10,
        3000,
      );
    if (q.fleet === 1 && !q.debt)
      add(
        "fleet",
        "Hire drivers · +$5,200 long/ice",
        () => {
          q.fleet = 3;
          again(
            "Vic took the oldest lorry. He said he knew what was wrong with it.",
          );
        },
        15,
        26000,
      );
    if (s.haul) {
      const a = q.answers;
      if (a.key?.yes)
        add("tutor", "Open Kit’s driving school", () => finish(s, "tutor"));
      if (a.dial?.yes)
        add("hotline", "Run the night line with Dot", () =>
          finish(s, "hotline"),
        );
      if (a.carry?.yes)
        add("access", "Start an accessible van service with Vic", () =>
          finish(s, "access"),
        );
      if (a.tour?.yes)
        add("circuit", "Tour full time with Nell", () => finish(s, "circuit"));
      if (a.vote?.yes)
        add("union", "Represent cabin crews full time", () =>
          finish(s, "union"),
        );
      if (q.fleet === 3)
        add("sold", "Sell to the drivers · earn $30,000", () => {
          s.cash += 30000;
          q.fleet = 0;
          finish(s, "sold");
        });
      if (air >= 4 && q.licence === "real" && q.ban <= s.age)
        add("school", "Teach new pilots", () => finish(s, "school"));
      if (q.runs.length >= 5)
        add("desk", "Take Dot’s chair", () => finish(s, "desk"));
      add(
        "retired",
        "Leave the trade" +
          (q.debt ? " · return the rig to clear the debt" : ""),
        () => finish(s, "retired"),
      );
    }
  }
  options["haul:close"] = "Close";
  return { choice: { title, text, options }, effects };
}
export const haulPlan = (s: Life): Choice => menu(s)!.choice;
export function haulAction(s: Life, id: string) {
  if (id.startsWith("haul:event:")) return !!haulBirthday(s, id);
  if (!canHaul(s)) return false;
  if (id === "haul:close") return true;
  if (id === "haul:back") {
    s.choice = haulPlan(s);
    return true;
  }
  if (id === "haul:surrender" || id === "haul:evidence") {
    const q = s.haul,
      r = q?.runs.at(-1);
    if (!q || !r || r.age !== s.age || !["crash", "death"].includes(r.result))
      return false;
    if (id === "haul:surrender") finish(s, "grounded");
    else {
      q.ban = s.age + 3;
      note(
        s,
        "You gave the hearing your logbook. The board suspended you for three years.",
      );
      if (q.licence === "fake" && flying(r.route)) {
        q.licence = "none";
        charge(s);
      }
    }
    return true;
  }
  const [, key, r, l] = id.split(":");
  const action = menu(
    s,
    key === "load" || key === "run" ? (r as Route) : undefined,
    key === "run" ? (l as Load) : undefined,
  )?.effects.get(id);
  if (!action) return false;
  action();
  return true;
}
