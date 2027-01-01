import { shift } from "../raising/state";
import { ownClass } from "./school";
import type { Life, Choice } from "../life";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { loseJob } from "../justice";
import { retirementAge } from "../retirementWork";
import {
  employed,
  finish,
  here,
  isPupil,
  cohort,
  prior,
  salary,
  appointTeacher,
  record,
  schools,
  type Teach,
  type School,
  type Event,
} from "./state";
import { encounter, nextEvent, scene, type Answer, type Scene } from "./scenes";
export type { Teach };
export const canTeach = (s: Life) =>
  s.age >= 18 &&
  s.age < s.end &&
  !!s.track &&
  here(s) &&
  (!!s.teach || employed(s) || s.age <= 58);
const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
const limit = (x: number) => Math.max(0, Math.min(10, x));
const load = (t: Teach, n: number) =>
  (t.load = Math.max(0, Math.min(6, t.load + n)));
const starts = {
  yard: "Foundry Comprehensive · broken windows · 3 trust · workshops start here",
  hall: "Sable Hall · private · 3 results · double tutoring fees",
  island:
    "Gull Island · one room · 2 trust · 2 results · half the marking time",
};
const lines = {
  yard: "You took a class at Foundry Comprehensive. A brick held the door open. It had come in through the window.",
  hall: "You started at Sable Hall. A boy asked which of the two drives was for staff.",
  island:
    "You taught all seven children on Gull Island in one room. The oldest rang the bell. The youngest made the noise.",
};
const title = "A teacher’s life";
type Menu = { choice: Choice; run: Record<string, () => void> };
function menu(s: Life, event?: Event, reunion = false): Menu {
  const t = s.teach!;
  const options: Record<string, string> = {};
  const run: Menu["run"] = {};
  const choice = { title, text: "", options };
  function add(
    id: string,
    label: string,
    action: () => void,
    energy = 0,
    cash = 0,
  ) {
    if (energy > s.energy || (cash < 0 && s.cash < -cash)) return;
    const key = "teach:" + id;
    options[key] =
      label +
      (cash ? " · " + (cash > 0 ? "earn " : "") + money(Math.abs(cash)) : "") +
      (energy ? " · " + energy + " energy" : "");
    run[key] = () => {
      spendEnergy(s, energy);
      s.cash += cash;
      action();
    };
  }
  function offer(
    key: string,
    [heading, text, a, b]: Scene,
    resolve: (first: boolean) => void,
  ) {
    choice.title = heading;
    choice.text = text;
    function answer([label, line, c = {}]: Answer, first: boolean) {
      const gain = (n = 0, name: string) =>
        n ? " · " + (n > 0 ? "+" : "") + n + " " + name : "";
      add(
        key + (first ? ":a" : ":b"),
        label +
          gain(c.trust, "trust") +
          gain(c.results, "results") +
          gain(c.home, "trust at home") +
          gain(c.child, "child closeness") +
          gain(c.mood, "mood"),
        () => {
          t.trust = limit(t.trust + (c.trust ?? 0));
          t.results = limit(t.results + (c.results ?? 0));
          if (c.home && s.dating)
            s.people.peer.trust = clamp(s.people.peer.trust + c.home);
          const kid = ownClass(s);
          if (kid && c.child) shift(s, kid, { warm: c.child });
          s.mood = clamp(s.mood + (c.mood ?? 0));
          note(s, line);
          resolve(first);
        },
        c.energy,
        c.cash,
      );
    }
    answer(a, true);
    answer(b, false);
  }
  function enter(school: School, route?: Teach["route"]) {
    if (route) appointTeacher(s);
    s.teach = {
      school,
      style: school === "yard" ? "workshop" : "drill",
      job: s.pastJobs?.length ?? 0,
      from: s.age,
      trust: school === "yard" ? 3 : school === "hall" ? 0 : 2,
      results: school === "hall" ? 3 : school === "yard" ? 0 : 2,
      load: 0,
      history: [],
      ...(route ? { route } : {}),
    };
    note(s, lines[school]);
  }
  const terms = " · leave current job · " + money(salary(s)) + " a month";
  if (!t && !employed(s)) {
    choice.text =
      "Get a teaching qualification in the evenings or take a classroom now. Foundry needs cover. Sable Hall needs two references. You have one.";
    add(
      "college",
      "Train after work · two years",
      () => {
        s.teach = {
          school: "yard",
          route: "college",
          studying: true,
          from: s.age,
          job: s.pastJobs?.length ?? 0,
          style: "drill",
          trust: 0,
          results: 0,
          load: 0,
          history: [],
        };
        note(
          s,
          "You enrolled in night classes. Your first assignment is to explain long division without saying ‘obviously’.",
        );
      },
      20,
      -2400,
    );
    add(
      "permit",
      "Foundry · emergency permit · qualify after two years for $800 and 15 energy or leave" +
        terms,
      () => enter("yard", "permit"),
      10,
    );
    add(
      "fake",
      "Sable Hall · forge a reference · risk losing your job" + terms,
      () => enter("hall", "fake"),
      15,
    );
    const past = prior(s);
    if (past)
      add(
        "past",
        "Gull Island · teach from " + past + terms,
        () => {
          enter("island", "past");
          note(
            s,
            "Your first lesson drew on " +
              past +
              ". Even the caretaker stayed for questions.",
          );
        },
        15,
      );
  } else if (t?.studying && s.age < t.from + 2) {
    choice.text =
      "You qualify at " +
      (t.from + 2) +
      ". Your lecturer has written ‘explain’ beside the word ‘obviously’.";
    add("withdraw", "Withdraw · no refund", () => {
      delete s.teach;
      note(s, "You handed back your student card.");
    });
  } else if (!t || (t.studying && s.age < retirementAge)) {
    choice.text =
      "Choose a school for your education job. Drills lift results each year but cost trust. Workshops do the reverse. At four piles of marking, you lose 15 energy and 4 mood each birthday.";
    for (const school of Object.keys(schools) as School[])
      add(
        "school:" + school,
        starts[school] + (t && !employed(s) ? terms : ""),
        () => enter(school, t?.route),
        10,
      );
  } else if (t.studying) {
    choice.text = "You kept the certificate. You never took a class.";
  } else if (reunion) {
    const old = t.history.find((e) => isPupil(e.id));
    offer(
      "party",
      [
        "The register",
        old
          ? old.id +
            " has booked the room. There’s a seat for every name in your first register, including the ones who can’t come."
          : "Your first class has booked a room. They’ve hired a very small chair for you.",
        [
          "Go and take the roll",
          "You get to your own name. The whole room answers for you.",
          { mood: 8 },
        ],
        [
          "Send your apologies",
          "They send you the register. Beside your name somebody has put an authorised absence.",
        ],
      ],
      (first) => (t.reunion = first ? "went" : "missed"),
    );
  } else if (event) {
    const e = record(t, event);
    const back = e && isPupil(event);
    offer(
      "event:" + event,
      back ? encounter(s, event) : scene(s, event),
      (first) => {
        if (back && e.again) {
          e.later = s.age;
          e.replied = first;
        } else if (back) {
          e.again = s.age;
          e.answered = first;
        } else t.history.push({ id: event, age: s.age, first });
        if (
          event === "reference" ||
          (event === "licence" && !first) ||
          (event === "rescue" && !first)
        ) {
          loseJob(s);
          finish(
            s,
            event === "reference"
              ? first
                ? "confessed"
                : "exposed"
              : event === "licence"
                ? "expired"
                : "closed",
          );
        }
        if (event === "inquiry" && record(t, "exam")?.first) {
          loseJob(s);
          finish(s, "dismissed");
        }
      },
    );
  } else {
    const active = !t.end && employed(s);
    const pending = record(t, "exam") && !record(t, "inquiry");
    choice.title = schools[t.school];
    choice.text =
      (t.head ? "Head · " : "") +
      t.trust +
      " trust · " +
      t.results +
      " results · " +
      t.load +
      " piles of marking. ";
    if (active) {
      const drill = t.style === "drill";
      choice.text +=
        (drill ? "Drills" : "Workshops") +
        " this year. Four piles cost 15 energy and 4 mood each birthday." +
        (t.head
          ? ""
          : " Head needs three years here, Head of learning or higher and 5 of each score.");
      if (s.classroom?.job === t.job)
        choice.text +=
          s.classroom.method === "map"
            ? " Nell’s paper bus sits on your desk."
            : " You still use Nell’s recording.";
      if (t.route === "permit" && !record(t, "licence"))
        choice.text +=
          " Your permit runs out at " +
          (t.from + 2) +
          ". Set aside $800 and 15 energy.";
      if (pending)
        add(
          "hearing",
          "Face the inquiry",
          () => (s.choice = menu(s, "inquiry").choice),
        );
      else if (
        t.route === "permit" &&
        !record(t, "licence") &&
        s.age >= t.from + 2
      )
        add(
          "assess",
          "Renew the permit",
          () => (s.choice = menu(s, "licence").choice),
        );
      else {
        const child = cohort(s).find((p) => !record(t, p));
        if (child && !t.history.some((e) => isPupil(e.id) && e.age === s.age))
          add(
            "pupil",
            "Stay after class · " + child,
            () => (s.choice = menu(s, child).choice),
            10,
          );
        add(
          "style",
          drill
            ? "Switch to workshops · +1 trust · -1 results a year"
            : "Switch to drills · +1 results · -1 trust a year",
          () => {
            t.style = drill ? "workshop" : "drill";
            note(
              s,
              drill
                ? "You push the desks together."
                : "You turn the desks to face the board.",
            );
          },
        );
        if (t.marked !== s.age) {
          add(
            "mark",
            "Mark every page · clear 3 piles · +1 trust · +1 results",
            () => {
              t.marked = s.age;
              load(t, -3);
              t.trust = limit(t.trust + 1);
              t.results = limit(t.results + 1);
              note(
                s,
                t.school === "island"
                  ? "You write seven different ways of saying ‘show your working’."
                  : "You write forty different ways of saying ‘show your working’.",
              );
            },
            t.school === "island" ? 10 : 20,
          );
          add(
            "stamp",
            "Use the stamp · clear 2 piles · -1 trust",
            () => {
              t.marked = s.age;
              load(t, -2);
              t.trust = limit(t.trust - 1);
              note(
                s,
                "You stamp ‘Good effort’ on a note asking for a meeting.",
              );
            },
            5,
          );
        }
        if (
          !t.head &&
          s.rank >= 2 &&
          s.age >= t.from + 3 &&
          Math.min(t.trust, t.results) >= 5
        )
          add(
            "head",
            "Take the headship · one extra pile a year",
            () => {
              t.head = s.age;
              note(
                s,
                record(t, "rival")?.first
                  ? "Fran seconds your nomination for head. Your first visitor is a child with a tooth in an envelope."
                  : "You become head. Fran asks for a transfer before you’ve sat down.",
              );
            },
            15,
          );
        if (t.head && !record(t, "rescue")?.first) {
          choice.text +=
            " The board wants to merge your school. You can keep it open and do the extra paperwork.";
          add(
            "appeal",
            "Ask the board to spare the school",
            () => (s.choice = menu(s, "rescue").choice),
          );
          add("close", "Sign the closure order · lose your job", () => {
            loseJob(s);
            finish(s, "closed");
          });
        }
        add("leave", "Leave school teaching · lose your job", () => {
          loseJob(s);
          finish(s, "left");
        });
        add(
          "private",
          "Tutor the Vale family full time · lose salary · earn $48,000 a year at home until 65 or a new job",
          () => {
            loseJob(s);
            t.vale ??= s.age;
            finish(s, "private");
          },
        );
      }
    } else
      choice.text +=
        t.end === "private" && s.age < retirementAge && s.pay === 0
          ? "The Vales pay $48,000 a year for private lessons."
          : "Your old register is here.";
    if (active && !pending && t.tutored !== s.age)
      add(
        "tutor",
        "Coach the Vale twins · add 2 piles",
        () => {
          t.vale ??= s.age;
          t.tutored = s.age;
          load(t, 2);
          note(
            s,
            "You teach the Vale twins to calculate interest on their pocket money. It exceeds your fee.",
          );
        },
        15,
        t.school === "hall" ? 3600 : 1800,
      );
    if (t.end && !t.reunion && s.age >= t.from + 5)
      add(
        "reunion",
        "Open the reunion invitation",
        () => (s.choice = menu(s, undefined, true).choice),
      );
  }
  if (!event && !reunion) add("back", "Close register", () => {});
  return { choice, run };
}
export const teachPlan = (s: Life) => menu(s).choice;
export function teachBirthday(s: Life) {
  const id = nextEvent(s);
  return id ? menu(s, id).choice : null;
}
export function teachAction(s: Life, id: string) {
  if (!canTeach(s)) return false;
  if (id === "teach:back") return true;
  const t = s.teach;
  const event = id.startsWith("teach:event:")
    ? (id.split(":")[2] as Event)
    : undefined;
  if (
    event &&
    (!t ||
      !(
        nextEvent(s, true) === event ||
        (employed(s) &&
          !t.end &&
          ((event === "rescue" && t.head && !record(t, event)) ||
            (event === "licence" &&
              t.route === "permit" &&
              s.age >= t.from + 2 &&
              !record(t, event)) ||
            (event === "inquiry" && record(t, "exam") && !record(t, event)) ||
            (isPupil(event) && !record(t, event))))
      ))
  )
    return false;
  const party = id.startsWith("teach:party:");
  if (party && (!t?.end || t.reunion || s.age < t.from + 5)) return false;
  const action = menu(s, event, party).run[id];
  if (!action) return false;
  action();
  return true;
}
export function teachYear(s: Life) {
  const t = s.teach;
  if (!t) return;
  if (t.studying) {
    if (s.age === t.from + 2)
      note(
        s,
        "You earned your teaching certificate. Choose a school in A teacher’s life.",
      );
    return;
  }
  if (t.end === "private" && s.age <= retirementAge && here(s) && s.pay === 0) {
    s.cash += 48000;
    note(s, "The Vales paid you $48,000 for the year.");
  }
  if (t.end) return;
  if (s.age >= retirementAge)
    return finish(s, record(t, "rescue")?.first ? "saved" : "retired");
  if (!here(s)) return;
  if (!employed(s)) return finish(s, "left");
  const drill = t.style === "drill" ? 1 : -1;
  t.results = limit(t.results + drill);
  t.trust = limit(t.trust - drill);
  load(t, t.head ? 2 : 1);
  if (t.load >= 4) {
    spendEnergy(s, 15);
    s.mood = clamp(s.mood - 4);
    if (t.load === 4)
      note(
        s,
        "You wake up with a red tick on your cheek. Four piles still to mark.",
      );
  }
}
