import type { Choice, Life } from "../life";
import { clamp, money } from "./shared";
import { datingStart, married } from "./romance";

const hallCost = 1500;

export function partnerRole(s: Life) {
  if (married(s)) return s.dating ? "Spouse" : "Former spouse";
  if (s.dating && s.memories.includes("vows:engaged")) return "Engaged";
  return null;
}

export function establishedCouple(s: Life) {
  const since = datingStart(s);
  // Older saves know the couple, but not when they met. Dating starts at 19.
  return s.dating && s.age > (since ?? 19);
}

export function commitmentOptions(s: Life): Record<string, string> {
  if (
    !establishedCouple(s) ||
    married(s) ||
    s.energy < 20 ||
    s.memories.includes("peer:promise")
  )
    return {};
  if (s.memories.includes("vows:engaged"))
    return { wedding: "Plan your wedding" };
  return s.used.includes("propose") ? {} : { propose: "Talk about marriage" };
}

export function commitmentChoice(s: Life, id: string): Choice {
  const options: Record<string, string> = {};
  if (id === "propose") {
    options["vows:ask"] = "Propose (20 energy)";
    options["vows:later"] = "Wait for another day";
    return {
      title: "A question for two",
      text: `You and ${s.people.peer.name} are walking home past the closed flower stalls. You could ask about getting married. Either way, where you live is still up to you.`,
      options,
    };
  }
  options["vows:quiet"] = "Exchange vows by the water (free)";
  if (s.cash >= hallCost)
    options["vows:hall"] = "Book the community hall (" + money(hallCost) + ")";
  options["vows:later"] = "Save the date for later";
  return {
    title: "A day of your own",
    text:
      `You and ${s.people.peer.name} have two ideas for the day. Either wedding takes 20 energy.` +
      (s.cash < hallCost
        ? " The hall costs " + money(hallCost) + ", more than you have saved."
        : ""),
    options,
  };
}

// Someone has said yes. The wedding can still be planned in People.
export function engage(s: Life) {
  if (!married(s) && !s.memories.includes("vows:engaged"))
    s.memories.push("vows:engaged");
}
export function callOff(s: Life) {
  s.memories = s.memories.filter((k) => k !== "vows:engaged");
}
export const canBookHall = (s: Life) => s.cash >= hallCost;
export function marry(s: Life, id: "vows:quiet" | "vows:hall" = "vows:quiet") {
  if (married(s)) return;
  engage(s);
  s.memories.push(id);
  s.people.peer.trust = clamp(s.people.peer.trust + 10);
  if (id === "vows:hall") s.cash -= hallCost;
}

export function finishCommitment(s: Life, id: string) {
  if (id === "vows:later") return true;
  const action = id === "vows:ask" ? "propose" : "wedding";
  if (
    !commitmentOptions(s)[action] ||
    !Object.hasOwn(commitmentChoice(s, action).options, id)
  )
    return false;
  const peer = s.people.peer;
  const note = (text: string) => s.log.push({ age: s.age, text });
  s.used.push(action);
  s.energy -= 20;
  if (action === "propose") {
    if (peer.closeness < 55 || peer.trust < 40) {
      note(
        `${peer.name} squeezed your hand. "I need more time. Can we talk about what we both want first?"`,
      );
      return true;
    }
    s.memories.push("vows:engaged");
    note(
      `You asked ${peer.name} to marry you. They said yes before you finished the question. Plan the wedding together in People.`,
    );
    return true;
  }
  marry(s, id === "vows:hall" ? id : "vows:quiet");
  if (id === "vows:hall") {
    note(
      `You married ${peer.name} in the community hall. A neighbour wandered into the wrong party and stayed to teach everyone a dance.`,
    );
  } else {
    note(
      `You married ${peer.name} by the water. The ferry sounded its horn just as you kissed. You both took it as applause.`,
    );
  }
  return true;
}
