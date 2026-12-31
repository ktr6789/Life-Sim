import { leftOut } from "./storyMix";
import type { Choice, Life } from "./life";
import {
  clamp,
  money,
  spendEnergy,
  withinEnergy,
} from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { canSchedule } from "./workload";

const training = 3;
const callbackAfter = 5;
const pride = 5;

const methods = {
  show: {
    label: "Show her each job first",
    task: "Showing her every job",
    cost: 20,
    reward: "skill",
    gain: 10,
    story:
      "You took on Marnie as an apprentice and showed her each job before she touched it. By Friday she was holding her pencil behind the same ear as you.",
    passed:
      "Marnie qualified as an electrician. Her work looked so much like yours that the examiner asked whether you had been in the room.",
    callback:
      "Marnie has an apprentice of her own now. He hums while he measures because she does. She does it because you do. None of you knows the tune.",
  },
  try: {
    label: "Let her try on the practice board",
    task: "Checking her practice board",
    cost: 10,
    reward: "mood",
    gain: 8,
    story:
      "You took on Marnie as an apprentice and gave her a practice board with no power to it. She wired it backwards, found out why and asked for another one.",
    passed:
      "Marnie qualified as an electrician. She finished the practical early and spent the spare time tightening the examiner’s wobbly chair.",
    callback:
      "Marnie runs her own firm now. She hired you for a morning to inspect her new practice board. She paid you in sandwiches and asked for a receipt.",
  },
  explain: {
    label: "Have her explain each job before she starts",
    task: "Listening to every plan",
    cost: 10,
    reward: "skill",
    gain: 6,
    story:
      "You took on Marnie as an apprentice and had her explain each job before she started. Changing one light fitting took a whole morning and two diagrams.",
    passed:
      "Marnie qualified as an electrician. The examiner asked her one question and got an eleven-minute answer.",
    callback:
      "Marnie posted back the tape measure she borrowed in her first week. She enclosed a four-page explanation.",
  },
} as const;

const replies = {
  speak: {
    label: "Stand beside Marnie while she tells the owner",
    task: "Going with her",
    cost: 10,
    fee: 0,
    reward: "mood",
    gain: 5,
    story:
      "Marnie told the owner about the seventh hole while you stood beside her. He looked up for a long time. “I did wonder,” he said.",
    passed:
      "That same week she rang a customer to own up to a scratch. It had been there since before she was born.",
  },
  blame: {
    label: "Take the blame and pay a plasterer",
    task: "",
    cost: 0,
    fee: 200,
    reward: "mood",
    gain: 3,
    story:
      "You told the owner the seventh hole was yours and paid the plasterer. Marnie carried your toolbox to the van without being asked.",
    passed:
      "She waited until everyone had cake before announcing whose hole it really was. You had kept quiet about it the whole time.",
  },
  patch: {
    label: "Tell the owner, then patch it with Marnie",
    task: "Patching the ceiling",
    cost: 20,
    fee: 0,
    reward: "skill",
    gain: 6,
    story:
      "You told the owner about the seventh hole and stayed late to patch it with Marnie. You both went home with white eyebrows.",
    passed:
      "Her ceiling patches are now so neat that the local plasterer has stopped waving.",
  },
} as const;

// The career index keeps this record tied to one trade job through promotion and rehire.
export type Apprentice = {
  job: number;
  age: number;
  method: keyof typeof methods;
  mistake?: { age: number; reply: keyof typeof replies };
  passed?: number;
  called?: number;
};

const jobIndex = (s: Life) => s.pastJobs?.length ?? 0;
// Rank decides who’s offered this. A saved one stays valid if you start again lower down.
function supervisor(job: Pick<Life, "track" | "rank">) {
  return job.track === "trade" && job.rank >= 2;
}
// Only a first career starts at the bottom rung. Later ones skip the apprenticeship.
function wasApprentice(s: Life) {
  return (s.pastJobs?.[0] ?? s).track === "trade";
}

export function validApprentice(s: Life) {
  const a = s.apprentice;
  if (a === undefined) return true;
  if (!a || !Number.isInteger(a.job)) return false;
  const job = a.job === jobIndex(s) ? s : s.pastJobs?.[a.job];
  const between = (n: number, from: number, to: number) =>
    Number.isInteger(n) && n >= from && n <= Math.min(to, s.age);
  if (
    !job ||
    job.track !== "trade" ||
    !between(a.age, 18, retirementAge - training - 1) ||
    typeof a.method !== "string" ||
    !Object.hasOwn(methods, a.method)
  )
    return false;
  const m = a.mistake;
  if (m === undefined) return a.passed === undefined && a.called === undefined;
  if (
    !m ||
    !between(m.age, a.age + 1, retirementAge - 2) ||
    typeof m.reply !== "string" ||
    !Object.hasOwn(replies, m.reply)
  )
    return false;
  if (a.passed === undefined) return a.called === undefined;
  return (
    between(
      a.passed,
      Math.max(a.age + training, m.age + 1),
      retirementAge - 1,
    ) &&
    (a.called === undefined ||
      between(a.called, a.passed + callbackAfter, s.end))
  );
}

function qualified(a: Apprentice) {
  return methods[a.method].passed + " " + replies[a.mistake!.reply].passed;
}

export function apprenticeStories(s: Life) {
  const a = s.apprentice;
  if (!a) return [];
  const lines: string[] = [methods[a.method].story];
  if (a.mistake) lines.push(replies[a.mistake.reply].story);
  if (a.passed) lines.push(qualified(a));
  else if (a.job !== jobIndex(s) || s.age >= retirementAge)
    lines.push("Beth finished Marnie’s training after you left the trade.");
  if (a.called) lines.push(methods[a.method].callback);
  return lines;
}

export function apprenticeSummary(s: Life) {
  const a = s.apprentice;
  if (!a || a.job !== jobIndex(s) || s.age >= retirementAge) return;
  if (a.called) return methods[a.method].callback;
  if (a.passed) return qualified(a);
  if (!canSchedule(s))
    return "Beth is teaching Marnie until you return to the trade.";
  if (!a.mistake)
    return s.age === a.age
      ? "You’re teaching Marnie. Look in Work after your next birthday."
      : undefined;
  const due = Math.max(a.age + training, s.age + 1);
  if (due < retirementAge)
    return (
      "Marnie is studying for her final exam. Check your journal at " +
      due +
      "."
    );
}

function introduction(s: Life): Choice {
  return {
    title: "Take on an apprentice",
    text:
      "Denis has hired Marnie, who is nineteen and has labelled her own lunchbox “lunchbox”. He wants you to teach her. " +
      (wasApprentice(s)
        ? "You were an apprentice once. You remember proudly labelling every switch in a house “switch”. "
        : "You came to the trade from another job. You remember being the oldest beginner in the room. ") +
      "Every job still starts with the power off and a test to prove it. You check all her work before it goes live. The rest is up to you. If you show her, she’ll copy everything, including habits you haven’t noticed. If she tries things on a practice board, she’ll gain confidence and make more mess. If she explains each job, she’ll learn why it works, slowly and out loud. She should qualify in about three years if you stay in the trade. Seeing that gives up to +" +
      pride +
      " mood. You can only do this once.",
    options: {},
  };
}

export function apprenticeOffer(s: Life): Choice | null {
  if (leftOut(s, "apprentice")) return null;
  if (!supervisor(s) || !canSchedule(s)) return null;
  const a = s.apprentice;
  if (
    a
      ? a.job !== jobIndex(s) ||
        a.mistake ||
        a.age >= s.age ||
        s.age + 1 >= retirementAge
      : s.age + training >= retirementAge
  )
    return null;
  let choice: Choice = a
    ? {
        title: "Marnie and the seventh hole",
        text: "The plan for a dining room shows six ceiling lights. Marnie measured from the wrong wall, and now there are seven holes. The extra one is directly above the piano. The power is off and nothing is wired yet, so only the ceiling is hurt. Marnie has gone very quiet. If she tells the owner, it’ll be an awkward few minutes and she’ll know she can do it. If you take the blame, she keeps her nerve and you pay for the repair. If you patch it together, you lose an evening and she learns to fix a ceiling.",
        options: {},
      }
    : introduction(s);
  const add = (
    id: string,
    option: {
      label: string;
      task: string;
      cost: number;
      fee?: number;
      reward: "skill" | "mood";
      gain: number;
    },
  ) => {
    const { label, task, cost, fee, reward, gain } = option;
    const key = "apprentice:" + id;
    if (fee && s.cash < fee) {
      choice.text += ` The plasterer costs ${money(fee)}, which is more than you have in savings.`;
      return;
    }
    const amount = clamp(s[reward] + gain) - s[reward];
    choice.options[key] =
      label +
      " · " +
      (fee ? money(fee) : cost + " energy") +
      " · +" +
      amount +
      " " +
      (reward === "skill" && amount !== 1 ? "skills" : reward);
    choice = withinEnergy(s, choice, key, cost, task);
  };
  for (const [id, option] of Object.entries(a ? replies : methods))
    add(id, option);
  choice.options["apprentice:later"] = "Decide later · free";
  return choice;
}

export function apprenticeAction(s: Life, id: string) {
  const offer = apprenticeOffer(s);
  if (!offer || !Object.hasOwn(offer.options, id)) return false;
  if (id === "apprentice:later") return true;
  const key = id.slice("apprentice:".length);
  let option;
  if (s.apprentice) {
    const reply = key as keyof typeof replies;
    option = replies[reply];
    s.apprentice.mistake = { age: s.age, reply };
    s.cash -= option.fee;
  } else {
    const method = key as Apprentice["method"];
    option = methods[method];
    s.apprentice = { job: jobIndex(s), age: s.age, method };
  }
  spendEnergy(s, option.cost);
  s[option.reward] = clamp(s[option.reward] + option.gain);
  s.log.push({ age: s.age, text: option.story });
  return true;
}

export function apprenticeYear(s: Life) {
  const a = s.apprentice;
  if (!a?.mistake) return;
  if (a.passed) {
    // Marnie keeps in touch even after a career change or retirement.
    if (a.called || s.age < a.passed + callbackAfter) return;
    a.called = s.age;
    s.log.push({ age: s.age, text: methods[a.method].callback });
  } else if (
    a.job === jobIndex(s) &&
    canSchedule(s) &&
    s.age >= a.age + training &&
    s.age > a.mistake.age
  ) {
    a.passed = s.age;
    s.mood = clamp(s.mood + pride);
    s.log.push({ age: s.age, text: qualified(a) });
  }
}
