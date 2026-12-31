import { leftOut } from "../storyMix";
import type { Choice, Life } from "../life";
import { clamp, currentHousing, money } from "./shared";

const present = 200;
const replyYears = 5;
// These match the replies saved in memories as friend:wedding:<reply>:<age>.
type Reply = "speech" | "gift" | "card" | "missed";
const record = "friend:wedding:";
const godparent = "friend:godparent:";

const speeches: {
  id: string;
  label: string;
  ready: (s: Life) => boolean;
  text: (friend: string) => string;
}[] = [
  {
    id: "key",
    label: "the spare key",
    ready: (s) => s.helped,
    text: (friend) =>
      `You held up a spare key. ${friend} held up the copy they had kept since that first night.`,
  },
  {
    id: "game",
    label: "your first game",
    ready: (s) => s.memories.includes("friend:release"),
    text: (friend) =>
      `You described the cardboard cyclists on the kitchen table. ${friend} asked the guests to vote on a sequel.`,
  },
  {
    id: "shop",
    label: "the print shop",
    ready: (s) => s.memories.includes("promise:shop:kept"),
    text: (friend) =>
      `You told them about carrying the presses. ${friend} had printed your punchline inside the menus.`,
  },
  {
    id: "tree",
    label: "the fig tree",
    ready: (s) => s.memories.some((key) => key.startsWith("playground:")),
    text: (friend) =>
      `You told them about the big fig tree on the first day of school. ${friend} interrupted twice to correct the score.`,
  },
];

const partner = (s: Life) => ["Noor", "Ellis", "Sasha"][s.seed % 3];
const invited = (s: Life) => 31 + (s.seed % 4);
function wedding(s: Life) {
  const key = s.memories.find((k) => k.startsWith(record));
  if (!key) return null;
  const [reply, age] = key.slice(record.length).split(":");
  return { reply: reply as Reply, age: Number(age) };
}
// Somebody who has already married your ex isn’t also marrying somebody else by the harbour.
const taken = (s: Life) =>
  !!s.missing &&
  s.seed !== 42 &&
  s.memories.some((k) => k.startsWith("friend:spouse:"));
export function spouse(s: Life) {
  const id = s.memories
    .find((k) => k.startsWith("friend:spouse:"))
    ?.split(":")[2];
  if (id)
    return id === (s.connections?.active ?? "original")
      ? s.people.peer.name
      : (s.connections?.others.find((r) => r.id === id)?.person.name ?? null);
  return wedding(s) ? partner(s) : null;
}
export function weddingMail(s: Life) {
  if (leftOut(s, "wedding") || (taken(s) && !wedding(s))) return {};
  const options: Record<string, string> = {};
  const friend = s.people.friend;
  if (s.lineage || friend.trust < 35) return options;
  const past = wedding(s);
  if (
    !past &&
    !spouse(s) &&
    s.age >= invited(s) &&
    s.age <= invited(s) + replyYears
  )
    options["mail:wedding"] = friend.name + " is getting married";
  if (
    past &&
    (past.reply === "speech" || past.reply === "gift") &&
    s.age >= past.age + 2 &&
    s.age <= past.age + 2 + replyYears &&
    !s.memories.some(
      (k) => k.startsWith(godparent) || k === "mail:godparent:no",
    )
  )
    options["mail:godparent"] = "Someone new to meet";
  return options;
}
export function weddingChoice(s: Life, id: string): Choice | null {
  const title = weddingMail(s)[id];
  if (!title) return null;
  const friend = s.people.friend.name;
  const options: Record<string, string> = {};
  let text: string;
  if (id === "mail:wedding") {
    text =
      `${friend} writes, “${partner(s)} and I are getting married by the harbour. Will you give a speech?” A story you share brings you closer than a short toast. You can also send a gift. Declining won’t cost you any trust. Reply before age ${invited(s) + replyYears + 1}.` +
      (currentHousing(s) === "share"
        ? " “And don’t worry about the flat. Nobody’s moving anywhere.”"
        : "");
    if (s.energy >= 20) {
      for (const speech of speeches.filter((x) => x.ready(s)).slice(0, 3))
        options["reply:speech:" + speech.id] =
          "Speech about " + speech.label + " · 20 energy";
      options["reply:speech:short"] = "Give a short toast · 20 energy";
    }
    if (s.cash >= present)
      options["reply:gift"] = "Go along with a gift · " + money(present);
  } else {
    text = `${friend} writes, “${partner(s)} and I have a baby, and Wren already has your frown. Will you be a godparent?” Your first job is an afternoon of babysitting for 20 energy. You can say no without losing trust.`;
    if (s.energy >= 20) options["reply:yes"] = "Meet Wren · 20 energy";
  }
  options["reply:later"] = "Reply later";
  options["reply:no"] = "Decline";
  return { title, text, options, message: id };
}
export function weddingReply(s: Life, id: string, answer: string) {
  const friend = s.people.friend;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const closer = (closeness: number, trust: number) => {
    friend.closeness = clamp(friend.closeness + closeness);
    friend.trust = clamp(friend.trust + trust);
  };
  if (id === "mail:godparent") {
    if (answer === "reply:no") {
      s.memories.push("mail:godparent:no");
      note(
        `You told ${friend.name} you couldn’t be a godparent. They understood.`,
      );
      return;
    }
    s.energy -= 20;
    closer(6, 6);
    s.memories.push(godparent + s.age);
    note(
      `You became Wren’s godparent. Wren slept through the whole afternoon and woke up when ${friend.name} came back.`,
    );
    return;
  }
  const save = (reply: Reply) => s.memories.push(record + reply + ":" + s.age);
  if (answer === "reply:no") {
    save("card");
    note(
      `You sent ${friend.name} and ${partner(s)} a card. They put it on the mantelpiece.`,
    );
  } else if (answer === "reply:gift") {
    s.cash -= present;
    closer(5, 2);
    save("gift");
    note(
      `You danced at ${friend.name} and ${partner(s)}’s wedding. Your gift was the only one that wasn’t a toaster.`,
    );
  } else {
    const speech = speeches.find((x) => answer === "reply:speech:" + x.id);
    s.energy -= 20;
    closer(speech ? 12 : 8, 4);
    save("speech");
    note(
      `You gave a speech at ${friend.name} and ${partner(s)}’s wedding. ` +
        (speech
          ? speech.text(friend.name)
          : "It was over before the ice melted. The caterers thanked you."),
    );
  }
}
export function weddingYear(s: Life) {
  if (s.lineage) return;
  const friend = s.people.friend.name;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const past = wedding(s);
  if (!past && !taken(s) && s.age === invited(s) + replyYears + 1) {
    s.memories.push(record + "missed:" + s.age);
    note(
      `${friend} married ${partner(s)} by the harbour. ` +
        (currentHousing(s) === "share" && s.missing && s.seed !== 42
          ? `${partner(s)} moved in on the Monday with a juicer. There are three of you in the flat now, and two of you are married. You’ve been given your own shelf.`
          : "You saw the photos afterwards."),
    );
  }
  if (past?.reply === "speech" && s.age === past.age + 1)
    note(
      `A wedding album arrived from ${friend} and ${partner(s)}. Page one is you, mid-speech, with your eyes closed.`,
    );
  const key = s.memories.find((k) => k.startsWith(godparent));
  if (key && s.age === Number(key.slice(godparent.length)) + 10)
    note(
      `Wren wrote about you for a school project called “A person I know”. It said you were ${s.job === "Unemployed" ? "between jobs" : "“" + s.job.toLowerCase() + "”"} and good at hide and seek.`,
    );
}
export function weddingMemories(s: Life) {
  const lines: string[] = [];
  const past = wedding(s);
  if (past)
    lines.push(
      {
        speech: "You gave a speech at your friend’s wedding.",
        gift: "You danced at your friend’s wedding.",
        card: "You sent a card to your friend’s wedding.",
        missed: "You saw the photos of your friend’s wedding.",
      }[past.reply],
    );
  if (s.memories.some((k) => k.startsWith(godparent)))
    lines.push("You became Wren’s godparent.");
  return lines;
}
