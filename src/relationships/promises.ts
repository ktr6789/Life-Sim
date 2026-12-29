import type { Choice, Life } from "../life";
import { childInfo } from "./parenting";
import { clamp, money } from "./shared";

const keys = ["shop", "kit"] as const;
type Key = (typeof keys)[number];
const delivery = 300,
  equipment = 600,
  fee = 800;
const deadline = (key: Key, age: number) => `promise:${key}:${age}`;

export function duePromises(s: Life) {
  return keys.filter((key) => s.memories.includes(deadline(key, s.age)));
}

export function promiseMail(s: Life) {
  const options: Record<string, string> = {};
  if (
    s.age >= 26 &&
    s.age < 38 &&
    s.people.friend.trust >= 35 &&
    !s.memories.includes("mail:shop")
  )
    options["mail:shop"] = "Opening a print shop";
  const child = childInfo(s);
  if (
    child &&
    child.age >= 18 &&
    child.age < 21 &&
    !s.memories.includes("mail:kit")
  )
    options["mail:kit"] = "A first set of equipment";
  for (const key of duePromises(s))
    options["mail:" + key + "Due"] =
      key === "shop" ? "Due now · Opening day" : "Due now · Equipment";
  return options;
}

export function promiseChoice(s: Life, id: string): Choice | null {
  const title = promiseMail(s)[id];
  if (!title) return null;
  const friend = s.people.friend.name;
  const child = childInfo(s);
  const options: Record<string, string> = {};
  let text: string;
  switch (id) {
    case "mail:shop":
      text = `${friend} writes, “I finally signed the lease for a print shop. Can you help me get the presses in next year?” Set aside 40 energy at age ${s.age + 1}. You can decline now without losing trust.`;
      options["reply:yes"] = "Promise to help next year";
      break;
    case "mail:kit":
      text = `${child!.name} has chosen ${child!.path}. “I'm saving for equipment. Could you cover ${money(equipment)} next year?” You can decline now without making a promise.`;
      options["reply:yes"] = "Promise " + money(equipment) + " next year";
      break;
    case "mail:shopDue":
      text = `The presses arrive on Saturday. ${friend} is counting on you. Help for 40 energy or agree to cover delivery for ${money(delivery)} instead. Missing the deadline costs trust.`;
      if (s.energy >= 40) options["reply:yes"] = "Move the presses (40 energy)";
      if (s.cash >= delivery)
        options["reply:change"] = "Pay for delivery · " + money(delivery);
      break;
    case "mail:kitDue":
      text = `${child!.name} is ready to buy equipment. Send ${money(equipment)} as promised or spend 20 energy finding a second-hand set together. If you forget, ${child!.name} will want some space next year.`;
      if (s.cash >= equipment)
        options["reply:yes"] = "Send " + money(equipment);
      if (s.energy >= 20)
        options["reply:change"] = "Find used equipment (20 energy)";
      break;
    default:
      return null;
  }
  options["reply:later"] = "Reply later";
  if (id.endsWith("Due")) text += " Reply before your next birthday.";
  else options["reply:no"] = "Decline";
  return { title, text, options, message: id };
}

export function promiseReply(s: Life, id: string, answer: string) {
  const key: Key = id.startsWith("mail:shop") ? "shop" : "kit";
  const note = (text: string) => s.log.push({ age: s.age, text });
  const friend = s.people.friend;
  const name = key === "shop" ? friend.name : childInfo(s)!.name;
  if (!id.endsWith("Due")) {
    s.memories.push(id);
    if (answer === "reply:no")
      note(
        `You told ${name} you couldn't commit. They had time to make other plans.`,
      );
    else {
      s.memories.push(deadline(key, s.age + 1));
      note(
        `You promised to help ${name} at age ${s.age + 1}. Check your inbox in People next birthday.`,
      );
    }
    return;
  }
  s.memories = s.memories.filter((value) => value !== deadline(key, s.age));
  const kept = answer === "reply:yes";
  s.memories.push(`promise:${key}:${kept ? "kept" : "changed"}`);
  if (key === "shop") {
    if (kept) {
      s.energy -= 40;
      friend.trust = clamp(friend.trust + 12);
      note(
        `You helped ${name} open the print shop. The first thing off the press was a thank-you card with two inky fingerprints.`,
      );
    } else {
      s.cash -= delivery;
      note(
        `You called ${name} to change plans and paid ${money(delivery)} for delivery. The presses arrived on time.`,
      );
    }
  } else if (kept) {
    s.cash -= equipment;
    note(
      `You sent ${name} the promised ${money(equipment)}. They sent a photo of their new kit lined up on the carpet.`,
    );
  } else {
    s.energy -= 20;
    note(
      `You and ${name} found a second-hand set. The seller threw in a battered case full of spare parts.`,
    );
  }
}

export function promiseYear(s: Life) {
  for (const key of keys) {
    const past = deadline(key, s.age - 1);
    if (!s.memories.includes(past)) continue;
    s.memories = s.memories.filter((value) => value !== past);
    s.memories.push(`promise:${key}:missed`);
    if (key === "shop") {
      const friend = s.people.friend;
      friend.trust = clamp(friend.trust - 15);
      s.log.push({
        age: s.age,
        text: `You missed opening day. ${friend.name} hired help at the last minute. “A phone call would have been enough.”`,
      });
    } else {
      s.used.push("child");
      s.log.push({
        age: s.age,
        text: `You forgot the equipment money. ${childInfo(s)?.name} found another way and asked for a year of space.`,
      });
    }
  }
  if (
    s.memories.includes("promise:shop:kept") &&
    !s.memories.includes("promise:shop:paid")
  ) {
    s.memories.push("promise:shop:paid");
    s.cash += fee;
    s.log.push({
      age: s.age,
      text: `${s.people.friend.name} recommended you to the shop next door. You earned ${money(fee)} helping with their opening.`,
    });
  }
}
