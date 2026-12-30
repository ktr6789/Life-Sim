import type { Choice, Life } from "../life";
import { away, recentRecord } from "../crime/state";
import { serving as inOffice } from "../politics/state";
import { clamp, familyParents } from "../relationships/shared";
import {
  branches,
  cast,
  chance,
  cheer,
  deed,
  enlist,
  first,
  isBranch,
  leave,
  note,
  payLine,
  serving,
  shift,
  takeRank,
  type Branch,
} from "./state";

export const back = { "svc:back": "Back to life" };

const convicted = (s: Life) =>
  !!s.crime?.record.length ||
  ["order", "sentence", "contact", "routine", "released"].includes(
    s.incident?.stage ?? "",
  );
// Things nobody has proved. A careful check might still find them.
export const hiddenPast = (s: Life) =>
  !!s.crime && (s.crime.jobs >= 2 || s.crime.open.length > 0);

export function barred(s: Life, b: Branch): string | null {
  const need = branches[b];
  const stints = s.service?.past.filter((p) => p.branch === b) ?? [];
  if (s.age > need.oldest) return `They take people up to ${need.oldest}.`;
  if (stints.some((p) => p.how === "dismissed" || p.how === "convicted"))
    return "They still have your file.";
  if (stints.some((p) => p.how === "injured"))
    return "The medical from last time still counts.";
  if (stints.some((p) => p.how === "pension"))
    return "You’ve drawn your pension.";
  if (stints.filter((p) => p.how === "failed").length > 1)
    return "Two tries is the limit.";
  if (convicted(s) && b === "police") return "They don’t take convictions.";
  if (recentRecord(s) || (convicted(s) && !s.crime?.record.length))
    return "Your conviction is too recent.";
  if (s.fitness < need.fitness)
    return `You need ${need.fitness} fitness and have ${s.fitness}.`;
  if (s.skill < need.skill)
    return `You need ${need.skill} work skill and have ${s.skill}.`;
  return null;
}
function entryOdds(s: Life, b: Branch, declared = false) {
  const veteran = s.service?.past.some((p) =>
    ["resigned", "pension"].includes(p.how),
  );
  return Math.min(
    90,
    Math.max(
      15,
      Math.round(
        50 +
          (s.fitness - branches[b].fitness) * 0.8 +
          s.skill * 0.25 +
          (veteran ? 15 : 0) -
          (declared ? 25 : 0),
      ),
    ),
  );
}
export function canEnlist(s: Life) {
  return (
    s.age >= 18 &&
    s.age <= 50 &&
    !!s.track &&
    !serving(s) &&
    !away(s) &&
    !inOffice(s) &&
    !s.dropout &&
    !s.crime?.case &&
    (Object.keys(branches) as Branch[]).some((b) => s.age <= branches[b].oldest)
  );
}
export function recruiting(s: Life): Choice {
  const options: Record<string, string> = {};
  const closed: string[] = [];
  const tired = s.energy < 20;
  const used = s.used.includes("svc:apply") || s.used.includes("careerChange");
  for (const b of Object.keys(branches) as Branch[]) {
    const reason = barred(s, b);
    if (reason) closed.push(`${branches[b].join}: ${reason}`);
    else if (!tired && !used)
      options["svc:join:" + b] =
        `${branches[b].join} · ${entryOdds(s, b)}% chance`;
  }
  return {
    title: "A uniform",
    text:
      "Selection means a run, a form and an interview. If they take you, you leave your job for a year of training on low pay, and you can fail it. " +
      (used
        ? "You can apply again next year. "
        : tired
          ? "Applying takes 20 energy. "
          : "Applying takes 20 energy, once a year. ") +
      closed.join(" "),
    options: { ...options, ...back },
  };
}
function vetting(s: Life, b: Branch): Choice {
  return {
    title: "Question fourteen",
    text: "“Have you ever committed an offence that the police don’t know about?” There’s a box for yes, a box for no and four lines for details.",
    options: {
      [`svc:apply:${b}:open`]: `Tick yes and explain · ${entryOdds(s, b, true)}% chance`,
      [`svc:apply:${b}:hide`]: `Tick no · ${entryOdds(s, b)}% chance, and it stays a lie`,
      ...back,
    },
  };
}
export function join(s: Life, id: string) {
  const [, verb, b, way] = id.split(":");
  if (
    !isBranch(b) ||
    !canEnlist(s) ||
    barred(s, b) ||
    s.energy < 20 ||
    s.used.includes("svc:apply") ||
    s.used.includes("careerChange")
  )
    return false;
  if (verb === "join" && hiddenPast(s)) {
    s.choice = vetting(s, b);
    return true;
  }
  const odds = entryOdds(s, b, way === "open");
  s.energy -= 20;
  s.used.push("svc:apply");
  if (chance(s, "entry:" + b) * 100 >= odds) {
    note(
      s,
      way === "open"
        ? "The interviewer read your four lines, capped their pen and thanked you for being honest. The letter said no."
        : {
            police:
              "The police turned you down. The letter said you were a strong candidate and spelled your name wrong.",
            army: "The army turned you down. The recruiter told you to come back in a year and gave you a pen.",
            fire: "The fire service had four hundred applicants and nine places. You came tenth. They told you that.",
            ambulance:
              "The ambulance service turned you down. The interviewer asked how you’d handle disappointment, so you’d seen it coming.",
          }[b],
    );
    return true;
  }
  const old = s.job;
  enlist(s, b);
  if (way === "hide") deed(s, "hid");
  const teacher = cast(s).teacher;
  note(
    s,
    {
      police: `You joined the police. The academy gave you a shirt, a locker and an instructor called ${teacher} who had already picked a favourite. It wasn’t you.`,
      army: `You joined the army. You were given a haircut, a bed and an instructor called ${teacher}, who asked if you were lost.`,
      fire: `You joined the fire service. On the first morning an instructor called ${teacher} made you roll out a hose and roll it up again, eleven times.`,
      ambulance: `You joined the ambulance service. An instructor called ${teacher} spent the first hour on how to lift and the second on how to stand in a doorway.`,
    }[b] +
      (old === "Unemployed" || old === "Retired"
        ? " "
        : " You handed in your notice at work. ") +
      payLine(s),
  );
  if (s.dating && b === "army")
    note(
      s,
      `${s.people.peer.name} helped you pack and kept taking things out to refold them.`,
    );
  return true;
}

export function testOdds(s: Life) {
  const v = s.service!;
  return Math.min(
    95,
    Math.max(
      20,
      Math.round(38 + v.ready * 0.55 + s.fitness * 0.25 + s.skill * 0.15),
    ),
  );
}
export function trainingPlan(s: Life): Choice {
  const v = s.service!;
  const { teacher, buddy } = cast(s);
  const options: Record<string, string> = {};
  if (!s.used.includes("svc:train") && s.energy >= 20) {
    options["svc:train:drill"] = "Practise after lights out · 20 energy";
    options["svc:train:help"] =
      `Get ${first(buddy)} through the run · 20 energy`;
    options["svc:train:clown"] = `Do your impression of ${teacher} · 20 energy`;
  }
  if (s.age > v.since && !s.used.includes("svc:exam"))
    options["svc:exam"] = "Go to the final test";
  options["svc:leave"] = "Quit training";
  return {
    title: "In training",
    text: `${teacher} shouts and ${first(buddy)} in the next bunk can’t do the run in time. The final test comes after your next birthday. Right now you’d have a ${testOdds(s)}% chance. Fail twice and you’re out.`,
    options: { ...options, ...back },
  };
}
export function train(s: Life, way: string) {
  if (!Object.hasOwn(trainingPlan(s).options, "svc:train:" + way)) return false;
  const { teacher, buddy } = cast(s);
  s.energy -= 20;
  s.used.push("svc:train");
  if (way === "drill") {
    shift(s, { ready: 40 });
    s.fitness = clamp(s.fitness + 4);
    note(
      s,
      "You practised after lights out until you could do it without thinking, which was the point.",
    );
  } else if (way === "help") {
    shift(s, { ready: 22, standing: 6 });
    deed(s, "carried", buddy);
    note(
      s,
      `You ran next to ${first(buddy)} every morning and talked rubbish so they’d forget to stop. ${teacher} saw and said nothing, which was praise.`,
    );
  } else {
    shift(s, { ready: 8 });
    cheer(s, 12);
    note(
      s,
      `You did ${teacher}’s walk, then the voice, then the thing with the eyebrows. Nobody laughed. ${teacher} was behind you. You cleaned drains until spring and became the most popular person in the building.`,
    );
  }
  return true;
}
export function sitTest(s: Life) {
  const v = s.service!;
  const { teacher, buddy } = cast(s);
  s.used.push("svc:exam");
  if (chance(s, "test") * 100 >= testOdds(s)) {
    if (s.service!.seen.includes("failed:" + v.since)) {
      leave(s, "failed");
      note(
        s,
        `You failed again. ${teacher} drove you to the station and bought you a sandwich. “Good person, wrong job,” they said. You’re out of work.`,
      );
    } else {
      v.seen.push("failed:" + v.since);
      shift(s, { ready: 15 });
      cheer(s, -10);
      note(
        s,
        {
          police:
            "You failed the final test. In the role play you arrested the witness. You can try once more next year.",
          army: "You failed the final test. You led your section confidently into the wrong valley. You can try once more next year.",
          fire: "You failed the final test. You got the ladder up in good time against the wrong building. You can try once more next year.",
          ambulance:
            "You failed the final test. The dummy died and so did your confidence. You can try once more next year.",
        }[v.branch],
      );
    }
    return;
  }
  takeRank(s, 1);
  shift(s, { standing: v.ready >= 40 ? 5 : 0 });
  cheer(s, 12);
  const parent = familyParents(s).find((id) => s.people[id].lostAt > s.age);
  note(
    s,
    `You passed. ${first(buddy)} passed by four seconds. ` +
      (parent
        ? `${s.people[parent].name} took a photo at the parade with a thumb over half of it.`
        : `${s.people.friend.name} came to the parade and clapped in the wrong places.`) +
      ` You’re now a ${s.job.toLowerCase()}, and ${buddy} is your partner on shift. ` +
      payLine(s),
  );
}
