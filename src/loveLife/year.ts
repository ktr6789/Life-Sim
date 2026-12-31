import type { Life } from "../life";
import { away, inside } from "../crime/state";
import { married, partnerTime } from "../relationships/romance";
import { clamp } from "../relationships/shared";
import { vary } from "../wording";
import { natures, seasons, type Season } from "./people";
import {
  begin,
  chance,
  cheer,
  content,
  crossed,
  deed,
  due,
  fill,
  loveAge,
  mixed,
  note,
  past,
  sync,
  them,
  together,
  wealth,
  type Match,
} from "./state";

// Runs once each birthday, before the year’s used activities are cleared.
export function heartYear(s: Life) {
  if (s.age < loveAge || s.age >= s.end) return;
  if (!s.loveLife && (!mixed(s) || !s.dating)) return;
  sync(s);
  const l = begin(s);
  if (s.dating) couple(s);
  // Hope comes back by itself, slowly. So does a good name.
  const rest = l.way === "romantic" ? 65 : 55;
  l.hope = clamp(l.hope + Math.sign(rest - l.hope) * 2);
  l.talk = clamp(l.talk - 3);
  if (l.way && !away(s) && !s.dropout) livedAs(s);
}

// Where strain is heading depends on who they are and what you did this year.
function heading(s: Life, m: Match) {
  const kept = partnerTime(s) || s.memories.includes("peer:ritual");
  const now = {
    new: -8,
    good: -8,
    dull: 6,
    terrible: 20,
    second: -20,
  }[m.season];
  return (
    38 +
    now +
    natures[m.nature].pull +
    (kept ? -8 : 14) +
    (s.people.peer.closeness >= 70 ? -6 : 0) +
    (together(s) >= 5 && !content(s, m) ? 14 : 0) +
    (crossed(s, m) ? 30 : 0) +
    (m.changed === "worse" ? 14 : m.changed === "better" ? -14 : 0) +
    (m.got.length - m.gave.length) * 4 +
    (s.loveLife?.way === "true" ? -10 : 0) +
    (s.cash < 0 ? 6 : 0)
  );
}
function couple(s: Life) {
  const l = begin(s);
  const m = them(s);
  const goal = heading(s, m);
  const step = Math.max(-12, Math.min(12, (goal - m.strain) / 2));
  m.strain = clamp(Math.round(m.strain + step + chance(s, "jitter") * 12 - 6));
  delete m.sulk;
  if (inside(s)) {
    if ((s.age - s.crime!.inside!.from) % 2 === 1)
      note(
        s,
        vary(s, [
          `${m.name}’s letters come on Thursdays. The censor has started drawing little hearts.`,
          `${m.name} wrote to say the tap’s fixed. You read it eleven times. It’s a very good letter about a tap.`,
          `${m.name} sent a photo of your chair with nobody in it.`,
          `${m.name}’s letter had a line blacked out. You’ve spent a month on what it might have said.`,
        ]),
      );
    return;
  }
  if (away(s) || m.nature === "grip") {
    if (m.nature === "grip") cheer(s, -4);
    return;
  }
  // Someone who’s kept a score for years starts to feel it.
  if (m.gave.length >= 3 && !m.got.length) cheer(s, -2);
  if (crossed(s, m) && chance(s, "limit") < 0.3) limitOnce(s, m);
  if (
    m.strain >= 62 &&
    chance(s, "leaving") < (m.strain - 50) / 60 &&
    !l.due.includes("limit") &&
    mixed(s)
  )
    due(s, "leaving");
  turn(s, m);
  if (
    mixed(s) &&
    !m.changed &&
    together(s) >= 6 &&
    chance(s, "change:" + m.id) < 0.045
  ) {
    m.changed = chance(s, "changed") < 0.5 ? "better" : "worse";
    due(s, m.changed);
  }
}
function limitOnce(s: Life, m: Match) {
  const l = begin(s);
  const key = "limit@" + m.id;
  if (l.seen.includes(key) || !mixed(s)) return;
  l.seen.push(key);
  due(s, "limit");
}
// A long relationship moves through seasons. Nobody chooses the order.
function turn(s: Life, m: Match) {
  const kept = partnerTime(s) || s.memories.includes("peer:ritual");
  const here = s.age - m.turn;
  const r = chance(s, "season");
  let next: Season | undefined;
  switch (m.season) {
    case "new":
      if (together(s) >= 3) next = "good";
      break;
    case "good":
      if (here >= 3)
        next =
          r < 0.03 + m.strain / 900
            ? "terrible"
            : r > (kept ? 0.86 : 0.76)
              ? "dull"
              : undefined;
      break;
    case "dull":
      if (here >= 2)
        next =
          r < 0.05 + m.strain / 500
            ? "terrible"
            : r > (kept ? 0.72 : 0.9)
              ? m.strain < 45 && chance(s, "bloom") < 0.45
                ? "second"
                : "good"
              : undefined;
      break;
    case "terrible":
      if (here >= 1)
        next =
          m.strain < 60
            ? r < 0.4
              ? "second"
              : "good"
            : r < 0.3
              ? "dull"
              : undefined;
      break;
    case "second":
      if (here >= 2) next = "good";
  }
  if (!next) return;
  if (m.season === "terrible" && together(s) >= 5)
    deed(s, "came through", m.name);
  m.season = next;
  m.turn = s.age;
  const { text, cheer: by, close } = seasons[next];
  cheer(s, by);
  s.people.peer.closeness = clamp(s.people.peer.closeness + close);
  if (text.length)
    note(
      s,
      vary(
        s,
        text.map((line) => fill(line, m.name)),
      ),
    );
  // The scene belongs to lives that get uninvited ones.
  if (
    mixed(s) &&
    (next === "dull" || next === "terrible" || next === "second") &&
    // The same bad year with the same person isn’t news twice, even if they’ve left and come back.
    !(
      next === "terrible" &&
      begin(s).deeds.some((d) => d.key === "survived" && d.name === m.name)
    ) &&
    !begin(s).seen.includes("season:" + next + "@" + m.id)
  ) {
    begin(s).seen.push("season:" + next + "@" + m.id);
    due(s, next);
  }
}

function livedAs(s: Life) {
  const l = begin(s);
  const way = l.way!;
  const m = s.dating ? them(s) : undefined;
  l.ways[way] = Math.min(s.age - loveAge, (l.ways[way] ?? 0) + 1);
  const n = l.ways[way]!;
  const said = (key: string) => l.deeds.some((d) => d.key === key);
  switch (way) {
    case "true":
      if (!m) {
        l.hope = clamp(l.hope - 3);
        if (n % 5 === 0)
          note(
            s,
            vary(s, [
              "You turned down two perfectly nice people. They weren’t the one. You said so, to both of them, which they hadn’t asked.",
              "Somebody kind asked you to a concert. You said you were waiting for someone. They looked round, to see if they were in the way.",
              "You kept the other half of the table clear all year, in case. You’ve started putting the post there.",
              "A friend asked how you’d know the one if you met them. You said you’d just know. You’ve been looking at people very hard ever since.",
            ]),
          );
        break;
      }
      s.people.peer.closeness = clamp(s.people.peer.closeness + 4);
      if (together(s) >= 25 && !said("one love")) {
        deed(s, "one love", m.name);
        cheer(s, 15);
        note(
          s,
          `It’s ${together(s)} years. You said there’d be one person, and there’s ${m.name}, at the sink, singing the wrong words. You were right. You’ve never been so right about anything, and there’s nobody to tell but ${m.name}.`,
        );
      }
      break;
    case "serial":
      if (m && together(s) >= 6) {
        delete l.way;
        cheer(s, 5);
        deed(s, "forgot to leave", m.name);
        note(
          s,
          `You went to leave ${m.name} and realised it had been ${together(s)} years. You’d forgotten. You’ve got a drawer. You’ve got a dentist in common.`,
        );
        break;
      }
      if (m && together(s) <= 1) cheer(s, 4);
      if (past(s).length >= 5 && !said("five")) {
        deed(s, "five");
        note(
          s,
          `That’s five people you’ve loved properly, one after another. You know five ways to make an omelette. You’ve got nobody who’s seen you do all five.`,
        );
      }
      break;
    case "breaker":
      cheer(s, 1);
      l.hope = clamp(l.hope - 1);
      if (l.tally.hearts >= 6 && !said("six hearts")) {
        deed(s, "six hearts");
        note(
          s,
          "Somebody at a party asked if you were the one from the song. You said which song. There are two.",
        );
      }
      break;
    case "digger":
      if (m && wealth(m) >= 3) {
        const sum = married(s) ? 2400 : 900;
        s.cash += sum;
        l.tally.gifts += sum;
      }
      if (l.tally.gifts >= 50000 && !said("kept")) {
        deed(s, "kept");
        note(
          s,
          "You did the sum on the back of a menu. Love has made you more than $50,000. You left a very big tip, and then sat there.",
        );
      }
      break;
    case "open":
      if (m && s.lovers?.open) {
        cheer(s, 2);
        if (n >= 8 && !said("open house")) {
          deed(s, "open house", m.name);
          note(
            s,
            `Friends who gave it six months have started asking you and ${m.name} for advice. You’ve outlasted four of their marriages. Mostly you say, “Have you tried a calendar?”`,
          );
        }
      }
      break;
    case "single":
      if (m) {
        delete l.way;
        note(
          s,
          `You’ve been happily single for as long as you could manage. Then there was ${m.name}.`,
        );
        break;
      }
      cheer(s, 1);
      if (n >= 15 && !said("own company")) {
        deed(s, "own company");
        cheer(s, 10);
        note(
          s,
          `It’s ${n} years since you decided. People have stopped asking. You had a think about it in the bath, with the door open, and there was nothing you’d send back.`,
        );
      }
      break;
    case "romantic":
      if (l.tally.gestures >= 4 && !said("grand")) {
        deed(s, "grand");
        note(
          s,
          "The florist knows your voice. The brass band sent a card at Christmas. You’ve been wrong about love more often than anybody you know, and you’ve never once been careful.",
        );
      }
      break;
    case "runaway":
      l.talk = clamp(l.talk + 1);
      if (m && married(s)) {
        delete l.way;
        deed(s, "caught", m.name);
        note(
          s,
          `You’ve been married to ${m.name} for months, and you keep noticing windows. You’ve started opening them just for the air.`,
        );
      }
  }
}
