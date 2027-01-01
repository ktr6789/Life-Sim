import type { Life, Choice } from "../life";
import { city, money, spendEnergy, clamp } from "../relationships/shared";
import { studying } from "../student/state";
import { roll } from "../storyMix";
import { leads, connection, substantiated } from "./leads";
import {
  available,
  buried,
  desks,
  finish,
  note,
  onPaper,
  printed,
  ratings,
  run,
  tidy,
  wrong,
  type Clip,
  type Desk,
  type File,
  type Method,
  type Press,
} from "./state";
import { shifts, work } from "./shifts";
import { pressBirthday } from "./events";
export type { Press };
export { pressBirthday };
export const canPress = (s: Life) => available(s) && !s.press?.end;

const starts = {
  local:
    "Dot Fane put you on the local desk. “If they say they love you, get a second source.”",
  student:
    "You joined the student paper. Your first deadline was written on the back of a pizza box.",
  tip: "You finally took that envelope out of the freezer. A freelance editor paid you for the tip and asked what else you had.",
  blog: "You began reviewing potholes. One star meant you could see the bottom.",
  police:
    "You traded on your old uniform. The first officer you rang called you a traitor. The second called you back.",
  spy: "You wrote about life behind a locked door. The first review was a request for redactions.",
  prison:
    "You went back to court through the public entrance. This time you took notes.",
};
const moves = {
  editor:
    "Dot Fane gave you the blue pencil. “Never lend it. Especially to me.”",
  tv: "You practised looking into the lens. The trick was to imagine one person sitting just behind it.",
  war: "You took the Orra desk. Seli Venn interprets for you. “Tell me before you fly. My children need the days and my father needs the wages.”",
  independent:
    "You started a weekly called The Loose Sheet. The first issue came out on two different days.",
  local:
    "You signed on for local shifts. Dot left you a pencil and the number of a good tow truck.",
  pr: "You accepted $18,000 to speak for the Tallow chain. Your first job was to tell a reporter you couldn’t comment.",
};
const rate = (q: Press) =>
  q.desk === "independent"
    ? q.readers * 100 - 2500
    : q.desk === "editor"
      ? 9000
      : q.desk === "tv"
        ? ratings(q) >= 65
          ? 10500
          : 7500
        : q.desk === "war"
          ? 0
          : onPaper(q)
            ? q.seen.includes("cuts")
              ? 1800
              : 3600
            : q.desk === "student"
              ? 300
              : q.readers * 40;
const checkCost = (s: Life, f: File) =>
  (f.id === 1 && s.sea) || (f.id === 4 && s.spy)
    ? 0
    : s.press!.source === "out"
      ? 20
      : 10;
const scoop = (f: File) => (f.checked ? 35 : 80);
const risk = (f: File) => (f.checked ? 25 : 60);
const exposure = (s: Life) => {
  const n = s.press!.clips.filter((r) => wrong(s, r)).length;
  return Math.min(65, n * 4);
};
function evidence(s: Life, f: File) {
  const c = leads[f.id];
  return [
    f.heard && "Witness · " + c.claim,
    f.reply && c.subject + " · " + c.denial,
    f.tape &&
      "Tape · " +
        (substantiated(s, f.id)
          ? "The witness repeats the account under oath."
          : "The witness admits it was hearsay."),
    f.checked && "Original · " + (substantiated(s, f.id) ? c.yes : c.no),
  ]
    .filter(Boolean)
    .join(" ");
}
export function pressPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  function add(key: string, label: string, cost = 0, cash = 0) {
    if (cost > s.energy || (cash > 0 && cash > s.cash)) return;
    options["newsroom:" + key] =
      label +
      (cash ? " · " + money(cash) : "") +
      (cost ? " · " + cost + " energy" : "");
  }
  const q = s.press;
  let title = "Reporter",
    text = "";
  if (!q) {
    text =
      city(s) +
      " Dispatch · Yolande Crisp has a spare notebook. “Take it. The spiral goes at the top so you can write standing up.” You can file stories alongside your usual work.";
    add("join:local", "Local desk · cover the suburbs", 10);
    if (studying(s))
      add("join:student", "Student paper · work between classes");
    add("join:blog", "Pothole blog · start with your street");
    add("join:tip", "Sell an old tip · earn $600");
    if (
      (s.service?.branch === "police" && s.service.left) ||
      s.service?.past.some((p) => p.branch === "police")
    )
      add("join:police", "Police rounds · ring old colleagues");
    if (s.spy?.end) add("join:spy", "Foreign desk · write about the service");
    if (s.crime?.record.length)
      add("join:prison", "Court reporter · tell your side");
  } else if (q.file) {
    const f = q.file,
      c = leads[f.id];
    title = c.title;
    text =
      (f.heard ? "" : "Allegation · " + c.claim.split(" “")[0] + " ") +
      evidence(s, f);
    if (!f.last) text += " One enquiry a year. " + connection(s, f.id);
    text += shifts(s, add);
    if (f.pick) {
      text +=
        " You’ll " +
        (f.pick === "yes" ? "accuse " : "clear ") +
        c.subject +
        ". A false story risks $8,000 in damages (" +
        risk(f) +
        "%). " +
        (exposure(s)
          ? "Another false report carries a " +
            exposure(s) +
            "% chance of immediate dismissal."
          : "An invented quote counts as false.") +
        (q.source === "in" && f.pick === "yes"
          ? " A court could demand your source’s name."
          : "");
      add(
        "print:plain",
        "File it · " + scoop(f) + "% chance of a $2,000 scoop",
      );
      add("print:crusade", "Start a campaign · gain readers", 12);
      add("print:quote", "Invent a quote · false story · earn $3,000");
      if (q.source === "in")
        add("print:burn", "Name Merritt · lose your source · earn $2,500");
      add("print:sell", "Sell exclusive rights · earn $4,000");
      add("back", "Think again");
    } else {
      if (f.last !== s.age) {
        add("heard", "Interview the witness", 6);
        add("reply", "Ask " + c.subject + " for their side", 6);
        if (!f.tape)
          add("tape", "Pay for a tape · hear the sworn account", 4, 600);
        if (s.age > f.from)
          add("checked", "Read the original", checkCost(s, f));
        for (const k of ["heard", "reply", "checked"] as const)
          if (f[k]) delete options["newsroom:" + k];
        if (!f.checked)
          text +=
            s.age === f.from
              ? " The original comes next year."
              : " The original takes " + checkCost(s, f) + " energy.";
        if (!f.last)
          text += " You need at least 6 energy for a free interview.";
      } else if (!f.checked) text += " Next enquiry after your birthday.";
      add("drop", "Discard notes · return to the desk");
      if (f.last) {
        add("yes", "Believe the witness · accuse " + c.subject);
        add("no", "Believe " + c.subject + " · clear their name");
        add("print:friend", "Bury it for a friend · lose readers");
        add("print:ad", "Bury it for an advertiser · earn $5,000");
      }
    }
  } else {
    const count = printed(q).length;
    text =
      desks[q.desk] +
      (onPaper(q) ? " · " + q.paper : "") +
      " · " +
      count +
      " published · readership " +
      q.readers +
      "/100 · " +
      (q.desk === "war" ? "paid by the trip. " : money(rate(q)) + " a year. ") +
      (q.source === "out"
        ? "Merritt won’t take your calls."
        : "Your source Merritt Foy takes your calls.");
    const next = leads
      .map((_, i) => i)
      .filter((i) => !q.clips.some((r) => r.id === i));
    text += shifts(s, add);
    if (exposure(s))
      text +=
        " Next false story · " +
        exposure(s) +
        "% dismissal risk. Old files can still be checked.";
    if (q.clips.at(-1)?.age === s.age) text += " New tips after your birthday.";
    else if (next.length)
      for (const i of next.slice(0, 4))
        add("take:" + i, leads[i].title + " · " + leads[i].subject);
    else text += " The tip file is empty. You can still work shifts or leave.";
    if (q.moved < s.age) {
      if (!onPaper(q) && !q.seen.includes("stop"))
        add("move:local", "Join the Dispatch · take local shifts");
      if (count >= 2 && q.desk !== "tv" && !q.run?.answers.younger)
        add("move:tv", "Go on television · from $7,500 a year", 10);
      if (count >= 2 && q.desk !== "war")
        add("move:war", "Join the Orra desk · choose trips separately", 20);
      if (
        count >= 4 &&
        q.readers >= 45 &&
        q.desk !== "editor" &&
        !q.seen.includes("stop")
      )
        add("move:editor", "Run the Dispatch · $9,000 a year", 15);
      if (q.desk !== "independent")
        add(
          "move:independent",
          "Start a weekly · losses below 25 readership",
          10,
          3000,
        );
      if (count >= 2) add("move:pr", "Take the PR job · leave for $18,000");
    }
    if (
      !q.seen.includes("stop") &&
      q.desk !== "editor" &&
      (count < 4 || q.readers < 45)
    )
      text += " The editor needs four stories and 45 readership.";
    if (q.desk === "independent") add("handed", "Give the weekly to its staff");
    if (s.age >= 65) add("archive", "Retire · give the library your notes");
    add("retired", "Stop reporting");
  }
  add("close", "Close notebook");
  return { title, text: tidy(text), options };
}

function fileStory(s: Life, method: Method) {
  const q = s.press!,
    f = q.file!,
    c = leads[f.id];
  const chance = (tag: string) =>
    roll(s.seed, "newsroom:" + tag + ":" + f.id) * 100;
  const r: Clip = {
    id: f.id,
    age: s.age,
    accuse: f.pick === "yes",
    method,
    checked: f.checked,
    sued: false,
    prize: false,
  };
  const odds = exposure(s);
  q.clips.push(r);
  q.file = null;
  if (buried(r)) {
    const ad = method === "ad";
    if (ad) s.cash += 5000;
    note(
      s,
      c.title +
        (ad
          ? " · You took $5,000 to lose the file. The next advert thanked you by name."
          : " · You put the file through the shredder for a friend. Another copy went into the files."),
      -2,
      -6,
    );
    return;
  }
  const falsehood = wrong(s, r);
  r.sued = falsehood && chance("libel") < risk(f);
  r.prize =
    !q.clips.some((t) => t.prize) &&
    (f.checked || method === "quote") &&
    chance("prize") < (method === "quote" ? 40 : 12);
  const fee = {
    plain: chance("first") < scoop(f) ? 2000 : 350,
    crusade: 600,
    sell: 4000,
    burn: 2500,
    quote: 3000,
    friend: 0,
    ad: 0,
  }[method];
  if (method === "burn") q.source = "out";
  if (method === "crusade") spendEnergy(s, 12);
  s.cash += fee - (r.sued ? 8000 : 0);
  const line = {
    plain: q.run?.answers.peace
      ? fee === 2000
        ? "You had the story to yourself."
        : "The morning edition was already out."
      : fee === 2000
        ? [
            "You beat Nix to it.",
            "Nix rang for a copy.",
            "Your phone lit up before breakfast.",
            "The second edition sold out.",
          ][f.id % 4]
        : [
            "Nix got the first edition.",
            "Nix had it by noon.",
            "Your version ran below the fold.",
            "Nix sent you a clipping.",
          ][f.id % 4],
    burn: "Merritt’s name ran under yours. The number was disconnected by lunch.",
    crusade: "You printed a petition. The first signature was in green crayon.",
    sell: "The syndicate bought every word and dropped your name.",
    quote: "You supplied a quote nobody gave you.",
    friend: "",
    ad: "",
  }[method];
  note(
    s,
    c.title +
      " · You " +
      (r.accuse ? "accused " : "cleared ") +
      c.subject +
      ". " +
      line +
      " You earned " +
      money(fee) +
      ". " +
      (r.accuse ? c.fallout : !falsehood ? c.no : "") +
      (falsehood
        ? " " +
          (r.method === "quote"
            ? "The quote exists only in your copy."
            : r.accuse
              ? "The accusation was false."
              : "The witness was right.") +
          (r.sued ? " You lost $8,000 in a libel suit." : "")
        : "") +
      (!falsehood &&
      r.accuse &&
      !q.clips.slice(0, -1).some((t) => t.accuse && !buried(t) && !wrong(s, t))
        ? " You were right. The hate mail came in a sack."
        : ""),
    falsehood ? (r.sued ? -6 : 0) : r.accuse ? -2 : 4,
    falsehood
      ? r.sued
        ? -12
        : 3
      : method === "crusade"
        ? 15
        : method === "sell"
          ? 1
          : 8,
  );
  if (falsehood && chance("dismiss") < odds)
    finish(s, odds === 4 ? "fired" : "exposed");
}
export function pressAction(s: Life, id: string) {
  if (id.startsWith("newsroom:event:")) return !!pressBirthday(s, true, id);
  if (!canPress(s) || !Object.hasOwn(pressPlan(s).options, id)) return false;
  const [, key, arg] = id.split(":");
  if (key === "close") return true;
  if (key === "join") {
    const desk = arg as keyof typeof starts;
    s.press = {
      from: s.age,
      desk,
      paper: city(s) + " Dispatch",
      years: 0,
      moved: s.age,
      readers: desk === "blog" ? 5 : 15,
      file: null,
      clips: [],
      seen: [],
      briefs: [],
      end: null,
      to: 0,
      source: "in",
      corrected: false,
      returned: false,
    };
    if (desk === "tip") s.cash += 600;
    if (desk === "local") spendEnergy(s, 10);
    note(s, starts[desk]);
    return true;
  }
  const q = s.press!,
    f = q.file!;
  switch (key) {
    case "shift":
      work(s, arg);
      return true;
    case "drop":
      q.file = null;
      break;
    case "take":
      q.file = {
        id: Number(arg),
        from: s.age,
        last: 0,
        heard: false,
        reply: false,
        tape: false,
        checked: false,
        pick: "",
      };
      break;
    case "move": {
      const desk = arg as keyof typeof moves;
      q.desk = desk;
      q.moved = s.age;
      spendEnergy(
        s,
        { editor: 15, war: 20, tv: 10, independent: 10, local: 0, pr: 0 }[desk],
      );
      if (desk === "independent") s.cash -= 3000;
      if (desk === "pr") s.cash += 18000;
      note(
        s,
        q.run?.answers.pencil && desk === "editor"
          ? "The board gave you the blue pencil and a set of keys."
          : q.run?.answers.pencil && desk === "local"
            ? "You signed on for local shifts at the Dispatch."
            : moves[desk],
      );
      if (desk === "pr") finish(s, "sold");
      return true;
    }
    case "retired":
    case "handed":
    case "archive":
      finish(s, key);
      return true;
    case "heard":
    case "reply":
    case "tape":
    case "checked":
      spendEnergy(
        s,
        key === "checked" ? checkCost(s, f) : key === "tape" ? 4 : 6,
      );
      if (key === "tape") s.cash -= 600;
      f[key] = true;
      f.last = s.age;
      note(
        s,
        leads[f.id].title +
          " · " +
          evidence(s, {
            ...f,
            heard: false,
            reply: false,
            tape: false,
            checked: false,
            [key]: true,
          }),
      );
      break;
    case "yes":
    case "no":
    case "back":
      f.pick = key === "back" ? "" : key;
      break;
    case "print":
      fileStory(s, arg as Method);
      return true;
  }
  s.choice = pressPlan(s);
  return true;
}
export function pressYear(s: Life) {
  const q = s.press;
  if (!q || q.end || !available(s)) return;
  q.years++;
  if (q.desk === "student" && !studying(s)) {
    q.desk = "tip";
    note(
      s,
      "You left the student desk with a folder of clippings. You now file freelance.",
    );
  }
  s.cash += rate(q);
  if (q.desk === "tv" && ratings(q) > 0) run(q).ratings--;
}
