import type { Choice, Life } from "../life";
import { canSign, footballPlan } from "../football";
import { clamp, money } from "../relationships/shared";
import {
  answerTie,
  missWork,
  tieMenu,
  tieYear,
  workHint,
  type Voice,
} from "../ties";
import { answerScene, pitchBirthday, prefix } from "./events";
import {
  banned,
  begin,
  canPitch,
  clubs,
  did,
  here,
  join,
  lastJob,
  lastPlaying,
  move,
  note,
  pick,
  plans,
  playing,
  roles,
  stop,
  youngest,
  chance100,
  type ClubId,
  type Pitch,
  type Plan,
  type Role,
} from "./state";

export { canPitch, pitchBirthday, type Pitch };
const bossCost = 20,
  youthCost = 10,
  applyCost = 10,
  comebackAge = 38,
  comebackYears = 3,
  voiceName = 35,
  bossSeasons = 3,
  mostSackings = 3;
const voice: Voice = {
  id: "pitch",
  asks: (n) =>
    `${n} has eaten every Saturday tea alone since August and has started setting a place for the radio.`,
  invite: (n) => `Ask ${n} to come on Saturdays`,
  came: (n) =>
    `${n} came on Saturday, sat with the other families and was asked to join the raffle committee. There’s no way out of the raffle committee.`,
  refused: (n) => `${n} said no, thank you, and that it always looked cold.`,
};
const count = (n: number, thing: string) =>
  `${n} ${n === 1 ? thing : thing + "s"}`;
const busy = (s: Life, q: Pitch) =>
  playing(s)
    ? (s.football?.seasons ?? 0) >= 3
    : q.role === "boss" && q.years.boss >= 2;
const kneeText = (q: Pitch) =>
  q.knee < 20
    ? "Your knee is fine."
    : q.knee < 45
      ? "Your knee clicks on stairs."
      : q.knee < 70
        ? "Your knee can tell when it’s going to rain."
        : "Your knee is mostly for show.";
const nameText = (q: Pitch) =>
  q.name < 20
    ? "Nobody stops you in shops."
    : q.name < 45
      ? "People stop you in shops and ask if you work there."
      : q.name < 75
        ? "People stop you in shops."
        : "You don’t really go to shops.";

const percent = (n: number) => Math.round(Math.min(75, Math.max(3, n)));
export function seasonOdds(q: Pitch) {
  const { squad, plan } = q.club!;
  return {
    title: percent(squad * 0.45 - 6 + q.room * 0.08 + plans[plan].title),
    bottom: percent(38 - squad * 0.38),
  };
}
const jobOdds = (q: Pitch, id: ClubId) =>
  Math.round(
    Math.min(
      90,
      Math.max(
        10,
        (id === "glass" ? -5 : 35) + q.room * 0.5 + q.won * 8 - q.sacked * 12,
      ),
    ),
  );
const openTo = (s: Life, q: Pitch, id: ClubId) =>
  id === "bell"
    ? true
    : id === "glass"
      ? q.years.boss >= 3
      : (s.terrace?.seasons ?? 0) >= 5 &&
        s.terrace!.gone === undefined &&
        (s.terrace!.folded === undefined || s.terrace!.reborn !== undefined);
const canReturn = (s: Life, q: Pitch) =>
  !q.comeback &&
  q.role === "free" &&
  q.stopped?.how === "choice" &&
  s.age <= comebackAge &&
  s.age - q.stopped.age <= comebackYears;

export function pitchPlan(s: Life): Choice {
  const q = s.pitch!;
  const f = s.football!;
  const options: Record<string, string> = {};
  const text: string[] = [];
  const back = { "pitch:back": "Back to life" };
  if (q.role === "player") {
    text.push(
      `${f.club} · ${count(f.seasons, "season")} · ${count(f.goals, "goal")}${q.caps ? ` · ${q.caps} caps` : ""}.`,
      `${kneeText(q)} ${nameText(q)}`,
    );
    if (banned(s)) text.push(`You’re banned until you’re ${q.bannedTo}.`);
    else if (canSign(s)) options["pitch:season"] = "Play this year’s season";
    text.push(
      `You can play until ${lastPlaying}, and each season pays more the better known you are.`,
    );
    options["pitch:stop"] = "Stop playing for good";
  } else if (q.role === "boss") {
    const c = q.club!;
    const { title, bottom } = seasonOdds(q);
    text.push(
      `${c.seasons ? `You’ve managed ${clubs[c.id].name} for ${count(c.seasons, "season")}` : `You manage ${clubs[c.id].name}`}, and the plan is “${plans[c.plan].name}”.`,
      `Next birthday · ${title}% chance of the title · ${bottom}% chance of finishing bottom. Pays · ${money(clubs[c.id].pay)} a year. Takes · ${bossCost} energy.`,
      c.board < 35
        ? "The owner has stopped using your first name. One bad season will finish it."
        : c.board < 65
          ? "The owner says you have his full support, which is worrying."
          : "The owner has bought you a parking sign.",
      workHint(s).trim(),
    );
    for (const id of Object.keys(plans) as Plan[])
      if (id !== c.plan)
        options["pitch:plan:" + id] =
          plans[id].name +
          {
            win: " · better odds now, weaker squad later",
            young: " · worse odds now, stronger squad later",
            thrift: " · worse odds, happier owner",
          }[id];
    options["pitch:quit"] = "Resign";
  } else if (q.role === "youth") {
    text.push(
      `You coach the under-sixteens on Tuesdays, in the rain, which also seems to be on Tuesdays.${q.years.youth ? ` You’ve done it for ${count(q.years.youth, "year")}.` : ""} It takes ${youthCost} energy and pays $2,500 a year. People in the game notice.`,
    );
    options["pitch:quit"] = "Give up the under-sixteens";
  } else if (q.role === "voice") {
    text.push(
      `You sit on a stool and say what just happened. It pays ${money(voicePay(q))} a year, and more the better known you are.`,
      nameText(q),
    );
    options["pitch:quit"] = "Get off the stool";
  } else {
    text.push(
      `You played ${count(f.seasons, "season")} and scored ${count(f.goals, "goal")}.`,
      kneeText(q),
    );
    if (q.left !== undefined) text.push("You’ve left football for good.");
    else if (banned(s)) text.push(`You’re banned until you’re ${q.bannedTo}.`);
    else if (s.age <= lastJob) {
      if (canReturn(s, q))
        options["pitch:return"] = "Go back to playing · one comeback";
      options["pitch:youth"] = "Coach the under-sixteens";
      if (q.name >= voiceName) options["pitch:voice"] = "Go on television";
      else
        text.push("Television would want you if more people knew your name.");
      if (f.seasons < bossSeasons)
        text.push(`Clubs want a manager who’s played ${bossSeasons} seasons.`);
      else if (q.sacked >= mostSackings)
        text.push("You’ve been sacked three times. The phone’s been quiet.");
      else if (s.used.includes("pitch:apply"))
        text.push("There are no more interviews this year.");
      else if (s.energy >= applyCost)
        for (const id of Object.keys(clubs) as ClubId[])
          if (openTo(s, q, id))
            options["pitch:boss:" + id] =
              `Ask to manage ${clubs[id].name} · ${applyCost} energy · ${jobOdds(q, id)}% chance`;
      options["pitch:leave"] = "Leave football for good";
    }
  }
  if (q.role !== "free") {
    const home = tieMenu(s, q.tie, busy(s, q), voice);
    text.push(...home.text);
    Object.assign(options, home.options);
  }
  return {
    title: "Life in football · " + roles[q.role],
    text: text.filter(Boolean).join(" "),
    options: { ...options, ...back },
  };
}
const voicePay = (q: Pitch) => 4000 + q.name * 60;
const starts = {
  youth: "You took the under-sixteens. There were eleven of them and one bib.",
  voice:
    "You went on television. They put you on a stool and powdered your head. You said it was a game of two halves, and heard yourself.",
  bell: "Bell Yard gave you the job, a whistle and a list of what’s broken. The whistle was on the list.",
  glass:
    "Glass Bay gave you the job. The chair goes up and down. They told you how long the last man lasted, as a fun fact.",
  marrow:
    "You manage Marrow Town. You walked down from your own seat on the terrace to the dugout. It took eleven seconds and most of your life.",
};
export function pitchAction(s: Life, id: string) {
  if (id.startsWith(prefix)) return answerScene(s, id);
  if (!canPitch(s)) return false;
  if (id === "pitch:home") {
    s.pitch ??= begin(s);
    s.choice = pitchPlan(s);
    return true;
  }
  if (!s.pitch || !Object.hasOwn(pitchPlan(s).options, id)) return false;
  const q = s.pitch;
  const [, key, arg] = id.split(":");
  switch (key) {
    case "back":
      return true;
    case "season":
      s.choice = footballPlan(s);
      return true;
    case "tie":
      q.tie = answerTie(s, arg, voice);
      return true;
    case "plan":
      q.club!.plan = arg as Plan;
      break;
    case "stop":
      stop(s, "choice");
      note(
        s,
        "You stopped playing. You handed your shirt in. Osman gave it straight back and said he’d write it down as lost.",
        -4,
      );
      break;
    case "return":
      delete q.stopped;
      q.comeback = true;
      move(s, "player");
      q.name = clamp(q.name + 6);
      note(
        s,
        "You went back to playing. Osman had kept your peg. He said he’d been drying a mop on it.",
        6,
      );
      break;
    case "youth":
    case "voice":
      move(s, key);
      note(s, starts[key], 3);
      break;
    case "boss": {
      const club = arg as ClubId;
      s.energy -= applyCost;
      s.used.push("pitch:apply");
      if (pickOdds(s, club) < jobOdds(q, club)) {
        join(s, club);
        note(s, starts[club], 6);
      } else
        note(
          s,
          `${clubs[club].name} interviewed you and gave the job to a man with a laminated folder.`,
          -3,
        );
      break;
    }
    case "quit":
      note(
        s,
        {
          boss: "You resigned. You took your mug, and left the whistle for whoever was next.",
          youth:
            "You gave up the under-sixteens. They’d clubbed together and bought you a second bib.",
          voice: "You got off the stool. Your feet had missed the floor.",
          player: "",
          free: "",
        }[q.role],
      );
      move(s, "free");
      break;
    case "leave":
      q.left = s.age;
      note(
        s,
        "You left football for good. On the way out you kicked a can the length of the car park, off both posts of the gate.",
      );
      return true;
  }
  s.choice = pitchPlan(s);
  return true;
}
const pickOdds = (s: Life, club: ClubId) =>
  Math.floor(chance100(s, "job:" + club));

function playerYear(s: Life, q: Pitch) {
  const f = s.football!;
  const played = f.age === s.age - 1 && f.matches.length === 6;
  if (!played) {
    q.name = clamp(q.name - 2);
    return;
  }
  const basic = f.national ? 5000 + q.name * 60 : 800 + q.name * 20;
  const pay =
    q.agent === "solly" ? Math.round((basic * 1.3 * 0.85) / 10) * 10 : basic;
  s.cash += pay;
  q.name = clamp(q.name + f.seasonGoals * 2 + (f.national ? 4 : 1));
  q.knee = clamp(q.knee + (s.age > 30 ? 3 : 1) + (f.national ? 1 : 0));
  if (did(q, "call", 0) && s.age % 2 === 0 && f.national)
    q.caps = Math.min(100, q.caps + 5);
  note(
    s,
    pick(s, "wage", [
      `${f.club} paid you ${money(pay)} on top of your matches. It came with a scarf.`,
      `Your year with ${f.club} brought in another ${money(pay)}, and a pie allowance.`,
      `${f.club} paid you ${money(pay)} for the season, and took back $4 for a corner flag.`,
      `Another ${money(pay)} came in from ${f.club}. The payslip has a badger on it. Nobody knows why.`,
      `${f.club} paid you ${money(pay)}. You were also voted third-best trainer, out of a pair.`,
      `Your contract with ${f.club} came to ${money(pay)}. You bought a good coat and left it on a coach.`,
      `${f.club} paid you ${money(pay)} for the year. Training moved to a car park in February, and so did some of your skin.`,
      `That’s ${money(pay)} from ${f.club} this year. The groundsman says you run like someone looking for a bus.`,
    ]),
  );
}
function bossYear(s: Life, q: Pitch) {
  const c = q.club!;
  const { title, bottom } = seasonOdds(q);
  const club = clubs[c.id].name;
  const roll = chance100(s, "season");
  const won = roll < title;
  const last = !won && roll >= 100 - bottom;
  q.years.boss++;
  c.seasons++;
  s.cash += clubs[c.id].pay;
  s.energy = clamp(s.energy - bossCost);
  missWork(s);
  c.squad = clamp(c.squad + plans[c.plan].squad - (won ? 3 : 0));
  // A club that’s used to winning gets cross sooner.
  const expects = c.id === "glass" ? -7 : -2;
  c.board = clamp(
    c.board + plans[c.plan].board + (won ? 30 : last ? -36 : expects),
  );
  q.room = clamp(q.room + (won ? 6 : last ? -4 : 1));
  if (won) {
    q.won++;
    q.name = clamp(q.name + 8);
    if (c.id === "marrow" && s.terrace)
      s.terrace.club = Math.min(10, s.terrace.club + 1);
    note(
      s,
      q.won === 1
        ? `You won the league with ${club}. You’d written a speech for losing and had to do that one, cheerfully.`
        : pick(s, "won", [
            `You won the league with ${club}. The bus got stuck under a bridge and you had the parade there.`,
            `You won the league with ${club}. Somebody put the trophy through the glass-washer and it came out smaller.`,
            `You won the league with ${club}. The man with the laminated folder sent you a card. It was laminated.`,
          ]),
      14,
    );
    return;
  }
  if (c.board === 0) {
    q.sacked++;
    move(s, "free");
    note(
      s,
      pick(s, "sacked", [
        `${club} sacked you in the car park, to save you the stairs.`,
        `${club} sacked you. You found out from the man who’d come to change the sign.`,
        `${club} sacked you by text, and then sent another one asking for the keys.`,
      ]),
      -14,
    );
    return;
  }
  note(
    s,
    last
      ? pick(s, "last", [
          `${club} finished bottom. A dog got on in the final match and was your best defender.`,
          `${club} finished bottom. The supporters sang all the way through it, mostly hymns.`,
          `${club} finished bottom. You watched it back once, through your fingers, on fast.`,
          `${club} finished bottom. At the last match they held up a banner that said ‘Thank You Anyway’.`,
        ])
      : pick(s, "middle", [
          `${club} finished in the middle, where you can see both ways.`,
          `${club} finished fourth, on goal difference, in the wind.`,
          `${club} had a season of draws. The league sent a letter asking if everything was all right.`,
          `${club} finished sixth. A boy from the under-eighteens scored on the last day and ran the wrong way to celebrate.`,
          `${club} finished in the middle. You wore the same coat for nine months and it can now stand up by itself.`,
          `${club} finished fifth. A pigeon lived in the away goal from October and was never once troubled.`,
          `${club} lost four in a row, won four in a row, and everybody had a lie down.`,
          `${club} finished in the middle. You’ve started moving salt cellars around at dinner, and losing.`,
        ]),
    last ? -8 : 1,
  );
}
export function pitchYear(s: Life) {
  if (s.age < youngest) return;
  if (!s.pitch) {
    const f = s.football;
    if (
      !f?.seasons ||
      f.age !== s.age - 1 ||
      f.matches.length !== 6 ||
      !here(s)
    )
      return;
    s.pitch = begin(s);
    note(
      s,
      `The local paper did a piece on ${f.club}. You’re in it twice, and spelled right once.`,
    );
    return;
  }
  const q = s.pitch;
  // A bad knee is a bad knee, whatever you do next.
  if (q.knee >= 60 && s.age >= 45) s.fitness = clamp(s.fitness - 1);
  if (q.role === "free") return;
  if (!here(s)) {
    if (q.role === "player") return;
    note(
      s,
      q.role === "boss"
        ? `${clubs[q.club!.id].name} noticed you weren’t there and gave the job to your assistant.`
        : "They found somebody else to do your job in football while you were away.",
    );
    move(s, "free");
    return;
  }
  tieYear(s, q.tie, busy(s, q));
  if (q.role === "player") {
    playerYear(s, q);
    if (s.age > lastPlaying) {
      stop(s, "age");
      note(
        s,
        "You’re too old to play for anyone who checks. In your last match they let you take every corner.",
        -6,
      );
    }
    return;
  }
  if (q.role === "boss") bossYear(s, q);
  else if (q.role === "youth") {
    q.years.youth++;
    s.cash += 2500;
    s.energy = clamp(s.energy - youthCost);
    q.room = clamp(q.room + 3);
    if (q.years.youth % 4 === 0)
      note(
        s,
        pick(s, "youth", [
          "One of your under-sixteens signed for a real club. Her dad shook your hand and then couldn’t stop.",
          "One of your under-sixteens has got into the first team. He still calls you ‘miss’, as he does everyone.",
          "Three of your under-sixteens came back to help. They’re taller than you and carried all the goals in one go.",
        ]),
        6,
      );
  } else {
    q.years.voice++;
    s.cash += voicePay(q);
    q.name = clamp(q.name + 1);
    q.room = clamp(q.room - 1);
    if (q.years.voice % 4 === 0)
      note(
        s,
        pick(s, "voice", [
          "You said “at the end of the day” on air and somebody has made it into a doorbell.",
          "You predicted eight results and got them all wrong. The programme’s never been so popular.",
          "A child did an impression of you in the street. It was mostly eyebrows.",
        ]),
        3,
      );
  }
  // A sacking may have ended it already.
  const was = s.pitch.role as Role;
  if (was !== "free" && s.age > lastJob) {
    move(s, "free");
    note(
      s,
      was === "voice"
        ? "You gave up the stool, because getting onto it had become an event."
        : "You hung up the whistle. It had been round your neck so long that there was a mark.",
    );
  }
}
