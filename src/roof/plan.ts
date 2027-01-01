import type { Choice, Life } from "../life";
import { currentHousing, clamp, money } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import { vary } from "../wording";
import {
  available,
  begin,
  aims,
  leave,
  locals,
  note,
  people,
  record,
  roofCost,
  room,
  squat,
  tenant,
  ways,
  type Aim,
  type Way,
} from "./state";
import { attempt, effort, fits, odds, projects } from "./projects";

const back = { "roof:back": "Back" };
const candidate = (s: Life) =>
  (Math.floor(roll(s.seed, "roof:queue") * people.length) + s.roof!.turn) %
  people.length;
export function roofPlan(s: Life, links: Record<string, string>): Choice {
  const r = begin(s);
  r.active = true;
  const { agent, next, other, style } = locals(s);
  const adjustment = roofCost(s, currentHousing(s));
  const options: Record<string, string> = {
    "roof:ways": "Choose how to live",
    "roof:people": "Who lives here",
    "roof:goals": r.aim
      ? projects[r.aim].title + " · " + r.step + "/3"
      : "Start something",
  };
  if (r.heat && s.energy >= 10 && !s.used.includes("roof:repair"))
    options["roof:repair"] =
      "Make amends · 10 energy · clear up to 25 complaints";
  for (const id of ["move", "property", "rentals"])
    if (links[id]) options["roof:" + id] = links[id];
  options["roof:stop"] =
    "Drop house rules and unfinished plans · hear less from the street";
  options["roof:close"] = "Back to life";
  return {
    title: "Under one roof",
    text: [
      s.home + (r.mate ? " with " + people[r.mate.id][0] : "") + ".",
      r.way ? ways[r.way][0] + "." : "No house rules.",
      adjustment
        ? money(Math.abs(adjustment)) +
          (adjustment < 0 ? " saved" : " extra") +
          " each month, included in Money."
        : "",
      tenant(s) ? agent + " handles the lease and " + style + "." : "",
      next + " lives next door. " + other + " knows what time you get in.",
      "Standing " + r.good + "/100 · Complaints " + r.heat + "/100.",
      currentHousing(s) === "studio"
        ? "At 60 complaints or more, that’s also your yearly percentage risk of eviction."
        : "",
      r.won.map((a) => projects[a].benefit).join(" "),
      s.home === squat ? projects.squat.benefit : "",
    ]
      .filter(Boolean)
      .join(" "),
    options,
  };
}
function menu(s: Life, page: string): Choice {
  const r = s.roof!,
    m = r.mate,
    options: Record<string, string> = {};
  let title = "",
    text = "";
  if (page === "ways") {
    title = "House rules";
    text =
      "These carry on each year until you change them or move. Prices are monthly. Standing helps you win campaigns.";
    for (const k of Object.keys(ways) as Way[]) {
      if (k === r.way || (k === "bad" && !tenant(s))) continue;
      const [name, cost, mood, standing, heat, energy] = ways[k];
      const signed = (n: number) => (n > 0 ? "+" + n : n);
      options["roof:way:" + k] =
        name +
        " · " +
        (cost < 0 ? "save " : "") +
        money(Math.abs(cost)) +
        " · mood " +
        signed(mood) +
        " · standing " +
        signed(standing) +
        " · complaints " +
        signed(heat) +
        " · energy " +
        signed(-energy);
    }
    if (r.way) options["roof:plain"] = "Drop the house rules";
  } else if (page === "people") {
    title = "Who lives here";
    const id = m?.id ?? candidate(s),
      [name, habit, secret] = people[id];
    text = m
      ? name +
        " " +
        habit +
        " and " +
        (m.known ? secret : "keeps one drawer locked") +
        ". Bond " +
        m.bond +
        "/100. Owes you " +
        money(m.debt) +
        ". You save $150 a month sharing."
      : !room(s)
        ? "You need a studio of your own, the flat or the printworks to take someone in."
        : r.turn === people.length
          ? "You’ve been through every name on the noticeboard."
          : name +
            " wants a corner and " +
            habit +
            ". Sharing saves $150 each month. You cover any missed payments.";
    const time = s.energy >= 8 && !s.used.includes("roof:talk");
    if (m) {
      if (time) {
        options["roof:talk"] = "Stay up talking · 8 energy";
        if (m.debt)
          options["roof:collect"] =
            "Ask for $300 back · " + m.bond + "% · 8 energy";
      }
      if (m.debt) options["roof:forgive"] = "Write off the debt";
      options["roof:leave"] =
        "Ask " + name + " to leave and write off any debt";
    } else if (room(s) && r.turn < people.length && time)
      options["roof:invite"] = "Offer " + name + " a key · 8 energy";
    if (!time) text += " One conversation per year, for 8 energy.";
  } else {
    title = "Plans for the place";
    text =
      "Every plan takes three steps, one a year. Fail the last one and it’s over. Good standing and a close housemate help.";
    if (r.aim === "slum" && !fits(s, "slum"))
      text += " Let a vacant studio yourself in Rental properties to carry on.";
    else if (r.aim) text += " You’ve finished " + r.step + " of 3 steps.";
    else
      text +=
        " What you can try depends on where you live, and whether you rent, own or let.";
    const later: string[] = [];
    for (const a of aims) {
      if (!fits(s, a)) continue;
      const p = projects[a],
        energy = effort(s, a);
      const line =
        p.title +
        " · " +
        p.steps[r.step] +
        " · " +
        odds(s, a) +
        "% · " +
        money(p.cost) +
        " · " +
        energy +
        " energy. " +
        p.benefit;
      if (s.used.includes("roof:try")) later.push(p.title);
      else if (s.energy < energy || s.cash < p.cost)
        later.push(p.title + " (" + money(p.cost) + ", " + energy + " energy)");
      else options["roof:try:" + a] = line;
    }
    if (later.length)
      text +=
        (s.used.includes("roof:try")
          ? " You’ve had this year’s attempt. Next year: "
          : " Out of reach for now: ") +
        later.join(", ") +
        ".";
    if (r.aim) options["roof:quit"] = "Abandon " + projects[r.aim].title;
    if (r.won.includes("slum"))
      options["roof:honest"] = "Restore the maintenance budget";
    if (r.won.includes("museum")) options["roof:shut"] = "Close the museum";
  }
  return { title, text, options: { ...options, ...back } };
}
export function menuAction(s: Life, id: string, links: Record<string, string>) {
  if (!available(s) || !s.roof) return false;
  const r = s.roof!,
    m = r.mate;
  const [, cmd, key] = id.split(":");
  if (cmd === "back") {
    s.choice = roofPlan(s, links);
    return true;
  }
  if (["ways", "people", "goals"].includes(cmd)) {
    s.choice = menu(s, cmd);
    return true;
  }
  if (cmd === "try") return aims.includes(key as Aim) && attempt(s, key as Aim);
  if (cmd === "close") return true;
  if (cmd === "way" || cmd === "plain") {
    if (!Object.hasOwn(menu(s, "ways").options, id)) return false;
    if (cmd === "plain") {
      delete r.way;
      note(s, "You took the roster off the fridge.");
    } else {
      r.way = key as Way;
      note(
        s,
        vary(
          s,
          [
            "You chose new house rules. ",
            "There’s a fresh list on the fridge. ",
            "You tore up the old roster and wrote another. ",
            "New rules, in felt tip. ",
            "The house is being run differently. ",
          ],
          0,
        ) +
          ways[r.way][0] +
          ".",
      );
    }
  } else if (
    cmd === "repair" &&
    r.heat &&
    s.energy >= 10 &&
    !s.used.includes("roof:repair")
  ) {
    s.energy -= 10;
    s.used.push("roof:repair");
    r.heat = clamp(r.heat - 25);
    note(
      s,
      "You went door to door apologising. One neighbour asked for a copy in writing.",
    );
  } else if (cmd === "stop") {
    r.active = false;
    delete r.aim;
    delete r.way;
    r.step = 0;
    note(
      s,
      vary(
        s,
        [
          "You stopped going to meetings and dropped your plans and house rules. Existing arrangements carry on.",
          "You’ve let the building get on with it. What’s been arranged stays arranged.",
          "The minutes come under the door, and you put them straight in the recycling. Nothing you’d settled has changed.",
          "You took your name off the residents’ list. Whatever you’d agreed still stands.",
          "You’ve stopped caring who leaves the hall light on. It’s been like putting down shopping.",
        ],
        0,
      ),
    );
  } else if (cmd === "quit" && r.aim) {
    note(s, "You gave up on the project. " + projects[r.aim].title + ".");
    delete r.aim;
    r.step = 0;
  } else if (cmd === "honest" || cmd === "shut") {
    const a = cmd === "honest" ? "slum" : "museum";
    if (!r.won.includes(a)) return false;
    r.won = r.won.filter((k) => k !== a);
    note(
      s,
      a === "slum"
        ? "You put the repair money back in the budget."
        : "The museum closed. You kept the kettle.",
    );
  } else {
    if (!Object.hasOwn(menu(s, "people").options, id)) return false;
    if (cmd === "leave") leave(s);
    else if (cmd === "forgive" && m) {
      m.debt = 0;
      m.bond = clamp(m.bond + 18);
      note(s, "You tore up the IOU.", 2);
    } else {
      s.energy -= 8;
      s.used.push("roof:talk");
      if (cmd === "invite") {
        const id = candidate(s);
        r.turn++;
        r.mate = { id, bond: 48, debt: 0, known: false };
        note(
          s,
          vary(
            s,
            [
              " moved in with a single spoon and six dining chairs.",
              " moved in with one bag, and a wardrobe that’s still on the stairs.",
              " moved in after dark, with a fern, and asked which shelf was “the good one”.",
              " moved in on the Sunday. By the Tuesday there was a rota, and you were on it twice.",
            ].map((line) => people[id][0] + line),
            0,
          ),
        );
      } else if (m) {
        const [name, , secret] = people[m.id];
        if (cmd === "collect") {
          if (yearRoll(s, "roof:collect") * 100 < m.bond) {
            m.debt -= 300;
            s.cash += 300;
            note(s, name + " paid you $300.");
          } else {
            m.bond = clamp(m.bond - 15);
            note(s, name + " says you agreed it was a gift.", -2);
          }
        } else {
          m.bond = clamp(m.bond + 15);
          if (!m.known) {
            m.known = true;
            record(s, "secret", m.id);
            note(
              s,
              "At two in the morning you found out " +
                name +
                " " +
                secret +
                ".",
              2,
            );
          } else
            note(
              s,
              "You and " + name + " stayed up putting the world to rights.",
              3,
            );
        }
      }
    }
  }
  return true;
}
