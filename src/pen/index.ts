import type { Choice, Life } from "../life";
import { clamp, money, parentLabel } from "../relationships/shared";
import { answerTie, tieMenu, tieYear, type Voice } from "../ties";
import { answerScene, penBirthday, prefix } from "./events";
import { editor } from "./scenes";
import {
  begin,
  canPen,
  chance,
  did,
  enough,
  started,
  here,
  isReal,
  note,
  open,
  partner,
  pick,
  quality,
  subjects,
  title,
  yesOdds,
  youngest,
  type About,
  type Pen,
  type Work,
} from "./state";

export { canPen, penBirthday, type Pen };
const cost = { write: 25, look: 10, ghost: 20 };
const selfCost = 2000,
  perCopy = 2.5,
  advance = 1500;
const yearly = "pen:year",
  sent = "pen:sent";
const voice: Voice = {
  id: "pen",
  asks: (n) =>
    `${n} says that you’ve been in the same room since the spring and that you said “new paragraph” in your sleep.`,
  invite: (n) => `Read it out loud to ${n}`,
  came: (n) =>
    `${n} listened to the whole of it in the good chair, and fell asleep in exactly the chapter you’d been worried about.`,
  refused: (n) => `${n} said no, thank you, and that they’d wait for the film.`,
};
const count = (n: number, thing: string) =>
  `${n.toLocaleString("en-AU")} ${n === 1 ? thing : thing + "s"}`;
const busy = (s: Life, q: Pen) => !!q.work && s.age - q.work.began >= 2;
const whom = (s: Life, about: About) =>
  about === "mum" || about === "dad"
    ? parentLabel(s, about)
    : about === "friend"
      ? s.people.friend.name
      : about === "peer"
        ? partner(s)!.name
        : {
            town: "your street",
            fog: "fog, which nobody can check",
            murder: "a murder in a boiler room",
          }[about];
const nerveText = (q: Pen) =>
  q.nerve < 25
    ? "You don’t believe a word of it."
    : q.nerve < 60
      ? "Some days you think it’s good."
      : "You think it’s good. You’ve told the postman.";
const nameText = (q: Pen) =>
  q.name < 15
    ? "Nobody’s heard of you."
    : q.name < 40
      ? "People have heard of you and think that you’re somebody else."
      : q.name < 70
        ? "People have read you, or say so."
        : "You’re on the school syllabus. Children hate you.";
const depthText = (w: Work) =>
  w.depth < 15
    ? "You’re making most of it up."
    : w.depth < 35
      ? "You know what the kitchen smelled of."
      : "You know these people better than your own, or they are your own.";
const pagesIn = (s: Life, q: Pen) =>
  Math.round(
    (16 + s.skill * 0.1 + q.nerve * 0.1 + chance(s, "pages") * 8) *
      (q.nerve < 25 ? 0.5 : 1),
  );
const ghostPay = (q: Pen) => 5000 + q.name * 40;

export function penPlan(s: Life): Choice {
  const q = s.pen!;
  const { work: w } = q;
  const options: Record<string, string> = {};
  const text: string[] = [];
  const free = !s.used.includes(yearly);
  if (q.left !== undefined)
    text.push("You’ve put the pen down for good. It’s in the jar.");
  else if (w) {
    text.push(
      `You’re writing ${title(w)}${isReal(w.about) ? (w.truth ? ", and it’s all true" : ", with the names changed") : ""}. You started it at ${w.began}.`,
      `${w.pages} pages in every hundred are done.`,
      depthText(w),
      nerveText(q),
    );
    if (!free) text.push("That’s this year’s work done.");
    else {
      if (s.energy >= cost.write)
        options["pen:write"] = `Write all year · ${cost.write} energy`;
      if (s.energy >= cost.look)
        options["pen:look"] =
          `Put it down and find things out · ${cost.look} energy`;
    }
    if (w.pages < enough)
      text.push(`${up(editor(q))} will look at it once it’s ${enough} done.`);
    else if (s.used.includes(sent))
      text.push("It’s been round once this year already.");
    else {
      options["pen:send"] = `Send it in · ${yesOdds(s, w)}% chance`;
      text.push(
        `If they take it, you get ${money(advance)} and ${money(perCopy)} a copy. Finding things out makes it better than more pages do.`,
      );
      if (w.no >= 2 && s.cash >= selfCost)
        options["pen:self"] = `Print it yourself · ${money(selfCost)}`;
    }
    // There has to be something to shut away or set light to.
    if (w.pages < started) options["pen:drop"] = "Think of something else";
    else {
      if (!q.drawer) options["pen:drawer"] = "Put it in the bottom drawer";
      options["pen:burn"] = "Burn it";
    }
  } else {
    text.push(
      q.books.length
        ? `${count(q.books.length, "long book")} · ${count(
            q.books.reduce((sum, b) => sum + b.sold, 0),
            "copy",
          ).replace("copys", "copies")} sold.`
        : "You’ve published a short one. A long one takes years.",
      nameText(q),
    );
    const list = (Object.keys(subjects) as About[]).filter((a) => open(s, a));
    for (const about of list)
      options["pen:about:" + about] = `Write about ${whom(s, about)}`;
    text.push(
      list.length
        ? "What’s it about? The people in it will read it."
        : "You’ve used up everybody you know.",
    );
  }
  if (q.left === undefined) {
    if (free && s.energy >= cost.ghost)
      options["pen:ghost"] =
        `Write somebody else’s book for them · ${cost.ghost} energy · earn ${money(ghostPay(q))}`;
    if (q.drawer) text.push(`${title(q.drawer)} is in the bottom drawer.`);
    const home = tieMenu(s, q.tie, busy(s, q), voice);
    text.push(...home.text);
    Object.assign(options, home.options);
    if (!w) options["pen:leave"] = "Put the pen down for good";
  }
  return {
    title: w ? subjects[w.about] : "Life in writing",
    text: text.join(" "),
    options: { ...options, "pen:back": "Back to life" },
  };
}
const up = (t: string) => t[0].toUpperCase() + t.slice(1);
function aboutPlan(s: Life, about: About): Choice {
  const name = whom(s, about);
  return {
    title: subjects[about],
    text: `You could write down what really happened. It’d be a better book. ${about === "town" ? "The whole street" : up(name)} would know, and so would everybody else. Or you could change the names and hope.`,
    options: {
      [`pen:start:${about}:true`]: "Tell the truth · a better book",
      [`pen:start:${about}:false`]: "Change the names · a quieter life",
      "pen:home": "Think about it",
    },
  };
}
function start(s: Life, about: About, truth: boolean) {
  const q = s.pen!;
  q.work = {
    about,
    ...(about === "peer" ? { who: partner(s)!.name } : {}),
    truth,
    began: s.age,
    pages: 0,
    depth: 0,
    no: 0,
  };
}
// Ideas you drop before doing any work on them stay out of the journal.
function firstDay(s: Life, w: Work) {
  if (w.pages || w.depth) return;
  note(
    s,
    pick(s, "start", [
      `You started ${title(w)}. You wrote the first line, and then made tea, and then wrote a different first line.`,
      `You started ${title(w)}. You bought a new notebook for it, and then couldn’t bring yourself to write in it.`,
      `You started ${title(w)}. You wrote the last page first, so that you’d know where to stop.`,
      `You started ${title(w)}, on the back of a gas bill. You still owe them for the gas.`,
    ]),
    3,
  );
}
function publish(s: Life, self: boolean) {
  const q = s.pen!,
    w = q.work!;
  const good = quality(s, w);
  const sold = Math.round(
    good ** 2 *
      (0.45 + q.name / 80) *
      (0.5 + chance(s, "sales")) *
      (w.about === "murder" ? 1.6 : 1) *
      (self ? 0.3 : 1),
  );
  const pay = Math.round(sold * perCopy) + (self ? 0 : advance);
  q.books.push({
    about: w.about,
    ...(w.who === undefined ? {} : { who: w.who }),
    truth: w.truth,
    began: w.began,
    out: s.age,
    quality: good,
    sold,
    ...(self ? { self: true as const } : {}),
  });
  delete q.work;
  s.cash += pay;
  q.name = clamp(q.name + Math.round(good / (self ? 10 : 5)));
  q.nerve = clamp(q.nerve + 15);
  const years = s.age - w.began;
  note(
    s,
    `${title(w)} is out. ${years > 1 ? `It took you ${years} years. ` : ""}It sold ${count(sold, "copy").replace("copys", "copies")} and made you ${money(pay)}. ` +
      (good >= 75
        ? "One paper called it ‘the real thing’. You’ve read that bit in the bath."
        : good >= 50
          ? "The reviews were kind, and one of them had finished it."
          : "A man in the paper said that it was ‘certainly a book’."),
    good >= 50 ? 14 : 6,
  );
}
export function penAction(s: Life, id: string) {
  if (id.startsWith(prefix)) return answerScene(s, id);
  if (!canPen(s)) return false;
  if (id === "pen:home") {
    s.pen ??= begin(s);
    s.choice = penPlan(s);
    return true;
  }
  if (!s.pen) return false;
  const q = s.pen;
  const [, key, arg, how] = id.split(":");
  const offered = penPlan(s).options;
  if (key === "start") {
    const about = arg as About;
    if (!Object.hasOwn(offered, "pen:about:" + about) || !isReal(about))
      return false;
    if (!Object.hasOwn(aboutPlan(s, about).options, id)) return false;
    start(s, about, how === "true");
    s.choice = penPlan(s);
    return true;
  }
  if (!Object.hasOwn(offered, id)) return false;
  const w = q.work;
  switch (key) {
    case "back":
      return true;
    case "about":
      if (isReal(arg as About)) {
        s.choice = aboutPlan(s, arg as About);
        return true;
      }
      start(s, arg as About, false);
      break;
    case "tie":
      q.tie = answerTie(s, arg, voice);
      return true;
    case "write": {
      firstDay(s, w!);
      const was = w!.pages;
      w!.pages = Math.min(100, was + pagesIn(s, q));
      w!.depth = Math.min(60, w!.depth + 3);
      s.energy -= cost.write;
      s.used.push(yearly);
      note(
        s,
        was >= 100
          ? "You spent the year taking out commas, and then putting them back."
          : pick(s, "write", [
              "You wrote all year. Your best line came in the shower and only half of it made it to the towel.",
              "In June you killed somebody off, and in July you missed them and brought them back.",
              "There’s a dent in the kitchen table now, where your elbow goes. You wrote all year.",
              "Whole days went on getting a man out of a chair and across a room.",
              "In August a minor character said something that you hadn’t planned, and you had to go for a walk.",
              "You threw out a chapter and found that the book had been leaning on it.",
              "You wrote all year, and a good deal of it on the bus. Somebody asked if you were all right, because you’d been doing the faces.",
            ]),
        1,
      );
      break;
    }
    case "look": {
      firstDay(s, w!);
      w!.depth = Math.min(60, w!.depth + 16);
      q.nerve = clamp(q.nerve + 5);
      s.energy -= cost.look;
      s.used.push(yearly);
      note(s, pick(s, "look", looks[lookKey(s, w!)]), 2);
      break;
    }
    case "ghost":
      s.cash += ghostPay(q);
      s.energy -= cost.ghost;
      s.used.push(yearly);
      q.ghosts++;
      q.nerve = clamp(q.nerve - 4);
      note(
        s,
        pick(s, "ghost", [
          "You wrote a weatherman’s autobiography. He’s been wrong about most things, and very nice about it.",
          "You wrote a cookbook for somebody who can’t cook. Chapter one is toast, and so is chapter two.",
          "You wrote a duchess’s memoirs. She paid you in full and asked you not to put in the swan.",
          "You wrote a fitness book for a man who got out of breath telling you about it.",
          "You wrote a general’s life story. He cried once, about a horse, and asked you to change it to a bridge.",
        ]),
      );
      break;
    case "send":
      s.used.push(sent);
      if (chance(s, "send") * 100 < yesOdds(s, w!)) publish(s, false);
      else {
        w!.no++;
        q.nerve = clamp(q.nerve - 14);
        note(
          s,
          pick(s, "no", [
            `They turned down ${title(w!)}. The letter said “not for us”. There was a biscuit crumb in it.`,
            `They turned down ${title(w!)}. They loved it, they said, all the way through a page and a half about why not.`,
            `They turned down ${title(w!)}. They’d spelled your name wrong, and then crossed it out and spelled it wrong again.`,
            `They turned down ${title(w!)}. They sent back somebody else’s by mistake. It wasn’t as good, and it had been accepted.`,
          ]),
          -9,
        );
      }
      break;
    case "self":
      s.cash -= selfCost;
      publish(s, true);
      break;
    case "drawer":
      q.drawer = { ...w!, shut: s.age };
      delete q.work;
      note(
        s,
        `You put ${title(q.drawer)} in the bottom drawer, under the takeaway menus, and pushed it shut with your foot.`,
        -3,
      );
      break;
    case "drop":
      delete q.work;
      break;
    case "burn":
      note(
        s,
        `You burnt ${title(w!)} in the garden. It took far longer than you’d think. You read a bit of page thirty as it went, and it was all right.`,
        -6,
      );
      q.burnt++;
      delete q.work;
      break;
    case "leave":
      q.left = s.age;
      note(
        s,
        "You put the pen down for good. You still notice things. You don’t know where to put them.",
      );
      return true;
  }
  s.choice = penPlan(s);
  return true;
}
const lookKey = (s: Life, w: Work) =>
  w.about === "mum" || w.about === "dad"
    ? s.people[w.about].lostAt > s.age
      ? "kin"
      : "gone"
    : w.about === "friend" || w.about === "peer"
      ? "close"
      : w.about;
const looks: Record<
  "kin" | "gone" | "close" | "town" | "fog" | "murder",
  string[]
> = {
  kin: [
    "You asked at home about the year nobody mentions. You got a cup of tea, and then another one, and then the truth.",
    "You found a photograph of them both laughing at something just outside the picture. They’d both forgotten what, and disagreed about it.",
    "You drove out to the old house and sat outside it in the car until someone came out and asked if you were the gas.",
  ],
  gone: [
    "You found a coat with a bus ticket in the pocket, from a town that nobody in the family has ever talked about. You went there. It was nice.",
    "You rang a number in an old address book. Somebody answered, and knew your voice, because it was the same voice.",
    "You went through the shoebox again. There’s a shopping list in it. You’ve read it more often than you’ve read anything.",
  ],
  close: [
    "You went back to all the places. The café’s a bank. You sat in the bank for an hour.",
    "You found your old diaries. It turns out that you were wrong about nearly everything, and always on a Tuesday.",
    "You asked what was the worst thing you’d ever done. You got an answer straight away, with a date.",
  ],
  town: [
    "You went out with the bin lorry. You can tell everything about a street by what it thinks it’s hidden.",
    "You sat in the launderette until people forgot that you were there. By the third week they were asking your advice.",
    "The woman at number two has kept a list of every car that’s parked outside since she moved in. She let you read it. It’s a love story.",
  ],
  fog: [
    "You stood in a field at five in the morning waiting for some fog. A cow came out of it and was as surprised as you were.",
    "You spent a year in an archive. You’re the third person ever to ask for the box. The second person was you.",
    "You interviewed a lighthouse keeper about fog. He thought for a long time and said, “You can’t see much.”",
  ],
  murder: [
    "You asked a policeman how you’d get rid of a caretaker. You were there until Wednesday.",
    "You went down to a real boiler room with a tape measure. It would work. You came back up rather quickly.",
    "You read four hundred books about poison, and now nobody will have soup at your house.",
  ],
};
export function penYear(s: Life) {
  if (s.age < youngest || !s.books?.catalogue.length) return;
  if (!s.pen) {
    if (s.books.catalogue.at(-1)!.year !== s.age - 1 || !here(s)) return;
    s.pen = begin(s);
    note(
      s,
      "You found your book in a shop. You moved it to the front, and then a man moved it back, and you’ve never felt so like a writer.",
      4,
    );
    return;
  }
  const q = s.pen;
  if (here(s) && q.left === undefined) tieYear(s, q.tie, busy(s, q));
  if (q.books.length) {
    // Books that somebody else owns go on earning for the rest of your life.
    const pay = 100 + q.books.length * 120 + q.name * 20;
    s.cash += pay;
    if (s.age % 2 === 0)
      note(
        s,
        pick(s, "wage", [
          `Your books brought in ${money(pay)} this year. Somebody in a lighthouse bought two.`,
          `Your books brought in ${money(pay)}. A statement came with it, eleven pages long, and you understood the staple.`,
          `The libraries sent you ${money(pay)}. One of your books has been out on loan since March, and they’re worried.`,
          `Your books brought in ${money(pay)}. A reading group did one of them and fell out over it, and there are two groups now.`,
          `Your books brought in ${money(pay)}. Somebody’s given one as a wedding present, and you hope that they read it first.`,
          `Your books brought in ${money(pay)}. There’s one in a hotel in every room, where the other one usually goes.`,
          `Your books brought in ${money(pay)}. A man wrote to say that he’d dropped his in the sea and could he have the ending.`,
        ]),
      );
  }
  if (q.left !== undefined) return;
  if (s.age % 2) q.name = clamp(q.name - 1);
  if (q.work && !did(q, "nothing")) q.nerve = clamp(q.nerve - 2);
}
