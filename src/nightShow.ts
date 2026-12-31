import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import { clamp, spendEnergy, withinEnergy } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

type Option = {
  label: string;
  task: string;
  cost: number;
  reward: "mood" | "skill";
  gain: number;
  story: string;
};

const wait = 2;
const callbackAfter = 5;

const shows = {
  manuals: {
    label: "Read instruction manuals aloud, slowly",
    task: "",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You read a tumble dryer manual aloud at two in the morning. Ines rang to ask you not to give away the ending.",
    news: "The barrier at Ines’s car park jammed at three in the morning. She fixed it from memory, because you had once read out the manual. She says she did it in your voice.",
    enclosed:
      "She enclosed the last page of the tumble dryer manual, in case you never got that far.",
  },
  lost: {
    label: "Read out the station’s lost property",
    task: "Sorting the lost property",
    cost: 10,
    reward: "mood",
    gain: 8,
    story:
      "You read out the station’s lost property at two in the morning. Nobody claimed the single brown glove. Ines promised to keep an eye out for the hand.",
    news: "Ines rang your lost property hour to hand in a green hatchback. It had been on level three of her car park for nine years. The owner rang four minutes later. He had been looking on level two.",
    enclosed: "She enclosed a brown glove. It’s the other one.",
  },
  questions: {
    label: "Answer one small question properly each week",
    task: "Looking up the answers",
    cost: 20,
    reward: "skill",
    gain: 10,
    story:
      "You spent your first night show explaining why bread goes hard and biscuits go soft. Ines rang with a follow-up question. Then she rang with another.",
    news: "You found out why the lift in Ines’s car park has a button for a floor nobody uses. A café was meant to open up there and never did. Ines took her sandwiches up to look. It has the best view in town.",
    enclosed:
      "She ended with one small question. She’d like to know whether you’re sleeping better.",
  },
} as const;

const replies = {
  evening: {
    label: "Move the show to Sunday evenings",
    task: "Planning for a bigger audience",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "Your show moved to Sundays at six in the evening. Ines set an alarm for the first one and rang in to say good morning.",
    callback:
      "Ines wrote to say she has stopped working nights. She played a recording of your Sunday show in daylight, without an alarm. She says you sound taller.",
  },
  stay: {
    label: "Stay at two in the morning",
    task: "",
    cost: 0,
    reward: "mood",
    gain: 4,
    story:
      "You turned down Sunday evenings and stayed at two in the morning. Ines said “good” and gave you a full weather report from the car park roof.",
    callback:
      "A letter came from Ines, who has left the car park. She still wakes at two on Wednesdays. She makes tea and tells the radio about the weather.",
  },
  share: {
    label: "Move, and teach Ines to present the night hour",
    task: "Teaching Ines to present",
    cost: 20,
    reward: "mood",
    gain: 8,
    story:
      "You moved to Sunday evenings and taught Ines to present the night hour from her booth. On her first night a driver leaned in for change and stayed for the whole show.",
    callback:
      "Ines sent you a photo of her booth. It has a red light that says “On air” and a second chair for drivers who stay.",
  },
} as const;

const missed =
  "Ines wrote to say the recording of rain is back on at two in the morning. She has told the station it isn’t as good as you.";

// The career index keeps this record tied to one radio job through promotion and rehire.
export type NightShow = {
  job: number;
  age: number;
  show: keyof typeof shows;
  news?: number;
  reply?: { age: number; slot: keyof typeof replies };
  called?: number;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function producer(job: Pick<Life, "track" | "rank">) {
  return job.track === "radio" && job.rank >= 1;
}
function leftRadio(s: Life, n: NightShow) {
  return n.job !== jobIndex(s) || s.age >= retirementAge;
}

export function validNightShow(s: Life) {
  const n = s.nightShow;
  if (n === undefined) return true;
  if (!n || !Number.isInteger(n.job)) return false;
  const job = n.job === jobIndex(s) ? s : s.pastJobs?.[n.job];
  const between = (age: number, from: number, to: number) =>
    Number.isInteger(age) && age >= from && age <= Math.min(to, s.age);
  if (
    !job ||
    job.track !== "radio" ||
    !between(n.age, 18, retirementAge - wait - 1) ||
    typeof n.show !== "string" ||
    !Object.hasOwn(shows, n.show)
  )
    return false;
  if (n.news === undefined)
    return n.reply === undefined && n.called === undefined;
  if (!between(n.news, n.age + wait, retirementAge - 1)) return false;
  const r = n.reply;
  if (
    r !== undefined &&
    (!r ||
      !between(r.age, n.news, retirementAge - 1) ||
      typeof r.slot !== "string" ||
      !Object.hasOwn(replies, r.slot))
  )
    return false;
  return (
    n.called === undefined ||
    ((!!r || leftRadio(s, n)) &&
      between(n.called, (r?.age ?? n.news) + callbackAfter, s.end))
  );
}

function letter(n: NightShow) {
  return (
    (n.reply ? replies[n.reply.slot].callback : missed) +
    " " +
    shows[n.show].enclosed
  );
}

export function nightShowOffer(s: Life): Choice | null {
  if (leftOut(s, "nightShow")) return null;
  if (!producer(s) || !canSchedule(s)) return null;
  const n = s.nightShow;
  if (
    n
      ? n.job !== jobIndex(s) || !n.news || n.reply
      : s.age + wait >= retirementAge
  )
    return null;
  let choice: Choice = n
    ? {
        title: "A better hour",
        text: "The station manager has a new baby, so he has finally heard your show at two in the morning. He’s offering you Sundays at six in the evening. More people would hear it. Ines wouldn’t, because she sleeps until eight. If you stay, nothing changes, which is what Ines likes about it. If you teach her to present, you both get an hour and you do the most work. Your pay stays the same.",
        options: {},
      }
    : {
        title: "The two o’clock slot",
        text: "Nobody wants the hour after two on Wednesday mornings, so the station plays a recording of rain. Last week it stopped halfway and one person rang. Ines minds a car park overnight, and she wanted to know if the rain was all right. You can have the slot once. It pays nothing extra. The manuals are already in a drawer. Lost property needs sorting and brings in more calls. Small questions take the most work and teach you the most. If you stay in radio, you’ll hear how it went in two years. Gains arrive then and stop at 100.",
        options: {},
      };
  const list: Record<string, Option> = n ? replies : shows;
  for (const [id, { label, task, cost, reward, gain }] of Object.entries(
    list,
  )) {
    const amount = n ? clamp(s[reward] + gain) - s[reward] : gain;
    const key = "night:" + id;
    choice.options[key] =
      label +
      " · " +
      (cost ? cost + " energy" : "free") +
      " · " +
      (n ? "+" : "up to +") +
      amount +
      " " +
      (reward === "skill" && amount !== 1 ? "skills" : reward) +
      (n ? "" : " in two years");
    choice = withinEnergy(s, choice, key, cost, task);
  }
  choice.options["night:later"] = "Decide later · free";
  return choice;
}

export function nightShowAction(s: Life, id: string) {
  const offer = nightShowOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "night:later") return true;
  const key = id.slice("night:".length);
  let option: Option;
  if (s.nightShow) {
    const slot = key as keyof typeof replies;
    option = replies[slot];
    s.nightShow.reply = { age: s.age, slot };
    s[option.reward] = clamp(s[option.reward] + option.gain);
  } else {
    const show = key as NightShow["show"];
    option = shows[show];
    s.nightShow = { job: jobIndex(s), age: s.age, show };
  }
  spendEnergy(s, option.cost);
  s.log.push({ age: s.age, text: option.story });
  return true;
}

export function nightShowYear(s: Life) {
  const n = s.nightShow;
  if (!n || n.called) return;
  if (!n.news) {
    if (leftRadio(s, n) || !canSchedule(s) || s.age < n.age + wait) return;
    const { reward, gain, news } = shows[n.show];
    n.news = s.age;
    s[reward] = clamp(s[reward] + gain);
    s.log.push({ age: s.age, text: news });
    return;
  }
  // Ines writes whatever you do now. An open offer waits while you still work in radio.
  if (!n.reply && !leftRadio(s, n)) return;
  if (s.age < (n.reply?.age ?? n.news) + callbackAfter) return;
  n.called = s.age;
  s.log.push({ age: s.age, text: letter(n) });
}

export function nightShowSummary(s: Life) {
  const n = s.nightShow;
  if (!n || leftRadio(s, n)) return;
  if (n.called) return letter(n);
  if (n.reply) return replies[n.reply.slot].story;
  if (!canSchedule(s))
    return "The two o’clock slot has gone back to rain until you return to radio.";
  if (!n.news)
    return (
      shows[n.show].story +
      " Check your journal at " +
      Math.max(s.age + 1, n.age + wait) +
      "."
    );
}

export function nightShowStories(s: Life) {
  const n = s.nightShow;
  if (!n) return [];
  const { story, news } = shows[n.show];
  const lines: string[] = [story];
  if (n.news) lines.push(news);
  else if (leftRadio(s, n))
    lines.push("The two o’clock slot went back to rain after you left radio.");
  if (n.reply) lines.push(replies[n.reply.slot].story);
  if (n.called) lines.push(letter(n));
  return lines;
}
