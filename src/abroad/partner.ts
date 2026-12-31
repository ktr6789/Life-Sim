import type { Choice, Life } from "../life";
import {
  married,
  datingStart,
  endRelationship,
} from "../relationships/romance";
import { clamp, faraway, money } from "../relationships/shared";
import { vary } from "../wording";
import { current, note, places, prefix, wins, type Stay } from "./state";

// Somebody you met over there has a life over there. What happens to them when you leave is up to both of you.
export const metThere = (s: Life, a: Stay) =>
  s.dating &&
  !faraway(s) &&
  (a.love?.name === s.people.peer.name ||
    // Anybody you brought, or left at home, was yours before you went.
    (a.family === "alone"
      ? (datingStart(s) ?? s.age) >= a.from
      : (datingStart(s) ?? 0) > a.from));

const lift = (s: Life, trust: number, closeness: number) => {
  const { peer } = s.people;
  peer.trust = clamp(peer.trust + trust);
  peer.closeness = clamp(peer.closeness + closeness);
};
const set = (s: Life, a: Stay, how: NonNullable<Stay["love"]>["how"]) => {
  a.love = { name: s.people.peer.name, how, age: s.age };
};
export const comeOdds = (s: Life) =>
  Math.round(
    Math.min(
      92,
      Math.max(
        8,
        s.people.peer.trust * 0.55 +
          s.people.peer.closeness * 0.35 +
          (married(s) ? 12 : 0) -
          4,
      ),
    ),
  );

// You can’t take somebody to trivia from another country.
export function atDistance(s: Life, options: Record<string, string>) {
  if (!faraway(s)) return options;
  for (const id of Object.keys(options))
    if (
      /^(peer:(?!chat$|breakup$)|flirt:\w+:peer|date$|ask$|groupDinner$|propose$|wedding$|moneyTalk$|family$)/.test(
        id,
      )
    )
      delete options[id];
  return options;
}

// Leaving is a conversation. `home` does the actual leaving.
export function goodbye(s: Life, a: Stay, home: () => void) {
  const { name } = s.people.peer;
  const p = places[a.place];
  const odds = comeOdds(s);
  const asked = s.used.includes("abroad:asked");
  const key = prefix + "return:";
  const options: Record<string, string> = {};
  if (!asked && s.cash >= p.fare)
    options[key + "come"] =
      `Ask ${name} to come with you · ${money(p.fare)} · ${odds}%`;
  options[key + "far"] = `Go, and stay together from a distance`;
  options[key + "end"] = "Go, and end it at the gate";
  options[key + "stay"] = "Unpack";
  const choice: Choice = {
    title: `Leaving ${p.name}`,
    text: asked
      ? `${name} said no. They said it kindly, and then they said why, which was worse. Their mother’s here, and their work, and the chair by the window. The bag’s still open on the bed.`
      : `${name} is from here. They’ve got a mother, a job and a chair by a window in ${p.name}, and you’ve got the return half of a ticket. If they come, they give all that up. If they don’t, one of you has to say what this is.${s.cash < p.fare ? ` You haven’t got ${money(p.fare)} for a second fare.` : ""}`,
    options,
  };
  const run = {
    "return:come": () => {
      s.used.push("abroad:asked");
      if (!wins(s, "come", odds)) {
        lift(s, -4, 2);
        s.choice = goodbye(s, a, home).choice;
        return;
      }
      s.cash -= p.fare;
      home();
      lift(s, 8, 8);
      set(s, a, "came");
      note(
        s,
        `${name} came with you. They’d packed a pan, nine books and a coat for the wrong weather. At the other end they stood and listened to everybody talking, and said, “It’s very flat, isn’t it?”`,
        6,
      );
    },
    "return:far": () => {
      home();
      lift(s, -6, -6);
      set(s, a, "far");
      note(
        s,
        `${name} stayed in ${p.name}. You’ve both bought the same clock, and set it to the other one’s time.`,
        -5,
      );
    },
    "return:end": () => {
      home();
      set(s, a, "ended");
      endRelationship(
        s,
        `You and ${name} ended it at the gate. ${name} straightened your collar first, out of habit.`,
      );
      s.mood = clamp(s.mood - 10);
    },
    "return:stay": () => {
      note(s, "You put your case back on top of the wardrobe.", 1);
    },
  };
  return { choice, run };
}
// Officers, funerals and warrants don’t leave time for the conversation.
export function parted(s: Life, a: Stay) {
  const { name } = s.people.peer;
  lift(s, -8, -8);
  set(s, a, "far");
  note(
    s,
    `There wasn’t time to ask ${name} anything. They found out from the landlord, and rang. Neither of you knew who ought to hang up first.`,
    -6,
  );
}

type Add = (key: string, label: string, fn: () => void) => void;
export const farStay = (s: Life) =>
  faraway(s)
    ? s.abroad!.filter((a) => a.love?.name === s.people.peer.name).at(-1)
    : undefined;
// Things you can do about it from home, under Somewhere else.
export function fromHome(s: Life, add: Add) {
  const a = farStay(s);
  if (!a || current(s)) return "";
  const { name } = s.people.peer;
  const p = places[a.place];
  const odds = comeOdds(s);
  const trip = Math.round(p.fare * 0.6);
  if (s.cash >= p.fare && !s.used.includes("abroad:asked"))
    add(
      "love:send",
      `Ask ${name} to come and live here · ${money(p.fare)} if they do · ${odds}%`,
      () => {
        s.used.push("abroad:asked");
        if (!wins(s, "come", odds)) {
          lift(s, -5, 0);
          note(
            s,
            `${name} said, “You could come here.” You both waited for the other one to laugh.`,
            -4,
          );
          return;
        }
        s.cash -= p.fare;
        lift(s, 8, 12);
        set(s, a, "came");
        note(
          s,
          `${name} came. You met them at arrivals with a sign with their name on it, spelled wrong, and they’ve kept it.`,
          12,
        );
      },
    );
  if (s.cash >= trip && s.energy >= 20 && !s.used.includes("abroad:fortnight"))
    add(
      "love:visit",
      `Fly out to see ${name} for a fortnight · ${money(trip)} · 20 energy`,
      () => {
        s.used.push("abroad:fortnight");
        s.cash -= trip;
        s.energy -= 20;
        lift(s, 6, 16);
        note(
          s,
          vary(
            s,
            [
              `You had a fortnight in ${p.name} with ${name}. You spent the first week getting used to each other, and the second one counting.`,
              `You flew out to ${name}. Your cup was where you’d left it, with somebody else’s spoon in it.`,
              `${name} met you with your old bus pass. It still worked. You had thirteen days, and one of them was fog.`,
            ],
            0,
          ),
          8,
        );
      },
    );
  add("love:end", `Tell ${name} that it’s over`, () => over(s, a));
  return ` ${name} is in ${p.name}, and you’re not. Go back there and you’d be together.`;
}
function over(s: Life, a: Stay) {
  const { name } = s.people.peer;
  a.love!.how = "ended";
  endRelationship(
    s,
    `You ended it with ${name} on the telephone. The line was so clear that you could hear their kettle.`,
  );
  s.mood = clamp(s.mood - 8);
}
// The years do something to it, whether or not anybody rings.
export function farYear(s: Life) {
  for (const a of s.abroad ?? [])
    if (
      a.love?.how === "far" &&
      (!s.dating || a.love.name !== s.people.peer.name)
    )
      a.love.how = "ended";
  const a = farStay(s);
  if (!a || s.age >= s.end) return;
  const kept = s.used.includes("abroad:fortnight");
  if (!kept) lift(s, -4, -9);
  const { name, closeness } = s.people.peer;
  if (closeness < 20) {
    a.love!.how = "ended";
    endRelationship(
      s,
      `The calls with ${name} had got down to the weather. This year ${name} said that they’d met somebody who could come round. You said that you were glad, and looked at the other clock.`,
    );
    return;
  }
  const years = s.age - a.love!.age;
  if (!kept && years % 3 === 1)
    note(
      s,
      vary(s, [
        `You and ${name} rang each other on Sundays. One of you was always in a dressing gown.`,
        `${name} sent a photograph of rain in ${places[a.place].name}. You sent one of rain here. It went on like that all year.`,
        `You’ve stopped doing the sum when you look at the other clock. You just know when ${name} is asleep.`,
      ]),
    );
}

// Promised by your own answer, so these don’t wait their turn.
export function farBirthday(s: Life): Choice | null {
  if (!s.dating || current(s)) return null;
  const a = s.abroad?.filter((x) => x.love?.name === s.people.peer.name).at(-1);
  if (!a) return null;
  const { how, age } = a.love!;
  const { name } = s.people.peer;
  const p = places[a.place];
  const years = s.age - age;
  const key = prefix + "love:";
  if (how === "far" && (years === 2 || years === 6)) {
    const options: Record<string, string> = {};
    fromHome(s, (k, label) => {
      if (k !== "love:end") options[prefix + k] = label;
    });
    options[key + "wait"] = "Leave it as it is";
    options[key + "end"] = "Let each other go";
    return {
      title: "The other clock",
      text:
        years === 2
          ? `It’s been two years. ${name} rang at the wrong time, on purpose, to see what you sounded like at four in the morning. “I’m not complaining,” they said. “I’d just like to know if this is the thing, or if we’re waiting for the thing.”`
          : `Six years, with a sea in the middle. ${name}’s niece has asked if you’re real. ${name} said that they’d find out.`,
      options,
    };
  }
  if (how === "came" && years === 3) {
    const trip = p.fare * 2;
    return {
      title: "The wrong soup",
      text: `${name} has been here for three years. They’ve got a job, and a library card, and a way of saying “fine”. Tonight they made the soup from ${p.name}, and tasted it, and put down the spoon. “It’s the water,” they said. “You can’t get the water.”`,
      options: {
        ...(s.cash >= trip
          ? {
              [key + "trip"]:
                `Take them home for a month · ${money(trip)} · they may not get back on the plane`,
            }
          : {}),
        [key + "back"]: `Say you’d go back to ${p.name} with them`,
        [key + "learn"]: "Ask them to teach you the soup",
        [key + "fine"]: "Say that it tastes fine to you",
      },
    };
  }
  return null;
}
export function farAnswer(s: Life, id: string) {
  const a = s.abroad?.filter((x) => x.love?.name === s.people.peer.name).at(-1);
  if (!a || current(s)) return false;
  const { name } = s.people.peer;
  const p = places[a.place];
  const run: Record<string, () => void> = {};
  fromHome(s, (key, _, fn) => {
    run[key] = fn;
  });
  if (Object.hasOwn(run, "love:" + id)) {
    run["love:" + id]();
    return true;
  }
  switch (id) {
    case "wait":
      lift(s, -3, 2);
      note(s, `You and ${name} agreed to keep going. Nobody said until when.`);
      return true;
    case "trip":
      if (s.cash < p.fare * 2) return false;
      s.cash -= p.fare * 2;
      if (wins(s, "stayed", 25)) {
        set(s, a, "far");
        lift(s, -4, -4);
        note(
          s,
          `You took ${name} home to ${p.name} for a month. At the airport they stood on the other side of the rope with no bag. “I thought I’d know what to say by now,” they said. You flew back next to an empty seat. You’d paid for it.`,
          -12,
        );
      } else {
        lift(s, 12, 14);
        note(
          s,
          `You took ${name} home to ${p.name} for a month. They argued with everybody they loved, in order. On the plane back they had a bottle of tap water in their hand luggage, and it was taken off them, and they laughed until the officer did.`,
          9,
        );
      }
      return true;
    case "back":
      lift(s, 8, 6);
      note(
        s,
        `You said that you’d go. ${name} looked at you for a long time. “That’s all I wanted,” they said, and had some of the soup. The way back is in Somewhere else, if you meant it.`,
        3,
      );
      return true;
    case "learn":
      lift(s, 5, 9);
      note(
        s,
        `${name} taught you the soup. Yours is worse. They’ve asked for it twice.`,
        5,
      );
      return true;
    case "fine":
      lift(s, -8, -8);
      note(
        s,
        `You said that it tasted fine to you. “I know it does,” said ${name}, and washed up, very quietly, for a long time.`,
        -5,
      );
      return true;
  }
  return false;
}
