import type { Choice, Life } from "../life";
import { endRelationship, married } from "../relationships/romance";
import { children } from "../relationships/parenting";
import { clamp, currentHousing, money } from "../relationships/shared";
import { closeMoney } from "../relationships/sharedMoney";
import { retirementAge } from "../retirementWork";
import { homePlan, settlement, type Context } from "./plan";
import {
  arises,
  atHome,
  benefitRate,
  cheer,
  committee,
  earner,
  gain,
  minors,
  note,
  partnerId,
  partnerPay,
  percent,
  pupils,
  rival,
  shift,
  sidelines,
  syncPartner,
  wins,
} from "./state";

const stayOdds = 25;
const permit = 800;
const orderCost = 900;
const orderPays = 6500;
const ev = (key: string) => "hearth:ev:" + key;

// Losing a partner to old age. Their name stays in your story and out of your contacts.
function widow(s: Life) {
  const peer = s.people.peer;
  const wed = married(s);
  if (currentHousing(s) === "together") s.home = "Studio";
  closeMoney(s, "loss");
  s.dating = false;
  s.memories = s.memories.filter(
    (k) => !/^peer:(apart\d|promise|ritual)$/.test(k) && k !== "will:partner",
  );
  s.memories.push("peer:lost:" + s.age);
  peer.closeness = 0;
  if (s.lovers) {
    delete s.lovers.open;
    s.lovers.risk = 0;
  }
  const h = s.homeLife!;
  delete h.terms;
  delete h.them;
  delete h.cover;
  delete h.saving;
  h.seen.push("widowed:" + peer.name);
  if (wed) {
    h.gap = 0;
    if (s.age >= retirementAge) s.pay = Math.max(s.pay, s.living ? 2600 : 3100);
    s.cash += 20000;
  }
  cheer(s, -25);
  const mind = (s.mind ??= {
    stress: 0,
    struggling: false,
    waiting: false,
    reason: "grief",
  });
  mind.reason = "grief";
  mind.stress = Math.min(10, mind.stress + 4);
  note(
    s,
    `${peer.name} died on a Tuesday in their sleep. You’d gone down to put the kettle on. You made two cups.` +
      (wed
        ? ` Their pension comes to you now, and ${money(20000)} they’d put by.`
        : ""),
  );
}

export function homeBirthday(s: Life): Choice | null {
  const h = s.homeLife;
  if (!h || !atHome(s) || s.age >= s.end) return null;
  const peer = s.people.peer;
  const friend = s.people.friend;
  const enemy = rival(s);
  const years = s.age - h.since!;
  const kids = minors(s);
  const paid = earner(s) && partnerPay(s) > 0 && s.age < retirementAge;
  const them = "@" + partnerId(s);
  if (h.owed) return settlement(s);
  if (
    s.age >= 64 &&
    earner(s) &&
    !kids.length &&
    h.them &&
    s.age - h.them.since >= 3 &&
    arises(s, "widow" + them, 0.45, 0.07)
  ) {
    const name = peer.name;
    widow(s);
    return {
      title: "One cup",
      text: `The house is full of flowers and casseroles. ${name}’s coat is still on the hook. The undertaker wants to know if you’d like doves.`,
      options: {
        [ev("wake")]: "Open the house to everyone",
        [ev("quiet")]: "Send everyone home",
      },
    };
  }
  if (h.saving && h.tin >= 1500 && paid && arises(s, "tin" + them, 0.5, 0.3))
    return {
      title: "Behind the lentils",
      text: `${peer.name} decided to make soup. The flour tin is open on the table with ${money(h.tin)} in it. “Were you going to tell me, or were you going to leave me?”`,
      options: {
        [ev("tinshare")]: `Put it in the joint pile · ${money(h.tin)}`,
        [ev("tinkeep")]: "Say everyone needs a door they can open",
        [ev("tinlie")]: "Say it was for their birthday",
      },
    };
  if (paid && years >= 1 && arises(s, "laidoff" + them, 0.35, 0.09)) {
    h.them!.out = s.age;
    return {
      title: `${peer.name} is home early`,
      text: `It’s two in the afternoon and ${peer.name} is in the hall with a box and a pot plant. Their work has let the whole floor go. There’s ${money(18000)} in redundancy pay, and no wage until they find something.`,
      options: {
        [ev("swap")]: "Swap. You find a job and they run the house",
        [ev("wait")]: "Claim benefits and wait it out together",
        [ev("fret")]: "Tell them to get back out there",
      },
    };
  }
  if (
    h.terms === "grudging" &&
    paid &&
    peer.trust < 50 &&
    arises(s, "card" + them, 0.6, 0.35)
  )
    return {
      title: "Card declined",
      text: `The card doesn’t work at the till. There’s a queue. ${peer.name} has cut the limit without saying so. “Just tell me what you need and I’ll look at it.”`,
      options: {
        [ev("receipts")]: "Show them the receipts",
        [ev("strike")]: "Stop doing anything until it’s fixed",
        [ev("leave")]: h.tin
          ? `Leave them, with the ${money(h.tin)} in the tin`
          : "Leave them",
      },
    };
  // Couples who keep a weekly tradition talk before it comes to this (D72).
  if (
    h.them &&
    paid &&
    s.age - h.them.since >= 12 &&
    !s.memories.includes("peer:ritual") &&
    arises(s, "gone" + them, peer.closeness < 50 ? 0.5 : 0.2, 0.1)
  )
    return {
      title: `${s.age - h.them.since} years`,
      text: `${peer.name} waits until the dishwasher finishes. “I’ve met someone at work.” You ask what they talk about. “Work,” ${peer.name} says. You haven’t had a wage in ${years} years.`,
      options: {
        [ev("beg")]: `Ask them to stay · ${stayOdds}%`,
        [ev("bags")]: "Pack their bags for them, badly",
        [ev("lawyer")]: "Say nothing and photograph the bank statements",
      },
    };
  if (
    s.age < 75 &&
    years >= 1 &&
    !kids.length &&
    children(s).some((c) => c.age >= 18 && c.age <= 20) &&
    !h.seen.includes("empty")
  ) {
    h.seen.push("empty");
    const last = children(s).reduce((a, b) => (b.age < a.age ? b : a));
    return {
      title: "The house is too tidy",
      text: `${last.name} took the good suitcase. You cooked for one too many and stood there holding the plate. It’s four in the afternoon and nobody needs anything.`,
      options: {
        [ev("lodger")]: "Rent out the room · $4,500 for the year",
        [ev("street")]: `Give the afternoons to ${committee(s)}`,
        [ev("mine")]: "Take the room for yourself",
        ...(s.age < retirementAge
          ? { [ev("working")]: "Think about going back to work" }
          : {}),
      },
    };
  }
  if (h.post >= 2 && h.heat >= 40 && arises(s, "coup", 0.75, 0.4))
    return {
      title: "Item nine, any other business",
      text: `${enemy} has called a vote of no confidence in you. They’ve brought a projector. Slide one is a photograph of your recycling.`,
      options: {
        [ev("fight")]: `Fight it on the night · ${coupOdds(s)}%`,
        [ev("deal")]: `Offer ${enemy} your job in exchange for quiet`,
        [ev("walk")]: "Walk out and take the urn",
      },
    };
  if (!h.seen.includes("rival") && arises(s, "rival", 0.8, 0.3)) {
    shift(h, { heat: 25 });
    return {
      title: pupils(s).length ? "The cake rota" : "The hedge",
      text: pupils(s).length
        ? `${enemy} has moved you to the washing-up at the school fair. Your name is on the rota in smaller type. “It’s just that some people’s sponges travel better.”`
        : `${enemy} has cut the shared hedge down to the knee without asking. “It was blocking the light.” It was your side of the light.`,
      options: {
        [ev("war")]: "Go to war",
        [ev("polite")]: "Be so polite that it hurts",
        [ev("shrug")]: "Let it go",
      },
    };
  }
  if (years >= 2 && arises(s, "invisible", 0.7, 0.2))
    return {
      title: "And what do you do?",
      text: `A man at ${friend.name}’s party asks what you do. You tell him. He looks over your shoulder for somebody else, still holding your hand.`,
      options: {
        [ev("proud")]: "Tell him exactly what you do",
        [ev("spy")]: "Say you’re not allowed to talk about it",
        [ev("go")]: "Go and find the dog",
      },
    };
  if (years >= 2 && friend.trust >= 35 && arises(s, "envy", 0.7, 0.18))
    return {
      title: `${friend.name} is on your kitchen floor`,
      text: `${friend.name} came round after work and lay down on the tiles. “You get to be here all day.” They have a pension, a lanyard and a rash. Some mornings you’d have given anything for the lanyard.`,
      options: {
        [ev("trade")]: "Tell them you envy them too",
        [ev("week")]: "Offer to swap lives for a week",
        [ev("bite")]: "Tell them they have no idea",
      },
    };
  if (
    h.side &&
    h.side.size >= 2 &&
    h.side.size < 4 &&
    s.cash >= orderCost &&
    arises(s, "order", 0.6, 0.25)
  )
    return {
      title: "Two hundred by Friday",
      text: `A hotel has found ${sidelines[h.side.kind].name.toLowerCase()}. They want two hundred of everything by Friday. You have one oven, one pair of hands and a good name.`,
      options: {
        [ev("yes")]:
          `Say yes · ${orderOdds(s)}% · costs ${money(orderCost)}, pays ${money(orderPays)}`,
        [ev("small")]: "Tell them you don’t do Fridays",
      },
    };
  if (h.side && h.side.size >= 2 && arises(s, "inspect", 0.45, 0.2))
    return {
      title: "A visit from the council",
      text: "Someone has told the council you’re trading from home. A woman with a clipboard is looking at your ceiling. She’s reasonable. The form isn’t.",
      options: {
        ...(s.cash >= permit
          ? { [ev("permit")]: `Get the permit · ${money(permit)}` }
          : {}),
        [ev("chance")]: "Carry on quietly · 40% chance of a $2,500 fine",
        [ev("shut")]: "Pack it in",
      },
    };
  if (
    years >= 1 &&
    !(s.missing !== undefined && s.home === "Temporary room") &&
    arises(s, "flood", 0.55, 0.12)
  )
    return {
      title: "The drains come up",
      text: "It has rained for nine days. The street is under a foot of water and your house is two steps higher than the rest. Four households are looking at your front door.",
      options: {
        [ev("ark")]: "Take everyone in · hard on the house",
        ...(s.cash >= 150
          ? { [ev("soup")]: `Send out food and blankets · ${money(150)}` }
          : {}),
        [ev("door")]: "Pretend to be out",
      },
    };
  if (years >= 3 && (earner(s) || kids.length) && arises(s, "ill", 0.55, 0.12))
    return {
      title: "Flat on your back",
      text: "You have a fever and can’t stand up. Through the wall you can hear someone looking for a saucepan. It’s been twenty minutes. There are only two places it could be.",
      options: {
        [ev("bed")]: "Stay in bed and let them find it",
        [ev("up")]: "Get up and do it yourself",
      },
    };
  if (paid && years >= 4 && arises(s, "strike", 0.55, 0.2))
    return {
      title: "Where do the towels live?",
      text: `${peer.name} has asked where the towels live. They’ve lived there for years. You realise you’re the only person in this house who knows when anything runs out.`,
      options: {
        [ev("strike")]: "Go on strike for a week",
        [ev("list")]: "Write the whole job down and hand it over",
        [ev("towels")]: "Get them a towel",
      },
    };
  if (
    h.house < 25 &&
    h.focus !== "house" &&
    arises(s, "slide:" + Math.floor(s.age / 10), 0.8, 0.5)
  )
    return {
      title: "The chair has gone",
      text: "You can’t find the armchair. It’s under there somewhere. Someone’s coming on Saturday, and you’ve considered telling them you’ve moved.",
      options: {
        ...(s.energy >= 40
          ? { [ev("blitz")]: "Clear the lot in a weekend · 40 energy" }
          : {}),
        [ev("cancel")]: "Cancel Saturday",
        [ev("proudmess")]: "Let them see it",
      },
    };
  if (
    h.benefit &&
    s.age < retirementAge &&
    benefitRate(s) > 0 &&
    arises(s, "review:" + Math.floor(s.age / 6), 0.7, 0.3)
  )
    return {
      title: "A letter about your payments",
      text: "You have to prove you are who you were. The appointment is at nine, two buses away. If you miss it, the payments stop for a year.",
      options: {
        ...(s.energy >= 20
          ? { [ev("attend")]: "Go, with every document you own · 20 energy" }
          : {}),
        [ev("skip")]: "Bin the letter · no benefits this year",
      },
    };
  return null;
}
const coupOdds = (s: Life) => {
  const h = s.homeLife!;
  return percent(25 + h.standing * 0.55 + h.skills.run * 0.2 - h.heat * 0.15);
};
const orderOdds = (s: Life) => {
  const h = s.homeLife!;
  return percent(35 + h.skills[sidelines[h.side!.kind].skill] * 0.6);
};
export function homeEvent(s: Life, id: string, ctx: Context): boolean {
  const h = s.homeLife;
  if (!h) return false;
  const peer = s.people.peer;
  const friend = s.people.friend;
  const enemy = rival(s);
  const trust = (by: number) => {
    peer.trust = clamp(peer.trust + by);
  };
  const close = (by: number) => {
    peer.closeness = clamp(peer.closeness + by);
  };
  // A break-up goes straight on to what your years at home were worth.
  const split = (text: string) => {
    if (h.terms === "shared" && s.cash > 1000) {
      const half = Math.round(s.cash * 0.4);
      s.cash -= half;
      text += ` ${money(half)} left the joint account the same night.`;
    }
    endRelationship(s, text);
    syncPartner(s);
    s.choice = settlement(s);
  };
  switch (id) {
    case "wake":
      shift(h, { standing: 8 });
      friend.closeness = clamp(friend.closeness + 6);
      cheer(s, 6);
      note(
        s,
        "Sixty people came. They told stories you hadn’t heard, and one you’d been told differently. Somebody washed every plate you own.",
      );
      return true;
    case "quiet":
      cheer(s, 3);
      note(
        s,
        "You sent them home with their own casseroles. You wore the coat to put the bins out.",
      );
      return true;
    case "tinshare":
      s.cash += h.tin;
      h.tin = 0;
      delete h.saving;
      trust(4);
      note(
        s,
        `You tipped it all out on the table. ${peer.name} counted it, then counted the years. They looked sorrier than you’d expected.`,
      );
      return true;
    case "tinkeep":
      trust(-10);
      if (wins(s, "tinkeep", 50)) {
        close(6);
        note(
          s,
          `${peer.name} put the lid back on and put the tin back behind the lentils. “How much would a proper one cost?”`,
        );
      } else
        note(
          s,
          `${peer.name} didn’t speak at supper. The tin stayed where it was. So did the question.`,
        );
      return true;
    case "tinlie": {
      const gift = Math.min(h.tin, 1500);
      h.tin -= gift;
      if (wins(s, "tinlie", 45)) {
        close(5);
        note(
          s,
          `So now ${peer.name} is getting a boat weekend for their birthday. You smiled all the way through it.`,
        );
      } else {
        trust(-18);
        note(
          s,
          `“My birthday was in March.” You bought ${peer.name} something anyway. It hasn’t been out of the box.`,
        );
      }
      return true;
    }
    case "swap":
      s.cash += 18000;
      close(4);
      note(
        s,
        `${peer.name} asked where the iron was. You asked where the ironing was. You both laughed for longer than it deserved.`,
      );
      // Someone who knows the household is looking makes the first application easier.
      h.skills.run = clamp(h.skills.run + 10);
      if (atHome(s) && s.age < retirementAge) s.choice = homePlan(s, ctx.costs);
      return true;
    case "wait":
      s.cash += 18000;
      h.benefit = true;
      close(5);
      note(
        s,
        `You and ${peer.name} were both home on a weekday. It was awkward by eleven and lovely by three. They reorganised your spices. You put them back.`,
      );
      return true;
    case "fret":
      s.cash += 18000;
      trust(-6);
      close(-5);
      if (h.them && wins(s, "fret", 55)) {
        delete h.them.out;
        note(
          s,
          `${peer.name} found something in nine weeks. It’s further away and they don’t talk about it.`,
        );
      } else
        note(
          s,
          `${peer.name} went out every morning in a suit. In the sixth week you found out they’d been going to the library.`,
        );
      return true;
    case "receipts":
      cheer(s, -8);
      trust(5);
      note(
        s,
        `You kept the receipts in a shoebox and ${peer.name} went through them on Sundays. You started buying yourself nothing, so there’d be nothing to explain.`,
      );
      return true;
    case "leave":
      cheer(s, 8);
      split(
        `You left ${peer.name} on a Thursday, which is bin day. You took the bins out first.`,
      );
      return true;
    case "strike":
      shift(h, { house: -15 });
      if (wins(s, "strike", 60)) {
        close(6);
        trust(3);
        if (h.terms === "grudging") h.terms = "allowance";
        note(
          s,
          `By Wednesday there were no forks. On Friday ${peer.name} found the vacuum cleaner by themselves and stood there holding it. Things have been different since.`,
        );
      } else {
        close(-6);
        cheer(s, -4);
        note(
          s,
          `You went on strike for a week. ${peer.name} ate toast and said nothing. On the eighth day you did nine loads of washing.`,
        );
      }
      return true;
    case "beg":
      if (wins(s, "beg", stayOdds)) {
        close(-10);
        trust(-15);
        cheer(s, -8);
        note(
          s,
          `${peer.name} stayed. They changed jobs. You’ve both learned to say “my old work” in a normal voice.`,
        );
      } else {
        cheer(s, -20);
        split(
          `You asked ${peer.name} to stay. They were kind about it, and that was how you knew.`,
        );
      }
      return true;
    case "bags":
      cheer(s, -12);
      split(
        `You packed for ${peer.name}. One shoe from each pair, and the good charger stayed with you.`,
      );
      return true;
    case "lawyer":
      cheer(s, -14);
      split(
        `You said “I see” to ${peer.name} and photographed eleven years of statements while they were in the shower.`,
      );
      if (h.owed) {
        h.owed.sum = Math.round((h.owed.sum * 1.25) / 100) * 100;
        s.choice = settlement(s);
      }
      return true;
    case "lodger":
      s.cash += 4500;
      cheer(s, 2);
      note(
        s,
        "You rented the room to a trainee pilot called Bo, who ate cereal at midnight and called you “Captain”. You were sorry when the year was up.",
      );
      return true;
    case "street":
      h.focus = "street";
      shift(h, { standing: 12 });
      gain(h, "run", 5);
      note(
        s,
        "You gave away your afternoons. By spring you had keys to four other people’s houses and a hall.",
      );
      return true;
    case "mine":
      h.focus = "self";
      cheer(s, 10);
      note(
        s,
        "You painted the room dark green, which nobody else had ever wanted. You shut the door from the inside.",
      );
      return true;
    case "working":
      note(s, "You ironed a shirt with a collar and looked at it for a bit.");
      s.choice = homePlan(s, ctx.costs);
      return true;
    case "fight":
      if (wins(s, "coup", coupOdds(s))) {
        shift(h, { standing: 12, heat: -15 });
        cheer(s, 10);
        note(
          s,
          `You let ${enemy} get to slide thirty. Then you asked who had unblocked the drains in the flood. The vote was fourteen to three. The projector never came back.`,
        );
      } else {
        h.post = 0;
        shift(h, { standing: -15 });
        cheer(s, -12);
        note(
          s,
          `You lost, eight votes to nine. ${enemy} thanked you for your service. You drove round the block twice before you went home.`,
        );
      }
      return true;
    case "deal":
      h.post = 1;
      shift(h, { heat: -30, standing: -3 });
      note(
        s,
        `${enemy} got the title. You kept the keys, the phone numbers and the woman at the council who likes you.`,
      );
      return true;
    case "walk":
      h.post = 0;
      shift(h, { standing: -6, heat: 10 });
      cheer(s, 6);
      note(
        s,
        "You walked out with the urn. It was still hot. They had to have squash for a year.",
      );
      return true;
    case "war":
      shift(h, { heat: 30, standing: 3 });
      cheer(s, 3);
      note(
        s,
        `You went to war with ${enemy}. It started with a strongly worded sponge. There are now two email groups.`,
      );
      return true;
    case "polite":
      shift(h, { heat: 8, standing: 6 });
      gain(h, "run", 4);
      note(
        s,
        `“What a good idea, ${enemy.split(" ")[0]}.” You said it every day for a term. People started to notice who was sweating.`,
      );
      return true;
    case "shrug":
      shift(h, { heat: -20 });
      cheer(s, 4);
      note(s, `You let it go. ${enemy} found this very difficult.`);
      return true;
    case "proud":
      cheer(s, 5);
      shift(h, { standing: 4 });
      note(
        s,
        "You told him: nine hundred meals, three hospital runs, a flood and a budget that balanced. He asked if you had a card.",
      );
      return true;
    case "spy":
      cheer(s, 7);
      note(
        s,
        "You said you weren’t allowed to talk about it. He stood up straighter. By midnight four people had asked you not to look into their taxes.",
      );
      return true;
    case "go":
      cheer(s, -2);
      note(
        s,
        "You spent the party on the back step with a spaniel called Gravy. It asked you nothing. You thought about it on the way home.",
      );
      return true;
    case "trade":
      friend.trust = clamp(friend.trust + 8);
      friend.closeness = clamp(friend.closeness + 6);
      cheer(s, 4);
      note(
        s,
        `You told ${friend.name} you sometimes put on a lanyard from a drawer. They laughed until they had to sit up.`,
      );
      return true;
    case "week":
      friend.closeness = clamp(friend.closeness + 8);
      gain(h, "run", 4);
      cheer(s, 2);
      note(
        s,
        `${friend.name} took a week off and ran your house. They cried on Thursday over a lunchbox. You covered their desk and won an argument about parking.`,
      );
      return true;
    case "bite":
      friend.trust = clamp(friend.trust - 8);
      cheer(s, -3);
      note(
        s,
        `You told ${friend.name} they had no idea. They said you didn’t either. You both meant it.`,
      );
      return true;
    case "yes": {
      if (!h.side || s.cash < orderCost) return false;
      s.cash -= orderCost;
      s.energy = Math.max(0, s.energy - 30);
      if (wins(s, "order", orderOdds(s))) {
        s.cash += orderPays;
        h.earned += orderPays;
        gain(h, sidelines[h.side.kind].skill, 6);
        cheer(s, 8);
        note(
          s,
          `You finished at five on Friday morning with every surface covered. They paid you ${money(orderPays)} and asked about next month. You laughed at them.`,
        );
      } else {
        cheer(s, -8);
        note(
          s,
          "You had a hundred and forty by Friday and a burn shaped like Tasmania. They sent the lot back.",
        );
      }
      return true;
    }
    case "small":
      cheer(s, 4);
      note(
        s,
        "You told the hotel you don’t do Fridays. On Friday you went swimming.",
      );
      return true;
    case "permit":
      if (s.cash < permit) return false;
      s.cash -= permit;
      note(
        s,
        "You got the permit. It’s framed in the kitchen. It says you may have up to four customers and no goats.",
      );
      return true;
    case "chance":
      if (wins(s, "chance", 40)) {
        s.cash -= 2500;
        cheer(s, -5);
        note(
          s,
          "They came back with a second clipboard. The fine was $2,500. You sent it in an envelope with a jar.",
        );
      } else
        note(
          s,
          "You took the sign down and carried on. The woman from the council is now a customer.",
        );
      return true;
    case "shut":
      delete h.side;
      note(
        s,
        "You packed it in. You gave the last of it away at the gate, and it went in ten minutes.",
      );
      return true;
    case "list":
      shift(h, { house: 5 });
      close(3);
      gain(h, "run", 4);
      note(
        s,
        `You wrote down everything you do. It came to eleven pages. ${peer.name} read it twice and took over the bins, the car and all of December.`,
      );
      return true;
    case "towels":
      cheer(s, -2);
      note(s, "You got them a towel.");
      return true;
    case "ark":
      shift(h, { house: -20, standing: 20 });
      gain(h, "run", 8);
      cheer(s, 4);
      note(
        s,
        "Eleven people slept in your house, one of them in the bath. You ran it like a ship. They still go quiet when you walk into the shop, in a good way.",
      );
      return true;
    case "soup":
      s.cash -= 150;
      shift(h, { standing: 9 });
      note(
        s,
        "You passed soup out of the window in anything with a lid. You got back more lids than you gave out.",
      );
      return true;
    case "door":
      shift(h, { standing: -12 });
      note(
        s,
        "You sat on the stairs with the lights off. Somebody knocked, then said, “They’re in. I can see the feet.”",
      );
      return true;
    case "bed":
      shift(h, { house: -10 });
      cheer(s, 5);
      note(
        s,
        "You stayed in bed for six days. They fed you toast in shapes. The kitchen looked like an accident, and everyone had learned where the saucepan lives.",
      );
      return true;
    case "up":
      s.fitness = clamp(s.fitness - 6);
      cheer(s, -6);
      note(
        s,
        "You got up and cooked in a coat. Nobody noticed you were ill until you sat down on the kitchen floor and stayed there.",
      );
      return true;
    case "blitz":
      if (s.energy < 40) return false;
      s.energy -= 40;
      shift(h, { house: 35 });
      cheer(s, 5);
      note(
        s,
        "You filled nineteen bags. Under the last one was the chair, and in the chair was a library book from before you moved in.",
      );
      return true;
    case "cancel":
      shift(h, { standing: -4 });
      cheer(s, -4);
      note(
        s,
        "You said you had a cold. They left soup on the step. You ate it standing up.",
      );
      return true;
    case "proudmess":
      if (wins(s, "mess", 55)) {
        friend.closeness = clamp(friend.closeness + 5);
        cheer(s, 5);
        note(
          s,
          "They looked around, let out a long breath and told you about their own spare room. They stayed until midnight.",
        );
      } else {
        shift(h, { standing: -10 });
        note(
          s,
          `They were lovely about it. By Monday ${enemy} had heard about the bath.`,
        );
      }
      return true;
    case "attend":
      if (s.energy < 20) return false;
      s.energy -= 20;
      note(
        s,
        "You brought every document you own. They looked at one. It took four hours to reach the desk and ninety seconds to leave it.",
      );
      return true;
    case "skip":
      h.cut = s.age;
      cheer(s, -3);
      note(s, "You binned the letter. The payments stopped the same week.");
      return true;
  }
  return false;
}

// Good years don’t need a decision. They just turn up.
export function joys(s: Life) {
  const h = s.homeLife!;
  const peer = s.people.peer.name;
  const [kid] = minors(s);
  return [
    kid && kid.age >= 2 && kid.age < 12
      ? `It rained all day. You and ${kid.name} lay under the table and gave the thunder marks out of ten.`
      : "",
    "You had the windows open and a clean floor and the radio played three good songs in a row. You sat down in the middle of it.",
    partnerPay(s) > 0 && s.age < retirementAge
      ? `${peer} rang from work for no reason. You were hanging out sheets. You talked until the pegs ran out.`
      : "",
    h.skills.grow >= 25
      ? "You ate a tomato in the garden, still warm, over your own feet."
      : "",
    h.standing >= 40
      ? "Someone left eggs on the step. Someone else left a note asking about the eggs. You had four people in for breakfast by ten."
      : "",
    "You found the photograph you’d been looking for since you moved in. It was in the atlas, at Peru.",
    kid && kid.age >= 12
      ? `${kid.name} sat on the kitchen counter and told you everything, facing the other way. You kept chopping so they wouldn’t stop.`
      : "",
    h.house >= 65 && (partnerPay(s) > 0 || kid)
      ? "First cold night. Soup on, lamp on, everyone home. You counted them the way you do."
      : "",
    "On a Wednesday in June you went to the sea because it was there. The car park was empty. So was the sea.",
    h.skills.mend >= 35
      ? "A stranger on the bus was wearing a coat you’d mended. The elbow was holding."
      : "",
    s.age >= 60
      ? "You baked the cake you had every birthday as a child. It came out right for the first time. You rang nobody. You had a second slice."
      : "",
    h.house >= 50
      ? "You heard someone tell their friend, “It’s all right, you can put your feet on things here.”"
      : "",
  ];
}
