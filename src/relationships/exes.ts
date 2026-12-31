import { away } from "../crime/state";
import type { Choice, Life } from "../life";
import { roll, yearRoll } from "../storyMix";
import { switchContact, coParent, isContact } from "./connections";
import { children } from "./parenting";
import { clamp, city } from "./shared";
import { spouse } from "./friendWedding";
import { endRelationship, married } from "./romance";
import { vary } from "../wording";

export type Ex = {
  id: string;
  age: number;
  temper: "kind" | "bitter" | "sofa";
  city: string;
  seen?: boolean;
};
const active = (s: Life) => s.connections?.active ?? "original";
const person = (s: Life, id: string) =>
  id === active(s)
    ? s.people.peer
    : s.connections?.others.find((r) => r.id === id)?.person;
export function validExes(s: Life) {
  const list = s.exes;
  return (
    list === undefined ||
    (Array.isArray(list) &&
      list.length <= 20 &&
      list.every(
        (e, i) =>
          !!e &&
          Object.keys(e).every((k) =>
            ["id", "age", "temper", "city", "seen"].includes(k),
          ) &&
          typeof e.id === "string" &&
          isContact(e.id) &&
          !!person(s, e.id) &&
          !(s.dating && e.id === active(s)) &&
          list.findIndex((x) => x.id === e.id) === i &&
          Number.isInteger(e.age) &&
          e.age >= 19 &&
          e.age <= s.age &&
          ["kind", "bitter", "sofa"].includes(e.temper) &&
          ["Sydney", "Newcastle", "Wellington"].includes(e.city) &&
          (e.seen === undefined || typeof e.seen === "boolean"),
      ))
  );
}
export function rememberEx(s: Life, terms?: string) {
  if (s.age < 19) return;
  const id = active(s);
  s.exes = (s.exes ?? []).filter((e) => e.id !== id);
  s.exes.push({
    id,
    age: s.age,
    city: city(s),
    temper:
      terms === "peer:sofa"
        ? "sofa"
        : terms === "peer:court" || s.people.peer.trust < 40
          ? "bitter"
          : "kind",
  });
  if (s.lovers) {
    delete s.lovers.open;
    s.lovers.risk = 0;
  }
}
export function exYear(s: Life) {
  if (s.age >= s.end) return;
  for (const e of s.exes ?? []) {
    if (
      !away(s) &&
      city(s) === e.city &&
      e.temper === "kind" &&
      coParent(s) === person(s, e.id) &&
      children(s).some((c) => !c.solo && c.age >= 0 && c.age < 18) &&
      arises(s, "help:" + e.id, 0.8, 0.25)
    ) {
      s.energy = clamp(s.energy + 10);
      const { name } = person(s, e.id)!;
      const young = children(s).filter((c) => c.age >= 0 && c.age < 18);
      const who = young.length > 1 ? "the kids" : young[0].name;
      s.log.push({
        age: s.age,
        text: vary(
          s,
          [
            `${name} covered your afternoon with ${who}. You slept until four.`,
            `You had the flu, and ${name} took ${who} for the week without being asked twice.`,
            `${name} swapped weekends with you at a day’s notice. You’ve both stopped counting who owes whom.`,
            `You and ${name} sat next to each other at the school concert, and shared the one programme.`,
          ],
          0,
        ),
      });
    }
    if (e.temper !== "sofa" || s.age <= e.age) continue;
    e.temper = "kind";
    s.log.push({
      age: s.age,
      text: `${person(s, e.id)!.name} finally found a room. You got the key back in a padded envelope.`,
    });
  }
}
function arises(s: Life, key: string, odds: number, annual: number) {
  return (
    roll(s.seed, "ties:" + key) < odds && yearRoll(s, "ties:" + key) < annual
  );
}
export function exBirthday(s: Life): Choice | null {
  if (s.age < 19 || s.age >= s.end) return null;
  const peer = s.people.peer;
  if (
    s.dating &&
    s.memories.includes("peer:retry") &&
    arises(s, "repeat:" + active(s), 0.8, 0.4)
  )
    return {
      title: "The same argument",
      text: `${peer.name} has kept every message from the week you split up. You’re on page four when they ask if you’ve really changed.`,
      options: {
        "ex:talk": "Stay up and talk · lose 15 energy",
        "ex:leave": "End it again",
      },
    };
  const step = children(s).find(
    (c) => c.age >= 5 && c.age < 18 && (c.solo || coParent(s) !== peer),
  );
  if (
    s.dating &&
    married(s) &&
    step &&
    !s.memories.includes("peer:step") &&
    arises(s, "step:" + active(s), 0.85, 0.45)
  )
    return {
      title: "A new rule",
      text: `${peer.name} has taken away the front door key. “School nights.” ${step.name} holds out a hand. “You said it was my house too.”`,
      options: {
        "ex:key": "Give the key back",
        "ex:rule": "Back your spouse",
        "ex:listen": "Sit down together · lose 15 energy",
      },
    };
  for (const e of s.exes ?? []) {
    if (e.seen || e.age >= s.age) continue;
    const name = person(s, e.id)!.name;
    const friend = s.people.friend.name;
    const event = (
      title: string,
      text: string,
      options: Record<string, string>,
    ) => {
      e.seen = true;
      return {
        title,
        text,
        options: Object.fromEntries(
          Object.entries(options).map(([k, v]) => ["ex:" + k + ":" + e.id, v]),
        ),
      };
    };
    if (
      s.dating &&
      e.temper === "bitter" &&
      arises(s, "jealous:" + e.id, 0.8, 0.35)
    )
      return event(
        "Three for dinner",
        `${name} ${city(s) === e.city ? "turns up at the restaurant" : "calls during dinner"}. “How long were you two together before you told me?” ${peer.name} puts down the menu.`,
        {
          boundary: "Ask them to leave you alone",
          argue: "Go through the dates in front of everyone",
        },
      );
    if (
      !spouse(s) &&
      !s.lineage &&
      s.age >= e.age + 2 &&
      arises(s, "friend:" + e.id, 0.4, 0.18)
    )
      return event(
        "Two names in gold",
        `${friend} is marrying ${name}. You recognise the handwriting on the invitation. You used to get notes like that in your lunch.`,
        { attend: "Go to the wedding", skip: "Send the envelope back" },
      );
    if (
      !s.dating &&
      s.age >= e.age + 4 &&
      arises(s, "again:" + e.id, 0.75, 0.2)
    )
      return event(
        "The old number",
        `It’s been ${s.age - e.age} years. ${name} rings to ask what you called that place with the terrible chips. Then they ask if you’re single.`,
        {
          retry:
            "Try again · 60% they agree" +
            (coParent(s) === person(s, e.id) &&
            children(s).some((c) => !c.solo && c.age < 18)
              ? " · resume equal care at $350/mo each"
              : ""),
          friends: "Catch up as friends",
        },
      );
  }
  return null;
}
export function exAction(s: Life, id: string) {
  const [, verb, who] = id.split(":");
  const peer = s.people.peer;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (verb === "talk" || verb === "leave") {
    s.memories = s.memories.filter((k) => k !== "peer:retry");
    if (verb === "leave")
      endRelationship(s, "You both knew where the boxes were this time.");
    else {
      s.energy = clamp(s.energy - 15);
      peer.trust = clamp(peer.trust + 12);
      note("By dawn you’d agreed to stop reading each other’s phones.");
    }
    return true;
  }
  if (["key", "rule", "listen"].includes(verb)) {
    s.memories.push("peer:step");
    peer.trust = clamp(peer.trust + (verb === "key" ? -15 : 7));
    if (verb === "listen") s.energy = clamp(s.energy - 15);
    if (verb === "rule") {
      s.mood = clamp(s.mood - 10);
      const child = children(s).find(
        (c) => c.age >= 5 && c.age < 18 && (c.solo || coParent(s) !== peer),
      );
      if (child) s.used.push(child.id);
    }
    note(
      verb === "listen"
        ? "You settled on a curfew. Everyone got a key."
        : verb === "rule"
          ? "You kept the key. The bedroom door stayed shut for the rest of the year."
          : "You put the key back on its ring. Your spouse stopped setting rules.",
    );
    return true;
  }
  const ex = s.exes?.find((e) => e.id === who);
  const old = person(s, who);
  if (!ex || !old) return false;
  if (verb === "attend" || verb === "skip") {
    s.memories.push("friend:spouse:" + who);
    const f = s.people.friend;
    f.trust = clamp(f.trust + (verb === "skip" ? -30 : 12));
    note(
      `${f.name} married ${old.name}. ${verb === "skip" ? "You found out how it went from the photos." : "You held both coats while they danced."}`,
    );
  } else if (verb === "boundary" || verb === "argue") {
    peer.trust = clamp(peer.trust + (verb === "argue" ? -20 : 5));
    note(
      verb === "argue"
        ? "You got the month wrong. Neither of them let it go."
        : "You turned off your phone. Dinner was cold.",
    );
  } else if (
    verb === "retry" &&
    !s.dating &&
    yearRoll(s, "ex:retry:" + who) < 0.6
  ) {
    if (active(s) !== who && !switchContact(s, "switch:" + who)) return false;
    s.exes = s.exes!.filter((e) => e !== ex);
    s.memories = s.memories.filter(
      (k) =>
        !k.startsWith("vows:") &&
        !k.startsWith("peer:since:") &&
        k !== "peer:end" &&
        k !== "peer:retry",
    );
    s.memories.push("peer:since:" + s.age, "peer:retry");
    s.dating = true;
    if (coParent(s) === old) {
      s.memories = s.memories.filter(
        (k) =>
          ![
            "child:maintenance",
            "second:maintenance",
            "child:schooldays",
            "second:schooldays",
          ].includes(k),
      );
    }
    old.trust = clamp(old.trust - 15);
    note(
      `You and ${old.name} got back together. You each kept a spare bag packed.`,
    );
  } else {
    old.trust = clamp(old.trust + 5);
    note(
      verb === "retry"
        ? "“I miss you. I don’t miss us.” You talked until the battery went flat."
        : vary(
            s,
            [
              "You swapped photos and agreed the chips were awful.",
              `${old.name} has taken up something with a paddle. You stayed for a second coffee, and nobody looked at a phone.`,
              `You and ${old.name} compared doctors, landlords and knees. It was easier than it had ever been when you were together.`,
              `${old.name} still tells the one about the ferry. You let it get to the end. It’s better than it was.`,
            ],
            0,
          ),
    );
  }
  return true;
}
