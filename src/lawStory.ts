import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

type Option = {
  label: string;
  cost: number;
  reward: "mood" | "skill";
  gain: number;
  story: string;
};

const wait = 2;
const callbackAfter = 5;

const plans = {
  list: {
    label: "Write down what counts as an argument",
    cost: 20,
    reward: "skill",
    gain: 10,
    story:
      "You wrote Gil and Odette a one-page list of what counts as an argument. Sighing took the longest to settle. They are allowed two each a day.",
    news: "Gil and Odette spent seven days on the houseboat with your list taped above the sink. They were so polite that neither of them enjoyed it. Patience is theirs, and they want to go again.",
    question: "They’d like to know what to do about the list.",
    replies: ["tea", "home"],
    callback:
      "Gil and Odette wrote to you. They take Patience out every spring and have never agreed on which way to turn first.",
  },
  listen: {
    label: "Ask them both about Winifred first",
    cost: 10,
    reward: "mood",
    gain: 8,
    story:
      "You put your pen down and asked Gil and Odette about Winifred. She had told each of them they were her favourite. It took them until four o’clock to find out.",
    news: "Gil and Odette spent their week on the houseboat swapping stories about Winifred. They disagreed about most of them and decided that didn’t count. Under a seat they found her logbook, with one page left.",
    question: "They’d like your advice on the last page.",
    replies: ["write", "blank"],
    callback:
      "Gil rang to say Patience is on her second logbook. Odette was on the other phone, filling in the parts he left out.",
  },
  keys: {
    label: "Hand over the keys and leave them to it",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You gave Gil and Odette a key each and wished them luck. They were back in ten minutes. Neither key was for the houseboat.",
    news: "Gil and Odette argued on their second night aboard, about who had started the last one. They owned up in a joint letter and signed it in two colours of ink.",
    question: "Winifred never said how many tries they could have.",
    replies: ["again", "supper"],
    callback:
      "Gil and Odette sent you a photo of Patience with fresh paint. They did one side each. The two sides are not the same blue.",
  },
} as const;

const replies = {
  tea: {
    label: "Cut the list down to one rule",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "You cut Gil and Odette’s list down to one rule. Whoever starts it makes the tea. Odette says they are already on their second box.",
    callback: "Your one rule is painted on the kettle.",
  },
  home: {
    label: "Tell them to leave the list at home",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You told Gil and Odette to leave the list at home. They argued about the map for an hour and came back with matching sunburn.",
    callback: "Your old list is folded under the short leg of Gil’s table.",
  },
  write: {
    label: "Write a page about the day they told you",
    cost: 10,
    reward: "mood",
    gain: 6,
    story:
      "You filled the last page of Winifred’s logbook with the afternoon in your office. Odette corrected a date. Gil changed it back.",
    callback: "Yours is the page they read aloud to visitors.",
  },
  blank: {
    label: "Suggest they leave it blank",
    cost: 0,
    reward: "skill",
    gain: 4,
    story:
      "You suggested leaving the last page of Winifred’s logbook blank. Gil wrote “left blank on purpose” across it, so that was that.",
    callback: "Odette still hasn’t forgiven him for writing on the blank page.",
  },
  again: {
    label: "Let them start the week again",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You let Gil and Odette start their week again. It took four Mondays to earn the houseboat. They have asked you not to tell anyone about the third.",
    callback:
      "On the back Odette has written “We still don’t talk about the third Monday”.",
  },
  supper: {
    label: "Join them for supper and see for yourself",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "You went to supper on the houseboat to see whether Gil and Odette could get along. They were too busy feeding you to argue. You signed Patience over and drove home with half a pie.",
    callback: "There is a third chair on the deck with your name on it.",
  },
} as const;

const options: Record<string, Option> = { ...plans, ...replies };

// The career index keeps this record tied to one law job through promotion and rehire.
export type Houseboat = {
  job: number;
  age: number;
  plan: keyof typeof plans;
  settled?: number;
  reply?: { age: number; id: keyof typeof replies };
  called?: number;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function solicitor(job: Pick<Life, "track" | "rank">) {
  return job.track === "law" && job.rank >= 1;
}
// Redundancy only pauses the file. Leaving law or retiring closes it for good.
function closed(s: Life, h: Houseboat) {
  return h.job !== jobIndex(s) || s.age >= retirementAge;
}
// An unanswered question holds the callback until it can no longer be answered.
function callbackAge(s: Life, h: Houseboat) {
  const from = h.reply?.age ?? (closed(s, h) ? h.settled : undefined);
  return from === undefined ? Infinity : from + callbackAfter;
}

export function validHouseboat(s: Life) {
  const h = s.houseboat;
  if (h === undefined) return true;
  if (!h || !Number.isInteger(h.job)) return false;
  const job = h.job === jobIndex(s) ? s : s.pastJobs?.[h.job];
  const between = (n: number, from: number, to: number) =>
    Number.isInteger(n) && n >= from && n <= Math.min(to, s.age);
  if (
    !job ||
    job.track !== "law" ||
    !between(h.age, 18, retirementAge - wait - 1) ||
    typeof h.plan !== "string" ||
    !Object.hasOwn(plans, h.plan)
  )
    return false;
  if (h.settled === undefined)
    return h.reply === undefined && h.called === undefined;
  if (!between(h.settled, h.age + wait, retirementAge - 1)) return false;
  const r = h.reply;
  return (
    (r === undefined ||
      (!!r &&
        between(r.age, h.settled, retirementAge - 1) &&
        plans[h.plan].replies.some((id) => id === r.id))) &&
    (h.called === undefined || between(h.called, callbackAge(s, h), s.end))
  );
}

function reward(s: Life, { reward, gain }: Option) {
  s[reward] = clamp(s[reward] + gain);
}

function callback(h: Houseboat) {
  const line = plans[h.plan].callback;
  return h.reply ? line + " " + replies[h.reply.id].callback : line;
}

function introduction(s: Life): Choice {
  // Every result of this clinic case ends with the neighbours sharing lemons.
  const lemons = s.memories.some((m) => /^clinic:\w+:fence$/.test(m));
  return {
    title: "Seven days aboard Patience",
    text:
      "Winifred has left her houseboat, Patience, to her nephew Gil and her niece Odette. They must first spend seven days aboard together without an argument. They haven’t spoken since a game of charades nine years ago, and each has brought their own chair to your office. The will doesn’t say what counts as an argument. " +
      (lemons
        ? "You once saw two neighbours at the clinic fall out over a fence and end up sharing lemons, so you have some hope. "
        : "") +
      "A written list would be clear, but takes the most work and gives them something new to discuss. Asking about Winifred takes an afternoon and leaves nothing on paper. Handing over the keys costs you nothing and leaves the hard part to them. The estate pays your firm. If you stay in law, news reaches your journal in two years. Gains arrive then and stop at 100. You can only do this once.",
    options: {},
  };
}

export function houseboatOffer(s: Life): Choice | null {
  if (leftOut(s, "houseboat")) return null;
  if (!solicitor(s) || !canSchedule(s)) return null;
  const h = s.houseboat;
  if (h ? closed(s, h) || !h.settled || h.reply : s.age + wait >= retirementAge)
    return null;
  let choice: Choice = h
    ? {
        title: "Gil and Odette report back",
        text: plans[h.plan].news + " " + plans[h.plan].question,
        options: {},
      }
    : introduction(s);
  for (const id of h ? plans[h.plan].replies : Object.keys(plans)) {
    const { label, cost, reward, gain } = options[id];
    const amount = h ? clamp(s[reward] + gain) - s[reward] : gain;
    const unit = reward === "skill" && amount !== 1 ? "skills" : reward;
    const key = "houseboat:" + id;
    choice.options[key] =
      label +
      " · " +
      (cost ? cost + " energy" : "free") +
      " · " +
      (h ? "+" : "up to +") +
      amount +
      " " +
      unit +
      (h ? "" : " in two years");
    choice = withinEnergy(s, choice, key, cost, "“" + label + "”");
  }
  choice.options["houseboat:later"] = "Decide later · free";
  return choice;
}

export function houseboatAction(s: Life, id: string) {
  const offer = houseboatOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "houseboat:later") return true;
  const key = id.slice("houseboat:".length);
  const option = options[key];
  spendEnergy(s, option.cost);
  if (s.houseboat) {
    s.houseboat.reply = { age: s.age, id: key as keyof typeof replies };
    reward(s, option);
  } else
    s.houseboat = {
      job: jobIndex(s),
      age: s.age,
      plan: key as Houseboat["plan"],
    };
  s.log.push({ age: s.age, text: option.story });
  return true;
}

export function houseboatYear(s: Life) {
  const h = s.houseboat;
  if (!h || h.called) return;
  if (h.settled) {
    // They keep in touch even after a career change or retirement.
    if (s.age < callbackAge(s, h)) return;
    h.called = s.age;
    s.log.push({ age: s.age, text: callback(h) });
  } else if (!closed(s, h) && canSchedule(s) && s.age >= h.age + wait) {
    h.settled = s.age;
    reward(s, plans[h.plan]);
    s.log.push({ age: s.age, text: plans[h.plan].news });
  }
}

export function houseboatSummary(s: Life) {
  const h = s.houseboat;
  if (!h || closed(s, h)) return;
  if (h.called) return callback(h);
  if (h.reply) return replies[h.reply.id].story;
  if (!canSchedule(s))
    return "The houseboat file can wait until you return to law.";
  if (!h.settled)
    return (
      plans[h.plan].story +
      " Check your journal at " +
      Math.max(s.age + 1, h.age + wait) +
      "."
    );
}

export function houseboatStories(s: Life) {
  const h = s.houseboat;
  if (!h) return [];
  const lines: string[] = [plans[h.plan].story];
  if (h.settled) lines.push(plans[h.plan].news);
  else if (closed(s, h))
    lines.push("Marta took over the houseboat file after you left the firm.");
  if (h.reply) lines.push(replies[h.reply.id].story);
  if (h.called) lines.push(callback(h));
  return lines;
}
