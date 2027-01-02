import { vary } from "../wording";
import type { Choice, Life } from "../life";
import { loseJob } from "../justice";
import { changeHome } from "../neighbours";
import { seated } from "../parliament";
import { leaveOffice } from "../politics/state";
import { inOffice } from "../publicLife";
import { retirementAge } from "../retirementWork";
import { termShift } from "../rule/reforms";
import { endRelationship } from "../relationships/romance";
import { clamp, familyParents, money } from "../relationships/shared";
import { bailOption, captured } from "./run";
import {
  cast,
  chance,
  goStraight,
  note,
  offences,
  shift,
  worst,
  type Offence,
} from "./state";

const lawyerFee = 20000;
const serviceHours = 40;

export function arrest(s: Life, kind: Offence, evidence: number) {
  if (s.crime!.run) return captured(s, false, kind);
  s.crime!.case = { kind, evidence: Math.min(95, Math.max(15, evidence)) };
  s.choice = chargeSheet(s);
}
const sentence = (s: Life, kind: Offence) =>
  Math.max(
    1,
    offences[kind].years + Math.min(4, s.crime!.record.length) + termShift(s),
  );
const pleaYears = (s: Life, kind: Offence) =>
  Math.max(1, Math.floor((sentence(s, kind) * 2) / 3));
// A first small offence doesn't send anyone to prison if they own up.
const spared = (s: Life, kind: Offence) =>
  offences[kind].years === 1 && !s.crime!.record.length;
const years = (n: number) => n + (n === 1 ? " year" : " years");

function risks(s: Life) {
  const { evidence } = s.crime!.case!;
  return { duty: evidence, hired: Math.max(15, evidence - 25) };
}
function canInform(s: Life) {
  const c = s.crime!;
  return c.rank > 0 || (c.mate === "in" && c.jobs >= 3);
}
export function chargeSheet(s: Life): Choice | null {
  const c = s.crime?.case;
  if (!c) return null;
  const { boss, crew, mate, police } = cast(s);
  const risk = risks(s);
  const options: Record<string, string> = {
    "crime:law:plead": spared(s, c.kind)
      ? "Plead guilty · community work and a record"
      : "Plead guilty · " + years(pleaYears(s, c.kind)),
    "crime:law:duty": `Fight it with the duty lawyer · ${risk.duty}% risk of conviction`,
  };
  if (s.cash >= lawyerFee)
    options["crime:law:hired"] =
      `Hire Marguerite Vale · ${money(lawyerFee)} · ${risk.hired}% risk`;
  if (canInform(s))
    options["crime:law:deal"] =
      s.crime!.rank === 3
        ? `Give up ${crew} and walk free`
        : `Give evidence against ${s.crime!.rank ? boss : mate} and walk free`;
  Object.assign(options, bailOption(s));
  return {
    title: "Interview room two",
    text:
      `${police} puts a folder on the table. You’re charged with ${offences[c.kind].charge}. ` +
      (c.evidence >= 70
        ? "They have more than you hoped."
        : c.evidence >= 45
          ? "Some of it is good. Some of it is guesswork."
          : "It’s a thin folder.") +
      ` A conviction at trial means about ${years(sentence(s, c.kind))} in prison. They’ll take any hidden money. You’ll lose your job, your home if you rent and any public office.`,
    options,
  };
}

function reputation(s: Life) {
  for (const who of familyParents(s))
    if (s.people[who].lostAt > s.age)
      s.people[who].trust = clamp(s.people[who].trust - 15);
  s.people.friend.trust = clamp(s.people.friend.trust - 12);
}
function convict(s: Life, kind: Offence, served: number) {
  const c = s.crime!;
  c.record.push({ kind, age: s.age, years: served });
  // The court deals with everything it knows about. An unsolved killing stays open.
  c.open = kind === "killing" ? [] : c.open.filter((o) => o.kind === "killing");
  delete c.case;
  c.heat = 10;
  if (c.stash) note(s, `The police found ${money(c.stash)} and kept it.`);
  c.stash = 0;
  reputation(s);
  if (served) imprison(s, kind, served);
}
export function imprison(s: Life, kind: Offence, served: number) {
  const c = s.crime!;
  c.inside = { from: s.age, until: s.age + served, kind, conduct: 40 };
  c.seen = c.seen.filter((k) => !k.startsWith("in:"));
  delete c.out;
  if (seated(s) && s.parliament) s.parliament.resigned = true;
  if (inOffice(s) && s.civic) s.civic.resigned = true;
  leaveOffice(s);
  if (s.pay && s.age < retirementAge) loseJob(s);
  if (s.course) delete s.course;
  if (s.degree) s.degree.paused = true;
  if (s.mortgage === undefined) {
    s.home = "Temporary room";
    changeHome(s);
  }
  s.mood = clamp(s.mood - 25);
  const peer = s.people.peer;
  if (s.dating) {
    if (c.seen.includes("partner:lied") || peer.closeness < 45)
      endRelationship(
        s,
        c.seen.includes("partner:lied")
          ? `${peer.name} heard the whole list read out in court. “You looked me in the eye.” They left before the sentence.`
          : `${peer.name} didn’t come to court. A letter arrived in your first week. It was over.`,
      );
    else {
      peer.trust = clamp(peer.trust - 20);
      note(s, `${peer.name} sat in the second row and didn’t look away.`);
    }
  }
  note(
    s,
    `You were sentenced to ${years(served)} for ${offences[kind].charge}. ` +
      vary(
        s,
        [
          "They took your belt, your phone and your keys, and made you sign for them.",
          "The officer at the desk remembered your shoe size.",
          "You knew which bench in the van to sit on.",
        ],
        0,
      ),
  );
}

export function answerCharge(s: Life, id: string) {
  const c = s.crime;
  if (!c?.case || !Object.hasOwn(chargeSheet(s)!.options, id)) return false;
  const { kind } = c.case;
  if (id === "crime:law:plead") {
    if (!spared(s, kind)) {
      note(
        s,
        vary(
          s,
          [
            "You pleaded guilty. It took eleven minutes.",
            "You pleaded guilty. The judge had read your file before and said so.",
            "You said “guilty” before the clerk had finished the question.",
          ],
          0,
        ),
      );
      convict(s, kind, pleaYears(s, kind));
      return true;
    }
    convict(s, kind, 0);
    s.energy = Math.max(0, s.energy - serviceHours);
    note(
      s,
      "You pleaded guilty. You spent your weekends in an orange vest picking litter off the motorway verge. People you knew drove past.",
    );
    return true;
  }
  if (id === "crime:law:deal") {
    inform(s);
    return true;
  }
  const hired = id === "crime:law:hired";
  if (hired) s.cash -= lawyerFee;
  const risk = risks(s)[hired ? "hired" : "duty"];
  if (chance(s, "verdict") * 100 < risk) {
    note(
      s,
      hired
        ? "Marguerite Vale was worth every dollar. The jury still took less than an hour."
        : "Your lawyer met you for the first time that morning. The jury was back before lunch.",
    );
    convict(s, kind, sentence(s, kind));
    return true;
  }
  const found = c.open.findIndex((o) => o.kind === kind);
  if (found >= 0) c.open.splice(found, 1);
  delete c.case;
  c.heat = Math.min(c.heat, 35);
  shift(c, { respect: 6 });
  s.mood = clamp(s.mood + 10);
  note(
    s,
    `Not guilty. ${cast(s).police} held the door open for you on the way out. “See you soon.”`,
  );
  return true;
}
function inform(s: Life) {
  const c = s.crime!;
  const { boss, crew, mate } = cast(s);
  const target = c.rank && c.rank < 3 ? boss : c.rank ? crew : mate;
  delete c.case;
  if (c.stash)
    note(s, `The police took ${money(c.stash)} as part of the deal.`);
  c.stash = 0;
  c.heat = 5;
  c.open = c.open.filter((o) => o.kind === "killing");
  c.respect = 0;
  c.loyalty = 0;
  if (c.mate === "in") c.mate = "inside";
  goStraight(s);
  c.seen = c.seen.filter((k) => k !== "grass:paid");
  c.seen.push("grass");
  s.mood = clamp(s.mood - 10);
  note(
    s,
    `You gave evidence against ${target} from behind a screen. They knew your voice. Your charges were dropped.`,
  );
}

// Police interest builds with every job. Old cases can come back long after you stop.
export function investigation(s: Life): Choice | null {
  const c = s.crime;
  if (!c || c.inside || s.age < 18) return null;
  const target = worst(c);
  if (!target) return null;
  const { mate, police } = cast(s);
  if (
    c.mate === "in" &&
    c.loyalty < 30 &&
    c.heat >= 20 &&
    chance(s, "turned") < 0.35
  ) {
    c.mate = "turned";
    note(
      s,
      `They came at five in the morning. ${mate} had been wearing a wire since spring.`,
    );
    arrest(s, target.kind, 85);
    return s.choice;
  }
  if (chance(s, "raid") < Math.min(0.4, (c.heat - 25) / 170)) {
    note(
      s,
      `${police} knocked at breakfast time with a warrant and four officers.`,
    );
    arrest(
      s,
      target.kind,
      Math.round(
        38 + c.heat / 3 - c.craft / 8 + Math.min(15, c.record.length * 5),
      ),
    );
    return s.choice;
  }
  const old = c.open.find((o) => s.age - o.age >= 8);
  if (old && chance(s, "cold") < (old.kind === "killing" ? 0.05 : 0.012)) {
    note(
      s,
      `A witness from ${s.age - old.age} years ago saw your photo and finally rang the police.`,
    );
    arrest(s, old.kind, 58);
    return s.choice;
  }
  return null;
}
