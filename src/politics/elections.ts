import type { Choice, Life } from "../life";
import { city, clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { vary } from "../wording";
import { hang, hangs } from "../rule/hung";
import { repeal } from "./laws";
import {
  base,
  cast,
  leaveOffice,
  minister,
  nextChief,
  note,
  once,
  partyName,
  primeMinister,
  promote,
  shift,
  small,
  soil,
  upper,
  type Politics,
} from "./state";

const percent = (n: number) => Math.min(95, Math.max(5, Math.round(n)));
// Turns a lead in points into a chance, given results that swing either way by up to `swing`.
const odds = (lead: number, swing: number) =>
  percent(((lead + swing) / (2 * swing)) * 100);
const swing = (s: Life, tag: string, by: number) =>
  Math.round((yearRoll(s, tag) * 2 - 1) * by);

// Your own seat. Fifty is the winning line.
function seatLead(s: Life) {
  const p = s.politics!;
  return Math.round(
    (p.polls - base(p)) / 2 +
      (p.voice - 35) / 4 +
      (p.party === "none" ? -3 : p.standing / 14) +
      (small(p) ? -4 : 0) +
      (p.role ? 4 : -9) +
      (p.role === 3 ? 10 : 0),
  );
}
// The strongest rival party holds about this share of whatever yours doesn't.
const rivalShare = (p: Politics) => ((100 - p.polls) * 36) / (100 - base(p));
// Voters tire of whoever has been in Harbour House longest.
function countryLead(s: Life) {
  const p = s.politics!;
  const tired = p.since === undefined ? 0 : 1 + (s.age - p.since) * 2;
  const pull = p.role === 3 ? (p.voice - 45) / 6 : 0;
  return Math.round(p.polls - rivalShare(p) + pull - tired);
}

const campaigns = {
  doors: { by: 6, energy: 40 },
  ads: { by: 0, energy: 0 },
  promise: { by: 7, energy: 0 },
  smear: { by: 7, energy: 0 },
  quiet: { by: -2, energy: 0 },
};
type Campaign = keyof typeof campaigns;
const adsWorth = (p: Politics) => Math.min(11, 2 + Math.floor(p.fund / 6000));

export function electionPlan(s: Life): Choice {
  const p = s.politics!;
  const { rival } = cast(s);
  const leads = p.role === 3;
  const lead = leads ? countryLead(s) : seatLead(s);
  const spread = leads ? 10 : 12;
  const at = (by: number) => ` · ${odds(lead + by, spread)}% to win`;
  const options: Record<string, string> = {};
  if (s.energy >= 40)
    options["pol:run:doors"] =
      "Knock on doors until your shoes give out · 40 energy" + at(6);
  if (p.fund >= 3000)
    options["pol:run:ads"] =
      `Spend the campaign fund · ${money(p.fund)}` + at(adsWorth(p));
  options["pol:run:promise"] = "Promise everyone everything" + at(7);
  options["pol:run:smear"] = "Leak something ugly about the other side" + at(7);
  options["pol:run:quiet"] = "Trust people to know you by now" + at(-2);
  if (p.grip >= 2 && primeMinister(s))
    options["pol:run:count"] = "Have your own people count the votes";
  return {
    title: leads ? "The country votes" : "Election year",
    text:
      (leads
        ? `You’re leading ${partyName(p)} into a national election. `
        : p.role
          ? `You’re defending your seat in ${city(s)} for ${p.party === "none" ? "yourself" : partyName(p)}. `
          : `You’re on the ballot in ${city(s)} ${p.party === "none" ? "as an independent" : "for " + partyName(p)}. `) +
      (p.party === "none"
        ? ""
        : `${upper(partyName(p))} is polling at ${p.polls}%. `) +
      (p.voice >= 60
        ? "Strangers stop you to say something kind."
        : p.voice >= 35
          ? "Some people know your name and most of those are polite."
          : "Most people have never heard of you, or wish they hadn’t.") +
      (leads && primeMinister(s) && p.dirt.some((d) => d.kind === "promise")
        ? ` ${rival} reads your last set of promises aloud at every stop.`
        : ""),
    options,
  };
}

// True when nobody has won and the leaders have to start ringing round.
function settle(s: Life, bonus: number, rigged = false, leads = false) {
  const p = s.politics!;
  const was = p.power;
  const lead = countryLead(s) + bonus + swing(s, "pol:country", 10);
  delete s.rule?.on?.partner;
  if (leads && !rigged && hangs(s, lead)) {
    p.next = s.age + 3;
    delete p.vacant;
    hang(s, lead);
    return true;
  }
  p.power = rigged
    ? "lead"
    : p.party === "none"
      ? "none"
      : lead > 0
        ? "lead"
        : small(p) && p.polls >= 10 && yearRoll(s, "pol:deal") < 0.35
          ? "junior"
          : "none";
  p.next = s.age + 3;
  delete p.vacant;
  if (was !== p.power && (was === "lead" || p.power === "none"))
    repeal(s, was === "none" ? 0 : 0.35);
  return false;
}
// How a hung parliament ends, one way or the other.
export function formed(s: Life, won: boolean, was: Politics["power"]) {
  const p = s.politics!;
  p.power = won ? "lead" : "none";
  if (was === "lead" && !won) repeal(s, 0.35);
  led(s, was === "lead", false, won);
}
// What the result means for whoever led the party into it.
function led(s: Life, wasPrime: boolean, rigged = false, bargained = false) {
  const p = s.politics!;
  const party = upper(partyName(p));
  if (small(p)) p.roots = Math.min(24, p.roots + 2);
  if (p.power === "lead") {
    promote(s, 3);
    s.mood = clamp(s.mood + 12);
    if (rigged) {
      p.seen.push("rigged:" + s.age);
      shift(p, { voice: -12 });
      note(
        s,
        `You won 91% of the vote. In one town more people voted than live there. ${s.people.friend.name} sent a one-word message. “Really?”`,
      );
    } else
      note(
        s,
        bargained
          ? "You’ve got the numbers, just. At noon they let you into Harbour House by the side door, because nobody had been told which of you to expect."
          : wasPrime
            ? "You won again. The cleaners at Harbour House had a sweepstake on it, and two of them were pleased."
            : `${party} won. At four in the morning a car you’d never seen before took you to Harbour House, and everyone in it stopped using your first name.`,
      );
  } else {
    delete p.since;
    promote(s, 3);
    shift(p, { standing: -22, voice: -6 });
    p.seen = p.seen.filter((k) => k !== "beaten");
    p.seen.push("beaten");
    s.mood = clamp(s.mood - 15);
    note(
      s,
      wasPrime
        ? "You lost the election. The removal van was outside Harbour House before you’d finished your speech."
        : `${party} lost. You rang the winner from a hotel corridor and said congratulations as if you’d practised it. You had.`,
    );
  }
}
export function runCampaign(s: Life, id: string) {
  const p = s.politics!;
  if (!Object.hasOwn(electionPlan(s).options, "pol:run:" + id)) return false;
  const { rival } = cast(s);
  const leads = p.role === 3;
  const wasPrime = primeMinister(s);
  const wasSeated = p.role > 0;
  const rigged = id === "count";
  let by = rigged ? 40 : campaigns[id as Campaign].by;
  if (id === "doors") s.energy -= 40;
  if (id === "ads") {
    by = adsWorth(p);
    p.fund = 0;
  }
  if (id === "promise") soil(s, "promise");
  if (id === "smear") soil(s, "smear");
  // A leader's campaign counts across the country. Anyone else's counts at home.
  if (p.dirt.some((d) => d.kind === "promise" && d.age < s.age) && wasPrime)
    by -= 4;
  const local = seatLead(s) + by + swing(s, "pol:seat", 12);
  const hung = settle(s, leads ? by : 0, rigged, leads);
  const party = upper(partyName(p));
  const seat = rigged || hung || (leads && p.power === "lead") || local > 0;
  const share = rigged
    ? 91
    : Math.min(88, Math.max(4, 50 + Math.round(local / 1.4) + (seat ? 1 : 0)));
  p.results.push({
    age: s.age,
    share: seat ? Math.max(51, share) : Math.min(50, share),
    won: seat,
  });
  const result = p.results.at(-1)!.share;
  if (!seat) {
    leaveOffice(s);
    shift(p, { standing: -6, voice: -3 });
    s.mood = clamp(s.mood - 12);
    note(
      s,
      wasSeated
        ? `You lost your seat with ${result}% of the vote. By Monday your office had someone else’s kettle in it.`
        : vary(s, [
            `You got ${result}% of the vote. You thanked everyone in a school hall, then helped stack the chairs.`,
            `You got ${result}% of the vote. The winner thanked you for a clean fight and got your name wrong.`,
            `You got ${result}% of the vote. A man you’d never met drove you home and said nothing, which was right.`,
            `You got ${result}% of the vote. You took down your own posters on Sunday. It took longer than putting them up.`,
          ]),
    );
    return true;
  }
  if (hung) return true;
  if (leads) {
    led(s, wasPrime, rigged);
    return true;
  }
  const first = !wasSeated;
  // A founder leads as soon as the party has someone in parliament to lead.
  if (first) promote(s, p.party === "own" ? 3 : 1);
  shift(p, { standing: 5, voice: 3 });
  if (p.party !== "none") p.standing = Math.max(p.standing, 25);
  s.mood = clamp(s.mood + 8);
  if (s.civic && s.age < s.civic.age + 4) s.civic.resigned = true;
  note(
    s,
    (first
      ? `You won with ${result}% of the vote. You’re the member of parliament for ${city(s)}. Someone gave you a pass, a locker and a map with the toilets marked wrong. `
      : vary(
          s,
          [
            `You kept your seat with ${result}% of the vote. `,
            `They sent you back with ${result}% of the vote. The locker was still yours. `,
            `You held on with ${result}% of the vote and thanked people until your voice went. `,
            `You got ${result}% of the vote, which was enough, and fell asleep in the car on the way home from the count. `,
          ],
          0,
        )) +
      (p.party === "none"
        ? "You sit alone, near the door."
        : p.power === "lead"
          ? `${party} is in government.`
          : p.power === "junior"
            ? `${party} joined the government as the smaller partner.`
            : `${party} is in opposition.`),
  );
  if (p.power !== "lead" && p.party !== "none")
    p.vacant = yearRoll(s, "pol:quits") < 0.5;
  return true;
}
// Members who aren't standing still live through the result.
export function watchElection(s: Life) {
  const p = s.politics!;
  const before = p.power;
  settle(s, 0);
  if (p.party === "none") return;
  note(
    s,
    p.power === "lead"
      ? `${upper(partyName(p))} won the election. The branch ran out of sausage rolls by nine.`
      : p.power === "junior"
        ? `${upper(partyName(p))} will help run the country as a junior partner.`
        : before === "none"
          ? vary(s, [
              `${upper(partyName(p))} lost the election. You put the leaflets out for recycling.`,
              `${upper(partyName(p))} lost again. The branch agreed the voters would come round.`,
              `${upper(partyName(p))} lost the election. Somebody had already iced the cake.`,
            ])
          : `${upper(partyName(p))} is out of government.`,
  );
  if (p.power === "none") p.vacant = yearRoll(s, "pol:quits") < 0.5;
}

// The most serious thing against you in a leadership vote is that members know you too well.
export function contestOdds(s: Life, challenge = false) {
  const p = s.politics!;
  return percent(
    p.standing * 0.6 +
      p.voice * 0.35 -
      42 -
      (challenge ? 12 : 0) -
      (p.role < 2 ? 10 : 0),
  );
}
export function contestPlan(s: Life, challenge = false): Choice {
  const p = s.politics!;
  const { rival } = cast(s);
  const other = p.chief === rival ? nextChief(s) : rival;
  const chance = contestOdds(s, challenge);
  return challenge
    ? {
        title: `Bring down ${p.chief}`,
        text: `You’d need half the party in the room and a face that gives nothing away. If you miss, ${p.chief} will know every name on your list, starting with yours.`,
        options: {
          "pol:lead:strike": `Hand in the letter · ${chance}% to win`,
          "pol:menu": "Wait",
        },
      }
    : {
        title: "The leader has gone",
        text: `${p.chief} resigned in a car park, with the engine running. ${other} already has a slogan. ${primeMinisterWaiting(p) ? "Whoever wins becomes prime minister by the weekend." : "Whoever wins will fight the next election."}`,
        options: {
          "pol:lead:stand": `Stand for leader · 20 energy · ${chance}% to win`,
          "pol:lead:back": `Back ${other} in exchange for a job`,
          "pol:lead:out": "Stay out of it",
        },
      };
}
const primeMinisterWaiting = (p: Politics) => p.power === "lead";
export function contest(s: Life, id: string) {
  const p = s.politics!;
  const { rival } = cast(s);
  const strike = id === "strike";
  if (!strike && !p.vacant) return false;
  if (strike && (p.role !== 2 || s.used.includes("pol:strike"))) return false;
  const other = p.chief === rival ? nextChief(s) : rival;
  const chance = contestOdds(s, strike);
  delete p.vacant;
  if (id === "back" || id === "out") {
    p.chief = other;
    if (id === "back") {
      shift(p, { standing: 12, voice: -1 });
      note(
        s,
        `You stood behind ${other} at every photo, a little to the left. ${other} won and remembered.`,
      );
    } else
      note(s, `${other} won. You watched it from the back with a biscuit.`);
    return true;
  }
  if (strike) s.used.push("pol:strike");
  s.energy = Math.max(0, s.energy - 20);
  if (yearRoll(s, "pol:contest") * 100 < chance) {
    const old = p.chief;
    promote(s, 3);
    shift(p, { standing: 10, voice: 6, polls: 3 });
    once(p, "leader");
    note(
      s,
      (strike
        ? `${old} read the numbers off a sheet of paper, folded it twice and left without a coat. `
        : `They read your name out second, which is how you knew. `) +
        (primeMinister(s)
          ? "You’re prime minister. Nobody outside the party voted for you, and by noon somebody had pointed that out."
          : `You lead ${partyName(p)}.`),
    );
    return true;
  }
  if (!strike) p.chief = other;
  shift(p, { standing: strike ? -25 : -10 });
  s.mood = clamp(s.mood - 10);
  if (strike) {
    const shadow = !minister(s);
    promote(s, 1);
    note(
      s,
      `You lost by eleven votes. ${p.chief} shook your hand for the cameras and sacked you${shadow ? "" : " from the government"} before lunch.`,
    );
  } else
    note(
      s,
      `${other} won. You clapped for exactly as long as everyone else did.`,
    );
  return true;
}
