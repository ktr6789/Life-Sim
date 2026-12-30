import type { Choice, Life } from "../life";
import { children } from "../relationships/parenting";
import { endRelationship } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { leftOut } from "../storyMix";
import { arrest } from "./law";
import {
  arises,
  begin,
  cast,
  chance,
  goStraight,
  note,
  rackets,
  remember,
  shift,
  type Racket,
} from "./state";

const buyIn = 25000;
const bail = 6000;
const tribute = 40000;
const bonus = 15000;
const bribe = 30000;
const amends = 5000;

// Clean money first, then the hidden kind. Crew business doesn't ask for receipts.
const funds = (s: Life) => Math.max(0, s.cash) + s.crime!.stash;
function pay(s: Life, amount: number) {
  const c = s.crime!;
  const hidden = Math.min(c.stash, amount);
  c.stash -= hidden;
  s.cash -= amount - hidden;
}

export function crewOptions(s: Life) {
  const c = s.crime;
  const options: Record<string, string> = {};
  if (!c || s.age < 18) return options;
  if (c.stash > 0) options["crime:money"] = "Deal with the hidden money";
  if (c.rank === 3) {
    for (const [id, r] of Object.entries(rackets))
      if (!c.rackets.includes(id as Racket) && funds(s) >= r.setup)
        options["crime:open:" + id] =
          `${r.label} · ${money(r.setup)} · about ${money(r.income)} a year`;
    if (funds(s) >= bonus && !s.used.includes("crime:bonus"))
      options["crime:bonus"] = `Pay the crew a bonus · ${money(bonus)}`;
    if (funds(s) >= bribe && c.heat >= 20 && !s.used.includes("crime:bribe"))
      options["crime:bribe"] = `Pay off a police sergeant · ${money(bribe)}`;
  }
  if (c.left === undefined) options["crime:leave"] = "Get out of this life";
  else if (c.record.length && s.cash >= amends && !c.seen.includes("amends"))
    options["crime:amends"] = `Try to make amends · ${money(amends)}`;
  return options;
}

export function moneyPlan(s: Life): Choice | null {
  const c = s.crime;
  if (!c?.stash) return null;
  const options: Record<string, string> = {};
  const amount = (limit: number) => Math.min(limit, c.stash);
  if (!s.used.includes("crime:wash:live"))
    options["crime:wash:live"] =
      `Spend it on groceries and petrol · ${money(amount(12000))}`;
  if (!s.used.includes("crime:wash:shop"))
    options["crime:wash:shop"] =
      `Clean ${money(amount(80000))} through a laundromat · keep 70%`;
  if (s.business && !s.used.includes("crime:wash:firm"))
    options["crime:wash:firm"] =
      `Run ${money(amount(50000))} through Tideway · keep 90% · more police interest`;
  return {
    title: "Hidden money",
    text: `You have ${money(c.stash)} you can’t explain. If you’re convicted, the police keep all of it. Each of these works once a year.`,
    options: { ...options, "crime:back": "Leave it where it is" },
  };
}
function wash(s: Life, way: string) {
  const c = s.crime!;
  const plan = moneyPlan(s);
  if (!plan || !Object.hasOwn(plan.options, "crime:wash:" + way)) return false;
  const [limit, keep] =
    way === "live" ? [12000, 1] : way === "shop" ? [80000, 0.7] : [50000, 0.9];
  const amount = Math.min(limit, c.stash);
  c.stash -= amount;
  const clean = Math.round(amount * keep);
  s.cash += clean;
  s.used.push("crime:wash:" + way);
  if (way === "firm") {
    shift(c, { heat: 6 });
    note(
      s,
      `Tideway billed for offices that don’t exist. ${money(clean)} came out clean.`,
    );
  } else if (way === "shop")
    note(
      s,
      `The laundromat had its best week in years and nobody washed a shirt. You kept ${money(clean)}.`,
    );
  else note(s, `You paid cash for everything and put ${money(clean)} aside.`);
  return true;
}

export function leavePlan(s: Life): Choice | null {
  const c = s.crime;
  if (!c || c.left !== undefined || c.inside) return null;
  const { boss, mate } = cast(s);
  const options: Record<string, string> = {};
  if (!c.rank) options["crime:quit:clean"] = "Stop. That was the last one";
  else if (c.rank < 3) {
    if (funds(s) >= buyIn)
      options["crime:quit:buy"] = `Buy your way out · ${money(buyIn)}`;
    options["crime:quit:vanish"] =
      "Stop answering the phone · 50% chance of trouble";
  } else {
    if (c.mate === "in")
      options["crime:quit:hand"] = `Sell it all to ${mate} · ${money(sale(s))}`;
    options["crime:quit:close"] = "Shut everything down and walk away";
  }
  return {
    title: "Getting out",
    text:
      (!c.rank
        ? "Nobody is making you do this. Old jobs can still come back."
        : c.rank < 3
          ? `“People don’t resign,” ${boss} says. There’s a price, or there’s a risk.`
          : "Thirty people live off what you built. Someone will have it by the end of the week.") +
      " The police keep their files open either way.",
    options: { ...options, "crime:back": "Not yet" },
  };
}
const sale = (s: Life) => 20000 + s.crime!.rackets.length * 45000;
function quit(s: Life, how: string) {
  const c = s.crime!;
  const { boss, mate } = cast(s);
  if (how === "clean") note(s, "You put the tools in a canal and went home.");
  else if (how === "buy") {
    pay(s, buyIn);
    note(
      s,
      `You put the money on the table. ${boss} counted it twice, then asked after your mother.`,
    );
  } else if (how === "vanish") {
    if (chance(s, "vanish") < 0.5) {
      s.fitness = clamp(s.fitness - 25);
      s.mood = clamp(s.mood - 15);
      if (c.stash) note(s, `They took the ${money(c.stash)} you’d hidden.`);
      c.stash = 0;
      note(
        s,
        "Two people were waiting by your front door. You spent nine days in hospital and told everyone it was a fall.",
      );
    } else
      note(
        s,
        "You changed your number. For months you crossed the road when a car slowed down. Nobody came.",
      );
  } else if (how === "hand") {
    c.stash += sale(s);
    note(
      s,
      `${mate} shook your hand, moved into your office and changed the locks.`,
    );
  } else
    note(
      s,
      "You closed it all in a week. Some of the crew thanked you. Most of them went to work for somebody worse.",
    );
  goStraight(s);
  return true;
}

// One thing happens on a birthday, and each only once in a life.
export function crewBirthday(s: Life): Choice | null {
  const c = s.crime;
  const { boss, crew, mate, rival, cell } = cast(s);
  if (!c) {
    // Trouble finds people who are short of money. Not every life gets the offer.
    if (
      leftOut(s, "temptation") ||
      s.age < 19 ||
      s.age > 55 ||
      s.cash >= 3000 ||
      s.memories.includes("crime:refused") ||
      chance(s, "tempt") > 0.5
    )
      return null;
    return {
      title: "Easy money",
      text: `You’re down to ${money(s.cash)}. ${mate} from the pub needs a driver for one evening and won’t say what’s in the boot. It pays $5,000.`,
      options: {
        "crime:ev:drive": "Drive the car",
        "crime:ev:refuse": "Go home",
      },
    };
  }
  const fresh = (key: string, odds = 1, yearly = 1) => {
    if (!arises(s, key, odds, yearly)) return false;
    c.seen.push(key);
    return true;
  };
  if (c.seen.includes("grass") && fresh("grass:paid"))
    return {
      title: "The car outside",
      text: "The same car has been parked across the road for three nights. You gave evidence. People remember that.",
      options: {
        "crime:ev:run": "Move out tonight",
        "crime:ev:face": "Go out and knock on the window",
      },
    };
  if (c.left !== undefined) {
    if (c.seen.includes("cell:owes") && c.out && s.age > c.out && fresh("cell"))
      return {
        title: `${cell} is out`,
        text: `${cell} got out in the spring and hasn’t forgotten the phone. There are two offers. One is a bakery van that needs a driver at 4 am. The other is a van that isn’t for bread.`,
        options: {
          "crime:ev:bread": "Take the bakery shifts · $6,000",
          "crime:ev:other": "Hear about the other van",
          "crime:ev:no": "Wish them luck",
        },
      };
    if (s.age === c.left + 3 && c.jobs >= 3) {
      s.mood = clamp(s.mood + 8);
      note(
        s,
        "Three years without looking over your shoulder. You noticed because you’d left the car unlocked.",
      );
    }
    return null;
  }
  if (c.rank === 3 && c.loyalty < 25 && fresh("coup")) {
    goStraight(s);
    delete c.left;
    c.respect = Math.floor(c.respect / 2);
    note(
      s,
      `The locks had been changed. ${c.mate === "in" ? mate : "Your second"} sat in your chair and nobody would meet your eye. ${crew[0].toUpperCase() + crew.slice(1)} isn’t yours any more.`,
    );
    return null;
  }
  if (
    s.dating &&
    (c.stash >= 5000 || c.jobs >= 5) &&
    fresh("partner", 0.8, 0.4)
  )
    return {
      title: "The shoebox",
      text:
        `${s.people.peer.name} is sitting on the bed with a shoebox. ` +
        (c.stash
          ? "It’s full of money. “Tell me this isn’t what I think it is.”"
          : "There are three phones in it. “Tell me this isn’t what I think it is.”"),
      options: {
        "crime:ev:truth": "Tell them everything",
        "crime:ev:lie": "Say you’re holding it for a friend",
      },
    };
  if (
    c.rank >= 2 &&
    children(s).some((k) => k.age >= 9 && k.age < 18) &&
    fresh("child", 0.7, 0.4)
  ) {
    const kid = children(s).find((k) => k.age >= 9 && k.age < 18)!;
    return {
      title: "At school they say",
      text: `${kid.name} has a split lip and won’t eat. “They said you’re a criminal. I said you weren’t.”`,
      options: {
        "crime:ev:honest": "Tell them the truth",
        "crime:ev:deny": "Tell them people make things up",
      },
    };
  }
  if (c.mate === "in" && c.jobs >= 3 && fresh("bail", 0.6, 0.3))
    return {
      title: "One phone call",
      text: `${mate} is in a cell across town and used their one call on you. Bail is ${money(bail)}. They know everything you’ve done.`,
      options: {
        ...(funds(s) >= bail
          ? { "crime:ev:bail": "Pay it · " + money(bail) }
          : {}),
        "crime:ev:hang": "Hang up",
      },
    };
  if (!c.rank && c.jobs >= 4 && c.respect >= 6 && fresh("recruit", 0.85, 0.5))
    return {
      title: "A table at the back",
      text: `${boss} runs ${crew} from a restaurant with no customers. “You’ve been working my streets. Work for me and nobody bothers you. The jobs are bigger. I take 40%.”`,
      options: {
        "crime:ev:join": "Sit down",
        "crime:ev:decline": "Say you work alone",
      },
    };
  if (
    (c.rank === 1 || c.rank === 2) &&
    c.respect >= 25 &&
    fresh("fall", 0.5, 0.25)
  )
    return {
      title: "Someone has to say it was theirs",
      text: `The police found a van full of stolen phones. It belongs to ${boss}. They need someone to say otherwise. It means two years in prison, $60,000 and a debt ${boss} won’t forget.`,
      options: {
        "crime:ev:fall": "Say it was yours",
        "crime:ev:notme": "Refuse",
      },
    };
  if (c.rank === 1 && c.respect >= 45 && fresh("second", 0.75, 0.3))
    return {
      title: "The chair on the right",
      text: `${boss} moves a coat off the next chair. The last person who sat there isn’t mentioned. You’d keep 80% and hear about the big jobs.`,
      options: {
        "crime:ev:second": "Take the chair",
        "crime:ev:stay": "Stay where you are",
      },
    };
  if (c.rank === 2 && c.respect >= 70 && fresh("throne", 0.6, 0.12))
    return {
      title: `${boss} is dying`,
      text: `It’s the lungs, and it’s weeks. ${crew[0].toUpperCase() + crew.slice(1)} needs someone by Friday. ${c.mate === "in" ? mate + " is watching you across the room." : "Everyone in the room is watching you."}`,
      options: {
        "crime:ev:throne": `Take over · ${backing(s)}% chance`,
        "crime:ev:slip": "Use the funeral to disappear",
      },
    };
  if (c.rank === 3 && c.rackets.length && fresh("rival", 0.8, 0.3))
    return {
      title: `${rival} wants your street`,
      text: `${rival} has put people outside your front door and is charging them rent. One of your youngest is in intensive care.`,
      options: {
        ...(funds(s) >= tribute
          ? { "crime:ev:tribute": "Pay for peace · " + money(tribute) }
          : {}),
        "crime:ev:talk": `Arrange a meeting · ${talks(s)}% chance`,
        "crime:ev:burn": "Burn down their yard",
        "crime:ev:kill": `Have ${rival} killed`,
      },
    };
  return null;
}
// A loyal friend in the room matters as much as a reputation.
const backing = (s: Life) =>
  Math.min(
    85,
    Math.round(
      s.crime!.respect * 0.5 +
        (s.crime!.mate === "in" ? s.crime!.loyalty * 0.35 : 0),
    ),
  );
const talks = (s: Life) =>
  Math.min(90, 20 + Math.round(s.crime!.respect * 0.6));

function event(s: Life, id: string): boolean {
  const { boss, crew, mate, rival } = cast(s);
  const peer = s.people.peer;
  if (id === "refuse") {
    s.memories.push("crime:refused");
    note(s, `You walked home in the rain. ${mate} was arrested that night.`);
    return true;
  }
  if (id === "drive") {
    const c = begin(s);
    c.seen.push("tempted");
    c.jobs++;
    c.last = s.age;
    c.stash += 5000;
    c.earned += 5000;
    shift(c, { craft: 10, heat: 8, respect: 4, loyalty: 10 });
    remember(c, "theft", s.age);
    note(
      s,
      `You drove for an hour with the radio off. ${mate} put $5,000 in the glovebox. Something in the boot kept shifting on the corners.`,
    );
    return true;
  }
  const c = s.crime;
  if (!c) return false;
  switch (id) {
    case "run":
      s.cash -= 4000;
      s.mood = clamp(s.mood - 10);
      note(
        s,
        "You spent $4,000 on hotels under another name. When you came home, somebody had been through every drawer and taken nothing.",
      );
      return true;
    case "face":
      if (chance(s, "face") < 0.5) {
        s.fitness = clamp(s.fitness - 30);
        note(
          s,
          "The window came down, then the doors opened. You walk with a limp when it’s cold.",
        );
      } else
        note(
          s,
          "It was a photographer waiting for someone else. You sat on the kerb until your hands stopped shaking.",
        );
      return true;
    case "bread":
      s.cash += 6000;
      s.mood = clamp(s.mood + 5);
      note(
        s,
        "You drove the bread round for a season and earned $6,000. You came home smelling of toast.",
      );
      return true;
    case "other":
      delete c.left;
      c.last = s.age;
      c.stash += 9000;
      c.jobs++;
      c.earned += 9000;
      shift(c, { heat: 14, craft: 5 });
      remember(c, "burglary", s.age);
      note(
        s,
        "It took one night and paid $9,000. You’d told yourself you were only going to listen.",
      );
      return true;
    case "no":
      note(s, "You shook hands and took different buses.");
      return true;
    case "truth":
      if (peer.closeness >= 60) {
        peer.trust = clamp(peer.trust + 5);
        note(
          s,
          `${peer.name} was quiet for a long time. “Then you stop before somebody makes you.” They put the lid back on the box.`,
        );
      } else
        endRelationship(
          s,
          `You told ${peer.name} all of it. They packed while you were still talking.`,
        );
      return true;
    case "lie":
      c.seen.push("partner:lied");
      peer.trust = clamp(peer.trust - 15);
      note(
        s,
        `${peer.name} nodded as if they believed you, and never asked you anything again.`,
      );
      return true;
    case "honest":
      s.mood = clamp(s.mood - 8);
      c.seen.push("child:honest");
      note(
        s,
        "You told the truth in the kitchen with the tap running. Your child asked if anyone had died. You answered that too.",
      );
      return true;
    case "deny":
      c.seen.push("child:denied");
      note(
        s,
        "You said people make things up. Your child hit someone else for saying it the next day.",
      );
      return true;
    case "bail":
      if (funds(s) < bail) return false;
      pay(s, bail);
      shift(c, { loyalty: 25 });
      note(
        s,
        `You paid ${money(bail)}. ${mate} came out without their shoelaces and hugged you in the car park.`,
      );
      return true;
    case "hang":
      shift(c, { loyalty: -35, heat: 8 });
      note(
        s,
        `You hung up. ${mate} got out a month later and said it was fine. It didn’t sound fine.`,
      );
      return true;
    case "join":
      c.rank = 1;
      shift(c, { respect: 5, loyalty: 10 });
      note(
        s,
        `You sat down. ${boss} poured you a glass of water and told you when to be where.`,
      );
      return true;
    case "decline":
      shift(c, { heat: 10 });
      note(
        s,
        `${boss} smiled and wished you luck. Your tyres were flat when you got outside.`,
      );
      return true;
    case "fall":
      c.stash = 0;
      s.cash += 60000;
      shift(c, { respect: 25, loyalty: 20 });
      c.seen.push("fall:taken");
      note(
        s,
        `You said the van was yours. ${boss} had $60,000 sent to you with a receipt for a used piano.`,
      );
      arrest(s, "burglary", 95);
      return true;
    case "notme":
      shift(c, { respect: -15, loyalty: -10 });
      note(
        s,
        `${boss} said they understood. A nineteen-year-old called Kit went to prison for it instead.`,
      );
      return true;
    case "second":
      c.rank = 2;
      shift(c, { respect: 5 });
      note(s, "You took the chair. It was still warm.");
      return true;
    case "stay":
      note(s, "You said you were happy where you were. Nobody believed you.");
      return true;
    case "throne":
      if (chance(s, "throne:vote") * 100 >= backing(s)) {
        c.rank = 0;
        c.stash = 0;
        s.fitness = clamp(s.fitness - 20);
        shift(c, { respect: -30, loyalty: -30 });
        note(
          s,
          `${c.mate === "in" ? mate : "Someone younger"} had already spoken to the others. They let you leave the funeral alive. By the time you got home, your hidden money was gone.`,
        );
        return true;
      }
      c.rank = 3;
      c.seen.push("boss");
      c.loyalty = Math.max(c.loyalty, 50);
      note(
        s,
        `You carried the coffin on the front left corner. By the time it was in the ground, ${crew} was yours.`,
      );
      return true;
    case "slip":
      goStraight(s);
      note(
        s,
        "You left by the side door during the second hymn. Nobody had time to look for you.",
      );
      return true;
    case "tribute":
      if (funds(s) < tribute) return false;
      pay(s, tribute);
      shift(c, { respect: -12, loyalty: -10 });
      note(
        s,
        `You paid ${rival} ${money(tribute)}. The street went quiet. So did your crew when you walked in.`,
      );
      return true;
    case "talk":
      if (chance(s, "talk") * 100 < talks(s)) {
        shift(c, { respect: 12 });
        note(
          s,
          `You met ${rival} in a hospital car park and split the street down the middle. It has held so far.`,
        );
      } else {
        s.fitness = clamp(s.fitness - 25);
        shift(c, { loyalty: -5 });
        note(
          s,
          `${rival} didn’t come alone. You woke up two days later with a drain in your side.`,
        );
      }
      return true;
    case "burn":
      shift(c, { heat: 25, respect: 12, loyalty: 8 });
      remember(c, "racket", s.age);
      note(
        s,
        "The yard burned until morning. They found a guard dog under a truck. Nobody in the crew would talk about the dog.",
      );
      return true;
    case "kill":
      s.choice = {
        title: `Have ${rival} killed?`,
        text: "You won’t be there when it happens. A murder case never closes. It could come back at any age and mean twenty years. This can’t be undone.",
        options: {
          "crime:ev:killed": "Give the word",
          "crime:ev:burn": "Burn the yard instead",
        },
      };
      return true;
    case "killed":
      remember(c, "killing", s.age);
      c.seen.push("killing");
      shift(c, { heat: 35, respect: 25, loyalty: -8 });
      s.mood = clamp(s.mood - 25);
      note(
        s,
        `${rival} left a daughter and a half-built boat. You read about both in the paper. You had asked for it in four words.`,
      );
      return true;
  }
  return false;
}

export function crewAction(s: Life, id: string): boolean {
  const c = s.crime;
  const [, verb, arg = ""] = id.split(":");
  if (verb === "ev") return event(s, arg);
  if (!c || c.inside) return false;
  if (verb === "wash") return wash(s, arg);
  if (verb === "quit") {
    if (!Object.hasOwn(leavePlan(s)?.options ?? {}, id)) return false;
    return quit(s, arg);
  }
  if (!Object.hasOwn(crewOptions(s), id)) return false;
  switch (verb) {
    case "money":
      s.choice = moneyPlan(s);
      return true;
    case "leave":
      s.choice = leavePlan(s);
      return true;
    case "open": {
      const r = rackets[arg as Racket];
      pay(s, r.setup);
      c.rackets.push(arg as Racket);
      c.last = s.age;
      note(
        s,
        {
          cards:
            "You opened a card room above a tile shop. By the second week a teacher had lost her car to you.",
          loans:
            "You started lending money at street rates. The first person to miss a payment was a nurse.",
          yard: "You leased a yard behind the railway. Cars went in whole and came out as invoices.",
          docks:
            "You bought two shifts at the docks and one customs officer. The first container was full of garden chairs. The second wasn’t.",
        }[arg as Racket],
      );
      return true;
    }
    case "bonus":
      pay(s, bonus);
      s.used.push(id);
      shift(c, { loyalty: 22 });
      note(s, "You paid the crew a bonus. Somebody bought a very loud car.");
      return true;
    case "bribe":
      pay(s, bribe);
      s.used.push(id);
      shift(c, { heat: -28 });
      note(
        s,
        "A sergeant lost a file for you. They mentioned their daughter’s school fees twice.",
      );
      return true;
    case "amends": {
      s.cash -= amends;
      c.seen.push("amends");
      s.mood = clamp(s.mood + 5);
      note(
        s,
        chance(s, "amends") < 0.5
          ? "A mediator passed on your letter and $5,000. They kept the money and sent the letter back unopened."
          : "A mediator arranged a meeting. A man told you what it was like to change the locks and still not sleep. You listened. He didn’t shake your hand.",
      );
      return true;
    }
  }
  return false;
}

export function crimeYear(s: Life) {
  const c = s.crime;
  if (!c) return;
  if (c.rackets.length) {
    const absent = !!c.inside;
    const income = c.rackets.reduce((sum, r) => sum + rackets[r].income, 0);
    const take = Math.round(income * (absent ? 0.4 : 0.8 + c.loyalty / 250));
    c.stash += take;
    c.earned += take;
    c.last = s.age;
    shift(c, {
      heat: absent ? 0 : c.rackets.reduce((n, r) => n + rackets[r].heat, 0),
      loyalty: absent ? -12 : -7,
    });
    // Running a crew is one long offence, so it moves with the years.
    c.open = c.open.filter((o) => o.kind !== "racket");
    remember(c, "racket", s.age);
    note(
      s,
      absent
        ? `The crew sent word that your share this year was ${money(take)}. You had to take their word for it.`
        : `Your rackets brought in ${money(take)} this year.`,
    );
  }
  const quiet = c.last === undefined || s.age - c.last > 1;
  shift(c, { heat: quiet ? -20 : -13 });
}
