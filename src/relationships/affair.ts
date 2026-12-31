import { warning, surprise } from "./pregnancy";
import { inside } from "../crime/state";
import type { Choice, Life } from "../life";
import { roll, yearRoll } from "../storyMix";
import { fedByFling } from "../habits";
import { available, becomePartner } from "./connections";
import { endRelationship, married } from "./romance";
import { startBed } from "./bedroom";
import { deeplyLoved } from "./flirting";
import { clamp } from "./shared";
import { vary } from "../wording";

export type Lovers = {
  affair?: { id: string; name: string; since: number; bond: number };
  // How likely your partner is to find out.
  risk: number;
  flings: number;
  open?: boolean;
  seen: string[];
};
const count = (n: unknown, max: number) =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
export function validLovers(s: Life) {
  const l = s.lovers;
  if (l === undefined) return true;
  const a = l?.affair;
  return (
    !!l &&
    s.age >= 19 &&
    count(l.risk, 100) &&
    count(l.flings, 1000) &&
    (l.open === undefined || typeof l.open === "boolean") &&
    Array.isArray(l.seen) &&
    l.seen.length <= 100 &&
    l.seen.every((k) => typeof k === "string") &&
    (a === undefined ||
      (!!a &&
        typeof a.id === "string" &&
        typeof a.name === "string" &&
        a.name.length > 0 &&
        count(a.since, s.age) &&
        a.since >= 19 &&
        count(a.bond, 100)))
  );
}
const begin = (s: Life): Lovers =>
  (s.lovers ??= { risk: 0, flings: 0, seen: [] });
const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
const effort = 20;

export function nightPlan(s: Life): Choice {
  const l = s.lovers;
  const peer = s.people.peer.name;
  const options: Record<string, string> = {};
  const a = l?.affair;
  const free = !s.dating || l?.open;
  if (s.energy >= effort) {
    if (!s.used.includes("love:dance"))
      options["love:dance"] =
        `Go dancing with ${s.people.friend.name} · ${effort} energy`;
    if (s.dating && !s.used.includes("love:away"))
      options["love:away"] =
        `Spend the weekend with ${peer} · ${effort} energy` +
        warning(s, "partner");
    if (s.nsfw && !s.used.includes("love:fling"))
      options["love:fling"] =
        `Go home with someone${free ? "" : " · cheating on " + peer} · ${effort} energy` +
        warning(s, "fling");
    if (s.dating && !a && available(s).length)
      options["love:start"] =
        `Text ${available(s)[0].name}, the one who keeps smiling at you · ${effort} energy`;
    if (a && !s.used.includes("love:meet"))
      options["love:meet"] =
        `Meet ${a.name} · ${effort} energy` + warning(s, "affair");
  }
  if (a) {
    options["love:leave"] = s.dating
      ? `Leave ${peer} for ${a.name}`
      : `Make it official with ${a.name}`;
    options["love:stop"] = `End it with ${a.name}`;
  }
  if (s.dating && !l?.open && !s.used.includes("love:ask"))
    options["love:ask"] = `Ask ${peer} about an open relationship`;
  if (s.dating && l?.open) options["love:close"] = "Ask to be exclusive again";
  return {
    title: "A night out",
    text:
      (s.energy < effort
        ? "You’re too tired to go anywhere this year. "
        : "The bars on the harbour stay open until three. ") +
      (l?.open
        ? `You and ${peer} have agreed to see other people. `
        : a && s.dating
          ? `${peer} doesn’t know about ${a.name}. ${l!.risk >= 50 ? "You’re getting careless." : "You’ve been careful."} `
          : ""),
    options: { ...options, "love:back": "Stay in" },
  };
}

export function loveAction(s: Life, id: string): boolean {
  if (id === "love:back") return true;
  if (id.startsWith("love:ev:")) return answer(s, id.slice(8));
  if (s.age < 19 || !Object.hasOwn(nightPlan(s).options, id)) return false;
  const peer = s.people.peer;
  const spend = () => {
    s.energy -= effort;
    s.used.push(id);
  };
  switch (id) {
    case "love:away":
      spend();
      peer.closeness = clamp(peer.closeness + 5);
      note(
        s,
        vary(s, [
          `You and ${peer.name} took the last ferry home on Sunday. You had the whole deck to yourselves.`,
          `You and ${peer.name} booked a cabin with a hot tub. The hot tub had a frog in it. You let the frog have it.`,
          `You and ${peer.name} drove until the radio lost the station, then found somewhere to stay.`,
        ]),
      );
      surprise(s, "partner");
      return true;
    case "love:dance":
      spend();
      s.mood = clamp(s.mood + 6);
      s.people.friend.trust = clamp(s.people.friend.trust + 3);
      note(
        s,
        vary(s, [
          `You danced with ${s.people.friend.name} until the lights came up and showed what the floor was like.`,
          `You and ${s.people.friend.name} missed the last ferry and split a kebab on the wharf.`,
          `${s.people.friend.name} requested the same song four times. The DJ gave in on the fifth.`,
          `You and ${s.people.friend.name} got as far as the first bar, found two seats and stayed there.`,
        ]),
      );
      return true;
    case "love:fling": {
      const l = begin(s);
      spend();
      l.flings++;
      fedByFling(s);
      s.mood = clamp(s.mood + 5);
      if (s.dating && !l.open) l.risk = clamp(l.risk + 18);
      if (s.frank) {
        startBed(s, "fling");
        return true;
      }
      const nights = [
        "You went home with someone from the bar. In the morning they made eggs and got your name nearly right.",
        "You spent the night with a stranger who had a very old dog. You think about the dog sometimes.",
        "You went home with someone who was leaving the country at noon. It suited you both.",
        "You left before they woke up, then had to go back for your shoes.",
        "You went home with someone who turned out to live across the road. You take the back lane now.",
        "You both fell asleep during the film you’d put on as an excuse.",
      ];
      const text = vary(s, nights);
      if (s.dating && !l.open) {
        s.log.push({
          age: s.age,
          text: text + ` You told ${peer.name} you’d stayed at a friend’s.`,
          private: "solo",
        });
      } else s.log.push({ age: s.age, text, private: "solo" });
      surprise(s, "fling");
      return true;
    }
    case "love:start": {
      const l = begin(s);
      const { id: who, name } = available(s)[0];
      spend();
      l.affair = { id: who, name, since: s.age, bond: 35 };
      if (!l.open) l.risk = clamp(l.risk + 15);
      s.mood = clamp(s.mood + 8);
      note(
        s,
        l.open
          ? `You started seeing ${name}. ${peer.name} asked what they were like and listened to the answer.`
          : vary(
              s,
              [
                `You met ${name} two suburbs from anyone you know. ` +
                  (married(s)
                    ? "You took your ring hand off the table."
                    : "You turned your phone over on the table."),
                `${name} asked if you were seeing anyone. You asked for the menu.`,
                `You told ${peer.name} you were working late. ${name} had already ordered for you.`,
              ],
              0,
            ),
      );
      return true;
    }
    case "love:meet": {
      const l = s.lovers!;
      const a = l.affair!;
      spend();
      a.bond = clamp(a.bond + 15);
      s.mood = clamp(s.mood + 5);
      if (s.dating && !l.open) l.risk = clamp(l.risk + 14);
      if (s.nsfw && s.frank) {
        startBed(s, "affair");
        return true;
      }
      // Nobody left to hide from means no airport hotels.
      const lines =
        s.dating && !l.open
          ? [
              `You and ${a.name} spent an afternoon in a hotel by the airport and talked about anywhere else.`,
              `${a.name} cooked for you. There was a second toothbrush in the bathroom.`,
              `You and ${a.name} drove to a beach nobody you know goes to. You saw your old maths teacher.`,
              `You saved ${a.name} in your phone as the dentist. You have a lot of appointments.`,
              `${a.name} asked what you were doing at Christmas. You both looked at the window.`,
            ]
          : [
              `${a.name} cooked for you. There was a second toothbrush in the bathroom.`,
              `You and ${a.name} spent a wet Sunday on the sofa with the wrong end of a crossword.`,
              `You met some of ${a.name}’s friends. They’d plainly been briefed.`,
            ];
      note(s, vary(s, lines));
      surprise(s, "affair");
      return true;
    }
    case "love:stop":
      note(
        s,
        `You ended it with ${s.lovers!.affair!.name}. They said they’d been waiting for you to.`,
      );
      s.mood = clamp(s.mood - 6);
      delete s.lovers!.affair;
      return true;
    case "love:leave":
      runAway(s);
      return true;
    case "love:ask": {
      const l = begin(s);
      s.used.push(id);
      // Some people never want this, however much they trust you.
      if (roll(s.seed, "open:" + peer.name) < 0.4 && peer.trust >= 45) {
        l.open = true;
        note(
          s,
          `${peer.name} thought about it for a week. “All right. Nobody we know, and we tell each other.”`,
        );
      } else {
        peer.closeness = clamp(peer.closeness - 10);
        note(
          s,
          vary(
            s,
            [
              `“No,” ${peer.name} said. They went to bed early.`,
              `“You’ve asked me that before,” said ${peer.name}. “It was no then as well.” The dishwasher was emptied quite loudly.`,
              `${peer.name} laughed, and then saw your face, and stopped. It’s a no. It was a long evening.`,
            ],
            0,
          ),
        );
      }
      return true;
    }
    case "love:close":
      delete s.lovers!.open;
      delete s.lovers!.affair;
      s.lovers!.risk = 0;
      peer.closeness = clamp(peer.closeness + 6);
      note(
        s,
        `You asked ${peer.name} if it could be just the two of you again. They’d already deleted the app.`,
      );
      return true;
  }
  return false;
}
function runAway(s: Life) {
  const l = s.lovers!;
  const a = l.affair!;
  const old = s.people.peer.name;
  if (s.dating)
    endRelationship(
      s,
      `You told ${old} there was someone else. They already had a suitcase out. It was for you.`,
    );
  delete l.affair;
  delete l.open;
  l.risk = 0;
  l.seen.push("left");
  becomePartner(s, a.id, a.name, Math.max(45, a.bond));
  note(s, `You and ${a.name} stopped hiding. It felt odd to hold hands.`);
}

function answer(s: Life, id: string): boolean {
  const peer = s.people.peer;
  const l = begin(s);
  const caught = () => {
    delete l.affair;
    l.risk = 0;
  };
  switch (id) {
    case "confess":
    case "deny": {
      const again = l.seen.includes("forgiven");
      const trust = peer.trust + (id === "confess" ? 15 : -20);
      const stays =
        !again && yearRoll(s, "love:stay") * 100 < Math.min(75, trust);
      const other = l.affair?.name;
      caught();
      if (stays) {
        l.seen.push("forgiven");
        peer.trust = clamp(peer.trust - 35);
        peer.closeness = clamp(peer.closeness - 15);
        note(
          s,
          id === "confess"
            ? `You told ${peer.name} everything. They slept in the other room for a month, then came back without a word.`
            : `${peer.name} let you finish lying. “I’m staying,” they said. “Not because I believe you.”`,
        );
      } else {
        endRelationship(
          s,
          again
            ? `“You promised last time.” ${peer.name} left their key on the shelf by the door.`
            : id === "confess"
              ? `You told ${peer.name} everything. They thanked you for being honest and left you.`
              : `${peer.name} read your messages to you out loud, one by one. Then they left.`,
        );
        if (other) note(s, `${other} didn’t pick up when you called.`);
      }
      s.mood = clamp(s.mood - 15);
      return true;
    }
    case "go":
      if (!l.affair) return false;
      runAway(s);
      return true;
    case "wonder":
      peer.closeness = clamp(peer.closeness - 10);
      s.mood = clamp(s.mood - 8);
      note(
        s,
        "You said nothing. You learned the sound their phone makes for one particular person.",
      );
      return true;
    case "confront":
      if (yearRoll(s, "love:guilty") < 0.7) {
        s.mood = clamp(s.mood - 20);
        s.choice = {
          title: `${peer.name} doesn’t deny it`,
          text: `“Since March.” It’s someone from work. ${peer.name} is crying, and you notice you’re the one holding the tissues.`,
          options: {
            "love:ev:forgive": "Try to stay together" + warning(s, "wronged"),
            "love:ev:out": married(s) ? "Ask for a divorce" : "Tell them to go",
          },
        };
      } else {
        peer.trust = clamp(peer.trust - 10);
        peer.closeness = clamp(peer.closeness + 8);
        note(
          s,
          `It was a doctor. ${peer.name} had found a lump and didn’t want to scare you. It turned out to be nothing. You both sat on the kitchen floor for a while.`,
        );
      }
      return true;
    case "forgive":
      l.seen.push("wronged");
      peer.trust = clamp(peer.trust - 30);
      note(
        s,
        `You let ${peer.name} stay. Some days you forget. Some days they come home ten minutes late.`,
      );
      surprise(s, "wronged");
      return true;
    case "out":
      l.seen.push("wronged");
      endRelationship(
        s,
        `You told ${peer.name} to go. They asked who’d keep the good pan. You did.`,
      );
      return true;
    case "beg":
      if (yearRoll(s, "love:beg") < 0.25) {
        peer.closeness = clamp(peer.closeness - 15);
        note(
          s,
          `${peer.name} unpacked. Neither of you has mentioned it since, and neither of you has forgotten.`,
        );
        return true;
      }
      s.mood = clamp(s.mood - 18);
      endRelationship(
        s,
        `You asked ${peer.name} to stay and heard how you sounded. They were gone by Sunday.`,
      );
      return true;
    case "letgo":
      s.mood = clamp(s.mood - 12);
      endRelationship(
        s,
        `You helped ${peer.name} carry boxes to the car. They’re living by the sea now. They sound happy.`,
      );
      return true;
  }
  return false;
}

export function loveYear(s: Life) {
  const l = s.lovers;
  if (!l) return;
  if (inside(s) && l.affair) {
    note(s, `${l.affair.name} never visited. You hadn’t really expected it.`);
    delete l.affair;
  }
  if (!s.dating) {
    l.risk = 0;
    delete l.open;
  }
  if (l.affair && !s.used.includes("love:meet")) {
    l.affair.bond = clamp(l.affair.bond - 15);
    if (!l.affair.bond) {
      note(s, `${l.affair.name} stopped replying.`);
      delete l.affair;
    }
  }
  if (!l.affair) l.risk = Math.max(0, l.risk - 15);
}
export function loveBirthday(s: Life): Choice | null {
  if (!s.dating || s.age < 21) return null;
  const peer = s.people.peer;
  const l = s.lovers;
  if (l && l.risk >= 15 && yearRoll(s, "love:found") * 160 < l.risk) {
    const a = l.affair;
    return {
      title: `${peer.name} knows`,
      text: a
        ? `${peer.name} puts your phone on the table, face up. There’s a message from ${a.name}. “I’m going to ask you once.”`
        : `${peer.name}’s friend saw you leave a bar with someone. “I’m going to ask you once.”`,
      options: {
        "love:ev:confess": "Tell the truth",
        "love:ev:deny": "Deny it",
        ...(a ? { "love:ev:go": `Leave with ${a.name}` } : {}),
      },
    };
  }
  // Couples who keep a weekly tradition talk before it comes to this (D72).
  if (s.memories.includes("peer:ritual")) return null;
  // Partners have reasons of their own. Most lives never see these.
  const arises = (key: string, odds: number, yearly: number) => {
    const tag = key + ":" + (s.connections?.active ?? "original");
    if (
      l?.seen.includes(tag) ||
      roll(s.seed, "love:" + tag) >= odds ||
      yearRoll(s, "love:" + tag) >= yearly
    )
      return false;
    begin(s).seen.push(tag);
    return true;
  };
  if (!l?.open && arises("suspect", peer.closeness < 50 ? 0.55 : 0.25, 0.1))
    return {
      title: "Face down",
      text: `${peer.name} has started leaving their phone face down. They’ve bought new shirts. Last week they said they were with ${s.people.friend.name}, who was with you.`,
      options: {
        "love:ev:confront": "Ask them",
        "love:ev:wonder": "Say nothing",
      },
    };
  if (
    s.age >= 28 &&
    !deeplyLoved(s) &&
    arises("restless", peer.closeness < 50 ? 0.4 : 0.15, 0.08)
  )
    return {
      title: "It isn’t anything you did",
      text: `${peer.name} has taken a flat by the sea. “I’ve been trying to want this for a year. I don’t know how to explain it better than that.”`,
      options: {
        "love:ev:beg": "Ask them to stay · 25% chance",
        "love:ev:letgo": "Let them go",
      },
    };
  return null;
}
export function loveStories(s: Life) {
  const l = s.lovers;
  if (!l) return [];
  const lines: string[] = [];
  if (l.seen.includes("left"))
    lines.push("You left one relationship for someone you’d been seeing.");
  if (l.seen.includes("forgiven"))
    lines.push("You had an affair, were found out and were forgiven once.");
  if (l.seen.includes("wronged"))
    lines.push("Someone you loved had been seeing someone else.");
  if (l.affair && s.dating && !l.open)
    lines.push("You kept an affair secret until the end.");
  return lines;
}
