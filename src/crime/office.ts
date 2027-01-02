import { onChef } from "../chef/state";
import { onOdd } from "../odd/state";
import { loseJob } from "../justice";
import { onRounds } from "../medic/state";
import { onTv } from "../tv/state";
import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { serving } from "../politics/state";
import { onStaff } from "../orbit/state";
import { vary } from "../wording";
import { roll, yearRoll } from "../storyMix";
import { arrest } from "./law";
import { shadow } from "./shadow";
import {
  arises,
  away,
  begin,
  chance,
  funds,
  note,
  remember,
  shift,
  spend,
} from "./state";

// What each career lets you take, sell or find out.
const trades: Record<
  string,
  { skim: string; secret: string; hidden: string; cost: string }
> = {
  nursing: {
    skim: "Sell supplies from the storeroom",
    secret: "A drug company wants to know which patients are on what.",
    hidden:
      "The night rota lists four nurses. For most of the winter there were two.",
    cost: "A patient waited ninety minutes for a bell nobody could answer.",
  },
  planning: {
    skim: "Take envelopes with the drawings",
    secret: "A developer wants the new road map before anyone else sees it.",
    hidden:
      "The flood report for the riverside flats has two versions. The one on file is the dry one.",
    cost: "The riverside flats flooded to the second plug socket.",
  },
  law: {
    skim: "Borrow from client accounts",
    secret: "The other side would like to read your client’s file.",
    hidden:
      "The firm found a letter that would lose the case. It has been filed under catering.",
    cost: "A family lost their claim because of a letter nobody mentioned.",
  },
  radio: {
    skim: "Sell the competition prizes",
    secret: "A rival station wants the new schedule.",
    hidden:
      "The charity phone-in raised a fortune. About half of it reached the charity.",
    cost: "The charity closed its two summer camps.",
  },
  boats: {
    skim: "Sell the yard’s timber on the side",
    secret: "Another yard wants the drawings for the new hull.",
    hidden:
      "The safety certificates for last year’s ferries were all signed on one afternoon.",
    cost: "A ferry took on water with sixty people aboard.",
  },
  marine: {
    skim: "Claim for field trips that never happened",
    secret: "A mining company wants the survey before it’s published.",
    hidden:
      "The bay samples failed. Somebody has moved a decimal point so they pass.",
    cost: "Nine children got sick after a swimming lesson in the bay.",
  },
  finance: {
    skim: "Round client refunds down",
    secret: "A competitor wants the client list.",
    hidden:
      "The pension fund is short. The report says it’s fine in a very small font.",
    cost: "Two hundred people found out their pension was a leaflet.",
  },
  education: {
    skim: "Enrol students who don’t exist",
    secret: "Someone would pay for next year’s exam papers.",
    hidden:
      "The pass rate went up eleven points. So did the number of papers marked in the principal’s office.",
    cost: "A whole year of students found their certificates were worth nothing.",
  },
  tech: {
    skim: "Resell the company’s laptops",
    secret: "A competitor wants a copy of the code.",
    hidden:
      "Customers were told their messages are private. There’s a room upstairs where people read them.",
    cost: "Forty thousand private messages turned up online.",
  },
  trade: {
    skim: "Sell copper from the site",
    secret: "A rival firm wants to see the bids before Friday.",
    hidden:
      "The wiring in the new flats failed its test. The sticker on the box says it passed.",
    cost: "There was a fire in the new flats. Everyone got out. Only just.",
  },
  food: {
    skim: "Pocket cash from the till",
    secret: "A chain wants the recipes and the supplier prices.",
    hidden:
      "The fridges fail every August. The temperature log has been filled in by one pen.",
    cost: "Thirty people went to hospital after a christening lunch.",
  },
};
export type Scheme = {
  kind: "skim" | "bills";
  since: number;
  bold: boolean;
  taken: number;
  doubt: number;
  track: string;
};
export function validScheme(s: Life) {
  const x = s.crime?.scheme;
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  return (
    x === undefined ||
    (!!x &&
      (x.kind === "skim" || x.kind === "bills") &&
      whole(x.since) &&
      x.since <= s.age &&
      typeof x.bold === "boolean" &&
      whole(x.taken) &&
      whole(x.doubt) &&
      x.doubt <= 100 &&
      typeof x.track === "string" &&
      Object.hasOwn(trades, x.track))
  );
}

const effort = 20;
const working = (s: Life) =>
  s.age >= 20 &&
  s.age < retirementAge &&
  s.pay > 0 &&
  s.rank > 0 &&
  !away(s) &&
  !serving(s) &&
  !onStaff(s) &&
  !onChef(s) &&
  !onOdd(s) &&
  !onRounds(s) &&
  !onTv(s) &&
  Object.hasOwn(trades, s.track);
const rates = { skim: [0.06, 0.15], bills: [0.15, 0.35] };
const yields = (s: Life, kind: Scheme["kind"], bold: boolean) =>
  Math.round((12 * s.pay * rates[kind][bold ? 1 : 0]) / 100) * 100;
const audit = (doubt: number) => Math.min(45, Math.round(doubt * 0.45));
const growth = (kind: Scheme["kind"], bold: boolean) =>
  (bold ? 18 : 8) + (kind === "bills" ? 4 : 0);
const price = (s: Life) => 25000 + s.rank * 15000;
const stakes = { small: 5000, large: 40000 };
type Stake = keyof typeof stakes;
const lawsuit = 60000;
const settlement = 40000;
const bonus = 8000;
const fallFee = 50000;
const scapegoat = "Lorna from payroll";

export function officeOption(s: Life): Record<string, string> {
  return working(s) ? { "crime:office": "Bend the rules at work" } : {};
}
export function officePlan(s: Life): Choice | null {
  if (!working(s)) return null;
  const c = s.crime;
  const t = trades[s.track];
  const x = c?.scheme;
  const options: Record<string, string> = {};
  const lines = [];
  if (x) {
    lines.push(
      `You’ve taken ${money(x.taken)} so far, about ${money(yields(s, x.kind, x.bold))} a year. There’s about a ${audit(x.doubt)}% chance an auditor asks next year.`,
    );
    options["crime:off:stop"] = "Stop before anyone notices";
    if (!x.bold)
      options["crime:off:more"] =
        `Take more · about ${money(yields(s, x.kind, true))} a year · faster suspicion`;
    if (x.taken && funds(s) >= x.taken)
      options["crime:off:return"] = `Quietly put it back · ${money(x.taken)}`;
  } else {
    lines.push(
      "Taking a little each year is easy to start. The longer it runs, the more someone wonders. Getting caught means the job and a fraud charge.",
    );
    for (const bold of [false, true])
      options["crime:off:skim:" + (bold ? "bold" : "small")] =
        `${bold ? t.skim + ", and plenty of it" : t.skim} · about ${money(yields(s, "skim", bold))} a year`;
    if (s.rank >= 2)
      for (const bold of [false, true])
        options["crime:off:bills:" + (bold ? "bold" : "small")] =
          `${bold ? "Invent several suppliers" : "Invent a supplier and pay it"} · about ${money(yields(s, "bills", bold))} a year`;
  }
  if (!c?.seen.includes("off:sold")) {
    lines.push(t.secret);
    options["crime:off:sell"] =
      `Sell what they want · ${money(price(s))} · ${sellRisk(s)}% chance of being caught`;
  }
  if (!s.used.includes("off:trade"))
    for (const size of Object.keys(stakes) as Stake[])
      if (s.cash >= stakes[size])
        options["crime:off:trade:" + size] =
          `Trade on something you overheard · ${money(stakes[size])} · 75% chance of gaining 60%, or lose 40%`;
  if (!s.shadow?.work && s.energy >= effort && !s.used.includes("off:look"))
    options["crime:off:look"] =
      `Look into what the management is hiding · ${effort} energy`;
  return {
    title: "Bend the rules at work",
    text: lines.join(" "),
    options: { ...options, "crime:back": "Get back to work" },
  };
}
const sellRisk = (s: Life) => Math.max(15, 35 - Math.round(s.skill / 5));

// The offence stays live for as long as the scheme does.
function keepOpen(s: Life, since?: number) {
  const c = s.crime!;
  const i = c.open.findIndex((o) => o.kind === "fraud" && o.age === since);
  if (i >= 0) c.open.splice(i, 1);
  remember(c, "fraud", s.age);
}
export function officeYear(s: Life) {
  const c = s.crime;
  const x = c?.scheme;
  if (!c || !x) return;
  if (!working(s) || s.track !== x.track) {
    delete c.scheme;
    return;
  }
  const amount = yields(s, x.kind, x.bold);
  x.taken += amount;
  c.stash += amount;
  c.earned += amount;
  c.last = s.age;
  x.doubt = clamp(x.doubt + growth(x.kind, x.bold));
  keepOpen(s, s.age - 1);
  note(
    s,
    x.kind === "skim"
      ? vary(s, [
          `You took ${money(amount)} from work this year. You also got a card for never being late.`,
          `You took ${money(amount)} from work this year and signed the fraud awareness form.`,
          `Another ${money(amount)} left the accounts. You’ve started volunteering to lock up.`,
        ])
      : vary(s, [
          `Your imaginary suppliers were paid ${money(amount)}. You gave one of them a logo.`,
          `Your imaginary suppliers were paid ${money(amount)}. One of them won Supplier of the Year.`,
          `Your imaginary suppliers were paid ${money(amount)}. You sent yourself a Christmas hamper from them.`,
          `Your imaginary suppliers were paid ${money(amount)}. Finance asked if they could pay by card.`,
        ]),
  );
}
const holds = (s: Life) =>
  Math.min(
    85,
    Math.max(10, Math.round(75 - s.crime!.scheme!.doubt / 2 + s.skill / 5)),
  );
export function officeBirthday(s: Life): Choice | null {
  const c = s.crime;
  if (!c) return null;
  const x = c.scheme;
  if (x && working(s) && chance(s, "audit") * 100 < audit(x.doubt))
    return {
      title: "Just a few questions",
      text: `The auditor has a folder with your initials on the tab. ${money(x.taken)} doesn’t add up. “I’m sure there’s an explanation. I’d like it by Friday.”`,
      options: {
        ...(funds(s) >= x.taken
          ? {
              "crime:off:repay": `Pay it all back and resign · ${money(x.taken)} · no charges`,
            }
          : {}),
        "crime:off:brazen": `Explain it away · ${holds(s)}% chance`,
        "crime:off:blame": `Point at ${scapegoat} · 55% chance`,
        "crime:off:walk": "Resign today and hope · more police interest",
      },
    };
  if (c.seen.includes("off:blamed") && arises(s, "off:lorna", 0.8, 0.2)) {
    c.seen.push("off:lorna");
    return {
      title: "Lorna’s handwriting",
      text: "Lorna lost the job, then the flat. They’ve written to everyone in the old office to ask if anybody remembers anything. Your copy has your name spelled wrong.",
      options: {
        "crime:off:own": "Tell the police it was you",
        ...(funds(s) >= 10000
          ? { "crime:off:gift": "Send them $10,000 with no name on it" }
          : {}),
        "crime:off:bin": "Throw the letter away",
      },
    };
  }
  if (
    c.seen.includes("off:sold") &&
    working(s) &&
    arises(s, "off:again", 0.7, 0.25)
  ) {
    c.seen.push("off:again");
    return {
      title: "The buyer rings again",
      text: `“It was so useful last time.” They want more, and they’ve kept the emails. They mention that twice.`,
      options: {
        "crime:off:again": `Sell again · ${money(price(s))} · ${sellRisk(s) + 10}% chance of being caught`,
        "crime:off:refuse": "Refuse · 35% chance they tell your employer",
      },
    };
  }
  return null;
}
// Losing a job you've already left needs no notice.
function dismissed(s: Life) {
  if (s.crime) delete s.crime.scheme;
  if (!s.pay || s.age >= retirementAge) return false;
  loseJob(s);
  return true;
}

export function officeAction(s: Life, id: string): boolean {
  const [, group, verb, arg = ""] = id.split(":");
  if (group === "work") return workAction(s, verb);
  const c = s.crime;
  const x = c?.scheme;
  switch (verb) {
    case "repay":
      if (!c || !x || funds(s) < x.taken) return false;
      spend(s, x.taken);
      c.open = c.open.filter((o) => !(o.kind === "fraud" && o.age === s.age));
      dismissed(s);
      note(
        s,
        "You paid back every dollar and resigned the same day. There was a cake for somebody else’s birthday. You were offered a slice.",
      );
      return true;
    case "brazen":
      if (!c || !x) return false;
      if (chance(s, "brazen") * 100 < holds(s)) {
        x.doubt = clamp(x.doubt - 25);
        note(
          s,
          "You talked for forty minutes about reporting periods. The auditor thanked you and closed the folder.",
        );
        return true;
      }
      note(
        s,
        "You talked for forty minutes about reporting periods. The auditor let you finish, then opened a second folder.",
      );
      dismissed(s);
      arrest(s, "fraud", 78);
      return true;
    case "blame":
      if (!c || !x) return false;
      if (chance(s, "blame") < 0.55) {
        delete c.scheme;
        c.seen.push("off:blamed");
        s.mood = clamp(s.mood - 12);
        note(
          s,
          `You mentioned, reluctantly, that ${scapegoat} had the same password. They carried their plant out at lunchtime.`,
        );
        return true;
      }
      note(
        s,
        `${scapegoat[0].toUpperCase() + scapegoat.slice(1)} had been on leave for all of it. They’d sent postcards.`,
      );
      dismissed(s);
      arrest(s, "fraud", 85);
      return true;
    case "walk":
      if (!c || !x) return false;
      dismissed(s);
      shift(c, { heat: 20 });
      note(
        s,
        "You resigned for family reasons. The folder stayed on the auditor’s desk.",
      );
      return true;
    case "own":
      if (!c) return false;
      s.mood = clamp(s.mood + 8);
      note(
        s,
        "You told the police it was you. Lorna got a letter with an apology and a job offer. They framed one of the two.",
      );
      dismissed(s);
      arrest(s, "fraud", 90);
      return true;
    case "gift":
      if (!c || funds(s) < 10000) return false;
      spend(s, 10000);
      note(
        s,
        "You sent $10,000 in a plain envelope. Lorna handed it to the police, because that’s what Lorna is like. They never traced it.",
      );
      return true;
    case "bin":
      s.mood = clamp(s.mood - 6);
      note(s, "You put the letter in a public bin, two streets from home.");
      return true;
    case "again":
      if (!c) return false;
      sellSecret(s, sellRisk(s) + 10);
      return true;
    case "refuse":
      if (chance(s, "off:refuse") < 0.35) {
        dismissed(s);
        s.mood = clamp(s.mood - 8);
        note(
          s,
          "You refused. The emails arrived on your manager’s desk that afternoon. They let you go quietly, to avoid the headlines.",
        );
      } else
        note(
          s,
          "You refused and waited a month for the phone to ring. It didn’t.",
        );
      return true;
  }
  if (!Object.hasOwn(officePlan(s)?.options ?? {}, id)) return false;
  switch (verb) {
    case "stop":
      delete c!.scheme;
      note(
        s,
        "You stopped. Nobody noticed, which was the point. The old accounts are still there if anyone looks.",
      );
      return true;
    case "more":
      x!.bold = true;
      note(s, "You decided the first amount had been shy.");
      return true;
    case "return":
      spend(s, x!.taken);
      c!.open = c!.open.filter((o) => !(o.kind === "fraud" && o.age === s.age));
      delete c!.scheme;
      s.mood = clamp(s.mood + 5);
      note(
        s,
        "You put it all back over one weekend. On Monday the accounts balanced and only you knew why.",
      );
      return true;
    case "skim":
    case "bills": {
      const crime = begin(s);
      crime.scheme = {
        kind: verb,
        since: s.age,
        bold: arg === "bold",
        taken: 0,
        doubt: 10,
        track: s.track,
      };
      crime.jobs++;
      crime.last = s.age;
      delete crime.left;
      remember(crime, "fraud", s.age);
      note(
        s,
        verb === "skim"
          ? "The first time took about a minute. You went back to your desk and answered an email."
          : "You registered a supplier called Harbour Office Services. It has a phone number that rings in a drawer.",
      );
      return true;
    }
    case "sell":
      begin(s).seen.push("off:sold");
      sellSecret(s, sellRisk(s));
      return true;
    case "trade": {
      const stake = stakes[arg as Stake];
      const crime = begin(s);
      s.used.push("off:trade");
      crime.jobs++;
      crime.last = s.age;
      delete crime.left;
      remember(crime, "insider", s.age);
      shift(crime, { heat: arg === "large" ? 18 : 8 });
      const won = chance(s, "off:trade") < 0.75;
      const change = won ? stake * 0.6 : -stake * 0.4;
      s.cash += change;
      if (won) crime.earned += change;
      note(
        s,
        won
          ? vary(
              s,
              [
                `You bought on Monday and the news came out on Wednesday. You made ${money(change)}.`,
                `You read a contract upside down across a desk and called your broker from the stairs. You made ${money(change)}.`,
                `The announcement was at nine. You’d been ready since the previous Thursday. You made ${money(change)}.`,
                `You acted surprised in the meeting. You made ${money(change)} by the end of it.`,
              ],
              0,
            )
          : vary(
              s,
              [
                `The deal you’d overheard fell through. You lost ${money(-change)} on a conversation in a lift.`,
                `They postponed the announcement for a year. You lost ${money(-change)} and couldn’t complain to anyone.`,
              ],
              0,
            ),
      );
      return true;
    }
    case "look":
      s.energy -= effort;
      s.used.push("off:look");
      if (roll(s.seed, "rotten:" + s.track) < 0.6)
        s.choice = discovery(s, true);
      else
        note(
          s,
          "You stayed late for a week and read everything. The worst thing you found was the biscuit budget.",
        );
      return true;
  }
  return false;
}
function sellSecret(s: Life, risk: number) {
  const c = s.crime!;
  c.jobs++;
  c.last = s.age;
  delete c.left;
  const amount = price(s);
  if (chance(s, "off:sell") * 100 < risk) {
    note(
      s,
      "The buyer’s lawyer sent it straight back, with a covering letter to your employer. Security walked you to the door.",
    );
    dismissed(s);
    arrest(s, "secrets", 75);
    return;
  }
  c.stash += amount;
  c.earned += amount;
  shift(c, { heat: 10, craft: 3 });
  remember(c, "secrets", s.age);
  note(
    s,
    `You handed it over in a hotel lobby and were paid ${money(amount)}. The buyer had brought a pen for you to keep.`,
  );
}

// Something your employer hid. You can hear about it without ever having broken the law.
function discovery(s: Life, looked = false): Choice {
  const t = trades[s.track];
  shadow(s).work = {
    track: s.track,
    age: s.age,
    stage: "refused",
    due: s.age + 2,
  };
  return {
    title: looked ? "The second folder" : "Your manager shuts the door",
    text:
      t.hidden +
      (looked
        ? " Your manager is standing behind you. “It only needs one more signature.”"
        : " “It only needs one more signature,” your manager says, and slides you a pen."),
    options: {
      "crime:work:sign": `Sign it · ${money(bonus)} bonus · this is fraud`,
      "crime:work:refuse": "Hand the pen back and say nothing",
      "crime:work:tell":
        "Report it to the regulator · 35% chance you lose the job",
      "crime:work:press":
        "Give it to a journalist · 70% chance you lose the job · stronger case",
    },
  };
}
const caseOdds = (s: Life) => (s.shadow!.work!.stage === "press" ? 75 : 60);
export function workBirthday(s: Life): Choice | null {
  const w = s.shadow?.work;
  if (!w)
    return working(s) &&
      roll(s.seed, "hidden") < 0.4 &&
      roll(s.seed, "rotten:" + s.track) < 0.6 &&
      yearRoll(s, "rotten") < 0.05
      ? discovery(s)
      : null;
  if (w.stage === "done" || w.due > s.age) return null;
  const { cost } = trades[w.track];
  if (w.stage === "signed")
    return {
      title: "Two people from the regulator",
      text: `${cost} The regulator has the paperwork and your signature is on the last page. The company’s lawyer rang you first, to say how generous they could be.`,
      options: {
        "crime:work:fall": `Say it was all you · ${money(fallFee)} · you’d be charged`,
        "crime:work:truth": "Tell them who asked you to sign · no charge",
        "crime:work:lie": "Say you never read it · 55% chance",
      },
    };
  if (w.stage === "refused")
    return {
      title: "You’d read the folder",
      text: `${cost} It’s on every channel. The management says nobody could have known. You could have told them what was in the folder.`,
      options: {
        "crime:work:late": "Come forward now",
        "crime:work:hush": "Turn the television off",
      },
    };
  return {
    title: "The hearing",
    text: `${cost} There’s a public hearing on Monday and your name is on the list. The company would rather settle with you today, in return for a signature and silence.`,
    options: {
      "crime:work:speak": `Give evidence · ${caseOdds(s)}% chance of winning ${money(lawsuit)}`,
      "crime:work:settle": `Take ${money(settlement)} and say nothing`,
    },
  };
}
function workAction(s: Life, verb: string): boolean {
  const w = s.shadow?.work;
  if (!w || w.stage === "done") return false;
  const end = (how: NonNullable<typeof w.end>) => {
    w.stage = "done";
    w.end = how;
  };
  switch (verb) {
    case "sign": {
      const c = begin(s);
      w.stage = "signed";
      w.due = s.age + 3;
      s.cash += bonus;
      c.last = s.age;
      remember(c, "fraud", s.age);
      note(
        s,
        `You signed on the line with the little sticker. ${money(bonus)} arrived on Friday, marked “teamwork”.`,
      );
      return true;
    }
    case "refuse":
      s.mood = clamp(s.mood - 4);
      note(
        s,
        "You handed the pen back. Someone else signed before lunch. You stopped being asked to meetings.",
      );
      return true;
    case "tell":
    case "press": {
      w.stage = verb === "tell" ? "told" : "press";
      w.due = s.age + 2;
      const out = yearRoll(s, "rotten:out") < (verb === "tell" ? 0.35 : 0.7);
      note(
        s,
        verb === "tell"
          ? "You sent the regulator forty-one pages. An automatic reply thanked you for your interest."
          : "You met a journalist in a garden centre. The story ran on Sunday. They’d called you “a source close to the biscuits”, and everyone knew.",
      );
      if (out && dismissed(s)) {
        s.mood = clamp(s.mood - 10);
        note(
          s,
          "Your job was “restructured” within the month. Yours was the only one.",
        );
      } else
        note(
          s,
          "You kept your job. Your desk was moved next to the photocopier.",
        );
      return true;
    }
    case "fall":
      end("blamed");
      s.cash += fallFee;
      dismissed(s);
      note(
        s,
        `You said it was all your idea. ${money(fallFee)} arrived from a company you’d never heard of.`,
      );
      begin(s);
      arrest(s, "fraud", 92);
      return true;
    case "truth":
      end("truth");
      if (s.crime) {
        const i = s.crime.open.findIndex(
          (o) => o.kind === "fraud" && o.age === w.age,
        );
        if (i >= 0) s.crime.open.splice(i, 1);
      }
      note(
        s,
        dismissed(s)
          ? "You told them who held the pen. Your manager was arrested in the car park. You were let go a week later, with a reference that said your dates of employment."
          : "You told them who held the pen. Your old manager was arrested on a golf course.",
      );
      return true;
    case "lie":
      end("lied");
      if (chance(s, "rotten:lie") < 0.55) {
        note(
          s,
          "You said you sign forty things a day. They looked at your desk and believed you.",
        );
        return true;
      }
      dismissed(s);
      note(
        s,
        "You said you never read it. They showed you the note you’d left in the margin.",
      );
      begin(s);
      arrest(s, "fraud", 75);
      return true;
    case "late":
      end("truth");
      s.mood = clamp(s.mood + 4);
      note(
        s,
        "You told the inquiry what was in the folder. They asked when you’d first seen it. You told them that as well.",
      );
      return true;
    case "hush":
      end("silent");
      s.mood = clamp(s.mood - 10);
      note(
        s,
        "You turned the television off. It was on at the neighbours’ too.",
      );
      return true;
    case "speak":
      s.energy = Math.max(0, s.energy - 20);
      if (yearRoll(s, "rotten:case") * 100 < caseOdds(s)) {
        end("won");
        s.cash += lawsuit;
        s.mood = clamp(s.mood + 12);
        note(
          s,
          `You gave evidence for five hours. The company was fined and you were awarded ${money(lawsuit)}. A stranger bought your lunch.`,
        );
      } else {
        end("lost");
        s.mood = clamp(s.mood - 12);
        note(
          s,
          "The company’s lawyers asked about your sick days for five hours. The hearing found no case to answer.",
        );
      }
      return true;
    case "settle":
      end("paid");
      s.cash += settlement;
      note(
        s,
        `You took ${money(settlement)} and signed something. You’re not allowed to say what it says.`,
      );
      return true;
  }
  return false;
}

export function officeStories(s: Life) {
  const lines: string[] = [];
  const c = s.crime;
  if (c?.scheme)
    lines.push(
      `You were still taking money from work, ${money(c.scheme.taken)} so far.`,
    );
  if (c?.seen.includes("off:sold"))
    lines.push("You sold your employer’s secrets.");
  if (c?.seen.includes("off:blamed"))
    lines.push("Lorna from payroll lost their job for something you did.");
  const w = s.shadow?.work;
  if (w)
    lines.push(
      `At ${w.age} you found out what your employer was hiding.` +
        (w.end
          ? " " +
            {
              blamed: "You were paid to take the blame.",
              truth: "In the end you told the truth about it.",
              lied: "You said you’d never read it.",
              won: "You reported it and won.",
              lost: "You reported it and nobody listened.",
              paid: "You reported it, then took the money to stop talking.",
              silent: "You never told anyone.",
            }[w.end]
          : ""),
    );
  return lines;
}
