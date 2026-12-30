import type { Choice, Life } from "../life";
import { children } from "../relationships/parenting";
import { siblingInfo } from "../relationships/siblings";
import { clamp, familyParents, money } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import { arrest } from "./law";
import { shadow, wrongKinds, type Wrong } from "./shadow";
import { begin, note, shift } from "./state";

// Each kind is part of about a third of lives and waits for its own year.
// No kind falls to seed 42, the starter life, which the browser tests play from birth.
const odds = 0.32;
const yearly = 0.035;
const gap = 4;
const most = 2;
const moving = 3000;
const silence = 6000;

type Kind = Wrong["kind"];
const people = [
  "Craig Dunmore",
  "Shay Pollard",
  "Vince Harrow",
  "Kelly Stroud",
  "Nico Brandt",
  "Tam Fields",
  "Jude Carrick",
];
const culprit = (s: Life, kind: Kind) =>
  people[(s.seed + wrongKinds.indexOf(kind) * 3) % people.length];
const crewed = (s: Life) => (s.crime?.rank ?? 0) > 0;
const latest = (s: Life) =>
  s.shadow?.wrongs.find((w) => w.stage !== "done" && w.due <= s.age);

// Someone you'd drop everything for.
function closest(s: Life) {
  const list = [
    ...(s.dating ? [s.people.peer.name] : []),
    // Nobody follows an eighty-year-old out of a bar.
    ...familyParents(s)
      .filter((id) => s.age < 35 && s.people[id].lostAt > s.age + 1)
      .map((id) => s.people[id].name),
    ...children(s)
      .filter((k) => k.age >= 18)
      .map((k) => k.name),
    s.people.friend.name,
  ];
  const sibling = siblingInfo(s);
  if (sibling && sibling.age >= 18) list.push(sibling.name);
  return list[Math.floor(yearRoll(s, "wrong:close") * list.length)];
}
const taken = (s: Life, kind: Kind) =>
  kind === "burgled"
    ? Math.min(4000, Math.floor(Math.max(0, s.cash) / 1000) * 100)
    : kind === "scammed"
      ? Math.min(30000, Math.floor(Math.max(0, s.cash) / 500) * 100)
      : kind === "mugged"
        ? Math.min(200, Math.max(0, s.cash))
        : 0;

const report = (chance: number) => `about ${chance}% chance of an arrest`;
const arrestOdds: Record<Kind, number> = {
  burgled: 40,
  mugged: 45,
  scammed: 35,
  stalked: 60,
  hurt: 65,
  witness: 80,
};
const even = "45% it works · 25% you’re charged";
function opening(s: Life, w: Wrong, loss: number): Choice {
  const police = report(arrestOdds[w.kind]);
  const lost = loss ? ` ${money(loss)} is gone.` : "";
  const revenge = (label: string) => ({
    "crime:vic:revenge": `${label} · ${even}`,
    ...(crewed(s)
      ? { "crime:vic:crew": "Send the crew round · more police interest" }
      : {}),
  });
  switch (w.kind) {
    case "burgled":
      return {
        title: "The back door is open",
        text: `Every drawer is on the floor and somebody has eaten your leftovers.${lost} They took the box with your letters in it as well.`,
        options: {
          "crime:vic:report": `Call the police · ${police}${loss ? ` · insurance pays ${money(Math.round(loss / 2))}` : ""}`,
          "crime:vic:quiet": "Change the locks and say nothing",
          ...revenge("Ask around and find them yourself"),
        },
      };
    case "mugged":
      return {
        title: "Under the railway bridge",
        text: `Someone your height wanted your phone and your wallet, and hit you after you’d handed them over.${lost} You’d know that jacket again.`,
        options: {
          "crime:vic:report": `Go to the police · ${police}`,
          "crime:vic:quiet": "Tell people you fell",
          ...revenge("Go back and look for the jacket"),
        },
      };
    case "scammed":
      return {
        title: "The bank’s fraud team",
        text: `They knew your address and your last three payments. They were kind about it. You moved ${money(loss)} to a safe account that didn’t belong to any bank.`,
        options: {
          "crime:vic:report": `Report it · ${police}`,
          "crime:vic:quiet": "Tell nobody how stupid you feel",
          ...revenge("Trace the number and pay a visit"),
        },
      };
    case "stalked":
      return {
        title: "Same coat, same corner",
        text: `${w.who} served you once in a shop. Since then there have been letters, then a photo of your front door. This morning they were sitting in the café by your bus stop.`,
        options: {
          "crime:vic:report": `Keep a log and go to the police · ${police}`,
          ...(s.cash >= moving
            ? {
                "crime:vic:hide": `Change your number and your routine · ${money(moving)} · 70% chance it stops`,
              }
            : {}),
          "crime:vic:quiet": "Ignore it and hope",
          ...revenge("Confront them"),
        },
      };
    case "hurt":
      return {
        title: `${w.close} is in hospital`,
        text: `${w.who} followed ${w.close} out of a bar over a spilled drink. There’s a plate in ${w.close}’s jaw. They write on a pad that they don’t want any trouble.`,
        options: {
          "crime:vic:report": `Help ${w.close} make a statement · ${police}`,
          "crime:vic:quiet": "Do what they asked and leave it",
          ...revenge(`Go and find ${w.who}`),
        },
      };
    case "witness":
      return {
        title: "What you saw from the bus stop",
        text: `${w.who} drove into a cyclist, stopped, looked, and drove off. The cyclist is alive. The road was empty apart from you.`,
        options: {
          "crime:vic:report": `Give a statement · ${police}`,
          "crime:vic:quiet": "Get on your bus",
          "crime:vic:sell": `Ask ${w.who} what your silence is worth · ${money(silence)}`,
        },
      };
  }
}

function fresh(s: Life): Choice | null {
  const past = s.shadow?.wrongs ?? [];
  if (
    s.age < 18 ||
    // Ministers have drivers, guards and somebody to open the post.
    (s.politics?.role ?? 0) >= 2 ||
    past.length >= most ||
    past.some((w) => w.stage !== "done" && w.stage !== "freed") ||
    past.some((w) => s.age - w.age < gap)
  )
    return null;
  const kind = wrongKinds.find(
    (k) =>
      !past.some((w) => w.kind === k) &&
      !(k === "scammed" && s.cash < 5000) &&
      !(k === "hurt" && s.age >= 65) &&
      roll(s.seed, "wrong done:" + k) < odds &&
      yearRoll(s, "wrong:" + k) < yearly,
  );
  if (!kind) return null;
  const loss = taken(s, kind);
  s.cash -= loss;
  if (kind === "mugged") s.fitness = clamp(s.fitness - 8);
  s.mood = clamp(s.mood - (kind === "witness" ? 4 : 10));
  // Until you answer, it's a thing that happened and nobody was told.
  const w: Wrong = {
    kind,
    age: s.age,
    who: culprit(s, kind),
    ...(kind === "hurt" ? { close: closest(s) } : {}),
    ...(loss ? { loss } : {}),
    stage: "quiet",
    due: s.age + 2,
  };
  shadow(s).wrongs.push(w);
  return opening(s, w, loss);
}

const trialOdds = (w: Wrong) =>
  w.kind === "witness" || w.kind === "hurt" ? 65 : 60;
function trial(s: Life, w: Wrong): Choice {
  const { who } = w;
  const threat = roll(s.seed, "threat:" + w.kind) < 0.5;
  const chance = trialOdds(w);
  return threat
    ? {
        title: "A message under the wiper",
        text: `The police charged ${who} and the trial is next month. The note on your car has your address on it, and the name of the street where you buy your bread.`,
        options: {
          "crime:vic:testify": `Give evidence anyway · ${chance}% chance of conviction · 30% they come for you`,
          ...(s.cash >= moving
            ? {
                "crime:vic:safe": `Stay somewhere else, then give evidence · ${money(moving)} · ${chance}%`,
              }
            : {}),
          "crime:vic:drop": "Withdraw your statement",
        },
      }
    : {
        title: "Court four, ten o’clock",
        text: `The police charged ${who}. The prosecutor says it comes down to you. You’d have to say it all again with ${who} looking at you.`,
        options: {
          "crime:vic:testify": `Give evidence · ${chance}% chance of conviction`,
          "crime:vic:drop": "Withdraw your statement",
        },
      };
}
const close = (w: Wrong, result: Wrong["result"]) => {
  w.stage = "done";
  w.result = result;
};
function followUp(s: Life, w: Wrong): Choice | null {
  const { who } = w;
  const n = yearRoll(s, "wrong:next") * 100;
  switch (w.stage) {
    case "police":
      if (n < arrestOdds[w.kind]) {
        w.stage = "trial";
        return trial(s, w);
      }
      close(w, "unsolved");
      s.mood = clamp(s.mood - 4);
      note(
        s,
        "The police closed your case with a two-line email. It thanked you for your patience.",
      );
      return null;
    case "trial":
      return trial(s, w);
    case "quiet":
      if (n >= 60) {
        close(w, "silent");
        note(
          s,
          w.kind === "stalked"
            ? "The letters stopped in spring. You never found out why, and you still take the other bus."
            : "You’ve stopped thinking about it every day. You still check the door twice.",
        );
        return null;
      }
      return {
        title: "It wasn’t only you",
        text: `The paper says ${who} did the same to a nineteen-year-old called Ines, and it was worse. You’re sure it’s the same person. The police want anyone who knows anything.`,
        options: {
          "crime:vic:speak": `Tell them what you know · ${trialOdds(w)}% chance of conviction`,
          "crime:vic:never": "Close the paper",
        },
      };
    case "revenge":
      if (n >= 45) {
        close(w, "revenge");
        note(
          s,
          `You passed ${who} in the street. They crossed over. You felt less than you’d expected to.`,
        );
        return null;
      }
      return {
        title: `${who} has friends`,
        text: `Your windows went in at two in the morning. There’s a brick on the carpet with nothing written on it. ${who} knows it was you.`,
        options: {
          ...(s.cash >= 2000
            ? { "crime:vic:sorry": "Pay to end it · $2,000" }
            : {}),
          "crime:vic:call": "Go to the police and admit your part",
          "crime:vic:wait":
            "Sit up with the lights off · 50% chance they return",
        },
      };
    case "freed":
      return {
        title: "A forwarded letter",
        text: `${who} is out. There’s a letter, forwarded by a mediator so nobody has your address. It’s four pages, handwritten. The mediator says you owe nobody an answer.`,
        options: {
          "crime:vic:meet": "Meet them once",
          "crime:vic:read": "Read it and write nothing back",
          "crime:vic:burn": "Burn it unopened",
        },
      };
    case "sold":
      return {
        title: "The envelope was a record",
        text: `${who} kept a note of what they paid you. The police have it now. They’d like to know what the ${money(silence)} was for.`,
        options: {
          "crime:vic:admit": `Admit it and give evidence · pay back ${money(silence)}`,
          "crime:vic:deny": "Say it was for a second-hand bike · 50% chance",
        },
      };
    default:
      return null;
  }
}
export function wrongBirthday(s: Life): Choice | null {
  const w = latest(s);
  return w ? followUp(s, w) : fresh(s);
}

function verdict(s: Life, w: Wrong) {
  if (yearRoll(s, "wrong:verdict") * 100 < trialOdds(w)) {
    w.result = "guilty";
    w.stage = "freed";
    w.due = s.age + 8;
    s.mood = clamp(s.mood + 10);
    note(
      s,
      `Guilty. ${w.who} looked at the floor. You’d planned to feel something bigger, and you ate a sandwich on the court steps.`,
    );
  } else {
    close(w, "acquitted");
    s.mood = clamp(s.mood - 12);
    note(
      s,
      `Not guilty. ${w.who} hugged their lawyer. You had to share a lift down with them.`,
    );
  }
}
export function wrongAction(s: Life, id: string): boolean {
  const w = s.shadow?.wrongs.find(
    (x) => x.stage !== "done" && (x.due <= s.age || x.age === s.age),
  );
  if (!w) return false;
  const { who } = w;
  switch (id) {
    case "report": {
      w.stage = "police";
      w.due = s.age + 1;
      if (w.kind === "burgled") s.cash += Math.round((w.loss ?? 0) / 2);
      note(
        s,
        w.kind === "stalked"
          ? "You wrote down every date and time. It came to eleven pages. The officer read all of them."
          : w.kind === "hurt"
            ? `You held the pad while ${w.close} wrote it all down.`
            : "You gave a statement in a room with a broken blind. They gave you a number to quote.",
      );
      return true;
    }
    case "quiet":
      w.stage = "quiet";
      w.due = s.age + 2;
      note(
        s,
        w.kind === "witness"
          ? "You got on your bus and looked at your shoes for eleven stops."
          : "You didn’t tell anyone who could do something about it.",
      );
      return true;
    case "hide":
      if (s.cash < moving) return false;
      s.cash -= moving;
      if (yearRoll(s, "wrong:hide") < 0.7) {
        close(w, "silent");
        note(
          s,
          "You changed your number, your gym and your way home. The letters stopped.",
        );
      } else {
        w.stage = "quiet";
        w.due = s.age + 1;
        s.mood = clamp(s.mood - 8);
        note(
          s,
          "The first letter to your new number was a text. It said “Hi.”",
        );
      }
      return true;
    case "sell":
      s.cash += silence;
      w.stage = "sold";
      w.due = s.age + 3;
      note(
        s,
        `${who} paid ${money(silence)} in a supermarket car park. They asked how much you’d seen. You said enough.`,
      );
      return true;
    case "crew":
      if (!crewed(s)) return false;
      close(w, "revenge");
      shift(s.crime!, { heat: 8, respect: 3 });
      note(
        s,
        `Two of the crew went to see ${who}. They came back with an apology and somebody else’s watch.`,
      );
      return true;
    case "revenge": {
      const n = yearRoll(s, "wrong:revenge") * 100;
      if (n < 45) {
        w.stage = "revenge";
        w.due = s.age + 1;
        s.mood = clamp(s.mood + 6);
        note(
          s,
          `You found ${who} outside a betting shop. You said what you’d come to say, and then you did what you’d come to do.`,
        );
      } else if (n < 75) {
        close(w, "revenge");
        s.fitness = clamp(s.fitness - 20);
        s.mood = clamp(s.mood - 8);
        note(
          s,
          `You found ${who}, and three of ${who}’s cousins. You lost two teeth and an argument.`,
        );
      } else {
        close(w, "revenge");
        begin(s);
        note(
          s,
          `You found ${who}. Someone filmed it. On the video, you’re the one who starts it.`,
        );
        arrest(s, "assault", 65);
      }
      return true;
    }
    case "testify":
    case "safe":
      if (id === "safe") {
        if (s.cash < moving) return false;
        s.cash -= moving;
        note(
          s,
          "You spent the month in a rented room with a plastic palm tree.",
        );
      } else if (
        roll(s.seed, "threat:" + w.kind) < 0.5 &&
        yearRoll(s, "wrong:hit") < 0.3
      ) {
        s.fitness = clamp(s.fitness - 15);
        note(
          s,
          "They were waiting by your car the night before. You gave evidence with your arm in a sling.",
        );
      }
      verdict(s, w);
      return true;
    case "speak":
      note(
        s,
        "You told them everything, later than you should have. The officer wrote the date down without comment.",
      );
      verdict(s, w);
      return true;
    case "drop":
      close(w, "silent");
      s.mood = clamp(s.mood - 8);
      note(
        s,
        `You withdrew your statement. ${who} was home for the weekend. The prosecutor said they understood.`,
      );
      return true;
    case "never":
      close(w, "silent");
      s.mood = clamp(s.mood - 6);
      note(s, "You closed the paper. You can still remember the name.");
      return true;
    case "sorry":
      if (s.cash < 2000) return false;
      s.cash -= 2000;
      close(w, "revenge");
      note(
        s,
        `You paid ${who} $2,000 through someone called Uncle. The glazier cost extra.`,
      );
      return true;
    case "call":
      close(w, "revenge");
      s.mood = clamp(s.mood - 5);
      note(
        s,
        "You told the police all of it, including your part. They gave you a warning and gave them one too. It ended there.",
      );
      return true;
    case "wait":
      close(w, "revenge");
      if (yearRoll(s, "wrong:wait") < 0.5) {
        s.fitness = clamp(s.fitness - 18);
        note(
          s,
          "They came back on the third night. You were awake, and it didn’t help.",
        );
      } else
        note(
          s,
          "You sat up for six nights. Nobody came. You learned what time the foxes go home.",
        );
      return true;
    case "meet":
      close(w, "guilty");
      s.mood = clamp(s.mood + 5);
      note(
        s,
        `You met ${who} in a room with a box of tissues and a clock. They’d gone grey. They asked nothing from you, and that helped.`,
      );
      return true;
    case "read":
    case "burn":
      close(w, "guilty");
      note(
        s,
        id === "read"
          ? "You read all four pages. You kept the last one, where the handwriting falls apart."
          : "You burned the letter in the sink and opened a window.",
      );
      return true;
    case "admit":
      s.cash -= silence;
      note(s, "You handed back the money. Nobody shook your hand.");
      verdict(s, w);
      return true;
    case "deny":
      if (yearRoll(s, "wrong:deny") < 0.5) {
        close(w, "sold");
        note(
          s,
          "You described the bike in some detail. They thanked you and closed the folder.",
        );
        return true;
      }
      close(w, "sold");
      s.cash -= 2 * silence;
      s.mood = clamp(s.mood - 12);
      note(
        s,
        `They asked what colour the bike was, and ${who} had said a different one. The court fined you ${money(2 * silence)}.`,
      );
      return true;
  }
  return false;
}

export function wrongStories(s: Life) {
  return (s.shadow?.wrongs ?? []).map((w) => {
    const what = {
      burgled: `At ${w.age} your home was burgled.`,
      mugged: `At ${w.age} you were mugged under a railway bridge.`,
      scammed: `At ${w.age} a kind voice on the phone emptied one of your accounts.`,
      stalked: `At ${w.age} someone followed you for months.`,
      hurt: `At ${w.age} you sat beside ${w.close} in hospital.`,
      witness: `At ${w.age} you saw a hit and run.`,
    }[w.kind];
    const end = {
      guilty: `You gave evidence and ${w.who} went to prison.`,
      acquitted: `You gave evidence and ${w.who} walked free.`,
      unsolved: "Nobody was ever charged.",
      silent: "You kept what you knew to yourself.",
      revenge: "You settled it yourself.",
      sold: "You took money to forget it.",
    };
    return w.result ? `${what} ${end[w.result]}` : what;
  });
}
