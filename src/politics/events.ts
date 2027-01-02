import {
  cast as street,
  begin as beginCrime,
  shift as shiftCrime,
} from "../crime/state";
import { arrest } from "../crime/law";
import type { Choice, Life } from "../life";
import { children } from "../relationships/parenting";
import { clamp, familyParents, money } from "../relationships/shared";
import { restYear, yearRoll } from "../storyMix";
import { contestPlan, electionPlan } from "./elections";
import { breakStory } from "./scandal";
import {
  arises,
  briefs,
  cast,
  demote,
  leaveOffice,
  minister,
  note,
  once,
  partyName,
  primeMinister,
  promote,
  shift,
  soil,
  upper,
  type Brief,
  type Politics,
} from "./state";

const ask = (
  title: string,
  text: string,
  options: Record<string, string>,
): Choice => ({
  title,
  text,
  options: Object.fromEntries(
    Object.entries(options).map(([id, label]) => ["pol:ev:" + id, label]),
  ),
});
const yearly = (s: Life, tag: string, odds: number) =>
  yearRoll(s, "pol:" + tag) < odds;

// One decision a birthday, most urgent first.
export function politicsBirthday(s: Life): Choice | null {
  const p = s.politics;
  if (!p) return null;
  if (s.age >= p.next && (p.role || p.candidate)) return electionPlan(s);
  if (p.vacant && p.party !== "none") {
    if (p.role && p.role < 3) return contestPlan(s);
    delete p.vacant;
  }
  return (
    toppled(s, p) ??
    confidence(s, p) ??
    breakStory(s) ??
    offer(s, p) ??
    governing(s, p) ??
    (restYear(s) ? null : (tempted(s, p) ?? home(s, p) ?? afterwards(s, p)))
  );
}

function confidence(s: Life, p: Politics) {
  if (p.role !== 3 || p.party === "own" || p.grip >= 2) return null;
  const { rival } = cast(s);
  const beaten = p.seen.includes("beaten");
  if (beaten) {
    p.seen = p.seen.filter((k) => k !== "beaten");
    return ask(
      "The morning after",
      `The party meets on Thursday. ${rival} has been seen buying a new suit. You lost, and everyone is waiting to hear you say what happens next.`,
      {
        fight: `Ask them to keep you · ${keep(p)}% chance`,
        stepdown: "Step down as leader and keep your seat",
        leave: "Leave politics",
      },
    );
  }
  if ((p.standing < 28 || p.voice < 16) && yearly(s, "letters", 0.55))
    return ask(
      "The letters are in",
      `Enough of your own members have written to demand a vote. ${rival} has told every newspaper that they have complete confidence in you.`,
      {
        fight: `Fight the vote · ${keep(p)}% chance`,
        stepdown: "Go before they push you",
      },
    );
  return null;
}
const keep = (p: Politics) =>
  Math.min(85, Math.max(8, Math.round(12 + p.standing * 0.7 + p.voice * 0.2)));

function offer(s: Life, p: Politics) {
  if (p.role !== 1 || p.party === "none" || p.party === "own") return null;
  if (p.standing < 45 || !yearly(s, "offer", 0.35)) return null;
  const all = Object.keys(briefs) as Brief[];
  const from = Math.floor(yearRoll(s, "pol:brief") * all.length);
  const three = [0, 1, 2].map((n) => all[(from + n * 2) % all.length]);
  const inside = p.power !== "none";
  return ask(
    `${p.chief} would like you upstairs`,
    inside
      ? "You wait on a chair that has clearly been chosen to be uncomfortable. Then you’re offered a place in the government. The hours are terrible, and you’d get to decide things."
      : "Your party is out of power, so the job is to follow one minister around and be right about them in public.",
    {
      ...Object.fromEntries(
        [...new Set(three)].map((b) => ["brief:" + b, `Take ${briefs[b]}`]),
      ),
      nobrief: "Say no and stay on the back benches",
    },
  );
}

function governing(s: Life, p: Politics) {
  const { rival, aide, reporter } = cast(s);
  if (p.role === 1 && p.party !== "none" && arises(s, "whip", 0.7, 0.3))
    return ask(
      "How you’ll vote",
      `${upper(partyName(p))} wants you to vote to close the hospital where half your town was born. Your phone has four hundred messages. One is from the midwife.`,
      {
        whip: "Vote with the party",
        rebel: "Vote against them",
        train: "Miss the vote and blame the train",
      },
    );
  if (minister(s) && arises(s, "report", 0.6, 0.35))
    return ask(
      "Page forty",
      `${aide} leaves a report on your desk with one page marked. A type of wall panel used in public buildings burns faster than anyone admitted. Replacing it would cost more than your whole budget. Nobody else has read this far.`,
      {
        publish: "Publish it and start tearing panels down",
        bury: "Put it in a drawer",
      },
    );
  if (!primeMinister(s)) return null;
  // Lives with a whole cabinet to run choose it there.
  if (!s.rule?.on && p.since === s.age - 1 && once(p, "cabinet:" + p.terms))
    return ask(
      "Around the table",
      `You have twenty chairs to fill. ${rival} expects one. ${s.people.friend.name} has joked about it three times now.`,
      {
        loyal: "Pick people who’ll never cross you",
        able: "Pick the best people, including those who want your job",
        friend: `Give ${s.people.friend.name} a job as your adviser`,
      },
    );
  if (p.purse < 15 && yearly(s, "broke", 0.6))
    return ask(
      "The money runs out",
      "Nobody will lend the country another dollar at a price it can pay. The treasury has brought sandwiches, which means it’ll be a long night.",
      {
        austerity: "Cut everything at once",
        rich: "Tax savings over $50,000, including yours",
        print: "Print more money",
      },
    );
  if (arises(s, "flood", 0.6))
    return ask(
      "Water in the valley",
      "The river came over in the night. Eleven people are missing, and there’s a school on a hill with ninety children in it and no road.",
      {
        army: "Send the army and stay by the phone",
        boots: "Go there yourself",
        wait: "Finish the trade summit first",
      },
    );
  if (arises(s, "bank", 0.5))
    return ask(
      "The bank with your money in it",
      "Harbour Mutual will fail on Monday. Four million people have accounts there. You’re one of them.",
      {
        rescue: "Rescue it with public money",
        fall: "Let it fall · you’d lose a fifth of your savings",
        warn: "Let it fall, and move your own money first",
      },
    );
  if (arises(s, "war", 0.45, 0.18))
    return ask(
      "The Halden Strait",
      "An ally has been invaded. Their ambassador is in your kitchen because the press is at the front. They’re asking for soldiers. The generals say four months. One of them doesn’t look up when they say it.",
      {
        troops: "Send soldiers",
        medics: "Send doctors, money and shelter for refugees",
        refuse: "Stay out of it",
      },
    );
  if (p.seen.includes("war:on") && p.grip < 2 && once(p, "war:names"))
    return ask(
      "The names",
      "It’s been longer than four months. Every Friday a list comes in a blue folder. Today there are nineteen names, and one of them was born the week you first won your seat.",
      {
        write: "Write to all nineteen families by hand",
        home: "Bring everyone home",
        surge: "Send more and finish it",
      },
    );
  if (arises(s, "strike", 0.5))
    return ask(
      "The nurses walk out",
      "There are nurses outside Harbour House in the rain, singing. They’re good at it. They want 9%.",
      {
        nine: "Give them 9%",
        four: "Offer 4% and wait them out",
        ban: "Make the strike illegal",
      },
    );
  if (
    p.grip === 0
      ? arises(s, "powers", 0.5, 0.3)
      : p.grip === 1 && yearly(s, "powers", 0.4) && once(p, "powers:2")
  )
    return p.grip === 0
      ? ask(
          "Just for a year",
          `${aide} has drafted an emergency law. The courts couldn’t block you and the papers would need permission. “Just for a year,” they say. “You could get so much done.”`,
          { seize: "Sign it", refuse2: "Tear it up" },
        )
      : ask(
          "Who counts the votes",
          `The year is up and nobody has mentioned it. ${aide} suggests moving the people who count votes into your own office. ${reporter} was arrested on Tuesday. You found out from the news.`,
          {
            seize: "Move them, and leave the reporter where they are",
            undo: "Free the reporter and give the powers back",
          },
        );
  return null;
}
// Unfair elections can't remove you, so something else does.
function toppled(s: Life, p: Politics) {
  if (p.grip < 2 || !primeMinister(s)) return null;
  const anger = 0.1 + (50 - p.voice) / 200 + (p.grip === 3 ? 0.08 : 0);
  if (yearly(s, "square", anger))
    return ask(
      "The square is full",
      "There are four hundred thousand people outside and they’ve stopped shouting, which is worse. The head of the army is on the phone. They want to know what you want them to do. They also want it in writing.",
      {
        shoot: "Order them to clear the square",
        speak: "Go out and tell them there’ll be a real election",
        flee: "Take the helicopter",
      },
    );
  if (p.grip === 2 && yearly(s, "statue", 0.3) && once(p, "statue"))
    return ask(
      "A present from the nation",
      `They’ve built a statue of you. It’s nine metres tall and has better hair. ${s.people.friend.name} hasn’t returned a call since winter. Your birthday is now a public holiday.`,
      {
        unveil: "Unveil it",
        melt: "Have it taken down",
      },
    );
  return null;
}

function tempted(s: Life, p: Politics) {
  if (!p.role) return null;
  const { boss } = street(s);
  if (arises(s, "envelope", 0.6, 0.3))
    return ask(
      "A gift from a developer",
      "Lunch is somewhere with no prices on the menu. The developer would like a field to stop being a park. They leave an envelope on your chair and go to wash their hands.",
      {
        bribe: "Take it · $80,000",
        report: "Take it straight to the police",
        chair: "Leave it on the chair",
      },
    );
  if (
    s.crime &&
    (s.crime.rank > 0 || s.crime.jobs >= 3) &&
    arises(s, "favour", 1, 0.5)
  )
    return ask(
      `${boss} is proud of you`,
      `${boss} is sitting in your office. Nobody at the desk remembers letting them in. They’d like a police inquiry to lose some paper. They’ve kept a photo of you both from the old days.`,
      {
        favour: "Lose the paper · $60,000",
        nofavour: "Say no",
        confess: "Tell the papers who you used to be",
      },
    );
  if (arises(s, "expenses", 0.5, 0.2))
    return ask(
      "The form",
      "The expenses form doesn’t ask what anything is for. A colleague has put a hot tub on theirs. It went through in a day.",
      {
        claim: "Claim $15,000 for home improvements",
        honest: "Claim for the train",
      },
    );
  if (arises(s, "threat", 0.4, 0.15))
    return ask(
      "Through the window",
      "A brick came through the kitchen window at teatime. There was a note round it with your name spelled right and everything else spelled wrong.",
      {
        guard: "Accept police protection",
        open: "Mend the window and hold your Saturday meeting anyway",
        stop: "Give up your seat",
      },
    );
  return null;
}

function home(s: Life, p: Politics) {
  if (!p.role) return null;
  const peer = s.people.peer;
  const kids = children(s).filter((c) => c.age >= 5 && c.age < 18);
  if (s.dating && p.role >= 2 && arises(s, "partner", 0.7, 0.3))
    return ask(
      "The third birthday",
      `You missed ${peer.name}’s birthday again. The flowers your office sent said “Best wishes” and had your full name on the card.`,
      {
        holiday: "Turn your phone off for two weeks and go away together",
        after: "Promise it’ll be different after the election",
        lonely: "Say this is what the job is",
      },
    );
  if (kids.length && arises(s, "school", 0.7, 0.3))
    return ask(
      "Something at school",
      `${kids[0].name} came home with their shirt torn. Somebody’s father lost his job, and somebody said it was because of you. ${kids[0].name} would like to know if it was.`,
      {
        truth: "Tell them the truth, including the part that’s your fault",
        move: "Move them to a private school · $20,000",
        nothing: "Say it’ll blow over",
      },
    );
  const parent = familyParents(s).find((id) => s.people[id].lostAt > s.age);
  if (parent && arises(s, "parent", 0.5, 0.2))
    return ask(
      "The sign in the garden",
      `There’s an election sign in ${s.people[parent].name}’s front garden. It’s for the other side. “I’ve always voted for them,” they say. “You never asked.”`,
      {
        laugh: "Laugh and help straighten it",
        argue: "Argue about it until the food’s cold",
      },
    );
  return null;
}

function afterwards(s: Life, p: Politics) {
  if (p.role || p.best < 2) return null;
  const { aide, rival } = cast(s);
  if (p.seen.includes("aide") && yearly(s, "book", 0.3) && once(p, "book"))
    return ask(
      "The Room Next Door",
      `${aide} has written a book. You’re in chapters two to nineteen. It’s very well written. You taught them to write like that.`,
      {
        apologise: "Ring them and apologise",
        sue: "Send a lawyer’s letter · $10,000",
        read: "Read it to the end and say nothing",
      },
    );
  if (arises(s, "board", 0.7, 0.4))
    return ask(
      "A seat on the board",
      "A company you used to make the rules for would like you to join its board. There are four meetings a year. There’s no obvious reason for the salary, which is why they’ve explained it so carefully.",
      {
        board: "Take it · $90,000",
        noboard: "Turn it down",
        food: "Ask for the money to go to a food bank",
      },
    );
  if (p.best === 4 && s.age >= 60 && arises(s, "portrait", 0.8, 0.25))
    return ask(
      "The staircase at Harbour House",
      `They’ve hung your portrait on the stairs, between ${rival} and a fire extinguisher. A school group is going past. One child asks the teacher what you did.`,
      {
        listen: "Wait to hear the answer",
        answer: "Answer it yourself",
      },
    );
  return null;
}

const fall = (s: Life, evidence: number) => {
  leaveOffice(s);
  s.politics!.power = "none";
  s.politics!.seen.push("toppled");
  beginCrime(s);
  arrest(s, "tyranny", evidence);
};
export function answerPolitics(s: Life, id: string, arg = ""): boolean {
  const p = s.politics;
  if (!p) return false;
  const { rival, aide, reporter } = cast(s);
  const friend = s.people.friend;
  const peer = s.people.peer;
  const feel = (by: number) => (s.mood = clamp(s.mood + by));
  const say = (line: string) => {
    note(s, line);
    return true;
  };
  switch (id) {
    case "fight":
      if (yearRoll(s, "pol:keep") * 100 < keep(p)) {
        shift(p, { standing: 14 });
        return say(
          `They kept you by a handful of votes. ${rival} was first on their feet to clap.`,
        );
      }
      demote(s);
      p.chief = rival;
      shift(p, { standing: -8 });
      feel(-14);
      return say(
        `They voted you out before the coffee was cold. ${rival} is leader now and has asked for the good chair.`,
      );
    case "stepdown":
      demote(s);
      p.vacant = false;
      p.chief = rival;
      shift(p, { standing: 6, voice: 5 });
      return say(
        "You stepped down. You’d written two speeches and used the shorter one. People were kinder that day than they’d been all year.",
      );
    case "leave":
      leaveOffice(s);
      p.left = s.age;
      shift(p, { voice: 6 });
      return say(
        "You left politics. On the first Monday you put on a suit, stood in the hall and took it off again.",
      );
    case "brief":
      if (!Object.hasOwn(briefs, arg)) return false;
      promote(s, 2);
      p.brief = arg as Brief;
      return say(
        p.power === "none"
          ? `You’re the shadow ${briefs[p.brief].toLowerCase()} minister. You have one member of staff and half a printer.`
          : `You’re the ${briefs[p.brief].toLowerCase()} minister. The first folder they handed you had a sticker on it saying “Do not read alone”.`,
      );
    case "nobrief":
      shift(p, { standing: -5, voice: 2 });
      return say(
        `You said no. ${p.chief} looked at you as if you’d answered in another language.`,
      );
    case "whip":
      shift(p, { standing: 9, voice: -10 });
      feel(-5);
      return say(
        "You voted with the party. The hospital closed in March. The midwife still says hello, which is harder.",
      );
    case "rebel":
      shift(p, { standing: -14, voice: 12 });
      feel(5);
      return say(
        `You voted against your own side and the hospital stayed open by two votes. ${p.chief} moved your office next to the bins.`,
      );
    case "train":
      shift(p, { standing: -3, voice: -5 });
      return say(
        "You blamed the train. A trainspotter wrote to the paper to say that it had been early.",
      );
    case "publish":
      shift(p, { standing: -6, voice: 9, purse: -8 });
      return say(
        "You published it. Scaffolding went up on nine hundred buildings. A caretaker in one of them sent you a panel he’d set light to, as a thank you.",
      );
    case "bury":
      soil(s, "report");
      shift(p, { standing: 4 });
      feel(-6);
      return say(
        "You put it in the bottom drawer. You’ve started counting the exits in every building you walk into.",
      );
    case "loyal":
      shift(p, { standing: 12, services: -6 });
      return say(
        "Nobody at the table has ever disagreed with you. The first meeting took nine minutes.",
      );
    case "able":
      shift(p, { standing: -6, services: 8, voice: 3 });
      return say(
        `You gave ${rival} the treasury. They’re very good at it. It’s infuriating.`,
      );
    case "friend":
      soil(s, "nephew");
      friend.trust = clamp(friend.trust + 15);
      shift(p, { standing: -4 });
      return say(
        `${friend.name} has a desk outside your door and a title nobody can explain. You laugh more than you have in years.`,
      );
    case "austerity":
      shift(p, { purse: 30, services: -18, voice: -12 });
      return say(
        "You cut everything by a fifth. The libraries went first, then the buses that took people to them.",
      );
    case "rich": {
      const tax = Math.max(0, Math.round((s.cash - 50000) * 0.15));
      s.cash -= tax;
      shift(p, { purse: 26, voice: 2, standing: -8 });
      return say(
        `You taxed savings. ${tax ? `Your own bill came to ${money(tax)}. You posted a photo of it.` : "People with yachts discovered they’d always meant to live abroad."}`,
      );
    }
    case "print":
      s.cash -= Math.max(0, Math.round(s.cash * 0.12));
      shift(p, { purse: 20, services: -8, voice: -10 });
      return say(
        "You printed it. A loaf costs eight dollars. Everybody’s savings are worth less, including yours.",
      );
    case "army":
      shift(p, { voice: 6, purse: -4 });
      return say(
        "Helicopters had the children off by noon. You ate a sandwich standing up and cried in a cupboard for two minutes. Nobody knows about the cupboard.",
      );
    case "boots":
      s.energy = Math.max(0, s.energy - 15);
      shift(p, { voice: 11, standing: 2, purse: -4 });
      return say(
        "You passed sandbags for six hours beside a man who told you exactly what he thought of you. Neither of you stopped passing.",
      );
    case "wait":
      shift(p, { voice: -16, services: -4 });
      feel(-8);
      return say(
        "You finished the summit. There’s a photo of you laughing at dinner, taken in the same minute the road went.",
      );
    case "rescue":
      shift(p, { purse: -18, voice: -5 });
      return say(
        "You rescued the bank. Its directors thanked you and paid themselves their bonuses.",
      );
    case "fall":
      s.cash -= Math.max(0, Math.round(s.cash * 0.2));
      shift(p, { voice: -4, services: -6, purse: 3 });
      return say(
        "The bank fell. You queued in the rain with everyone else for what was left of your savings. A man in front of you offered you half his umbrella.",
      );
    case "warn":
      soil(s, "bribe");
      shift(p, { services: -6, purse: 3, voice: -4 });
      return say(
        "You moved your savings on Friday. The bank fell on Monday. One clerk processed the transfer, and she lost hers.",
      );
    case "troops":
      p.seen.push("war:on");
      shift(p, { voice: 8, purse: -12 });
      feel(-6);
      return say(
        "You gave the order at 6:14 in the evening. It’s one sentence long. You’d thought there would be more to it.",
      );
    case "medics":
      p.seen.push("war:aid");
      shift(p, { voice: 2, purse: -6, standing: 2 });
      return say(
        "You sent doctors and opened the ports. Two families moved in above the bakery on your old street. One of them now owns the bakery.",
      );
    case "refuse":
      p.seen.push("war:out");
      shift(p, { voice: -5, standing: -3 });
      feel(-4);
      return say(
        "You stayed out. The ambassador finished their tea, washed the cup and said they understood. The strait fell in the spring.",
      );
    case "write":
      shift(p, { voice: 4 });
      feel(-10);
      return say(
        "You wrote nineteen letters. One came back, torn in half, with nothing added. You keep it in your desk.",
      );
    case "home":
      p.seen = p.seen.filter((k) => k !== "war:on");
      p.seen.push("war:lost");
      shift(p, { voice: -3, standing: -6 });
      return say(
        "You brought them home. Their families were at the dock. Some people threw flowers and some turned their backs, and you couldn’t blame either.",
      );
    case "surge": {
      p.seen = p.seen.filter((k) => k !== "war:on");
      const won = yearRoll(s, "pol:war") < 0.45;
      p.seen.push(won ? "war:won" : "war:lost");
      shift(p, won ? { voice: 16, purse: -10 } : { voice: -20, purse: -16 });
      feel(won ? 0 : -12);
      return say(
        won
          ? "It ended in the autumn. There was a parade. The blue folders stopped, and you noticed every Friday."
          : "It didn’t finish. It only got bigger. You signed the retreat with the same pen.",
      );
    }
    case "nine":
      shift(p, { purse: -9, services: 9, voice: 5 });
      return say(
        "You gave them 9%. They sang one more, for the cameras, and went back to work.",
      );
    case "four":
      shift(p, { services: -7, voice: -5 });
      return say(
        "It took eleven weeks. They settled for 5% and never forgave the 4.",
      );
    case "ban":
      shift(p, { services: -9, voice: -9, standing: 5 });
      return say(
        "You made the strike illegal. The first person arrested had delivered nine hundred babies.",
      );
    case "seize":
      p.grip = Math.min(3, p.grip + 1);
      shift(p, { standing: 15, voice: -8 });
      friend.trust = clamp(friend.trust - 15);
      return say(
        p.grip === 1
          ? "You signed it. The year went by very quickly and you did get a lot done."
          : `${reporter} is still in prison. The next election will be counted down the corridor from your office. It’s quiet at work.`,
      );
    case "refuse2":
      shift(p, { voice: 3 });
      return say(
        `You tore it up. ${aide} said it had only been a suggestion, and picked up every piece.`,
      );
    case "undo":
      p.grip = 0;
      shift(p, { voice: 6, standing: -12 });
      return say(
        `You gave it all back. ${reporter} walked out of a side door, looked at the sky and wrote the worst article about you that anyone ever has.`,
      );
    case "unveil":
      p.grip = 3;
      shift(p, { voice: -8 });
      return say(
        "You pulled the cord. Everybody clapped, and nobody wanted to be the first to stop. It went on for six minutes.",
      );
    case "melt":
      p.grip = 1;
      shift(p, { voice: 8 });
      return say(
        "You had it melted down for playground railings, and put the vote counters back where you’d found them.",
      );
    case "shoot":
      p.seen.push("shoot");
      feel(-20);
      if (yearRoll(s, "pol:order") < 0.35) {
        p.grip = 3;
        shift(p, { voice: -25 });
        return say(
          "They did what you wrote down. The square was hosed clean by morning. No one says its name in front of you.",
        );
      }
      fall(s, 90);
      return say(
        "The general read your order aloud to the soldiers and let them decide. They put their rifles down on the steps, one at a time. The police came for you before midnight.",
      );
    case "speak":
      feel(-6);
      shift(p, { voice: 10 });
      fall(s, 45);
      return say(
        "You went out alone and told them there’d be a real vote, and that you wouldn’t be in it. Someone threw a shoe. Then they let you walk through.",
      );
    case "flee":
      s.cash = Math.round(Math.max(0, s.cash) * 0.4) + Math.min(0, s.cash);
      fall(s, 75);
      return say(
        "The helicopter got as far as the airfield. The pilot had a cousin in the square.",
      );
    case "bribe":
      s.cash += 80000;
      soil(s, "bribe");
      return say(
        "You took it. The park is a car park now. You’ve never liked driving past it.",
      );
    case "report":
      shift(p, { voice: 9, standing: -3 });
      return say(
        "You took the envelope to the police with the lunch bill inside. Two of your colleagues have stopped having lunch.",
      );
    case "chair":
      return say(
        "You left it on the chair. The waiter ran after you with it. You had to say it wasn’t yours twice.",
      );
    case "favour":
      s.cash += 60000;
      soil(s, "bribe");
      shiftCrime(beginCrime(s), { heat: -15, respect: 8 });
      return say(
        "The paper got lost. They patted your cheek on the way out, as if you were nine.",
      );
    case "nofavour":
      s.fitness = clamp(s.fitness - 12);
      return say(
        "You said no. They nodded and left the photo on your desk. Your car was on fire by the weekend.",
      );
    case "confess":
      p.seen.push("told:crew", "told:past");
      shiftCrime(beginCrime(s), { heat: 20 });
      shift(p, { voice: -6, standing: -10 });
      return say(
        `You rang ${reporter} yourself and told them who you used to be. It was the most-read article of the year. Some people sent hate and some sent job applications.`,
      );
    case "claim":
      s.cash += 15000;
      soil(s, "expenses");
      return say("It went through in a day. The hot tub seats six.");
    case "honest":
      shift(p, { voice: 2 });
      return say(
        "You claimed for the train. The finance office rang to check there hadn’t been a mistake.",
      );
    case "guard":
      feel(-4);
      return say(
        "Two officers live in your hall now. One of them is excellent at crosswords.",
      );
    case "open":
      shift(p, { voice: 7 });
      return say(
        "You held the Saturday meeting with cardboard in the window. More people came than ever, and somebody brought a glazier.",
      );
    case "stop":
      leaveOffice(s);
      p.left = s.age;
      feel(6);
      return say(
        "You gave up the seat. You wanted to be able to leave a curtain open.",
      );
    case "holiday":
      peer.closeness = clamp(peer.closeness + 14);
      peer.trust = clamp(peer.trust + 8);
      shift(p, { standing: -6, voice: -2 });
      feel(8);
      return say(
        `You and ${peer.name} rented a hut with no signal. The government had a small crisis without you, and it was fine.`,
      );
    case "after":
      peer.trust = clamp(peer.trust - 10);
      return say(
        `You said it would be different after the election. ${peer.name} asked which one.`,
      );
    case "lonely":
      peer.closeness = clamp(peer.closeness - 18);
      return say(
        `You said this is what the job is. ${peer.name} said they hadn’t applied for it.`,
      );
    case "truth":
      s.memories.push("pol:truth");
      feel(-3);
      return say(
        "You told them the truth. They thought about it through a whole bowl of cereal. “You should say sorry to him, then.” You did.",
      );
    case "move":
      s.cash -= Math.min(20000, Math.max(0, s.cash));
      shift(p, { voice: -6 });
      return say(
        "You moved them to a school with a boathouse. The papers printed the fees next to your speech about education.",
      );
    case "nothing":
      feel(-5);
      return say(
        "It didn’t blow over. They stopped telling you about it, which looked the same from your office.",
      );
    case "laugh":
      feel(5);
      for (const who of familyParents(s))
        s.people[who].trust = clamp(s.people[who].trust + 8);
      return say(
        "You straightened the sign together. They gave you a lemon cake with the other side’s colours on it.",
      );
    case "argue":
      for (const who of familyParents(s))
        s.people[who].trust = clamp(s.people[who].trust - 10);
      return say(
        "You argued until the food was cold. There were two signs in the garden the next morning.",
      );
    case "apologise":
      feel(4);
      return say(
        `You rang ${aide} and said sorry. There was a long gap. “Chapter twenty,” they said, “if there’s a second edition.”`,
      );
    case "sue":
      s.cash -= Math.min(10000, Math.max(0, s.cash));
      shift(p, { voice: -5 });
      return say("You sent the letter. It sold another sixty thousand copies.");
    case "read":
      feel(-5);
      return say(
        "You read it in one night. You’d have changed two commas and nothing else.",
      );
    case "board":
      s.cash += 90000;
      shift(p, { voice: -10 });
      return say(
        "You went to four meetings and ate very good fish. Nobody ever asked you a question.",
      );
    case "noboard":
      feel(2);
      return say("You turned it down. They looked relieved, then worried.");
    case "food":
      shift(p, { voice: 8 });
      feel(5);
      return say(
        "They paid it to a food bank, once, with a press release. You go on Tuesdays and stack tins.",
      );
    case "listen":
      feel(3);
      return say(
        p.seen.includes("toppled")
          ? "“That one,” the teacher says, and moves them along quickly."
          : p.laws.some((l) => !l.gone)
            ? "“You came here on a bus, didn’t you?” says the teacher, and gets three things wrong. The child has already spotted the fire extinguisher."
            : "“They were prime minister,” the teacher says, and stops there, trying to think of something.",
      );
    case "answer":
      feel(6);
      return say(
        "You told them. It took four minutes. A boy put up his hand and asked if you’d met anyone famous.",
      );
  }
  return false;
}
