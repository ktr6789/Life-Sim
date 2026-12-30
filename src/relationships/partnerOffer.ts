import { leftOut } from "../storyMix";
import type { Choice, Life } from "../life";
import { establishedCouple } from "./commitment";
import { clamp, money, spendEnergy } from "./shared";

const fares = 1500;
const replyYears = 5;
const jobYears = 2;
const trusting = 50;
// Saved with the partner's own memories as peer:offer:<reply>:<age>.
const key = "peer:offer:";
type Reply = "apart" | "home" | "stay" | "went";

const jobs: Record<string, { job: string; back: string }> = {
  original: {
    job: "run the visitor centre at a lighthouse",
    back: "They can tell eleven ships apart by their horns, and do.",
  },
  kai: {
    job: "count black cockatoos for a national survey",
    back: "The final count was 412, plus one that followed them to the car.",
  },
  ren: {
    job: "run the print room at a museum",
    back: "Their hands are still blue. They say it’s permanent and look pleased.",
  },
  sol: {
    job: "guide night tours at a desert observatory",
    back: "They brought you a photo of your street, taken from orbit, with an arrow.",
  },
  mina: {
    job: "build props for a touring opera",
    back: "They came home with a foam boulder. It’s now a coffee table.",
  },
};
const work = (s: Life) =>
  jobs[s.connections?.active ?? "original"] ?? jobs.original;

function record(s: Life) {
  const entry = s.memories.find((k) => k.startsWith(key));
  if (!entry) return null;
  const [reply, age] = entry.slice(key.length).split(":");
  return { reply: reply as Reply, age: Number(age) };
}
const opens = (s: Life) => 32 + (s.seed % 6);

export function offerMail(s: Life) {
  if (leftOut(s, "partnerOffer")) return {};
  const options: Record<string, string> = {};
  if (
    establishedCouple(s) &&
    !record(s) &&
    !s.memories.includes("peer:promise") &&
    s.age >= opens(s) &&
    s.age <= opens(s) + replyYears
  )
    options["mail:offer"] = s.people.peer.name + " has a job offer";
  return options;
}
export function offerChoice(s: Life, id: string): Choice | null {
  const title = offerMail(s)[id];
  if (!title) return null;
  const { name, trust } = s.people.peer;
  const options: Record<string, string> = {};
  if (s.cash >= fares)
    options["reply:apart"] = `Back two years apart · ${money(fares)} in fares`;
  if (s.energy >= 40)
    options["reply:home"] = "Run the home while they commute · 40 energy";
  options["reply:stay"] = "Ask them to turn it down · costs trust";
  options["reply:later"] = "Talk about it later";
  return {
    title,
    text:
      `${name} has been asked to ${work(s).job}. It’s a two-year job, four hours away. “I want it,” they say. “I want us too.” ` +
      `Time apart is hard at first and builds trust. Commuting keeps you close and leaves you tired this year. ` +
      (trust < trusting
        ? `Your trust is ${trust}. Below ${trusting}, ${name} will go even if you ask them not to. `
        : `${name} trusts you enough to stay if you ask, but it will hurt. `) +
      `Reply before age ${opens(s) + replyYears + 1}.`,
    options,
    message: id,
  };
}
export function offerReply(s: Life, answer: string) {
  const peer = s.people.peer;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const feel = (closeness: number, trust: number) => {
    peer.closeness = clamp(peer.closeness + closeness);
    peer.trust = clamp(peer.trust + trust);
  };
  const save = (reply: Reply) => s.memories.push(key + reply + ":" + s.age);
  if (answer === "reply:apart") {
    s.cash -= fares;
    feel(-6, 8);
    save("apart");
    note(
      `${peer.name} left to ${work(s).job}. You bought two years of train tickets and learnt which carriage has the good window.`,
    );
  } else if (answer === "reply:home") {
    spendEnergy(s, 40);
    feel(4, 4);
    save("home");
    note(
      `${peer.name} started the long commute to ${work(s).job}. You ran the house. The bins have never been so punctual.`,
    );
  } else if (peer.trust >= trusting) {
    feel(0, -10);
    save("stay");
    note(
      `You asked ${peer.name} to stay. They wrote the refusal at the kitchen table and took a long time over the last line.`,
    );
  } else {
    feel(-10, -5);
    save("went");
    note(
      `You asked ${peer.name} to stay. They packed anyway. “I needed you to be glad for me, even a bit.”`,
    );
  }
}
// Runs once each birthday. A breakup ends the story where it stands.
export function offerYear(s: Life) {
  const past = record(s);
  if (!past || !s.dating || s.age !== past.age + jobYears) return;
  const peer = s.people.peer;
  const { closeness, trust, text } = {
    apart: {
      closeness: 14,
      trust: 2,
      text: `${peer.name} moved back in with two suitcases and a new laugh. ${work(s).back}`,
    },
    home: {
      closeness: 6,
      trust: 4,
      text: `${peer.name} finished the job and slept for a weekend. ${work(s).back}`,
    },
    stay: {
      closeness: 0,
      trust: 6,
      text: `${peer.name} read about the job they turned down and folded the page away. “I’m glad I’m here,” they said. “I’m also allowed to be sad about it.”`,
    },
    went: {
      closeness: 6,
      trust: 4,
      text: `${peer.name} came home early for once, and stayed. You talked until the kettle went cold twice. ${work(s).back}`,
    },
  }[past.reply];
  peer.closeness = clamp(peer.closeness + closeness);
  peer.trust = clamp(peer.trust + trust);
  s.log.push({ age: s.age, text });
}
export function offerMemory(entry: string) {
  if (!entry.startsWith(key)) return null;
  const reply = entry.slice(key.length).split(":")[0];
  return (
    {
      apart: "You backed their dream job through two years apart.",
      home: "You ran the home while they commuted to a dream job.",
      stay: "They turned down a dream job because you asked.",
      went: "They took a dream job even though you asked them to stay.",
    }[reply] ?? null
  );
}
