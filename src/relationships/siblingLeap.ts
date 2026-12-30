import { leftOut } from "../storyMix";
import type { Choice, Life } from "../life";
import { clamp, money, spendEnergy } from "./shared";
import { siblingInfo } from "./siblings";

const loan = 3000;
const instalment = 1000;
const replyYears = 5;
const verdictYears = 2;

// Saved in memories as leap:<reply>:<age>, leap:good|bad:<age> and leap:forgive|repay:<age>.
const replies = ["loan", "hands", "doubt", "no"] as const;
type Reply = (typeof replies)[number];

const dreams = {
  design: {
    plan: "turn the old laundromat into a puppet theatre",
    doubt: "where the audience would sit",
    good: (name: string) =>
      `${name}’s puppet theatre sold out its first month. The spin cycle is now a storm at sea.`,
    bad: (name: string) =>
      `${name}’s puppet theatre closed after a wet winter. The puppets moved into ${name}’s spare room and take up the whole bed.`,
  },
  ranger: {
    plan: "run a canoe trail through the river bush",
    doubt: "what happens when it rains",
    good: (name: string) =>
      `${name}’s canoe trail is booked until spring. A platypus gets most of the reviews.`,
    bad: (name: string) =>
      `${name}’s canoe trail closed after two floods. One canoe was found upstream, which nobody can explain.`,
  },
  radio: {
    plan: "start a community station in a caravan",
    doubt: "who would answer the phone",
    good: (name: string) =>
      `${name}’s caravan station has its first sponsor. It’s the tyre shop that keeps the caravan moving.`,
    bad: (name: string) =>
      `${name}’s caravan station went quiet when the money ran out. The last song was a request from you.`,
  },
  boats: {
    plan: "restore an old ferry and take people to dinner on it",
    doubt: "who would do the cooking",
    good: (name: string) =>
      `${name}’s dinner ferry left the wharf full. The soup slid, but nobody complained.`,
    bad: (name: string) =>
      `${name}’s ferry never passed its inspection. ${name} kept the wheel and hung it in the kitchen.`,
  },
  marine: {
    plan: "open a rock pool school for city kids",
    doubt: "how anyone would get there",
    good: (name: string) =>
      `${name}’s rock pool school has a waiting list. Every class ends with an apology to a crab.`,
    bad: (name: string) =>
      `${name}’s rock pool school ran out of bookings. The last class made ${name} a crab out of bottle tops.`,
  },
};
function dream(s: Life) {
  const b = s.sibling!;
  return dreams[b.field ?? (b.creative ? "design" : "ranger")];
}
function record(s: Life, kinds: readonly string[]) {
  for (const key of s.memories) {
    const [prefix, kind, age] = key.split(":");
    if (prefix === "leap" && kinds.includes(kind) && age)
      return { kind, age: Number(age) };
  }
  return null;
}
const asked = (s: Life) => record(s, replies);
const verdict = (s: Life) => record(s, ["good", "bad"]);
const settled = (s: Life) => record(s, ["forgive", "repay"]);
const opens = (s: Life) => 34 + (s.seed % 5);

export function leapMail(s: Life) {
  if (leftOut(s, "siblingPlan")) return {};
  const options: Record<string, string> = {};
  const b = siblingInfo(s);
  if (!b || b.age < 25) return options;
  if (
    !asked(s) &&
    s.age >= opens(s) &&
    s.age <= opens(s) + replyYears &&
    b.bond >= 40 &&
    !s.sibling!.rift
  )
    options["mail:leap"] = b.name + " has a plan";
  if (asked(s)?.kind === "loan" && verdict(s)?.kind === "bad" && !settled(s))
    options["mail:leapDebt"] = b.name + " still owes you";
  return options;
}
export function leapChoice(s: Life, id: string): Choice | null {
  const title = leapMail(s)[id];
  if (!title) return null;
  const { name } = siblingInfo(s)!;
  const options: Record<string, string> = {};
  let text: string;
  if (id === "mail:leap") {
    text =
      `${name} writes, “I want to quit and ${dream(s).plan}. Tell me I’m not mad.” It has an even chance of lasting two years. A loan, your help or a hard question each raise that to 2 in 3. ` +
      `If it works, ${name} repays a loan in full. If it fails, you decide what happens to the debt. Reply before age ${opens(s) + replyYears + 1}.`;
    if (s.cash >= loan) options["reply:loan"] = "Lend " + money(loan);
    if (s.energy >= 40)
      options["reply:hands"] = "Help set it up · 40 energy · closer bond";
    options["reply:doubt"] =
      `Ask ${dream(s).doubt} · free · strains your bond for now`;
    options["reply:no"] = "Wish them luck";
  } else {
    text = `${name} writes, “I haven’t forgotten the ${money(loan)}. I can manage ${money(instalment)} a year for three years, but it’ll be tight.” Letting it go brings you closer. Taking the money strains things a little.`;
    options["reply:forgive"] = "Let the debt go";
    options["reply:repay"] = `Accept ${money(instalment)} a year`;
  }
  options["reply:later"] = "Reply later";
  return { title, text, options, message: id };
}
export function leapReply(s: Life, answer: string) {
  const b = s.sibling!;
  const kind = answer.slice("reply:".length);
  const note = (text: string) => s.log.push({ age: s.age, text });
  const bond = (n: number) => (b.bond = clamp(b.bond + n));
  s.memories.push("leap:" + kind + ":" + s.age);
  switch (kind as Reply | "forgive" | "repay") {
    case "loan":
      s.cash -= loan;
      bond(8);
      note(
        `You lent ${b.name} ${money(loan)} to ${dream(s).plan}. ${b.name} wrote you a receipt on a napkin and made you sign it.`,
      );
      break;
    case "hands":
      spendEnergy(s, 40);
      bond(12);
      note(
        `You spent your weekends helping ${b.name} ${dream(s).plan}. You were paid in chips.`,
      );
      break;
    case "doubt":
      bond(-8);
      note(
        `You asked ${b.name} ${dream(s).doubt}. There was a long silence. Then you heard a pencil.`,
      );
      break;
    case "no":
      note(`You wished ${b.name} luck and asked for a ticket to opening day.`);
      break;
    case "forgive":
      bond(12);
      note(
        `You told ${b.name} to forget the ${money(loan)}. The napkin receipt came back in the post, torn in half.`,
      );
      break;
    case "repay":
      bond(-6);
      note(
        `You agreed that ${b.name} would pay back ${money(instalment)} a year. The first envelope is due next birthday.`,
      );
  }
}
// Runs once each birthday.
export function leapYear(s: Life) {
  const b = siblingInfo(s);
  if (!b) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const start = asked(s);
  if (start && !verdict(s) && s.age === start.age + verdictYears) {
    const roll = (s.seed >>> 2) % 6;
    const good = roll < (start.kind === "no" ? 3 : 4);
    s.memories.push("leap:" + (good ? "good" : "bad") + ":" + s.age);
    let text = dream(s)[good ? "good" : "bad"](b.name);
    if (start.kind === "loan") {
      if (good) s.cash += loan;
      text += good
        ? ` ${b.name} paid back your ${money(loan)} in full.`
        : ` ${b.name} wants to talk about your loan. Check your inbox in People.`;
    }
    if (start.kind === "doubt") {
      s.sibling!.bond = clamp(s.sibling!.bond + (good ? 10 : 4));
      text += good
        ? ` “Your annoying question saved it,” said ${b.name}.`
        : ` “At least you were honest with me,” said ${b.name}.`;
    }
    note(text);
  }
  const debt = settled(s);
  if (debt?.kind === "repay" && s.age > debt.age && s.age <= debt.age + 3) {
    s.cash += instalment;
    note(
      `${b.name} paid back ${money(instalment)}.` +
        (s.age === debt.age + 3
          ? " The last envelope had a drawing of the two of you shaking hands."
          : ""),
    );
  }
}
export function leapMemories(s: Life) {
  const start = asked(s);
  const b = siblingInfo(s);
  if (!start || !b) return [];
  const lines = [
    {
      loan: `You lent ${b.name} money to follow a dream.`,
      hands: `You helped ${b.name} build a dream from scratch.`,
      doubt: `You asked ${b.name} the hard question about a big plan.`,
      no: `You wished ${b.name} luck with a big plan.`,
    }[start.kind as Reply],
  ];
  const end = verdict(s);
  if (end) lines.push(dream(s)[end.kind as "good" | "bad"](b.name));
  if (settled(s)?.kind === "forgive") lines.push("You let the debt go.");
  return lines;
}
