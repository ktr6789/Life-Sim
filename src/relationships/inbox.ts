import { coParent } from "./connections";
import type { Choice, Life } from "../life";
import { clamp, familyParents } from "./shared";
import { childInfo } from "./parenting";
import { retirementAge } from "../retirementWork";
import { trainedSkill } from "../training";
import {
  promiseMail,
  promiseChoice,
  promiseReply,
  promiseYear,
} from "./promises";
import {
  weddingChoice,
  weddingMail,
  weddingReply,
  weddingYear,
} from "./friendWedding";
import { offerChoice, offerMail, offerReply, offerYear } from "./partnerOffer";
import { leapChoice, leapMail, leapReply, leapYear } from "./siblingLeap";
import {
  reunionChoice,
  reunionMail,
  reunionReply,
  reunionYear,
} from "./reunion";

function sender(s: Life) {
  const parents = familyParents(s);
  return parents[s.seed % parents.length];
}

export function inbox(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 18 || s.age >= s.end || s.choice) return options;
  Object.assign(
    options,
    promiseMail(s),
    weddingMail(s),
    leapMail(s),
    offerMail(s),
    reunionMail(s),
  );
  function add(id: string, label: string) {
    if (!s.memories.includes(id) && !s.memories.includes(id + ":no"))
      options[id] = label;
  }
  if (s.track && s.age < 23 && !s.lineage && !s.homeLife?.never)
    add("mail:pay", "Your first pay");
  if (s.job === "Unemployed" && s.people.friend.trust >= 35)
    add("mail:lead", "An interview lead");
  const child = childInfo(s);
  if (child && !child.solo && child.age >= 0 && child.age < 3)
    add("mail:rest", "An afternoon off");
  if (
    s.age >= retirementAge &&
    s.age < retirementAge + 5 &&
    s.people.friend.closeness >= 40
  )
    add("mail:library", "Help at the library");
  return options;
}

export function readMessage(s: Life, id: string): Choice | null {
  const title = inbox(s)[id];
  if (!title) return null;
  const promise =
    promiseChoice(s, id) ??
    weddingChoice(s, id) ??
    leapChoice(s, id) ??
    offerChoice(s, id) ??
    reunionChoice(s, id);
  if (promise) return promise;
  const friend = s.people.friend.name;
  let text: string;
  let yes: string;
  let available = true;
  switch (id) {
    case "mail:pay":
      text = `${sender(s) === "mum" ? "Mum" : "Dad"} writes, “What did you buy with your first pay? If you put $200 aside with me before you turn 23, I'll match it and give you $400 next birthday.”`;
      yes = "Set aside $200";
      available = s.cash >= 200;
      if (!available) text += " You need $200 in savings.";
      break;
    case "mail:lead":
      text = `${friend} writes, “My old manager is interviewing again. Want to practise before you apply?” You can practise once while unemployed.`;
      yes = "Practise together (20 energy)";
      available = s.energy >= 20;
      break;
    case "mail:rest":
      text = `${coParent(s).name} writes, “I'll take ${childInfo(s)!.name} out for the afternoon. When did you last have the place to yourself?” Available until your child turns three.`;
      yes = "Take a break (+20 energy, up to 100)";
      break;
    case "mail:library":
      text = `${friend} writes, “We've set up a little library at the ferry stop. Could you help me get it going?” Reply before age ${retirementAge + 5}.`;
      yes = "Sort the first donations (20 energy)";
      available = s.energy >= 20;
      break;
    default:
      return null;
  }
  if (!available && id !== "mail:pay") text += " You need 20 energy.";
  const options: Record<string, string> = {};
  if (available) options["reply:yes"] = yes;
  options["reply:later"] = "Reply later";
  options["reply:no"] = "Decline";
  return { title, text, options, message: id };
}

export function reply(s: Life, id: string, answer: string) {
  if (answer === "reply:later") return true;
  const message = readMessage(s, id);
  if (!message || !Object.hasOwn(message.options, answer)) return false;
  if (promiseMail(s)[id]) {
    promiseReply(s, id, answer);
    return true;
  }
  if (weddingMail(s)[id]) {
    weddingReply(s, id, answer);
    return true;
  }
  if (offerMail(s)[id]) {
    offerReply(s, answer);
    return true;
  }
  if (leapMail(s)[id]) {
    leapReply(s, answer);
    return true;
  }
  if (reunionMail(s)[id]) {
    reunionReply(s, answer);
    return true;
  }
  if (answer === "reply:no") {
    s.memories.push(id + ":no");
    s.log.push({
      age: s.age,
      text: `You declined the offer about “${message.title.toLowerCase()}”.`,
    });
    return true;
  }
  s.memories.push(id);
  const note = (text: string) => s.log.push({ age: s.age, text });
  switch (id) {
    case "mail:pay":
      s.cash -= 200;
      note(
        "You tucked $200 into an envelope and wrote next year's date across the flap.",
      );
      break;
    case "mail:lead":
      s.energy -= 20;
      s.skill = trainedSkill(s.skill, "practice");
      note(
        `${s.people.friend.name} played the interviewer. The second time through, you remembered to explain how you solved the problem.`,
      );
      break;
    case "mail:rest":
      s.energy = clamp(s.energy + 20);
      coParent(s).trust = clamp(coParent(s).trust + 5);
      note(
        `${coParent(s).name} took the afternoon shift. You meant to read a chapter and slept through two alarms.`,
      );
      break;
    case "mail:library":
      s.energy -= 20;
      s.people.friend.closeness = clamp(s.people.friend.closeness + 8);
      note(
        `You and ${s.people.friend.name} put the mysteries on the bottom shelf so the kids could reach them.`,
      );
      break;
  }
  return true;
}

export function inboxFollowUp(s: Life) {
  promiseYear(s);
  weddingYear(s);
  leapYear(s);
  offerYear(s);
  reunionYear(s);
  if (s.memories.includes("mail:pay") && !s.memories.includes("mail:matched")) {
    const parent = sender(s);
    s.cash += 400;
    s.memories.push("mail:matched", parent + ":matched");
    s.log.push({
      age: s.age,
      text: `${parent === "mum" ? "Mum" : "Dad"} matched your savings. You opened the envelope and counted $400.`,
    });
  }
  if (
    s.memories.includes("mail:library") &&
    !s.memories.includes("mail:card")
  ) {
    s.memories.push("mail:card");
    s.log.push({
      age: s.age,
      text: `${s.people.friend.name} sent you a photo of a homemade library card. A regular had pencilled in every book they'd borrowed on the ferry.`,
    });
  }
}
