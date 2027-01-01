import type { Choice, Life } from "../life";
import { musicPlan } from "../music";
import { clamp, money } from "../relationships/shared";
import {
  answerTie,
  missWork,
  tieMenu,
  tieYear,
  workHint,
  type Voice,
} from "../ties";
import { answerScene, museBirthday, prefix } from "./events";
import {
  active,
  begin,
  canMuse,
  chance,
  here,
  move,
  note,
  pick,
  plans,
  roles,
  stop,
  youngest,
  type Job,
  type Muse,
  type Plan,
} from "./state";

export { canMuse, museBirthday, type Muse };
const lastJob = 78,
  labelCost = 15000,
  producerSongs = 3,
  comebackYears = 5;
const energy = { producer: 15, label: 15, teacher: 10 };
const voice: Voice = {
  id: "muse",
  asks: (n) =>
    `${n} has heard the same eight bars through the wall since Tuesday and would like to hear you say something instead.`,
  invite: (n) => `Ask ${n} to come along`,
  came: (n) =>
    `${n} came along, sold eleven T-shirts and told a man from the newspaper what you’re like in the mornings.`,
  refused: (n) =>
    `${n} said no, thank you, and that it always smelled of cable.`,
};
const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
const busy = (s: Life, q: Muse) =>
  q.role === "artist"
    ? active(s) && s.music!.shows >= 8
    : q.role === "label" && q.years.label >= 2;
const earText = (q: Muse) =>
  q.ears < 20
    ? "Your hearing is fine."
    : q.ears < 40
      ? "You’ve started saying “pardon”."
      : q.ears < 75
        ? "You’ve started answering questions nobody asked."
        : q.ears < 100
          ? "You can only hear people who are cross."
          : "Your hearing has gone.";
const nameText = (q: Muse) =>
  q.name < 20
    ? "Nobody knows your face."
    : q.name < 45
      ? "People hum at you to find out if you’re you."
      : q.name < 75
        ? "People know your songs, and some of them know your bins."
        : "You haven’t bought your own milk in years.";
const wordText = (q: Muse) =>
  q.word < 30
    ? "Other musicians stop talking when you come in."
    : q.word < 65
      ? "Other musicians nod at you."
      : "Other musicians save you a chair.";

const producerPay = (q: Muse) => 4000 + q.word * 80;
export const hitOdds = (q: Muse) =>
  Math.round(
    Math.min(90, Math.max(5, plans[q.plan!].hit + (q.word - 50) * 0.3)),
  );
const canReturn = (s: Life, q: Muse) =>
  !q.comeback &&
  q.role === "free" &&
  q.stopped?.how === "choice" &&
  s.age - q.stopped.age <= comebackYears;

export function musePlan(s: Life): Choice {
  const q = s.muse!;
  const m = s.music!;
  const options: Record<string, string> = {};
  const text: string[] = [
    `${count(m.catalogue.length, "single")} · ${count(m.shows, "show")} · ${count(m.fans, "fan")}.`,
  ];
  if (q.role === "artist") {
    text.push(
      earText(q),
      nameText(q),
      wordText(q),
      "Every show costs you a little hearing. The better known you are, the more a working year pays.",
    );
    options["muse:music"] = "Record or play live";
    options["muse:stop"] = "Stop playing live for good";
  } else if (q.role === "label") {
    const { name, win, lose } = plans[q.plan!];
    text.push(
      `You run a label from two rooms over a dentist. The plan is “${name}”.`,
      `Next birthday · ${hitOdds(q)}% chance of a hit worth ${money(win)}. Otherwise it costs you ${money(lose)}. If you can’t cover that, the label folds.`,
      wordText(q),
      `It takes ${energy.label} energy a year.${workHint(s)}`,
    );
    for (const id of Object.keys(plans) as Plan[])
      if (id !== q.plan)
        options["muse:plan:" + id] =
          `${plans[id].name} · ${hitOdds({ ...q, plan: id })}% chance of ${money(plans[id].win)}`;
    options["muse:quit"] = "Close the label";
  } else if (q.role === "producer") {
    text.push(
      `You sit behind the glass and say “one more”. It takes ${energy.producer} energy and pays ${money(producerPay(q))} a year, and more the better you’re thought of.`,
      wordText(q),
    );
    options["muse:quit"] = "Come out from behind the glass";
  } else if (q.role === "teacher") {
    text.push(
      `You teach in your front room. ${q.years.teacher ? `You’ve done it for ${count(q.years.teacher, "year")}. ` : ""}It takes ${energy.teacher} energy and pays $3,000 a year. The neighbours have been very good about it.`,
    );
    options["muse:quit"] = "Give up teaching";
  } else {
    text.push(earText(q), wordText(q));
    if (q.left !== undefined) text.push("You’ve left music for good.");
    else {
      if (canReturn(s, q))
        options["muse:return"] = "Go back to playing live · one comeback";
      if (s.age <= lastJob) {
        options["muse:teacher"] = "Teach";
        // Nobody hires ears that have gone.
        if (q.ears >= 100) text.push("You can’t produce what you can’t hear.");
        else if (m.catalogue.length < producerSongs)
          text.push(
            `Studios want a producer who’s released ${producerSongs} singles.`,
          );
        else options["muse:producer"] = "Produce other people’s records";
        if (q.folded) text.push("Nobody will lend you another label.");
        else if (s.cash >= labelCost)
          options["muse:label"] = `Start a label · ${money(labelCost)}`;
        else text.push(`Starting a label takes ${money(labelCost)}.`);
      }
      options["muse:leave"] = "Leave music for good";
    }
  }
  if (q.role !== "free") {
    const home = tieMenu(s, q.tie, busy(s, q), voice);
    text.push(...home.text);
    Object.assign(options, home.options);
  }
  return {
    title: "Life in music · " + roles[q.role],
    text: text.join(" "),
    options: { ...options, "muse:back": "Back to life" },
  };
}
const starts: Record<Job, string> = {
  producer:
    "You became a producer. They gave you a chair with wheels and a wall of lights. You only know what four of them do.",
  label:
    "You started a label. You’ve got two rooms over a dentist and a sign. In the quiet songs you can hear the drill.",
  teacher:
    "You started teaching. Your first pupil was seven, had a trumpet and was a surprise to both of you.",
};
const ends: Record<Job, string> = {
  producer:
    "You came out from behind the glass. Everyone’s voice was suddenly the size of a voice.",
  label:
    "You closed the label. The dentist asked if you’d leave the sign, because people had started coming in for it.",
  teacher:
    "You gave up teaching. They came and played for you in the street, all at once and in several keys.",
};
export function museAction(s: Life, id: string) {
  if (id.startsWith(prefix)) return answerScene(s, id);
  if (!canMuse(s)) return false;
  if (id === "muse:home") {
    s.muse ??= begin(s);
    s.choice = musePlan(s);
    return true;
  }
  if (!s.muse || !Object.hasOwn(musePlan(s).options, id)) return false;
  const q = s.muse;
  const [, key, arg] = id.split(":");
  switch (key) {
    case "back":
      return true;
    case "music":
      s.choice = musicPlan(s);
      return true;
    case "tie":
      q.tie = answerTie(s, arg, voice);
      return true;
    case "plan":
      q.plan = arg as Plan;
      break;
    case "stop":
      stop(s, "choice");
      note(
        s,
        "You stopped playing live. You put the guitar under the bed, then took it out again to check it was all right.",
        -4,
      );
      break;
    case "return":
      delete q.stopped;
      q.comeback = true;
      move(s, "artist");
      q.name = clamp(q.name + 8);
      note(
        s,
        "You went back to playing live. The poster said ‘by popular demand’. You’d written the poster.",
        6,
      );
      break;
    case "producer":
    case "label":
    case "teacher":
      if (key === "label") s.cash -= labelCost;
      move(s, key);
      note(
        s,
        key === "label" && q.ears >= 100
          ? "You started a label. You’ve got two rooms over a dentist and a sign. You listen to the demos with your hand flat on the desk, and you’re very hard to fool."
          : starts[key],
        4,
      );
      break;
    case "quit":
      note(s, ends[q.role as Job]);
      move(s, "free");
      break;
    case "leave":
      q.left = s.age;
      note(
        s,
        "You left music for good. You still tap on things. People at the bus stop have asked you to stop.",
      );
      return true;
  }
  s.choice = musePlan(s);
  return true;
}

function artistYear(s: Life, q: Muse) {
  const m = s.music!;
  const shows = m.shows - q.shows,
    songs = m.catalogue.length - q.songs;
  q.shows = m.shows;
  q.songs = m.catalogue.length;
  if (!shows && !songs) {
    q.name = clamp(q.name - 2);
    return;
  }
  // A tour is four shows. Older ears mind more.
  q.ears = clamp(q.ears + shows + (shows && s.age > 40 ? 1 : 0));
  const chart = songs ? m.catalogue.at(-1)!.debut : 100;
  q.name = clamp(
    q.name + (chart <= 10 ? 5 : chart <= 40 ? 3 : 1) + (shows >= 4 ? 2 : 0),
  );
  q.word = clamp(q.word + (shows ? 1 : 0));
  const pay = 200 + q.name * 40;
  s.cash += pay;
  note(
    s,
    pick(s, "wage", [
      `Your songs turned up in a shoe shop, two lifts and a funeral. That came to ${money(pay)}.`,
      `You made ${money(pay)} from T-shirts. They’d spelled you right on most of them.`,
      `A radio station played you at four in the morning, all year. It came to ${money(pay)}.`,
      `You got ${money(pay)} for a song in an advert for gravel. Gravel’s doing very well.`,
      `Somebody paid you ${money(pay)} to sing at a wedding. You were asked to do one everybody knew, so you did it twice.`,
      `Your music earned another ${money(pay)}, some of it in coins.`,
      `A ferry company paid you ${money(pay)} to be its hold music. Your friends now ring ferries.`,
      `You got ${money(pay)} for opening a supermarket. You’ve still got the big scissors.`,
      `A school choir sang one of yours and sent you ${money(pay)} and a drawing of you with no neck.`,
      `You made ${money(pay)}. Most of it came from one café that’s forgotten how to change the record.`,
      `An airline paid you ${money(pay)} and plays you during delays. You’re doing very well out of fog.`,
      `You sold ${money(pay)} of old posters. People wanted the ones with the coffee on.`,
      `Somebody in Finland bought ${money(pay)} of everything you’ve made. You’ve written to ask if they’re all right.`,
    ]),
  );
  if (q.ears >= 100) {
    stop(s, "ears");
    note(
      s,
      "Your hearing went on a Tuesday, in the kitchen. You saw the kettle switch itself off. You won’t play live again.",
      -20,
    );
  }
}
function labelYear(s: Life, q: Muse) {
  const plan = plans[q.plan!];
  const odds = hitOdds(q);
  q.years.label++;
  if (chance(s, "label") * 100 < odds) {
    s.cash += plan.win;
    if (q.plan !== "old") q.hits++;
    q.name = clamp(q.name + 3);
    note(
      s,
      pick(s, q.plan === "old" ? "reissue" : "hit", [
        ...(q.plan === "old"
          ? [
              `You reissued a record of trains. It earned the label ${money(plan.win)}, mostly from one man.`,
              `An old dance record sold again and made ${money(plan.win)}. The singer’s eighty and wants a tour bus.`,
              `You put out a lost album. It earned ${money(plan.win)}. Its owner rang to say that it had been lost on purpose.`,
            ]
          : [
              `Your label had a hit. It made ${money(plan.win)} and the dentist came up to complain, then stayed.`,
              `Two sisters and a washing machine went to number one. Your label made ${money(plan.win)}.`,
              `A man you’d signed by mistake sold out a theatre. Your label made ${money(plan.win)}.`,
              `Your label’s quietest singer had the loudest year. It came to ${money(plan.win)}.`,
              `A song about a lost glove made your label ${money(plan.win)}. People have been sending gloves.`,
              `Your label made ${money(plan.win)} from a choir of retired divers. They can hold a note for four minutes.`,
              `You signed somebody off the bus. Your label made ${money(plan.win)}, and the bus has put up a plaque.`,
            ]),
      ]),
      9,
    );
    return;
  }
  if (s.cash < plan.lose) {
    s.cash = Math.min(s.cash, 0);
    q.folded = true;
    move(s, "free");
    note(
      s,
      "Your label folded. You rang everybody yourself. One of them played you something down the phone, and it was the hit.",
      -16,
    );
    return;
  }
  s.cash -= plan.lose;
  note(
    s,
    pick(s, "flop", [
      `Your label lost ${money(plan.lose)} on a concept album about gutters.`,
      `Your label’s new band split up in the lift on the way to sign. That cost you ${money(plan.lose)}.`,
      `Nobody bought the record with the nice cover. Your label lost ${money(plan.lose)}. You’ve got nine hundred nice covers.`,
      `Your singer fell in love and would only do cheerful ones. Your label lost ${money(plan.lose)}.`,
      `The label lost ${money(plan.lose)}. The reviews were good, which is how you knew.`,
      `A whole record turned out to have been made with the microphone off. Your label lost ${money(plan.lose)}.`,
      `Your best band have gone to live on a boat and won’t say which. The label lost ${money(plan.lose)}.`,
      `Your label lost ${money(plan.lose)}. The dentist bought two copies, to be nice.`,
    ]),
    -5,
  );
}
export function museYear(s: Life) {
  if (s.age < youngest || !s.music?.catalogue.length) return;
  if (!s.muse) {
    if (s.music.catalogue.at(-1)!.age !== s.age - 1 || !here(s)) return;
    s.muse = begin(s);
    note(
      s,
      `Somebody walked past you whistling “${s.music.catalogue.at(-1)!.title}”. You followed them for two streets to be sure.`,
      4,
    );
    return;
  }
  const q = s.muse;
  if (q.role === "artist") {
    if (here(s)) tieYear(s, q.tie, busy(s, q));
    artistYear(s, q);
    return;
  }
  if (q.role === "free") return;
  if (!here(s) || s.age > lastJob) {
    note(
      s,
      here(s)
        ? ends[q.role]
        : "Your work in music went to somebody else while you were away.",
    );
    move(s, "free");
    return;
  }
  const { role } = q;
  tieYear(s, q.tie, busy(s, q));
  s.energy = clamp(s.energy - energy[role]);
  if (role === "label") {
    missWork(s);
    labelYear(s, q);
    return;
  }
  q.years[role]++;
  q.word = clamp(q.word + 1);
  s.cash += role === "producer" ? producerPay(q) : 3000;
  if (q.years[role] % 4) return;
  note(
    s,
    role === "producer"
      ? pick(s, "glass", [
          "You moved a microphone two inches and everybody in the room cried. You don’t know why it works.",
          "A band wouldn’t speak to each other, so you recorded them one at a time. It’s their happiest record.",
          "You told a singer to do it as if the bus was coming. It was the one they kept.",
        ])
      : pick(s, "pupil", [
          "One of your pupils played at the school concert and stopped halfway to wave at you.",
          "A man of seventy-eight finished his first tune with you. He asked if you thought there was a career in it.",
          "The boy with the trumpet came back to see you. He’s six foot three and still a surprise.",
        ]),
    6,
  );
}
