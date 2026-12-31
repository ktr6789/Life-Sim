import type { Life } from "../life";
import { changeHome } from "../neighbours";
import { loseJob } from "../justice";
import { brood, natureOf, shift as shiftKid } from "../raising/state";
import { endRelationship } from "../relationships/romance";
import {
  clamp,
  currentHousing,
  familyParents,
  parentLabel,
} from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { onJob, startAfresh } from "../working/state";
import {
  deed,
  mixed,
  chance,
  people,
  tell,
  working,
  type Known,
  type Took,
  type Who,
} from "./state";

// Children only ever hear about it once they’re adults themselves.
const adult = 21;
const childAt = (s: Life, id: "child" | "second") =>
  brood(s).find(
    (c) => c.id === id && c.age >= adult && c.kid.gone === undefined,
  );
// Who there is to know, by the name you’d use.
export function nameOf(s: Life, who: Who): string | null {
  switch (who) {
    case "peer":
      return s.dating ? s.people.peer.name : null;
    case "friend":
      return s.people.friend.name;
    case "mum":
    case "dad":
      // Somebody who carried a family on had other parents, and the lines are about these two.
      return !s.lineage &&
        familyParents(s).includes(who) &&
        s.age < s.people[who].lostAt
        ? parentLabel(s, who)
        : null;
    case "child":
    case "second":
      return childAt(s, who)?.name ?? null;
    case "landlord":
      return s.mortgage === undefined &&
        ["studio", "together", "share"].includes(currentHousing(s))
        ? "your landlord"
        : null;
    case "bank":
      return "the bank";
    case "boss":
      return onJob(s) && s.age < retirementAge ? "your boss" : null;
    case "town":
      return "everybody";
  }
}
export const knownBy = (s: Life, who: Who) => {
  const name = nameOf(s, who);
  return s.nights!.knows.find(
    (k) => k.who === who && (name === null || k.name === name),
  );
};
export const unaware = (s: Life) =>
  people.filter((who) => nameOf(s, who) && !knownBy(s, who));
export const outToTown = (s: Life) =>
  !!s.nights?.knows.some((k) => k.who === "town");

// People who’d rather have heard it from you.
function mood(s: Life, who: Who, how: Known["how"], extra: number): Took {
  const told = how === "told" ? 12 : -14;
  let near = 40;
  if (who === "peer" || who === "friend") {
    const p = s.people[who];
    near = (p.trust + p.closeness) / 2;
  } else if (who === "mum" || who === "dad") {
    const p = s.people[who];
    near = (p.trust + p.closeness) / 2 - (p.strict ? 22 : 0);
  } else if (who === "child" || who === "second") {
    const c = childAt(s, who);
    near = c
      ? (c.kid.warm + c.kid.trust) / 2 +
        (["mule", "boss"].includes(natureOf(s, who)) ? -6 : 6)
      : 40;
  }
  const n = near + told + extra + (chance(s, "took:" + who) - 0.5) * 36;
  return n >= 52 ? "well" : n >= 28 ? "quietly" : "badly";
}
type Lines = Record<Took, string[]>;
const lines: Record<Who, Lines> = {
  peer: {
    well: [
      "{name} asked three questions. The third one was whether you’d eaten.",
      "{name} said, “Right,” and then, a minute later, “Is it cold in there?”",
    ],
    quietly: [
      "{name} said it was fine. {name} has been saying it’s fine since Tuesday.",
      "{name} went for a walk and came back with milk. There were already two in the fridge.",
    ],
    badly: [
      "{name} wanted to know how long. You told the truth, and it was longer than you’d been hoping it would sound.",
      "{name} slept at the edge of the bed, on the outside, with a coat on.",
    ],
  },
  mum: {
    well: [
      "{name} put the kettle on, and said that her own aunt had been “in the theatre”. She did the quote marks with a biscuit.",
      "{name} asked if they gave you a proper break. She’s since told a neighbour that you’re in hospitality, with a look.",
    ],
    quietly: [
      "{name} said, “As long as you’re safe,” and went to check something that was already off.",
      "{name} hasn’t mentioned it. She has sent you a torch.",
    ],
    badly: [
      "{name} asked what she was supposed to tell people. You hadn’t known there were people.",
      "{name} cried, and then was angry about crying. Your photograph’s gone from the hall. It’s in the bedroom, you found out later.",
    ],
  },
  dad: {
    well: [
      "{name} thought about it for a whole advert break. “Is there a pension?” he said.",
      "{name} said that he’d done nights for eleven years, and nobody had ever asked him if he was all right. Then he asked.",
    ],
    quietly: [
      "{name} said, “Righto.” He’s fixed your back gate, which wasn’t broken.",
      "{name} nodded at the television. He’s started turning the sound down when you come in.",
    ],
    badly: [
      "{name} went out to the shed. The light stayed on until two. He didn’t come in and he wasn’t making anything.",
      "{name} said that he hadn’t brought you up for that. You asked what for. He couldn’t think.",
    ],
  },
  friend: {
    well: [
      "{name} had known for a year. They’d been waiting for you to bring it up, and they had a list of questions about tax.",
      "{name} said, “Oh, thank God. I thought you were in a pyramid scheme.”",
    ],
    quietly: [
      "{name} said it was none of their business, in the voice of somebody whose business it is.",
      "{name} laughed at the wrong place, and heard it, and bought you a drink.",
    ],
    badly: [
      "{name} said, “You could have asked me for money.” It was meant kindly. It stayed in the room for the rest of the evening.",
      "{name} told somebody. You know because of how the somebody held the door.",
    ],
  },
  child: {
    well: [
      "{name} listened to the end. “So you worked nights,” they said, “and then you made my breakfast.”",
      "{name} said that it explained the sleeping. They’d thought for years that you just didn’t like mornings.",
    ],
    quietly: [
      "{name} said they’d need a bit of time with it. They rang on the Sunday, as usual, and talked about guttering.",
      "{name} asked who else knew. You could see them going back through every parents’ evening.",
    ],
    badly: [
      "{name} asked why you hadn’t said. You had an answer. You’d had it ready for years, and it didn’t work.",
      "{name} got up and washed a clean cup.",
    ],
  },
  second: {
    well: [
      "{name} said, “I know. I found a tax letter when I was twenty.” They’d told nobody. They’d been quite proud of that.",
      "{name} hugged you, and asked if there was anything good in the attic.",
    ],
    quietly: [
      "{name} looked at you for slightly too long, like somebody checking a banknote.",
      "{name} said it was your life. It took them a month to come round again.",
    ],
    badly: [
      "{name} said they’d have to tell the person they’re marrying. They said it as if there’d be a form.",
      "{name} left before the pudding. You ate both.",
    ],
  },
  landlord: {
    well: [
      "Your landlord asked if you’d be paying in cash. When you said yes, he looked at you with real affection.",
      "Your landlord said that you were the quietest tenant he’d ever had, and he didn’t mind if you were an owl.",
    ],
    quietly: [
      "Your landlord says that it’s fine, and that the rent’s fine, and could you use the back door.",
      "Your landlord has started coming round to look at the boiler. It’s a new boiler.",
    ],
    badly: [
      "Your landlord gave you notice. The letter said “change of use”. You’d changed nothing. It’s a bedsit.",
      "Your landlord wants the room back for a nephew. You’ve met the nephew. He lives in a castle, in Fife.",
    ],
  },
  bank: {
    well: [
      "The woman at the bank typed for a while. “Self-employed, entertainment,” she said. “I’ve got four of you this week.”",
      "The bank put you down as “performing arts”. There was a box for the instrument. You put “various”.",
    ],
    quietly: [
      "The bank thanked you for being open with them, and has asked for your payslips every month since. You don’t get payslips. You explain that, every month.",
      "The bank wrote to say that nothing had changed. They’d never written before.",
    ],
    badly: [
      "The bank says that you’re “outside its appetite”. The man on the phone wouldn’t say what that meant. He was eating something.",
      "The bank asked where the money came from. You told them. There was a click, and then some music.",
    ],
  },
  boss: {
    well: [
      "Your boss shut the door and said, “My sister put herself through law school.” Then you both talked about the printer.",
      "Your boss said she couldn’t see what it had to do with stationery.",
    ],
    quietly: [
      "Your boss thanked you for your honesty. You’ve been taken off the front desk, “for variety”.",
      "Your boss said that it changed nothing. At the summer do, he introduced you as “a colourful character”.",
    ],
    badly: [
      "They let you go for “fit”. You asked what didn’t fit. Somebody from upstairs looked at a plant.",
      "You were asked to clear your desk. One person helped you carry it. The rest had found something on the ceiling.",
    ],
  },
  town: {
    well: [
      "By Friday everybody knew. The man at the fish shop gave you an extra piece. You’ve decided it was meant nicely.",
      "It went round the whole town in a day. Then a pipe burst in the high street, and they all had that instead.",
    ],
    quietly: [
      "Everybody knows. Nobody says. The queue at the chemist goes very quiet and very straight.",
      "It’s out. People say good morning a bit too well.",
    ],
    badly: [
      "Somebody wrote a word on your bin. They’d spelled it right. You painted over it, and next door came out and held the tin.",
      "Everybody knows, and some of them have been waiting for years for a thing like this to know. You did your shopping in the next town until the spring.",
    ],
  },
};
const plainly: Record<Took, string> = {
  well: "They took it well.",
  quietly: "They didn’t say much.",
  badly: "They took it badly.",
};
// Somebody finds out, by whatever road. What they do about it isn’t up to you.
export function learn(
  s: Life,
  who: Who,
  how: Known["how"],
  extra = 0,
  silent = false,
) {
  const n = s.nights!;
  const name = nameOf(s, who);
  if (!name || knownBy(s, who)) return;
  const took = mood(s, who, how, extra);
  n.knows = n.knows.filter((k) => !(k.who === who && k.name === name));
  n.knows.push({ who, name, how, took, age: s.age });
  if (!silent) {
    const pair = lines[who][took];
    const said = pair[Math.floor(chance(s, "said:" + who) * pair.length)];
    // Your own word for a parent takes a small letter in the middle of a sentence, and these all start one.
    tell(
      s,
      said.replaceAll("{name}", name),
      (who === "town"
        ? "People know about your private work. "
        : name[0].toUpperCase() +
          name.slice(1) +
          " knows about your private work. ") + plainly[took],
    );
  }
  const by = { well: 5, quietly: -5, badly: -16 }[took];
  s.mood = clamp(s.mood + { well: 5, quietly: -2, badly: -8 }[took]);
  switch (who) {
    case "peer": {
      const p = s.people.peer;
      p.trust = clamp(p.trust + Math.round(by * (how === "found" ? 1.4 : 1)));
      p.closeness = clamp(p.closeness + Math.round(by / 2));
      if (took === "badly" && p.trust < 18)
        endRelationship(s, `${p.name} left, and took the good suitcase.`);
      break;
    }
    case "friend":
    case "mum":
    case "dad": {
      const p = s.people[who];
      p.trust = clamp(p.trust + by);
      p.closeness = clamp(p.closeness + Math.round(by / 2));
      break;
    }
    case "child":
    case "second": {
      const c = childAt(s, who);
      if (c) shiftKid(s, c, { warm: by, trust: how === "told" ? 4 : -4 });
      break;
    }
    case "landlord":
      if (took === "badly" && currentHousing(s) === "studio") {
        s.home = "Temporary room";
        changeHome(s);
        deed(s, "evicted");
      }
      break;
    case "bank":
      if (took === "badly") freeze(s);
      break;
    case "boss":
      if (took === "badly" && s.pay > 0) {
        if (s.working) {
          startAfresh(s);
          s.working.due = [];
          s.working.out = { since: s.age, how: "sacked" };
        }
        if (s.living) {
          delete s.living.role;
          delete s.living.cut;
        }
        loseJob(s);
        delete s.workload;
        deed(s, "sacked");
      }
      break;
    case "town":
      // Everybody who hadn’t heard it from you has now heard it from somebody else.
      for (const other of ["peer", "mum", "dad", "friend"] as const)
        learn(s, other, "found", 8, true);
      n.heat = Math.min(n.heat, 40);
  }
}
// Part of your savings, behind a sentence with “pending” in it.
export function freeze(s: Life) {
  const n = s.nights!;
  if (n.held) return;
  const part = Math.min(
    25000,
    Math.floor((Math.max(0, s.cash) * 0.4) / 10) * 10,
  );
  if (part < 200) return;
  s.cash -= part;
  n.held = part;
  n.heldAt = s.age;
  if (mixed(s) && !n.due.some((d) => d.key === "frozen"))
    n.due.push({ key: "frozen", age: s.age + (working(s) ? 1 : 0) });
}
export function thaw(s: Life, keep = 1) {
  const n = s.nights!;
  const back = Math.round(n.held * keep);
  s.cash += back;
  n.held = 0;
  delete n.heldAt;
  n.due = n.due.filter((d) => d.key !== "frozen");
  return back;
}
