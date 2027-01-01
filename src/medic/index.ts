import type { Choice, Life } from "../life";
import { familyBudget } from "../familyBudget";
import { familyParents, clamp, money } from "../relationships/shared";
import { vocation } from "../belief/state";
import { retirementAge } from "../retirementWork";
import { localPay } from "../relocation";
import { answer, audit, round, scene } from "./events";
import { scenes } from "./scenes";
import { chartPlan, charts, decide } from "./cases";
import {
  begin,
  canMedic,
  chance,
  ending,
  finish,
  home,
  leave,
  medicNote,
  note,
  posts,
  queue,
  raidOdds,
  restoreFrom,
  restoreOdds,
  routes,
  setPost,
  type Medic,
  type Post,
  type Route,
} from "./state";

const lessons = [
  "Your first patient was a plastic torso. You introduced yourself anyway.",
  "You learnt the bones of the hand on the bus. By Friday the driver could do them too.",
  "A porter taught you to steer a bed. Everything else on the placement was easier.",
  "Your first history took two hours. You found out where the patient had been born and where they wished they’d been born.",
  "On nights you learnt to recognise every consultant by the sound of their sigh.",
  "Your examiner asked what you’d do if you didn’t know. ‘Ask.’ They closed the book.",
];
function odds(s: Life, route: Route) {
  const m = s.medic;
  const base = { exam: 42, bond: 64, call: 86, nurse: 78, army: 75, fake: 100 }[
    route
  ];
  return route === "fake"
    ? 100
    : Math.min(
        97,
        base +
          Math.floor(s.skill / 3) +
          (m?.tries ?? 0) * 11 +
          Math.floor(((m?.board ?? 45) - 45) / 2),
      );
}
const daily: Record<string, string[]> = {
  beds: [
    "You opened twenty beds. They were full before the paint was dry.",
    "You opened twenty beds in what used to be the boardroom.",
    "You opened twenty beds. Somebody had to find twenty pillows, and it was you.",
  ],
  weekend: [
    "You ran clinics every weekend. The waiting list got shorter and so did everybody’s temper.",
    "You ran weekend clinics. The café ran out of everything but soup.",
    "You opened on Sundays. The chaplain asked if you’d mind starting at eleven.",
  ],
  contract: [
    "You sold off the laundry. The sheets come back clean now, and belong to a hotel.",
    "You sold the laundry to a man with one van. He waved.",
    "You sold what was left of the laundry. The gowns come back with other people’s names in.",
  ],
  fiddle: [
    "You moved the clock in the waiting room to after they’d been seen.",
    "You had the corridor reclassified as a lounge. Nobody waits in a lounge.",
    "You took the long waits off the list. They’re on another list.",
  ],
  free: [
    "You saw people who couldn’t pay. By the end of the week you had nine jars of pickles.",
    "You saw people who couldn’t pay. One of them mended your door.",
    "You saw people who couldn’t pay. They’ve started keeping an eye out for strangers on the corner.",
  ],
  rooms: [
    "You moved to a room over a piano shop. Nobody can hear anybody cough.",
    "You moved to a room behind a fishmonger. It’s cold, which helps.",
    "You moved again. The patients found you before the post did.",
  ],
};
const fee = 4000;
function vacancy(m: Medic, p: Post) {
  if (m.post === p) return false;
  if (m.barred) return p === "back";
  if (m.bond) return p === "gp";
  if (p === "chief")
    return (
      m.years >= 10 &&
      m.board >= 75 &&
      m.trust >= 55 &&
      m.route !== "fake" &&
      m.cases.filter((c) => c.result === "right").length >= 5
    );
  if (p === "back") return false;
  if (p === "surgery" || p === "mind" || p === "court")
    return m.years >= 3 && m.trust >= 50;
  return true;
}
export function medicPlan(s: Life): Choice {
  const m = s.medic;
  if (m?.file) return chartPlan(s);
  const options: Record<string, string> = {};
  function add(key: string, label: string, cost = 0) {
    if (cost <= s.energy)
      options["medic:" + key] = label + (cost ? " · " + cost + " energy" : "");
  }
  const lines: string[] = [];
  if (!m?.route && !m?.end && s.age < retirementAge) {
    lines.push(
      "Six years of placements beside your job. Pay $4,000 a year or borrow it. Your first medical post replaces your job.",
    );
    const apply = (r: Route, detail: string) =>
      add(
        "join:" + r,
        `${routes[r]} · ${detail} · ${odds(s, r)}%`,
        r === "fake" ? 5 : 15,
      );
    if (s.age !== m?.last) {
      if (s.age + 6 < retirementAge) {
        apply("exam", "six years");
        apply("bond", "fees paid for four years in Salt End");
        if (
          !s.lineage &&
          familyBudget(s) === "roomy" &&
          familyParents(s).some((id) => s.people[id].lostAt > s.age)
        )
          apply("call", "a donor’s place");
      }
      if (s.age + 4 < retirementAge) {
        if (s.track === "nursing") apply("nurse", "four years");
        if (
          s.service?.unit === "medic" ||
          s.service?.deeds.some((d) => d.key === "unit:medic")
        )
          apply("army", "four years");
      }
      if (s.cash >= 1200) apply("fake", "skip school · $1,200");
    } else
      lines.push(
        "No place this year. Try again next birthday with better odds.",
      );
    if (s.age + 6 >= retirementAge)
      lines.push("The six-year course would run into retirement at 65.");
    if (s.energy < 15) lines.push("An application takes 15 energy.");
  }
  if (m) {
    lines.unshift(medicNote(s) + ".");
    if (m.route && !m.end && s.age < retirementAge) {
      lines.push(
        `Ward trust ${m.trust} · Board ${m.board} · Exhaustion ${m.fatigue} · Complaints ${m.risk}/50`,
      );
      if (m.debt)
        lines.push(
          `Tuition owed ${money(m.debt)}. Repay up to $6,000 each working year. The balance falls due when you leave medicine.`,
        );
      if (m.bond)
        lines.push(
          `Salt End · ${m.bond} ${m.bond === 1 ? "year" : "years"} owed or $9,000 each on leaving.`,
        );
      if (m.blocks < 6) {
        if (m.last !== s.age) {
          if (s.cash >= fee && m.route !== "bond")
            add("pay", "Take the placement · $4,000", 25);
          add(
            "study",
            m.route === "bond"
              ? "Train on the scholarship"
              : "Borrow $4,000 for placement",
            25,
          );
          add(
            "cram",
            "Double shifts · more strain at home" +
              (m.route === "bond" ? "" : " · borrow $4,000"),
            12,
          );
        } else lines.push("Next placement after your birthday.");
      } else {
        if (m.post) {
          if (m.shift !== s.age) {
            const left = charts
              .map((_, i) => i)
              .filter((i) => !m.cases.some((c) => c.id === i));
            const id =
              left.find((i) => charts[i][0] === m.post) ??
              left[(s.seed >>> 0) % left.length];
            if (id !== undefined)
              add("take:" + id, "Case conference · " + charts[id][1], 10);
            add(
              "private",
              "Sell signed prescriptions · earn $8,000 · complaints +30",
              8,
            );
            if (m.post === "chief") {
              add("beds", "Open twenty beds · trust +12 · board −10", 12);
              add(
                "weekend",
                "Run clinics at weekends · board +9 · trust +4 · exhaustion +14",
                12,
              );
              add(
                "contract",
                "Sell off the laundry · earn $6,000 · board +10 · trust −14",
                8,
              );
              add(
                "fiddle",
                "Improve the waiting times on paper · board +16 · complaints +12",
                8,
              );
            } else
              add("cover", "Cover a night · earn $1,200 · exhaustion +18", 12);
            if (m.post === "back") {
              add(
                "free",
                "See people who can’t pay · trust +10 · complaints +4",
                12,
              );
              if (s.cash >= 2500)
                add("rooms", "Move to new rooms · $2,500 · complaints −25", 12);
            } else if (m.post !== "chief")
              add("teach", "Teach on the ward · trust +8 · exhaustion +4", 12);
          }
          if (m.rest !== s.age && s.cash >= 800)
            add("rest", "Pay for relief · exhaustion −35 · $800");
          if (!m.barred && m.route !== "fake" && m.years >= 12 && m.trust >= 70)
            add(
              "teacher",
              "Leave practice to teach · lose this job" +
                (m.debt + m.bond * 9000
                  ? " · " + money(m.debt + m.bond * 9000)
                  : ""),
            );
          add("leave", "Step off the roster · lose this job");
        }
        if (
          s.age < retirementAge &&
          !s.politics?.role &&
          !vocation(s) &&
          m.moved !== s.age
        ) {
          for (const p of Object.keys(posts) as Post[])
            if (vacancy(m, p))
              add(
                "post:" + p,
                posts[p][0] +
                  " · replace current job · " +
                  money(localPay(s, posts[p][1])) +
                  "/month",
              );
          if (!m.barred && !m.bond)
            lines.push(
              "Surgery, psychiatry and the coroner’s office need 3 years and 50 trust. Director needs 10 years, 5 correct calls, 75 board and 55 trust with a real degree.",
            );
        } else if (!m.post)
          lines.push(
            m.moved === s.age
              ? "New posts open next year."
              : "Leave full-time public or religious office to take a post.",
          );
      }
      if (m.post === "chief")
        lines.push(
          "Both the board and the staff can get rid of you. It happens below 20.",
        );
      if (m.post === "back")
        lines.push(
          `Chance of a raid each year · ${raidOdds(m)}%. More complaints make it likelier. A raid costs $12,000 and ends your career.`,
        );
      if (m.barred && m.route !== "fake" && m.last !== s.age) {
        if (s.age >= restoreFrom(m))
          add(
            "restore",
            `Ask for your name back · ${restoreOdds(s)}%` +
              (m.post ? " · closes the back room" : ""),
            15,
          );
        else
          lines.push(
            `You can ask for your name back at ${restoreFrom(m)}. Trust helps, and a back room doesn’t.`,
          );
      }
      if (m.fatigue >= 70)
        lines.push(
          "At 75 exhaustion you lose a check and 15 energy a year. At 100 you lose the post.",
        );
    }
    const key = round(s);
    if (key)
      add(
        "round",
        `${m.end ? "Open the old file" : "Take a call"} · ${scenes[key][1]}`,
      );
    if (!m.end)
      add(
        "retire",
        "Leave medicine for good" +
          (m.post ? " · lose this job" : "") +
          (m.debt + m.bond * 9000 ? " · " + money(m.debt + m.bond * 9000) : ""),
      );
  }
  add("close", "Close");
  return { title: "Medicine", text: lines.join(" "), options };
}
export function medicAction(s: Life, id: string) {
  if (!canMedic(s)) return false;
  const [, key, arg, which] = id.split(":");
  if (key === "event") {
    if (
      !s.medic ||
      s.medic.seen.some((d) => d.key === arg) ||
      !Object.hasOwn(scenes, arg) ||
      !Object.hasOwn(scene(s, arg).options, id)
    )
      return false;
    answer(s, arg, Number(which));
    return true;
  }
  if (!Object.hasOwn(medicPlan(s).options, id)) return false;
  if (key === "close") return true;
  const m = begin(s);
  if (m.file) {
    decide(s, key + (arg ? ":" + arg : ""));
    return true;
  }
  if (key === "join") {
    const r = arg as Route;
    s.energy -= r === "fake" ? 5 : 15;
    const accepted = chance(s, "admission") < odds(s, r);
    m.last = s.age;
    m.tries++;
    if (!accepted) {
      note(
        s,
        "You didn’t get a place. A year on the waiting list will count next time.",
        -4,
      );
      queue(s, "letter", 1);
      return true;
    }
    m.route = r;
    if (r === "fake") {
      s.cash -= 1200;
      m.blocks = 6;
      m.risk = 20;
      queue(s, "fraud", 5);
      note(
        s,
        "The degree arrived rolled round a cardboard tube. The Latin cost extra. You can apply for a post.",
      );
    } else {
      if (r === "army" || r === "nurse") m.blocks = 2;
      if (r === "bond") m.bond = 4;
      note(
        s,
        `${routes[r]} · You got in. ${6 - m.blocks} years of placements start next birthday.` +
          (r === "call"
            ? " A plaque in the foyer has your surname on it."
            : ""),
        7,
      );
    }
  } else if (["study", "cram", "pay"].includes(key)) {
    const cram = key === "cram";
    s.energy -= cram ? 12 : 25;
    m.last = s.age;
    if (key === "pay") s.cash -= fee;
    else if (m.route !== "bond") m.debt += fee;
    home(s, cram ? -12 : -4);
    m.fatigue = clamp(m.fatigue + (cram ? 12 : 4));
    s.skill = clamp(s.skill + (cram ? 1 : 4));
    note(
      s,
      lessons[m.blocks++] +
        (m.blocks === 6 ? " You qualified. Choose a post in Medicine." : "") +
        (s.dating ? " Another evening your partner spent without you." : ""),
      cram ? -4 : 2,
    );
  } else if (key === "post") {
    const post = arg as Post;
    setPost(s, post);
    if (post !== "back" && m.route !== "fake") queue(s, "nell", 1);
    note(
      s,
      posts[post][0] +
        " · " +
        {
          gp: "The keys to Salt End come with a map of houses without numbers.",
          surgery:
            "Your name is on the theatre list. Somebody has put a question mark after the finish time.",
          court: "You signed for a drawer full of other people’s last things.",
          mind: "You moved the clock so you could both see it.",
          emergency: "The automatic doors opened and stayed open.",
          vet: "The veterinary team wanted a doctor for the humans. Your desk is through the cattle gate.",
          luxury:
            "You were given a menu of vitamins and a list of people who prefer titles.",
          chief: "You took charge of the hospital. Quill kept the keys.",
          back: "You rented a room behind a laundry. The more people complain, the sooner somebody finds it.",
        }[post],
    );
  } else if (key === "take") {
    m.shift = s.age;
    s.energy -= 10;
    m.file = { id: Number(arg), clues: [] };
    s.choice = chartPlan(s);
  } else if (key === "restore") {
    s.energy -= 15;
    m.last = s.age;
    const won = chance(s, "restore") < restoreOdds(s);
    if (m.post) leave(s);
    if (won) {
      m.barred = false;
      m.restored = s.age;
      m.risk = 10;
      m.board = Math.max(m.board, 45);
      note(
        s,
        "The panel gave you your name back. It’s the same number as before, with a small letter after it. You can take a post again.",
        14,
      );
    } else {
      m.board = clamp(m.board + 5);
      note(
        s,
        [
          "The panel said no. One of them held the door for you.",
          "The panel said no, and that they’d like to see you again. You couldn’t tell how they meant it.",
          "The panel said no. They’d kept your old photograph on the file, and nobody recognised you from it.",
        ][s.age % 3],
        -6,
      );
    }
  } else if (key === "round") s.choice = scene(s, round(s)!);
  else if (key === "leave") {
    leave(s);
    note(s, "You cleared your locker. Your file stays open.");
  } else if (key === "retire" || key === "teacher")
    finish(s, key === "teacher" ? "teacher" : ending(m));
  else if (key === "rest") {
    s.cash -= 800;
    m.rest = s.age;
    m.fatigue = clamp(m.fatigue - 35);
    home(s, 6);
    note(
      s,
      [
        "Your relief arrived early. You had a whole breakfast while it was hot.",
        "Your phone spent the weekend in a drawer.",
        "The locum sent one question. Where did you keep the good biscuits?",
        "You went to a film and saw the ending.",
        "Someone else took the pager. For the first hour you still felt it going off.",
      ][m.years % 5],
      5,
    );
  } else {
    m.shift = s.age;
    s.energy -= key === "private" ? 8 : 12;
    if (key === "private") {
      s.cash += 8000;
      m.risk = clamp(m.risk + 30);
      queue(s, "serial", 4);
      note(
        s,
        "You sold your signature by the page. Someone else will fill in the names.",
      );
      audit(s);
    }
    if (key === "cover") {
      s.cash += 1200;
      m.fatigue = clamp(m.fatigue + 18);
      home(s, -7);
      note(
        s,
        "You covered a night. The morning staff came in smelling of toast.",
      );
    }
    const [trust = 0, board = 0, risk = 0, fatigue = 0] =
      {
        beds: [12, -10],
        weekend: [4, 9, 0, 14],
        contract: [-14, 10],
        fiddle: [0, 16, 12],
        free: [10, 0, 4],
        rooms: [0, 0, -25],
      }[key] ?? [];
    m.trust = clamp(m.trust + trust);
    m.board = clamp(m.board + board);
    m.risk = clamp(m.risk + risk);
    m.fatigue = clamp(m.fatigue + fatigue);
    if (key in daily) note(s, daily[key][s.age % 3]);
    if (key === "contract") s.cash += 6000;
    if (key === "rooms") s.cash -= 2500;
    if (key === "fiddle") {
      queue(s, "figures", 3);
      audit(s);
    }
    if (key === "teach") {
      m.trust = clamp(m.trust + 8);
      m.fatigue = clamp(m.fatigue + 4);
      note(
        s,
        "You let the juniors do the talking. For once the round finished on time.",
      );
    }
  }
  return true;
}
