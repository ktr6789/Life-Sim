import type { Life, Choice } from "../life";
import { sharedInterest } from "../personality";
import { suits } from "../persona/gender";
import { city, type People } from "./shared";

const profiles = [
  {
    id: "kai",
    name: "Kai",
    group: "outdoors",
    interest: "Birdwatching",
    bio: "I take the long way to work for a chance to see the black cockatoos.",
    message: "Ask about the best lookout",
    reply:
      "Kai sent a hand-drawn map with a tiny cockatoo where the paths fork.",
  },
  {
    id: "ren",
    name: "Ren",
    group: "arts",
    interest: "Printmaking",
    bio: "I make prints of buildings that are about to disappear. What would you save?",
    message: "Tell Ren about the old cinema",
    reply:
      "Ren sent a print of the cinema with its crooked neon sign. You both remembered the same broken seat.",
  },
  {
    id: "sol",
    name: "Sol",
    group: "outdoors",
    interest: "Night walks",
    bio: "I chart the stars from the end of the pier. My telescope is older than I am.",
    message: "Ask about the next clear night",
    reply: "Sol offered to bring the telescope if you brought hot chocolate.",
  },
  {
    id: "mina",
    name: "Mina",
    group: "arts",
    interest: "Theatre",
    bio: "I make props for a tiny theatre. This week I need to build a convincing waterfall.",
    message: "Suggest a curtain of blue ribbons",
    reply:
      "Mina sent a photo of the waterfall. The ribbons were still swaying when the cast took their bows.",
  },
];
// People you only meet through Love life. They never fill the profiles list.
const strangers = [
  ["quinn", "Quinn", "You met Quinn on a night Quinn nearly didn’t go out."],
  ["wyn", "Wyn", "You met Wyn in a queue that wasn’t moving."],
  ["indra", "Indra", "You met Indra by arguing about a parking space."],
  ["remy", "Remy", "You met Remy when one of you had the other’s coat."],
  ["tamar", "Tamar", "You met Tamar at a party neither of you liked."],
  ["vesna", "Vesna", "You met Vesna on the last train."],
  ["soren", "Soren", "You met Soren in the rain, under the wrong awning."],
  ["blythe", "Blythe", "You met Blythe over the last loaf in the shop."],
  ["marlowe", "Marlowe", "You met Marlowe in a lift with a broken light."],
  ["harper", "Harper", "You met Harper at somebody else’s birthday."],
  ["toni", "Toni", "You met Toni because Toni sat in your seat."],
  ["teddy", "Teddy", "You met Teddy while running for the same bus."],
].map(([id, name, reply]) => ({ id, name, reply }));
const everyone = [...profiles, ...strangers];
export const datable = everyone.map((p) => p.name);
export const isContact = (id: unknown) =>
  id === "original" || everyone.some((p) => p.id === id);
type Connection = {
  id: string;
  person: People["peer"];
  memories: string[];
  used: string[];
  age: number;
};
export type Connections = {
  active: string;
  others: Connection[];
  parent?: string;
};
export function validConnections(s: Life) {
  const c = s.connections;
  if (c === undefined) return true;
  if (!c || !Array.isArray(c.others) || c.others.length > everyone.length)
    return false;
  const ids = new Set([c.active, ...c.others.map((r) => r?.id)]);
  const strings = (a: string[]) =>
    Array.isArray(a) && a.every((x) => typeof x === "string");
  return (
    ids.size === 1 + c.others.length &&
    ids.has("original") &&
    [...ids].every(isContact) &&
    (c.parent === undefined || ids.has(c.parent)) &&
    c.others.every(
      (r) =>
        r &&
        typeof r.person?.name === "string" &&
        Number.isFinite(r.person.closeness) &&
        Number.isFinite(r.person.trust) &&
        Number.isInteger(r.age) &&
        strings(r.memories) &&
        strings(r.used),
    )
  );
}
export function coParent(s: Life) {
  const c = s.connections;
  return c?.others.find((r) => r.id === c.parent)?.person ?? s.people.peer;
}
const unmet = (s: Life) => (p: { id: string; name: string }) =>
  suits(s, p.name) &&
  p.id !== s.connections?.active &&
  p.id !== s.lovers?.affair?.id &&
  !s.connections?.others.some((r) => r.id === p.id);
export const available = (s: Life) => profiles.filter(unmet(s));
// Everyone this life hasn’t met yet, on the profiles list or not.
export const newFaces = (s: Life) => everyone.filter(unmet(s));
export function connectionActions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 19 || s.dating || s.age >= s.end || s.choice) return options;
  if (available(s).length) options.introductions = "Meet someone new";
  for (const r of s.connections?.others ?? [])
    if (!r.memories.some((k) => k.startsWith("peer:lost:")))
      options["switch:" + r.id] = "Catch up with " + r.person.name;
  return options;
}
// Only move memories and yearly limits belonging to this particular person.
function personal(key: string) {
  return (
    /^(peer|date|anniversary|vows|dinner|match):|^flirt:\w+:peer$|^gift:peer$/.test(
      key,
    ) || ["date", "ask", "propose", "wedding", "groupDinner"].includes(key)
  );
}
function select(s: Life, next: Connection) {
  const c = (s.connections ??= { active: "original", others: [] });
  if (
    !c.parent &&
    s.memories.some((k) => k.startsWith("child:arrival:")) &&
    !s.memories.includes("adopt:solo")
  )
    c.parent = c.active;
  c.others = c.others.filter((r) => r.id !== next.id);
  c.others.push({
    id: c.active,
    person: s.people.peer,
    age: s.age,
    memories: s.memories.filter(personal),
    used: s.used.filter(personal),
  });
  s.memories = s.memories
    .filter((k) => !personal(k))
    .map((k) =>
      k === "will:partner"
        ? "will:past:" + c.active
        : k === "will:past:" + next.id
          ? "will:partner"
          : k,
    );
  s.memories.push(...next.memories);
  s.used = s.used.filter((k) => !personal(k));
  if (s.age === next.age) s.used.push(...next.used);
  c.active = next.id;
  s.people.peer = next.person;
}
// Someone you were already seeing becomes your partner.
export function becomePartner(
  s: Life,
  id: string,
  name: string,
  closeness: number,
) {
  select(s, {
    id,
    person: { name, trust: 45, closeness },
    age: s.age,
    memories: ["match:" + id, "peer:since:" + s.age],
    used: [],
  });
  s.dating = true;
}
export function switchContact(s: Life, id: string) {
  const next = s.connections?.others.find((r) => "switch:" + r.id === id);
  if (!next || !connectionActions(s)[id]) return false;
  select(s, next);
  return true;
}
export function browse(s: Life, filter = "all"): Choice {
  const options: Record<string, string> = {};
  const list = available(s);
  for (const p of list)
    if (filter === "all" || p.group === filter)
      options["meet:" + p.id] = p.name + " · " + p.interest;
  if (filter !== "all") options["meet:all"] = "Show all profiles";
  else if (new Set(list.map((p) => p.group)).size > 1) {
    options["meet:outdoors"] = "Filter by outdoors";
    options["meet:arts"] = "Filter by arts";
  }
  options["meet:later"] = "Close profiles";
  return {
    title: "Meet someone new",
    text:
      "Single adults near you in " +
      city(s) +
      ". Pick a profile to read their message. You can catch up with earlier contacts in People while single.",
    options,
  };
}
export function introductions(s: Life, id: string) {
  if (!connectionActions(s).introductions) return false;
  if (id === "meet:later") return true;
  if (["meet:all", "meet:arts", "meet:outdoors"].includes(id)) {
    s.choice = browse(s, id.slice(5));
    return true;
  }
  const p = available(s).find(
    (p) => id === "meet:" + p.id || id === "meet:message:" + p.id,
  );
  if (!p) return false;
  const common = sharedInterest(s, p.group);
  if (id === "meet:" + p.id) {
    const options: Record<string, string> = {};
    if (s.energy >= 20)
      options["meet:message:" + p.id] = p.message + " (20 energy)";
    options["meet:all"] = "Back to profiles";
    options["meet:later"] = "Close profiles";
    s.choice = {
      title: p.name + " · " + p.interest,
      text:
        "“" +
        p.bio +
        "” " +
        (common
          ? "You have a shared interest in " +
            (p.group === "arts" ? "the arts" : "the outdoors") +
            ". "
          : "") +
        (s.energy >= 20
          ? "Sending a message adds a contact. You can decide about dating later."
          : "Come back with 20 energy to reply."),
      options,
    };
    return true;
  }
  if (s.energy < 20) return false;
  select(s, {
    id: p.id,
    person: { name: p.name, trust: 45, closeness: common ? 35 : 30 },
    age: s.age,
    memories: ["match:" + p.id],
    used: [],
  });
  s.energy -= 20;
  s.log.push({
    age: s.age,
    text: p.reply + " You can find " + p.name + " in People.",
  });
  return true;
}
export function introductionStory(id: string) {
  return (
    everyone.find((p) => p.id === id)?.reply ??
    "You met at a friend’s housewarming."
  );
}
