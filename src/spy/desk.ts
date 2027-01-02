import type { Choice, Life } from "../life";
import { roll, yearRoll } from "../storyMix";
import { spendEnergy } from "../relationships/shared";
import { vary } from "../wording";
import {
  alive,
  mole,
  names,
  note,
  queue,
  suspects,
  type Spy,
  gone,
} from "./state";

// Rebuild the same available options when answering, including after a restore.
export class Desk {
  options: Record<string, string> = {};
  runs = new Map<string, () => void>();
  constructor(
    public s: Life,
    public page: string,
  ) {}
  add(key: string, label: string, run: () => void) {
    const id = "spy:" + this.page + ":" + key;
    this.options[id] = label;
    this.runs.set(id, run);
  }
  choice(title: string, text: string): Choice {
    // Some sentences only turn up now and then, and leave their spaces behind.
    return {
      title,
      text: text.replace(/ {2,}/g, " ").trim(),
      options: this.options,
    };
  }
  work(key: string, label: string, run: () => void) {
    const s = this.s,
      p = s.spy!;
    if (p.worked === s.age || s.energy < 15 || gone(s)) return;
    this.add(key, label, () => {
      p.worked = s.age;
      spendEnergy(s, 15);
      run();
      if (!p.end && p.heat >= 5) {
        p.post = "basement clerk";
        p.heat = 2;
        note(
          s,
          "You were recalled. The basement has a window at ankle height. You can tell the minister by the shoes.",
          -6,
        );
      }
    });
  }
}
export function hunt(d: Desk, p: Spy) {
  const s = d.s,
    who = mole(s);
  const rota =
    "Torven and Issel worked mornings. Neris and Velden worked evenings. Torven and Neris used the blue room. Issel and Velden used the green room.";
  if (!p.pass)
    d.work("pass", "Ask the porter for the signed rota", () => {
      p.pass = true;
      note(
        s,
        "The porter had kept every rota since the argument about overtime.",
      );
    });
  if (!p.photo)
    d.work("photo", "Get the press photograph enlarged", () => {
      p.photo = true;
      note(
        s,
        "The photographer sent a print. The minister had his eyes shut again.",
      );
    });
  if (p.pass || p.photo)
    suspects.forEach((name, i) =>
      d.work("name" + i, "Accuse " + name, () => {
        p.hunt = i === who ? "right" : "wrong";
        if (i === who) {
          p.heat = 0;
          p.briefs += 2;
          note(
            s,
            `${name} admitted passing the minutes. “They let my brother come home for Christmas. You never even asked where he was.”`,
            4,
          );
        } else {
          p.heat = 5;
          note(
            s,
            `${name} lost the job. The day after the leaving drinks, Kestane printed your speech before you gave it.`,
            -8,
          );
        }
      }),
    );
  return d.choice(
    "The missing minutes",
    `One of four staff handed over the minutes during their own shift, in their own room. ${rota} ${p.pass ? "The porter saw the handover on the " + (who < 2 ? "morning" : "evening") + " shift." : ""} ${p.photo ? "The photograph shows a " + (who % 2 ? "green" : "blue") + " wall behind the handover." : ""} You get one accusation.`,
  );
}
const people = [
  "Brinna, a port clerk, wants her brother’s name off the list of men who deserted. His boat went down with all hands.",
  "Vasko teaches accounts. The college hasn’t paid him since March. He wants cash, in advance.",
  "Elset prints the dock paper. She wants the names of the missing deckhands read out in the assembly.",
];
const stories = [
  [
    "The pilots are out on strike.",
    "No pilot has missed a shift.",
    "The harbour paid no pilot wages this week.",
    "The pilots all signed for a full week.",
  ],
  [
    "The minister has left town.",
    "The minister is still here.",
    "The minister’s dog is in the embassy kennels. It only stays there when he travels.",
    "The minister took his dog to the vet here this morning.",
  ],
  [
    "The ferry is laid up.",
    "The ferry is running.",
    "Both engines are on the quay for repairs.",
    "The ticket office has sold out for the crossing that just left.",
  ],
  [
    "The grain deal is off.",
    "The grain deal is signed.",
    "The mill has sent the deposit back.",
    "The signed contract is in the public register.",
  ],
];
export function source(d: Desk, p: Spy, i: number) {
  const s = d.s,
    a = p.sources[i],
    name = names[i];
  const doubled = roll(s.seed, "spy:double:" + i) < 0.23;
  const gone = () => {
    a.state = "walked";
    note(
      s,
      `${name} had cleared the table and paid for both coffees. You never met again.`,
      -3,
    );
  };
  if (a.state === "unknown") {
    const fee = i === 1 ? 800 : 0;
    if (s.cash >= fee)
      d.work(
        "ask",
        [
          "Reopen the inquest for Brinna",
          "Pay Vasko $800",
          "Read the list for Elset",
        ][i],
        () => {
          if (p.heat >= 3 && i !== 1) {
            note(
              s,
              `“Everybody knows who you are,” said ${name}. “Come back when they’ve forgotten.”`,
            );
            return;
          }
          s.cash -= fee;
          queue(p, ["ledger", "fees", "press"][i], s.age + [2, 4, 1][i]);
          a.state = "working";
          a.trust++;
          note(
            s,
            [
              "Brinna made you spell her brother’s name back to her. Then she opened the ledger.",
              "Vasko counted it twice and gave you a receipt. Occupation, he wrote, private tutor.",
              "Elset listened to the whole list on the radio. She rang you when the last name was read.",
            ][i],
            3,
          );
        },
      );
    return d.choice(name, people[i] + (fee > s.cash ? " You need $800." : ""));
  }
  if (!alive(a))
    return d.choice(name, "File closed. Last entry — " + a.state + ".");
  if (s.cash >= 300 && a.trust < 5)
    d.work("rent", "Cover a month’s rent · $300, +2 trust", () => {
      s.cash -= 300;
      a.trust = Math.min(5, a.trust + 2);
      note(
        s,
        name +
          " asked if you wanted a receipt. You got a drawing of the flat instead.",
      );
    });
  if (a.risk && a.state !== "frightened")
    d.work(
      "omit",
      "Leave their account out · clear their risk, +1 suspicion",
      () => {
        a.risk = 0;
        p.heat++;
        note(
          s,
          "You left a gap in the report. Your director circled it twice. " +
            name +
            " slept well.",
        );
      },
    );
  if (a.trust >= 3 && a.state === "working")
    d.work(
      "credit",
      "Give them the credit · +1 trust, +1 risk, −1 suspicion",
      () => {
        a.trust = Math.min(5, a.trust + 1);
        a.risk = Math.min(2, a.risk + 1);
        if (a.risk === 2) a.state = "frightened";
        p.heat = Math.max(0, p.heat - 1);
        note(
          s,
          name +
            " kept the letter of thanks. Then they asked how many people had read it.",
        );
      },
    );
  const row = stories[(i + a.reports) % stories.length];
  const truth = roll(s.seed, "spy:fact:" + i + ":" + a.reports) < 0.5;
  const lie =
    (doubled && a.reports > 0) ||
    a.trust < 2 ||
    a.state === "frightened" ||
    (a.state === "in love" && truth);
  const claim = row[truth !== lie ? 0 : 1];
  const detail = row[truth ? 2 : 3];
  const danger = a.risk >= 2;
  if (a.state === "in love")
    d.work("choose", "Choose them over the service · resign", () => {
      p.end = "resigned";
      a.state = "safe";
      note(
        s,
        `You handed in your pass. ${name} wanted to see what you were like on an ordinary Sunday. By four you’d had your first row, over a shelf.`,
        7,
      );
    });
  d.work(
    "rest",
    a.state === "in love"
      ? "Keep it professional. Give them a year off"
      : "Give them a year off",
    () => {
      a.trust = Math.min(5, a.trust + 1);
      a.risk = 0;
      a.state = "working";
      p.heat = Math.max(0, p.heat - 1);
      note(
        s,
        vary(s, [
          `${name} wrote in September. A page and a half about a tomato plant. You wrote back.`,
          `${name} went fishing. The photographs were mainly of the boat.`,
          `For once ${name} didn’t have to ask permission to go away.`,
        ]),
        3,
      );
    },
  );
  d.work("out", "Get " + name + " out for good", () => {
    a.state = "safe";
    p.heat = Math.max(0, p.heat - 1);
    note(
      s,
      [
        "Brinna took the night crossing. The last thing she packed was her brother’s cap.",
        "Vasko left on the early train. He sent you the ticket to put through expenses.",
        "Elset left the keys with the printer. The next edition came out without a byline.",
      ][i],
      4,
    );
  });
  d.work("check", "Challenge the account", () => {
    if (lie && doubled && a.reports) {
      a.state = "exposed";
      p.briefs++;
      note(
        s,
        `${name} put a second pay slip beside yours. Kestane paid better.`,
      );
      return;
    }
    if (!lie) {
      a.trust--;
      if (!a.trust) return gone();
      note(
        s,
        vary(s, [
          `You were wrong. ${name} asked for an apology in writing.`,
          `${name} waited while you read the evidence a second time. You paid for lunch.`,
          `The account checked out. ${name} stopped answering the phone for a month.`,
        ]),
        -2,
      );
    } else {
      a.state = "working";
      a.trust = 3;
      a.risk = 0;
      note(
        s,
        `“I thought you’d leave me alone if I told you something.” You gave ${name} the year off.`,
      );
    }
  });
  d.work(
    "send",
    "Brief the embassy on it" + (danger ? " · they could be killed" : ""),
    () => {
      a.reports++;
      if (lie) {
        p.heat += 2;
        note(
          s,
          `The briefing was false. ${detail} Your minister had to stand up twice in one day to apologise.`,
          -4,
        );
      } else {
        p.briefs++;
        note(
          s,
          vary(s, [
            `${name} was right. ${detail}`,
            `You quoted ${name} without giving a name. The minister took notes. ${detail}`,
            `The morning papers confirmed what ${name} had told you. ${detail}`,
          ]),
          2,
        );
      }
      if (danger) {
        a.state = "dead";
        p.heat = 5;
        note(
          s,
          `You used the report after the warning. ${name} was identified and killed. The office asked you to return an unused train ticket.`,
          -15,
        );
        return;
      }
      a.risk++;
      if (a.risk === 2 || yearRoll(s, "spy:panic") < 0.18) {
        a.state = "frightened";
        a.risk = 2;
        note(
          s,
          vary(s, [
            `${name} rang you in a panic. “They’ve been asking about me. Don’t use my name again.”`,
            `“Stop. Please.” You could hear ${name} struggling for breath on the line.`,
            `${name} asked you to bury the next report. Someone had been to the house.`,
          ]),
        );
      } else if (
        a.trust >= 3 &&
        !s.dating &&
        a.reports === 1 &&
        roll(s.seed, "spy:love:" + i) < 0.45
      ) {
        a.state = "in love";
        note(
          s,
          [
            "“I’m in love with you,” said Brinna. “It’s beginning to affect what I tell you.”",
            "Vasko wrote ‘I love you’ on the back of a receipt. He watched while you turned it over.",
            "Elset put down her pencil. “I think about you when I’m meant to be thinking about the paper.”",
          ][i],
        );
      } else if (a.trust <= 1) gone();
    },
  );
  return d.choice(
    name,
    `${name} says, “${claim}” ${detail} ${danger ? "They’ve begged you to stop." : a.state === "in love" ? "They’ve told you how they feel." : "They wait for your answer."}`,
  );
}
