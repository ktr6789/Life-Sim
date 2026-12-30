import { recentRecord } from "../crime/state";
import type { Choice, Life } from "../life";
import { careers, changeCareer } from "../careers";
import { reference } from "../jobs";
import { loseJob } from "../justice";
import { localPay } from "../relocation";
import { parentTask } from "../relationships/parentCare";
import { city, clamp, familyParents, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { rentalIncome } from "../rentals";
import { isBranch } from "../service/state";
import { income } from "../workload";
import {
  atHome,
  backer,
  benefitLimit,
  benefitRate,
  cheer,
  closeSide,
  committee,
  earner,
  familyRate,
  focuses,
  gain,
  homeIncome,
  homeJob,
  homeOf,
  leaveHome,
  minors,
  note,
  partnerId,
  partnerPay,
  percent,
  rival,
  savings,
  shift,
  shopJob,
  shopSale,
  shopSize,
  sidelines,
  sideIncome,
  sizes,
  skills,
  support,
  thrift,
  wins,
  type Focus,
  type HomeLife,
  type Side,
  type Skill,
  type Terms,
} from "./state";

const effort = 20;
const back = { "hearth:menu": "Back" };
export type Context = { costs: number; appoint: (s: Life) => void };
export const posts = ["Outside it", "Member", "Treasurer", "Chair"];
const balance = (n: number) =>
  `${money(Math.abs(n))} a month ${n < 0 ? "short" : "left over"}`;

function homeWords(h: HomeLife) {
  return h.house >= 80
    ? "The house runs like a good ship. People come round and don’t want to leave."
    : h.house >= 55
      ? "The house is warm and mostly clean."
      : h.house >= 30
        ? "The house is getting by. There’s a chair that’s only for clothes."
        : "The house has got away from you. Something in the fridge has a skin.";
}
function streetWords(s: Life, h: HomeLife) {
  return h.standing >= 75
    ? "You can’t buy milk without someone asking your advice."
    : h.standing >= 45
      ? "Most of the street knows your name."
      : h.standing >= 20
        ? "A few people wave."
        : `Nobody much knows you round here${minors(s).length ? ", except as somebody’s parent" : ""}.`;
}
function moneyWords(s: Life, h: HomeLife) {
  const name = s.people.peer.name;
  if (h.owed) return `You and ${h.owed.name} haven’t settled up.`;
  if (h.terms && earner(s))
    return {
      shared: `${name}’s pay goes into an account you both use.`,
      allowance: `${name} pays the bills and gives you a set amount each month.`,
      grudging: `${name} pays the bills and mentions it.`,
    }[h.terms];
  return s.age >= retirementAge
    ? "You live on your pension."
    : sideIncome(s) >= 2000
      ? "You keep the place on your own money."
      : "Nobody in the house has a wage.";
}

function months(s: Life, costs: number) {
  return homeIncome(s, costs) + income(s) + rentalIncome(s) - costs;
}
// What a month would look like after leaving work, worked out on a copy.
function trial(s: Life, costs: number, terms?: Terms) {
  const next = structuredClone(s);
  settleIn(next, terms);
  return months(next, costs);
}
const agreed = (s: Life) =>
  s.homeLife?.them?.id === partnerId(s) ? s.homeLife.terms : undefined;
// Trust counts most. Someone who already resents paying is harder to move.
function askOdds(s: Life, terms: Terms) {
  const { trust, closeness } = s.people.peer;
  const now = agreed(s);
  return percent(
    trust * 0.75 +
      closeness * 0.25 +
      (terms === "allowance" ? 25 : 0) -
      (now === "grudging" ? 20 : 0),
  );
}
const coverOdds = (s: Life, h: HomeLife) =>
  percent(
    s.people.peer.trust +
      (h.terms === "shared" ? 15 : h.terms === "grudging" ? -25 : 0),
  );

export function homePlan(s: Life, costs: number): Choice {
  const h = s.homeLife;
  const peer = s.people.peer.name;
  const options: Record<string, string> = {};
  if (!atHome(s)) {
    const retired = s.age >= retirementAge;
    const lines: string[] = [];
    if (retired)
      lines.push(
        "You’ve got the time now. You could make the house and the street your work.",
      );
    else {
      lines.push(
        s.pay
          ? `You take home ${money(income(s))} a month. Staying home means running a household instead, for as long as it suits you.`
          : "You could stop looking for work and run a household instead, for as long as it suits you.",
      );
      const terms = agreed(s);
      if (earner(s)) {
        if (!partnerPay(s))
          lines.push(`${peer} is out of work at the moment too.`);
        else {
          lines.push(`${peer} earns ${money(partnerPay(s))} a month.`);
          if (terms)
            lines.push(
              {
                shared: `${peer} has agreed to put it in one account.`,
                allowance: `${peer} has agreed to pay the bills and give you a set amount.`,
                grudging: `${peer} will pay the bills. They weren’t gracious about it.`,
              }[terms],
            );
          if (!s.used.includes("hearth:ask")) {
            if (terms !== "shared")
              options["hearth:ask:shared"] =
                `Ask ${peer} to pool their pay · ${askOdds(s, "shared")}% they agree`;
            if (terms !== "shared" && terms !== "allowance")
              options["hearth:ask:allowance"] =
                `Ask ${peer} for a set amount · ${askOdds(s, "allowance")}% they agree`;
          }
        }
      } else
        lines.push(
          `There’s no second wage. You could claim benefits of up to ${money(1250 + 450 * minors(s).length)} a month${backer(s) ? ` or ask ${s.people[backer(s)!].name} for ${money(familyRate(s))}` : ""}. It’s tight unless your rent is low.`,
        );
      lines.push(
        "Years at home shrink your pension unless someone pays into it for you.",
      );
    }
    const surprise = earner(s) && !!partnerPay(s) && !agreed(s) && !retired;
    options["hearth:begin"] =
      (surprise
        ? `Just do it and tell ${peer} after · costs trust`
        : retired
          ? "Make the house your work"
          : s.pay
            ? "Hand in your notice"
            : "Stay home") +
      " · " +
      balance(trial(s, costs, surprise ? "grudging" : undefined));
    return {
      title: "Life at home",
      text: lines.join(" "),
      options: { ...options, "hearth:back": "Carry on as you are" },
    };
  }
  const now = h!;
  options["hearth:open:focus"] =
    `Where the year goes · ${focuses[now.focus].toLowerCase()}`;
  options["hearth:open:day"] = "Spend a day on something";
  const group = committee(s);
  options["hearth:open:street"] =
    group[0].toUpperCase() +
    group.slice(1) +
    (now.post ? ` · ${posts[now.post].toLowerCase()}` : "");
  options["hearth:open:side"] = now.side
    ? `${sidelines[now.side.kind].name} · ${money(sideIncome(s))} a month`
    : "Start a sideline";
  options["hearth:open:money"] = now.owed
    ? `Settle up with ${now.owed.name}`
    : "Household money";
  if (s.age < retirementAge)
    options["hearth:open:work"] = "Look at going back to work";
  return {
    title: "Life at home",
    text: [
      homeWords(now),
      streetWords(s, now),
      moneyWords(s, now),
      `You have ${balance(months(s, costs))}.`,
    ].join(" "),
    options: { ...options, "hearth:back": "Back to life" },
  };
}

function focusPlan(s: Life): Choice {
  const h = s.homeLife!;
  const effects: Record<Focus, string> = {
    kids: "they remember it, and so do you",
    house: "it thrives, and you learn to cook and mend",
    garden: "food, better mood and dirty hands",
    street: "people come to rely on you",
    side: "better at it, and the house slips a little",
    self: "mood, fitness and work skills",
    rest: "easy on you, hard on the house",
  };
  const options: Record<string, string> = {};
  for (const key of Object.keys(focuses) as Focus[]) {
    if (key === h.focus) continue;
    if (key === "kids" && !minors(s).length) continue;
    if (key === "side" && !h.side) continue;
    options["hearth:focus:" + key] = `${focuses[key]} · ${effects[key]}`;
  }
  return {
    title: "Where the year goes",
    text: `Most of your time goes on ${h.focus === "rest" ? "as little as possible" : focuses[h.focus].toLowerCase()}. It stays that way every year until you change it. ${homeWords(h)}`,
    options: { ...options, ...back },
  };
}

const days = {
  cook: { label: "Cook for whoever turns up", cost: 60 },
  mend: { label: "Mend everything on the list", cost: 40 },
  grow: { label: "Dig over the garden", cost: 30 },
  people: { label: "Have the neighbours round", cost: 80 },
  nothing: { label: "Do nothing at all, on purpose", cost: 0 },
};
type Day = keyof typeof days;
const dayEffects: Record<Day, string> = {
  cook: "cooking and standing",
  mend: "mending and the house",
  grow: "growing food and mood",
  people: "standing",
  nothing: "mood",
};
function dayPlan(s: Life): Choice {
  const h = s.homeLife!;
  const options: Record<string, string> = {};
  if (s.energy >= effort)
    for (const key of Object.keys(days) as Day[])
      if (!s.used.includes("hearth:day:" + key) && s.cash >= days[key].cost)
        options["hearth:day:" + key] =
          `${days[key].label} · ${dayEffects[key]}${days[key].cost ? " · " + money(days[key].cost) : ""}`;
  return {
    title: "Spend a day on something",
    text:
      (s.energy >= effort
        ? `Each takes ${effort} energy, once a year. `
        : `You need ${effort} energy. You have ${s.energy}. `) +
      (Object.keys(skills) as Skill[])
        .map(
          (k) =>
            `${skills[k][0].toUpperCase()}${skills[k].slice(1)} ${h.skills[k]}`,
        )
        .join(" · ") +
      `. What you cook, mend and grow saves you ${money(thrift(s))} a month.`,
    options: { ...options, ...back },
  };
}
function spendDay(s: Life, key: Day) {
  const h = s.homeLife!;
  const friend = s.people.friend;
  s.energy -= effort;
  s.cash -= days[key].cost;
  s.used.push("hearth:day:" + key);
  const tell = (lines: string[]) =>
    note(s, lines[(s.seed + s.age) % lines.length]);
  if (key === "cook") {
    gain(h, "cook", 8);
    shift(h, { standing: 4 });
    cheer(s, 3);
    tell([
      "You made soup for eleven and fourteen came. You put water in it and nobody knew.",
      "You cooked all day. Someone you’d never met had thirds and left you their chair.",
      "The pie collapsed. You called it a crumble and three people asked for the recipe.",
    ]);
  } else if (key === "mend") {
    gain(h, "mend", 8);
    shift(h, { house: 10 });
    tell([
      "You fixed the gate, the tap and the lamp. The gate had been broken for so long that you walked into it.",
      "You took the toaster apart. There were two screws left over. It works better.",
      "You patched every pair of knees in the house while the radio explained the tides.",
    ]);
  } else if (key === "grow") {
    gain(h, "grow", 9);
    shift(h, { house: 3 });
    cheer(s, 5);
    tell([
      "You dug until dark and planted beans. In March you’ll be giving them away. In April you’ll be leaving them on doorsteps and running.",
      "You turned the compost and found a teaspoon you’d accused three people of losing.",
      "You planted a lemon tree. It’ll be six years before there’s a lemon. You’ve got six years.",
    ]);
  } else if (key === "people") {
    gain(h, "run", 5);
    shift(h, { standing: 9 });
    cheer(s, 3);
    friend.closeness = clamp(friend.closeness + 2);
    tell([
      "You had the whole landing round. Number six and number nine hadn’t spoken since a parcel in spring. They left together.",
      `${friend.name} came and did the voice. Two neighbours asked who they were and one asked if they were single.`,
      "You put out twenty chairs, eight of them borrowed. Eleven came back.",
    ]);
  } else {
    cheer(s, 9);
    tell([
      "You lay on the floor in the sun until the sun moved, and then you moved.",
      "You did nothing from nine until four. It was harder than it sounds and you’d like to do it again.",
      "You read a whole book in the bath. You topped up the hot water with your foot.",
    ]);
  }
}

const seats = [15, 40, 60];
function standOdds(s: Life) {
  const h = s.homeLife!;
  return percent(
    35 + h.standing * 0.7 + h.skills.run * 0.25 - h.post * 18 - h.heat * 0.2,
  );
}
const projectOdds = (h: HomeLife) =>
  percent(25 + h.skills.run * 0.5 + h.standing * 0.25);
const whisperOdds = (h: HomeLife) => percent(40 + h.standing * 0.3);
function streetPlan(s: Life): Choice {
  const h = s.homeLife!;
  const group = committee(s);
  const enemy = rival(s);
  const known = h.seen.includes("rival");
  const options: Record<string, string> = {};
  const lines = [
    h.post === 3
      ? `You run ${group}. Nothing with a trestle table happens without you.`
      : h.post
        ? `You’re ${h.post === 2 ? "the treasurer" : "a member"} of ${group}.`
        : `You could join ${group}. It meets on Wednesdays and has been discussing a bench for two years.`,
    `Your standing is ${h.standing}/100.`,
  ];
  if (h.post < 3 && h.standing < seats[h.post])
    lines.push(
      `You need ${seats[h.post]} standing to go for ${h.post ? posts[h.post + 1].toLowerCase() : "a seat"}.`,
    );
  if (known)
    lines.push(
      h.heat >= 60
        ? `${enemy} has started keeping a file on you.`
        : h.heat >= 25
          ? `${enemy} says good morning to you like a warning.`
          : `You and ${enemy} have a truce.`,
    );
  const free = (key: string) => !s.used.includes("hearth:street:" + key);
  if (s.energy >= effort) {
    if (h.post < 3 && h.standing >= seats[h.post] && free("stand"))
      options["hearth:street:stand"] =
        `${h.post ? "Stand for " + posts[h.post + 1].toLowerCase() : "Put your name down"} · ${standOdds(s)}% · ${effort} energy`;
    if (h.post && free("project"))
      options["hearth:street:project"] =
        `${h.post === 3 ? "Close the road for a street party" : "Push through the bench"} · ${projectOdds(h)}% · ${effort} energy`;
    if (known && h.heat >= 10 && free("feud")) {
      options["hearth:street:whisper"] =
        `Bring up ${enemy}’s expenses · ${whisperOdds(h)}% · ${effort} energy`;
      options["hearth:street:peace"] =
        `Take ${enemy} a cake · ${effort} energy`;
    }
  } else lines.push(`Anything here takes ${effort} energy.`);
  if (h.post) options["hearth:street:quit"] = "Step down";
  return {
    title: group[0].toUpperCase() + group.slice(1),
    text: lines.join(" "),
    options: { ...options, ...back },
  };
}
function streetAction(s: Life, key: string) {
  const h = s.homeLife!;
  const group = committee(s);
  const enemy = rival(s);
  if (key === "quit") {
    h.post = 0;
    shift(h, { heat: -20 });
    cheer(s, 3);
    note(
      s,
      `You stepped down from ${group}. On Wednesday evening you had a bath. The phone rang twice and you let it.`,
    );
    return;
  }
  const odds =
    key === "stand"
      ? standOdds(s)
      : key === "project"
        ? projectOdds(h)
        : whisperOdds(h);
  s.energy -= effort;
  s.used.push(
    "hearth:street:" + (key === "whisper" || key === "peace" ? "feud" : key),
  );
  if (key === "peace") {
    shift(h, { heat: -35, standing: 2 });
    gain(h, "cook", 2);
    note(
      s,
      `You took ${enemy} a lemon cake. They looked for the catch, then put the kettle on. They’ve lived alone since the spring. You hadn’t known.`,
    );
    return;
  }
  const won = wins(s, "street:" + key, odds);
  if (key === "stand") {
    if (won) {
      h.post++;
      shift(h, { standing: 6, heat: h.post === 3 ? 15 : 5 });
      gain(h, "run", 6);
      cheer(s, h.post === 3 ? 10 : 5);
      note(
        s,
        h.post === 1
          ? `You joined ${group}. They gave you a lanyard and the job nobody wanted.`
          : h.post === 2
            ? `You were voted in as treasurer of ${group}. The accounts were in a biscuit tin. Some of the biscuits were too.`
            : `You’re the chair of ${group}. ${enemy} asked for a recount. There were nineteen votes.`,
      );
    } else {
      shift(h, { standing: -4, heat: 5 });
      cheer(s, -5);
      note(
        s,
        `You stood for ${h.post ? posts[h.post + 1].toLowerCase() : "a seat"} and lost. People were very nice about it in the car park, which was worse.`,
      );
    }
  } else if (key === "project") {
    gain(h, "run", 5);
    if (won) {
      shift(h, { standing: 12, house: -3 });
      cheer(s, 7);
      note(
        s,
        h.post === 3
          ? "You got the road closed for a Saturday. There was a tug of war, a small fire and a proposal. Nobody wanted to give the road back."
          : "They installed the bench. You sat on it first. It wobbles, and you’ll never tell.",
      );
    } else {
      shift(h, { standing: -5, heat: 8 });
      cheer(s, -3);
      note(
        s,
        h.post === 3
          ? "The council said no to closing the road, then dug it up the same weekend for a water main."
          : "The bench went to a vote, then a subcommittee, then a different subcommittee.",
      );
    }
  } else if (won) {
    shift(h, { standing: 6, heat: 18 });
    note(
      s,
      `You asked, quite mildly, about ${enemy}’s taxi receipts. The room went quiet enough to hear the urn. It passed nine votes to two.`,
    );
  } else {
    shift(h, { standing: -10, heat: 25 });
    cheer(s, -6);
    note(
      s,
      `You brought up ${enemy}’s expenses. ${enemy} had every receipt, in order, with dividers. You had to apologise in the minutes.`,
    );
  }
}

const growOdds = (s: Life, h: HomeLife) => {
  const skill = h.skills[sidelines[h.side!.kind].skill];
  return percent(45 + (skill - sizes[h.side!.size].skill) + h.standing * 0.35);
};
function sidePlan(s: Life): Choice {
  const h = s.homeLife!;
  const side = h.side;
  const options: Record<string, string> = {};
  if (!side) {
    const short: string[] = [];
    for (const [id, x] of Object.entries(sidelines)) {
      if (id === "minding" && recentRecord(s)) continue;
      if (h.skills[x.skill] < sizes[0].skill) {
        short.push(`${x.name} needs ${sizes[0].skill} in ${skills[x.skill]}`);
        continue;
      }
      if (s.cash >= x.setup)
        options["hearth:side:" + id] =
          `${x.name} · ${money(x.setup)} to start · uses ${skills[x.skill]}`;
    }
    return {
      title: "Start a sideline",
      text:
        "It starts as pocket money, about $180 a month. You can leave it tiny for ever or build it into a living." +
        (short.length ? ` ${short.join(". ")}.` : ""),
      options: { ...options, ...back },
    };
  }
  const x = sidelines[side.kind];
  const skill = h.skills[x.skill];
  const next = side.size < shopSize ? sizes[side.size] : null;
  const lines = [
    `It’s ${sizes[side.size - 1].name}: ${money(sideIncome(s))} a month. Your ${skills[x.skill]} is ${skill}/100.`,
  ];
  if (next) {
    lines.push(
      `The next step is ${next.name}, about ${money(Math.round((next.takes * (0.7 + skill / 200)) / 10) * 10)} a month. It costs ${money(next.cost)} and ${effort * 2} energy, and you lose half the money if it doesn’t take.`,
    );
    if (skill < next.skill)
      lines.push(`You need ${next.skill} in ${skills[x.skill]} first.`);
    else if (s.cash < next.cost) lines.push("You can’t afford it yet.");
    else if (s.energy < effort * 2)
      lines.push(`You have ${s.energy} energy left.`);
    else if (!s.used.includes("hearth:side:grow"))
      options["hearth:side:grow"] =
        `Go for ${next.name} · ${growOdds(s, h)}% · ${money(next.cost)} · ${effort * 2} energy`;
  } else
    lines.push(
      "A shop has good years and bad ones, and counts towards your own pension.",
    );
  if (side.size === shopSize)
    options["hearth:side:stop"] = `Sell the shop · ${money(shopSale)}`;
  else {
    if (side.size > 1)
      options["hearth:side:shrink"] = `Go back to ${sizes[side.size - 2].name}`;
    options["hearth:side:stop"] = "Stop doing it";
  }
  return {
    title: x.name,
    text: lines.join(" "),
    options: { ...options, ...back },
  };
}
const openings: Record<Side, string> = {
  jam: "You sold your first six jars from a table by the gate. One customer was a dog’s owner. The dog chose.",
  suppers:
    "You cooked supper for the couple at number four, for money. They ate it on the step and shouted compliments.",
  mending:
    "Your first job was a zip. Your second was the same zip. Word got round anyway.",
  plants:
    "You put out thirty seedlings and an honesty box. The box had $41 in it and a button.",
  minding:
    "You had two extra children by eight and none by six. You sat in the quiet and counted heads out of habit.",
};
function sideAction(s: Life, key: string) {
  const h = s.homeLife!;
  if (key === "stop") return closeSide(s, "you’d had enough of it");
  if (key === "shrink") {
    h.side!.size--;
    cheer(s, 4);
    note(
      s,
      "You told your customers you were cutting back. You’d expected an argument. You got a card.",
    );
    return;
  }
  if (key === "grow") {
    const side = h.side!;
    const { cost, name } = sizes[side.size];
    const won = wins(s, "side:" + side.size, growOdds(s, h));
    s.energy -= effort * 2;
    s.used.push("hearth:side:grow");
    if (!won) {
      s.cash -= Math.round(cost / 2);
      cheer(s, -6);
      note(
        s,
        `You tried to turn ${sidelines[side.kind].name.toLowerCase()} into ${name}. It didn’t take. You have a lot of labels.`,
      );
      return;
    }
    s.cash -= cost;
    side.size++;
    cheer(s, 8);
    if (side.size === shopSize && s.age < retirementAge) s.job = shopJob;
    note(
      s,
      side.size === 2
        ? "You have regulars. One of them pays in advance and one of them pays in eggs."
        : side.size === 3
          ? `It’s a proper living now. You bought a second-hand till and rang up nothing, just to hear it.`
          : "You opened a shop with your name over the door. You stood across the road and read it until a bus stopped in front of it.",
    );
    return;
  }
  const kind = key as Side;
  s.cash -= sidelines[kind].setup;
  h.side = { kind, size: 1, since: s.age };
  note(s, openings[kind]);
}

function moneyPlan(s: Life, costs: number): Choice {
  const h = s.homeLife!;
  if (h.owed) return settlement(s)!;
  const peer = s.people.peer.name;
  const options: Record<string, string> = {};
  const lines = [moneyWords(s, h)];
  const parts: [string, number][] = [
    [`${peer}’s pay`, support(s, costs)],
    ["Pension", s.age >= retirementAge ? s.pay : 0],
    ["Benefits", h.benefit && h.cut !== s.age ? benefitRate(s) : 0],
    ["Family", h.family ? familyRate(s) : 0],
    ["Cooking, mending and growing", thrift(s)],
    [h.side ? sidelines[h.side.kind].name : "", sideIncome(s)],
    ["Rent from tenants", rentalIncome(s)],
  ];
  lines.push(
    parts
      .filter(([, n]) => n)
      .map(([label, n]) => `${label} ${money(n)}`)
      .join(" · ") + ` · Bills ${money(costs)} a month.`,
  );
  const supported = earner(s) && !!h.terms;
  if (supported && !s.used.includes("hearth:ask") && partnerPay(s)) {
    if (h.terms !== "shared")
      options["hearth:ask:shared"] =
        `Ask ${peer} for one account · ${askOdds(s, "shared")}% they agree`;
    if (h.terms === "grudging")
      options["hearth:ask:allowance"] =
        `Ask ${peer} for a set amount · ${askOdds(s, "allowance")}% they agree`;
  }
  if (s.age < retirementAge) {
    lines.push(
      h.cover
        ? `${peer} pays into a pension in your name.`
        : `You’ve got ${h.gap} ${h.gap === 1 ? "year" : "years"} with nothing paid into a pension. Each one costs you $45 a month after 65.`,
    );
    if (
      supported &&
      !h.cover &&
      partnerPay(s) &&
      !s.used.includes("hearth:cover")
    )
      options["hearth:cover"] =
        `Ask ${peer} to pay into a pension for you · ${coverOdds(s, h)}% they agree`;
  }
  if (h.benefit) options["hearth:benefit"] = "Stop claiming benefits";
  else if (benefitRate(s))
    options["hearth:benefit"] =
      `Claim benefits · ${money(benefitRate(s))} a month`;
  else if (!partnerPay(s) && savings(s) > benefitLimit)
    lines.push(`Benefits stop above ${money(benefitLimit)} in savings.`);
  const parent = backer(s);
  if (h.family) options["hearth:family"] = "Stop taking money from family";
  else if (parent && !partnerPay(s))
    options["hearth:family"] =
      `Ask ${s.people[parent].name} to help · ${money(familyRate(s))} a month · costs trust each year`;
  if (supported) {
    if (h.saving) options["hearth:tin"] = "Stop putting money in the tin";
    else
      options["hearth:tin"] =
        `Start a tin ${peer} doesn’t know about · $100 a month`;
  }
  if (h.tin) {
    lines.push(`There’s ${money(h.tin)} in a flour tin.`);
    options["hearth:empty"] = `Empty the tin · ${money(h.tin)}`;
  }
  return {
    title: "Household money",
    text: lines.join(" "),
    options: { ...options, ...back },
  };
}

const solicitor = 1500;
const claimOdds = 70;
export function settlement(s: Life): Choice | null {
  const o = s.homeLife?.owed;
  if (!o) return null;
  const options: Record<string, string> = {};
  if (s.cash >= solicitor)
    options["hearth:settle:claim"] =
      `Hire a solicitor · ${money(solicitor)} · ${claimOdds}% to win ${money(o.sum)} and half their pension`;
  options["hearth:settle:take"] =
    `Take what they’re offering · ${money(Math.round(o.sum / 4))}`;
  options["hearth:settle:nothing"] = "Take nothing and be done with it";
  return {
    title: "What it was worth",
    text: `You ran the house for ${o.years} years while ${o.name} went to work. They have a salary and a pension. You have a drawer of takeaway menus${s.homeLife!.tin ? ` and ${money(s.homeLife!.tin)} they don’t know about` : ""}. Their first offer came in an email with a smiley face.`,
    options,
  };
}
function settle(s: Life, how: string) {
  const h = s.homeLife!;
  const o = h.owed!;
  delete h.owed;
  if (how === "claim") {
    s.cash -= solicitor;
    if (wins(s, "settle", claimOdds)) {
      s.cash += o.sum;
      h.gap = Math.floor(h.gap / 2);
      cheer(s, 8);
      note(
        s,
        `The judge asked who did the school run, the meals and the tax returns. ${o.name} looked at their shoes. You got ${money(o.sum)} and half the pension.`,
      );
    } else {
      s.cash += Math.round(o.sum / 6);
      cheer(s, -10);
      note(
        s,
        `${o.name}’s solicitor called it “time out of the workforce” eleven times. You got ${money(Math.round(o.sum / 6))}. You’d counted.`,
      );
    }
  } else if (how === "take") {
    s.cash += Math.round(o.sum / 4);
    note(
      s,
      `You took ${money(Math.round(o.sum / 4))} from ${o.name}. It came out at about the price of a cleaner, one morning a week.`,
    );
  } else {
    cheer(s, 3);
    note(
      s,
      `You told ${o.name} to keep it. You slept for ten hours. Then you looked at your bank balance.`,
    );
  }
}

// Time away costs seniority. Everything you ran at home counts for something.
function returnTerms(s: Life) {
  const h = s.homeLife!;
  const gap = s.age - h.since!;
  const floor = s.rank && (s.track === "tech" || s.track === "trade") ? 1 : 0;
  const rank = h.never ? 0 : Math.max(floor, s.rank - Math.floor(gap / 6));
  const odds = percent(
    90 -
      gap * 3 +
      s.skill * 0.15 +
      h.skills.run * 0.25 +
      (h.side?.size ?? 0) * 6 +
      (reference(s) ? 8 : 0),
  );
  return { gap, rank, odds };
}
function workPlan(s: Life): Choice {
  const h = s.homeLife!;
  const { gap, rank, odds } = returnTerms(s);
  const options: Record<string, string> = {};
  const [title, pay] = careers[s.track][rank];
  const tired = s.energy < effort;
  const tried = s.used.includes("hearth:work");
  if (!tired && !tried) {
    // A uniformed service recruits through its own selection.
    if (!h.never && !isBranch(s.track))
      options["hearth:work:old"] =
        `Apply as ${title.toLowerCase()} · ${money(localPay(s, pay))} a month · ${odds}% · ${effort} energy`;
    if (h.never || s.track !== "food")
      options["hearth:work:cafe"] =
        `Take a job at the café · ${money(localPay({ ...s, track: "food" }, careers.food[0][1]))} a month · ${effort} energy`;
  }
  return {
    title: "Going back to work",
    text:
      `You’ve been at home for ${gap} ${gap === 1 ? "year" : "years"}. ` +
      (h.never
        ? "You’ve never had a payslip. "
        : rank < s.rank && !isBranch(s.track)
          ? `You left as ${careers[s.track][s.rank][0].toLowerCase()}. They’d start you lower now. `
          : "") +
      (tried
        ? "You’ve already tried this year. "
        : tired
          ? `Applying takes ${effort} energy. `
          : "") +
      `The job board, college and university are in Work and don’t mind about gaps.` +
      (h.side
        ? h.side.size === shopSize
          ? ` You’d sell the shop for ${money(shopSale)}.`
          : " You’d give up the sideline."
        : ""),
    options: { ...options, ...back },
  };
}
function workAction(s: Life, how: string, appoint: (s: Life) => void) {
  const { gap, rank, odds } = returnTerms(s);
  s.energy -= effort;
  s.used.push("hearth:work");
  if (how === "cafe") {
    changeCareer(s, "food", appoint);
    note(
      s,
      "On your first day someone half your age showed you how to carry three plates. You carried five.",
    );
    return;
  }
  if (!wins(s, "work", odds)) {
    cheer(s, -5);
    note(
      s,
      `The interviewer pointed at ${gap} ${gap === 1 ? "year" : "years"} of white space and asked what you’d been doing. You told them. They wrote down “nothing”.`,
    );
    return;
  }
  if (rank < s.rank) {
    const entry = s.track === "tech" || s.track === "trade" ? 1 : 0;
    (s.pastJobs ??= []).push({
      track: s.track,
      from: s.pastJobs.length ? entry : 0,
      rank: s.rank,
    });
    s.rank = rank;
  }
  appoint(s);
  note(
    s,
    `You’d run a household for ${gap} ${gap === 1 ? "year" : "years"} without once going into administration. You said so in the interview and one of them laughed.`,
  );
}

function reason(s: Life): HomeLife["why"] {
  if (s.age >= retirementAge) return "late";
  if (minors(s).some((c) => c.age < 5)) return "child";
  if (
    familyParents(s).some(
      (id) => s.people[id].lostAt > s.age && parentTask(s, id),
    )
  )
    return "care";
  return s.job === "Unemployed" ? "work" : "choice";
}
function settleIn(s: Life, terms?: Terms) {
  const h = homeOf(s);
  const why = reason(s);
  if (h.since !== undefined) leaveHome(s);
  if (s.age < retirementAge) {
    loseJob(s);
    s.job = homeJob;
  }
  h.since = s.age;
  h.why = why;
  h.place = city(s);
  if (h.focus === "side") h.focus = "house";
  if (earner(s)) {
    if (h.them?.id !== partnerId(s)) {
      delete h.terms;
      h.them = {
        id: partnerId(s),
        name: s.people.peer.name,
        since: s.age,
      };
    } else h.them.since = s.age;
    h.terms = terms ?? h.terms ?? "allowance";
  } else {
    delete h.terms;
    delete h.them;
  }
}
const farewells = {
  never: "",
  late: "You’d been retired long enough to know you were no good at it. You took charge of the house instead.",
  child:
    "You left work to be at home. On the first Monday you were up at four, in charge, covered in something and exactly where you wanted to be.",
  care: "You left work so somebody could be there. The first week was mostly appointments and finding the other glasses.",
  work: "You stopped applying. You cleaned the oven instead and it felt like a career.",
  choice:
    "You handed in your notice. Someone at work asked what you were going to do all day. You said you’d let them know.",
};
export function neverStart(s: Life) {
  if (s.age !== 18 || s.track) return false;
  s.track = "food";
  s.rank = 0;
  s.pay = 0;
  settleIn(s);
  const h = s.homeLife!;
  h.never = true;
  h.why = "never";
  h.family = true;
  note(
    s,
    "Everyone else filled in forms. You stayed home and took over the house. Within a month nobody else knew where anything was.",
  );
  return true;
}

function ask(s: Life, terms: Terms, ctx: Context) {
  const h = homeOf(s);
  const peer = s.people.peer;
  const won = wins(s, "ask:" + terms, askOdds(s, terms));
  const had = agreed(s);
  s.used.push("hearth:ask");
  h.them =
    h.them?.id === partnerId(s)
      ? h.them
      : { id: partnerId(s), name: peer.name, since: s.age };
  if (won) {
    h.terms = terms;
    peer.closeness = clamp(peer.closeness + 3);
    note(
      s,
      terms === "shared"
        ? `“It’s one house,” ${peer.name} said. “Why would there be two piles?” You went to the bank together and argued about the picture on the card.`
        : `You and ${peer.name} worked it out on the back of a gas bill. They pay for everything that comes in an envelope, and you get a set amount that’s nobody’s business.`,
    );
  } else {
    h.terms = had ?? (peer.trust >= 55 ? "allowance" : "grudging");
    peer.trust = clamp(peer.trust - 4);
    note(
      s,
      had
        ? `You asked ${peer.name} to change how the money works. “Is something wrong with how it works?” Nothing changed.`
        : h.terms === "allowance"
          ? `${peer.name} didn’t like the idea of one account. They offered a set amount each month and named it before you could.`
          : `“So I work and you don’t,” ${peer.name} said. They’ll pay the bills. They’ve said so four times.`,
    );
  }
  if (!atHome(s)) s.choice = homePlan(s, ctx.costs);
}

const menus = (s: Life, ctx: Context): Record<string, () => Choice> => ({
  focus: () => focusPlan(s),
  day: () => dayPlan(s),
  street: () => streetPlan(s),
  side: () => sidePlan(s),
  money: () => moneyPlan(s, ctx.costs),
  work: () => workPlan(s),
});
export function planAction(s: Life, id: string, ctx: Context): boolean {
  if (id === "hearth:back") return true;
  if (id === "hearth:stay") return neverStart(s);
  if (id === "hearth:menu") {
    s.choice = homePlan(s, ctx.costs);
    return true;
  }
  const [, verb, arg = ""] = id.split(":");
  const offered = (menu: Choice | null) =>
    !!menu && Object.hasOwn(menu.options, id);
  if (verb === "begin") {
    if (atHome(s) || !offered(homePlan(s, ctx.costs))) return false;
    const surprise =
      s.age < retirementAge && earner(s) && !!partnerPay(s) && !agreed(s);
    settleIn(s, surprise ? "grudging" : undefined);
    if (surprise) {
      s.people.peer.trust = clamp(s.people.peer.trust - 15);
      note(
        s,
        `You told ${s.people.peer.name} after you’d done it. They said “Right,” and went to look at the car for an hour.`,
      );
    }
    note(s, farewells[s.homeLife!.why]);
    return true;
  }
  if (verb === "ask") {
    const menu = atHome(s) ? moneyPlan(s, ctx.costs) : homePlan(s, ctx.costs);
    if (!offered(menu)) return false;
    ask(s, arg as Terms, ctx);
    return true;
  }
  if (!atHome(s)) return false;
  const h = s.homeLife!;
  if (verb === "settle") {
    if (!offered(settlement(s))) return false;
    settle(s, arg);
    return true;
  }
  const all = menus(s, ctx);
  if (verb === "open") {
    if (!Object.hasOwn(all, arg) || !offered(homePlan(s, ctx.costs)))
      return false;
    s.choice = all[arg]();
    return true;
  }
  const home = Object.hasOwn(all, verb) ? verb : "money";
  if (!offered(all[home]())) return false;
  switch (verb) {
    case "focus":
      h.focus = arg as Focus;
      note(
        s,
        {
          kids: "You decided the washing could wait and the children couldn’t.",
          house:
            "You decided to get on top of the house. The house was ready for you.",
          garden: "You bought a better spade and told people about it.",
          street: "You started leaving the front door open in the afternoons.",
          side: "You cleared the kitchen table for good and called it the office.",
          self: "You put your own name on the calendar, in pen.",
          rest: "You lowered your standards on purpose. It was like taking off a tight shoe.",
        }[h.focus],
      );
      break;
    case "day":
      spendDay(s, arg as Day);
      break;
    case "street":
      streetAction(s, arg);
      break;
    case "side":
      sideAction(s, arg);
      break;
    case "work":
      workAction(s, arg, ctx.appoint);
      break;
    case "cover":
      s.used.push("hearth:cover");
      if (wins(s, "cover", coverOdds(s, h))) {
        h.cover = true;
        note(
          s,
          `${s.people.peer.name} set up a pension in your name. “It’s your money too. It’s just late.”`,
        );
      } else {
        s.people.peer.closeness = clamp(s.people.peer.closeness - 5);
        note(
          s,
          `You asked ${s.people.peer.name} about a pension for you. “Why, are you going somewhere?” They were joking. They didn’t set it up.`,
        );
      }
      break;
    case "benefit":
      if (h.benefit) {
        delete h.benefit;
        note(s, "You stopped claiming. The letters kept coming for a year.");
      } else {
        h.benefit = true;
        note(
          s,
          "You claimed benefits. The form was forty pages long and asked twice whether you had a boat.",
        );
      }
      break;
    case "family": {
      const parent = backer(s);
      if (h.family) {
        delete h.family;
        note(s, "You stopped taking money from your family. Lunch got easier.");
      } else {
        h.family = true;
        note(
          s,
          `${s.people[parent!].name} said yes before you’d finished asking, then asked what you’d done with your hair.`,
        );
      }
      break;
    }
    case "tin":
      if (h.saving) delete h.saving;
      else h.saving = true;
      note(
        s,
        h.saving
          ? "You put $100 in an old flour tin and the tin behind the lentils. Nobody in your house has ever touched the lentils."
          : "You stopped putting money in the tin. It’s still behind the lentils.",
      );
      break;
    case "empty":
      s.cash += h.tin;
      note(s, `You emptied the tin. ${money(h.tin)}, and some flour.`);
      h.tin = 0;
      delete h.saving;
      break;
    default:
      return false;
  }
  return true;
}
