import type { Choice, Life } from "../life";
import { printed, wrong } from "../press/state";
import { profile } from "../publicLife";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { clamp, money } from "../relationships/shared";
import { roll } from "../storyMix";
import { vary } from "../wording";
import { affordable, context, label, settle, type Opt } from "./context";
import { answer, tvBirthday } from "./events";
import {
  atHome,
  begin,
  canTv,
  chance,
  leave,
  move,
  note,
  onTv,
  posts,
  sell,
  shows,
  soil,
  station,
  take,
  wars,
  warsOf,
  withKids,
  worth,
  type Post,
  type Route,
  type Trip,
  type Tv,
  type War,
} from "./state";
import { canGo, go, tripAction, tripChoice, wayLabel, ways } from "./war";
import { jobs, ordinary, specials, type Job } from "./work";
export { tvBirthday };

const ladder = (Object.keys(posts) as Post[]).sort(
  (a, b) => posts[b][1] - posts[a][1],
);
const needs = ["craft", "trust", "name"] as const;
const short = (m: Tv, post: Post) =>
  needs.some((k, i) => m[k] < (posts[post][2 + i] as number) - 8);
export function odds(m: Tv, post: Post) {
  const spare = needs.reduce(
    (sum, k, i) => sum + Math.min(25, m[k] - (posts[post][2 + i] as number)),
    0,
  );
  return Math.round(Math.min(90, Math.max(10, 45 + spare / 2)));
}
const cold = (s: Life, m: Tv, post: Post) =>
  m.cold !== undefined && s.age < m.cold && shows.includes(post);
function openings(s: Life) {
  const m = s.tv!;
  const now = m.post ? posts[m.post][1] : 0;
  const list = ladder.filter(
    (p) =>
      p !== m.post &&
      p !== "runner" &&
      p !== "maker" &&
      posts[p][1] >= now * 0.6 &&
      !short(m, p) &&
      !cold(s, m, p),
  );
  return list.length || m.post ? list.slice(0, 5) : (["runner"] as Post[]);
}
// A year’s set piece. Each comes up once, in an order this life keeps to.
function assignment(s: Life): [string, Job] {
  const m = s.tv!,
    post = m.post!;
  const fresh = jobs[post]
    .map((_, i) => post + ":" + i)
    .filter((k) => !m.done.includes(k))
    .sort((a, b) => roll(s.seed, "tv:job:" + a) - roll(s.seed, "tv:job:" + b));
  return fresh.length
    ? [fresh[0], jobs[post][Number(fresh[0].split(":")[1])]]
    : ["", ordinary(context(s))];
}
const termsOdds = (m: Tv) =>
  Math.round(
    clamp(
      Math.min(
        85,
        Math.max(
          10,
          m.post && shows.includes(m.post)
            ? m.ratings * 0.6 + m.name * 0.3
            : m.craft * 0.6 + m.trust * 0.2,
        ),
      ),
    ),
  );
const askOdds = (m: Tv) => Math.round(Math.min(80, 35 + m.name / 2));
const raised = (pay: number) => Math.round((pay * 1.25) / 50) * 50;
const canTalk = (s: Life) =>
  s.tv!.until !== undefined &&
  s.tv!.until <= s.age + 1 &&
  !s.used.includes("tv:deal");
const canReport = (s: Life) => {
  const m = s.tv!;
  return (
    !!m.post &&
    ["reporter", "foreign", "anchor"].includes(m.post) &&
    warsOf(s).some((w) => canGo(s, w))
  );
};

type Page = "home" | "jobs" | "war" | "people" | "deal";
export function tvPlan(s: Life, page: Page = "home", war?: War): Choice {
  const options: Record<string, string> = {};
  const add = (id: string, text: string, cash = 0, energy = 0) => {
    if (cash > Math.max(0, s.cash) || energy > s.energy) return;
    options["tv:" + id] =
      text +
      (cash ? " · " + money(cash) : "") +
      (energy ? " · " + energy + " energy" : "");
  };
  const m = s.tv;
  const [channel, boss] = station(s);
  if (!m) {
    const pay = (p: Post) => money(localPay(s, posts[p][1])) + " a month";
    add("join:runner", "Runner · " + pay("runner"), 0, 15);
    add("join:course", "Train as a reporter · " + pay("reporter"), 2400, 15);
    add("join:weather", "Present the weather · " + pay("weather"), 0, 15);
    if (s.press && printed(s.press).length >= 2)
      add("join:paper", "Move across from the paper", 0, 15);
    if (s.service?.past.some((p) => p.branch === "army"))
      add("join:army", "Explain wars you’ve been in", 0, 15);
    if ((s.politics?.best ?? 0) > 0)
      add("join:office", "Be the politician on the sofa", 0, 15);
    else if (profile(s) >= 5)
      add("join:known", "Breakfast sofa · they know your face", 0, 15);
    add("close", "Back");
    return {
      title: "Television",
      text:
        `${boss} runs ${channel}. They don’t look up. “Everybody starts by being in the way.” It replaces your current job.` +
        (s.energy < 15 ? " You need 15 energy to start." : ""),
      options,
    };
  }
  if (m.trip) return tripChoice(s);
  const c = context(s);
  if (page === "jobs") {
    const list = openings(s);
    for (const p of list)
      add(
        "try:" + p,
        `${posts[p][0]} · ${money(localPay(s, posts[p][1]))} a month · ${odds(m, p)}% chance`,
        0,
        15,
      );
    if (!short(m, "maker")) add("found", "Start your own company", 20000, 15);
    add("home", "Back");
    const next = [...ladder]
      .reverse()
      .find((p) => p !== "maker" && p !== m.post && short(m, p));
    return {
      title: "Other jobs",
      text:
        `One audition a year. If you miss out, ${c.rival} usually doesn’t.` +
        (next
          ? ` To be a ${posts[next][0].toLowerCase()} you’d want ` +
            needs
              .map((k, i) => [k === "name" ? "fame" : k, posts[next][2 + i]])
              .filter(([, n]) => n)
              .map(([k, n]) => `${k} ${n}`)
              .join(", ") +
            "."
          : "") +
        (m.cold !== undefined && s.age < m.cold
          ? ` Nobody will give you a programme until you’re ${m.cold}.`
          : ""),
      options,
    };
  }
  if (page === "war" && war) {
    const [place, what, fixer] = wars[war];
    for (const way of Object.keys(ways) as Trip["way"][])
      add(`go:${war}:${way}`, wayLabel(s, war, way), 0, 25);
    add("page:war", "Back");
    return {
      title: place[0].toUpperCase() + place.slice(1),
      text:
        `It’s ${what}. ${fixer} ${m.fixers[war] ? "has answered on the first ring" : "finds people like you a way through, and out"}.` +
        (m.trained ? "" : " You haven’t been trained. The risks are doubled."),
      options,
    };
  }
  if (page === "war") {
    const rest = m.tripped === s.age;
    if (!rest && m.held < 2)
      for (const w of warsOf(s))
        if (canGo(s, w))
          add(
            "page:war:" + w,
            `${wars[w][0][0].toUpperCase() + wars[w][0].slice(1)} · ${wars[w][1]}`,
          );
    if (!m.trained) add("train", "Hostile environment training", 600, 10);
    add("home", "Back");
    return {
      title: "Going to a war",
      text:
        m.held >= 2
          ? "You’ve been taken twice. The station won’t send you a third time, and neither will the insurers."
          : rest
            ? "You’ve been this year. Your boots are still by the door."
            : "You go for a month or so. It pays danger money. It costs 25 energy, and some of it you don’t get back." +
              (m.strain >= 50 ? " You’re not sleeping as it is." : ""),
      options,
    };
  }
  if (page === "people") {
    const free = (id: string) => !s.used.includes("tv:" + id);
    if (free("drink")) add("do:drink", "Have a drink with " + c.rival, 40, 5);
    if (m.post && free("brief"))
      add("do:brief", `Sell a story about ${c.Rival} · earn ${money(1500)}`);
    if (m.post && c.answer("junior_first") !== undefined && free("teach"))
      add("do:teach", "Teach " + c.junior + " a trick", 0, 8);
    if ((c.peer || c.kid) && free("weekend"))
      add("do:weekend", "Keep a weekend free for home", 0, 10);
    if (m.strain >= 10 && free("talk"))
      add("do:talk", "See a counsellor", 600, 5);
    const w = warsOf(s).find((x) => m.fixers[x] && !m.fixers[x].fate);
    if (w && free("ring")) add("do:ring", "Ring " + wars[w][2], 0, 3);
    add("home", "Back");
    return {
      title: "People",
      text: [
        `${c.rival} ${m.rival >= 65 ? "has become a friend, and neither of you will say so" : m.rival < 30 ? "would push you down a lift shaft" : "wants what you want"}.`,
        `${c.camera}, on camera, ${m.crew >= 65 ? "would follow you anywhere" : m.crew < 30 ? "films you from your bad side" : "is waiting to see what you’re like"}.`,
        m.strain >= 50
          ? "You jump when a door shuts."
          : m.strain >= 25
            ? "You’ve been having the dream again."
            : "",
      ]
        .filter(Boolean)
        .join(" "),
      options,
    };
  }
  if (page === "deal") {
    add("deal:same", "Three more years at " + money(s.pay) + " a month");
    if (raised(s.pay) <= 2 * localPay(s, posts[m.post!][1]))
      add(
        "deal:more",
        `Ask for ${money(raised(s.pay))} · ${termsOdds(m)}% chance · or you’re out`,
      );
    add("home", "Back");
    return {
      title: "Your contract",
      text: `${c.boss} has it on the desk, upside down. ${c.Rival} has been seen in the corridor, for no reason, in a new suit.`,
      options,
    };
  }
  const on = !!m.post;
  const old = s.age >= retirementAge;
  const meters =
    `Craft ${m.craft} · trust ${m.trust} · fame ${m.name}` +
    (m.post && shows.includes(m.post) ? ` · ratings ${m.ratings}` : "") +
    (m.strain >= 25 ? ` · strain ${m.strain}` : "") +
    ". ";
  let text =
    (on
      ? `You’re ${/^[aeiou]/i.test(posts[m.post!][0]) ? "an" : "a"} ${posts[m.post!][0].toLowerCase()} at ${m.firm ? "your own company" : channel}. `
      : old
        ? "You’ve retired. Your face hasn’t. "
        : "You’re off air. People ask if you used to be somebody. ") + meters;
  if (m.firm)
    text += `The company has ${money(m.firm.till * 1000)} and spends $15,000 a year. `;
  if (m.post && shows.includes(m.post) && m.ratings < 35)
    text += "Below 25 the station starts taking people to lunch. ";
  if (on && m.worked !== s.age && (!m.firm || s.energy >= 10))
    add(
      "work",
      m.post === "maker"
        ? "Make this year’s programme"
        : "This year on the job",
      0,
      10,
    );
  if (on && canReport(s)) add("page:war", "Go to a war");
  if (on && canTalk(s)) add("page:deal", "Talk about your contract");
  if (
    !old &&
    !m.firm &&
    m.moved !== s.age &&
    !s.used.includes("tv:try") &&
    (on || m.exits.at(-1)?.age !== s.age)
  )
    add("page:jobs", on ? "Look for another job" : "Get back on air");
  if (old && m.worked !== s.age && m.name >= 15 && special(s))
    add("encore", `One more programme · earn ${money(3000)}`, 0, 15);
  add("page:people", "People");
  if (m.firm) {
    if (m.firm.till >= 30) add("draw", "Pay yourself $10,000");
    add("sell", "Sell up for " + money(worth(m)));
  } else if (on) add("leave", "Leave television");
  add("close", "Back to life");
  return { title: "Television", text: text.trim(), options };
}
const special = (s: Life) => {
  const left = specials
    .map((_, i) => i)
    .filter((i) => !s.tv!.done.includes("special:" + i));
  return left.length
    ? { at: left[Math.floor((chance(s, "special") * left.length) / 100)] }
    : null;
};
function workChoice(s: Life): Choice {
  const c = context(s);
  const [, job] = assignment(s);
  const options: Record<string, string> = {};
  job.options(c).forEach((o, i) => {
    if (affordable(s, o))
      options["tv:did:" + i] = label(
        s,
        o,
        shows.includes(s.tv!.post!)
          ? ["ratings", "trust", "name"]
          : ["trust", "name"],
      );
  });
  options["tv:home"] = "Back";
  return { title: job.title, text: job.text(c), options };
}
function enter(s: Life, route: Route) {
  const press = s.press;
  const m = begin(s, route);
  s.energy -= 15;
  const start: Record<Route, [Post, Partial<Tv>, string]> = {
    runner: [
      "runner",
      { craft: 8 },
      `You started at ${station(s)[0]} on a Monday. By eleven you’d met everyone famous, and knew how they took it.`,
    ],
    course: [
      "reporter",
      { craft: 18 },
      "The course was mostly about scarves. On the last day somebody showed you how to ask a question, and wait.",
    ],
    weather: [
      "weather",
      { craft: s.lab?.field === "weather" ? 22 : 10, name: 6 },
      s.lab?.field === "weather"
        ? "You asked what the model’s error bars were. They’d never had a weather presenter who knew there was weather."
        : "The screen test was ninety seconds of pointing at nothing. You pointed with conviction.",
    ],
    paper: [
      "reporter",
      {
        craft: 28,
        trust: press?.clips.some((r) => wrong(s, r)) ? 38 : 52,
        name: 8,
        ...(press?.run?.trips ? { trained: true } : {}),
      },
      "You knew how to find a story. Now you had to stand in front of it. You kept reaching for a pencil.",
    ],
    army: [
      "reporter",
      { craft: 20, trust: 55, trained: true },
      "They hired you to point at maps. You kept pointing at the villages. They liked that less, and kept you.",
    ],
    office: [
      "sofa",
      { craft: 24, name: 32, trust: 35 },
      "You’d spent years not answering questions on that sofa. Now you were asking them, at the other end, next to a chef.",
    ],
    known: [
      "sofa",
      { craft: 20, name: 36 },
      "They’d booked you as a guest. The presenter had a cold, and you were already sitting down.",
    ],
  };
  const [post, skills, line] = start[route];
  if (route === "course") s.cash -= 2400;
  Object.assign(m, skills);
  take(s, post);
  note(s, line, 2);
}
const offer = (s: Life, post: Post): Choice => ({
  title: "They want you",
  text: `${posts[post][0]}. ${station(s)[1]} slides the contract over and looks out of the window, which is how you know there’s something in it.`,
  options: {
    [`tv:sign:${post}:same`]: `Three years at ${money(localPay(s, posts[post][1]))} a month`,
    [`tv:sign:${post}:more`]: `Ask for a quarter more · ${askOdds(s.tv!)}% chance · or lose it`,
    [`tv:sign:${post}:no`]: "Turn it down",
  },
});
function beaten(s: Life, post: Post, asked = false) {
  const c = context(s);
  c.m.score[1]++;
  note(
    s,
    asked
      ? `You asked for more. ${c.rival} hadn’t. They started on the Monday.`
      : vary(s, [
          `${c.rival} got the job. They rang to say how sorry they were, from the chair.`,
          `You were “incredibly strong”. So was ${c.rival}, who got it.`,
          `They gave it to ${c.rival}. You sent a plant. You chose the plant with some care.`,
          `The job went to ${c.rival}. Your tape came back with the wrong name on it.`,
        ]),
    -5,
  );
  if (post === c.m.post) return;
  move(c.m, { rival: -3 });
}
function people(s: Life, what: string) {
  const c = context(s),
    { m } = c;
  s.used.push("tv:" + what);
  switch (what) {
    case "drink":
      s.cash -= 40;
      s.energy -= 5;
      move(m, { rival: 9 });
      return note(
        s,
        vary(s, [
          `You and ${c.rival} had one drink, and then the other ones. They do a very good impression of you.`,
          `${c.rival} told you what they earn. You both needed to sit down.`,
          `You and ${c.rival} agreed about everything for an hour. It was unnerving.`,
          `${c.rival} paid. You’re still working out what it means.`,
        ]),
        2,
      );
    case "brief":
      s.cash += 1500;
      move(m, { rival: -22, name: 2, crew: -4 });
      soil(m, "leak");
      return note(
        s,
        vary(s, [
          `You told the papers what ${c.rival} says about viewers. It ran on page five, beside a photograph of a goat.`,
          `You sold the story of ${c.rival} and the expenses. They read it out at lunch, to you, looking at you.`,
        ]),
        -2,
      );
    case "teach":
      s.energy -= 8;
      move(m, { junior: 12 });
      return note(
        s,
        vary(s, [
          `You showed ${c.junior} how to ask a question and then shut up. They were better at it than you by lunch.`,
          `You taught ${c.junior} which of the lifts to cry in.`,
          `You went through a bad interview with ${c.junior}, line by line. It was one of yours.`,
        ]),
        2,
      );
    case "weekend":
      s.energy -= 10;
      atHome(s, 8);
      withKids(s, 8);
      move(m, { strain: -5 });
      return note(
        s,
        vary(s, [
          "You left the phone in the fridge. It rang all weekend, quite coldly.",
          "You had two whole days at home. Somebody asked if you were ill.",
          "You missed a resignation and a small earthquake. You made soup.",
        ]),
        4,
      );
    case "talk":
      s.cash -= 600;
      s.energy -= 5;
      move(m, { strain: -18 });
      return note(
        s,
        vary(s, [
          "The counsellor asked what you hear when it’s quiet. You talked for the whole hour, and then sat in the car.",
          "You told the counsellor about the smell, which you’d never put in a script. It hasn’t gone. It’s further off.",
          "The counsellor said nothing for a while. You recognised the technique, and it worked anyway.",
        ]),
        4,
      );
    default: {
      const w = warsOf(s).find((x) => m.fixers[x] && !m.fixers[x].fate)!;
      const f = m.fixers[w]!;
      s.energy -= 3;
      f.bond = clamp(f.bond + 9);
      return note(
        s,
        vary(s, [
          `You rang ${wars[w][2]}. They held the phone out of the window so you could hear it was raining.`,
          `You rang ${wars[w][2]} for no reason. They spent ten minutes looking for the reason.`,
          `${wars[w][2]} asked after everyone in your street by name. You’ve never told them the names of anyone in your street.`,
        ]),
        1,
      );
    }
  }
}
export function tvAction(s: Life, id: string): boolean {
  const [, key, arg, extra] = id.split(":");
  if (key === "event") return answer(s, id);
  if (!canTv(s)) return false;
  const m = s.tv;
  if (key === "trip") return tripAction(s, arg);
  if (key === "close") return true;
  if (key === "home") {
    s.choice = tvPlan(s);
    return true;
  }
  if (key === "join") {
    if (!Object.hasOwn(tvPlan(s).options, id)) return false;
    enter(s, arg as Route);
    return true;
  }
  if (!m || m.trip) return false;
  const shown = (page?: Page, war?: War) =>
    Object.hasOwn(tvPlan(s, page, war).options, id);
  switch (key) {
    case "page": {
      if (!["jobs", "war", "people", "deal"].includes(arg)) return false;
      const war = extra as War | undefined;
      if (war && !shown("war")) return false;
      if (!war && arg !== "war" && !shown()) return false;
      if (arg === "war" && !canReport(s)) return false;
      s.choice = tvPlan(s, arg as Page, war);
      return true;
    }
    case "work":
      if (!shown()) return false;
      s.choice = workChoice(s);
      return true;
    case "did": {
      if (!m.post || m.worked === s.age || s.energy < 10) return false;
      const c = context(s);
      const [mark, job] = assignment(s);
      const o: Opt | undefined = job.options(c)[Number(arg)];
      if (!o || !affordable(s, o)) return false;
      s.energy -= 10;
      m.worked = s.age;
      if (mark) m.done.push(mark);
      settle(
        c,
        o,
        o.odds === undefined || chance(s, "work:" + arg) < o.odds,
        mark ? job.title : "",
      );
      move(m, { craft: 2 });
      return true;
    }
    case "try": {
      if (!shown("jobs") || s.used.includes("tv:try")) return false;
      const post = arg as Post;
      s.energy -= 15;
      s.used.push("tv:try");
      if (chance(s, "try") >= odds(m, post)) {
        beaten(s, post);
        return true;
      }
      if (post === "runner") {
        take(s, post);
        note(
          s,
          "You went back to fetching the coffee. They’d changed the machine.",
        );
        return true;
      }
      s.used.push("tv:won:" + post);
      s.choice = offer(s, post);
      return true;
    }
    case "sign": {
      const post = arg as Post;
      if (!s.used.includes("tv:won:" + post)) return false;
      s.used = s.used.filter((u) => u !== "tv:won:" + post);
      if (extra === "no") {
        note(
          s,
          `You turned it down. ${context(s).rival} took it, and sent a card.`,
        );
        m.score[1]++;
        return true;
      }
      if (extra === "more" && chance(s, "ask") >= askOdds(m)) {
        beaten(s, post, true);
        return true;
      }
      take(s, post, extra === "more" ? 1.25 : 1);
      m.score[0]++;
      note(s, arrivals[post] ?? arrivals.reporter!, 7);
      return true;
    }
    case "found":
      if (!shown("jobs")) return false;
      s.cash -= 20000;
      s.energy -= 15;
      s.used.push("tv:try");
      take(s, "maker");
      m.firm = { till: 40, hits: 0 };
      note(
        s,
        "You started a production company above a launderette. Every pilot you make there smells of clean towels.",
        6,
      );
      return true;
    case "train":
      if (!shown("war")) return false;
      s.cash -= 600;
      s.energy -= 10;
      m.trained = true;
      note(
        s,
        "You spent a week in a forest being shouted at by a man called Keith. You were kidnapped twice before lunch. He told you what you’d done wrong, which was get in the car.",
      );
      s.choice = tvPlan(s, "war");
      return true;
    case "go":
      if (!shown("war", arg as War) || m.tripped === s.age || !canReport(s))
        return false;
      if (m.held >= 2) return false;
      go(s, arg as War, extra as Trip["way"]);
      return true;
    case "do":
      if (!shown("people")) return false;
      people(s, arg);
      return true;
    case "deal": {
      if (!m.post || !canTalk(s) || !shown("deal")) return false;
      s.used.push("tv:deal");
      if (arg === "more") {
        if (chance(s, "deal") >= termsOdds(m)) {
          leave(
            s,
            "dropped",
            `You asked for more. ${station(s)[1]} put the lid back on the pen. ${context(s).rival} was already in the corridor.`,
            -8,
          );
          return true;
        }
        s.pay = raised(s.pay);
      }
      m.until = s.age + 3;
      note(
        s,
        arg === "more"
          ? `You asked, and then said nothing for a full minute. It’s ${money(s.pay)} a month now.`
          : vary(s, [
              "You signed for three more years. The pen was worth more than the biscuits.",
              "You signed again. Somebody took a photograph of it, and cropped you out.",
              "Three more years. You read all of it this time, including the part about hats.",
              "You signed on the bonnet of a car, in the rain, because the boss was late for lunch.",
              "You signed the same contract with a different date. You could tell, because it still had your old address.",
            ]),
        3,
      );
      return true;
    }
    case "encore": {
      const now = special(s);
      if (!shown() || !now) return false;
      s.energy -= 15;
      s.cash += 3000;
      m.worked = s.age;
      m.done.push("special:" + now.at);
      const [title, line] = specials[now.at];
      note(s, title + ". " + line, 6);
      return true;
    }
    case "draw":
      if (!shown()) return false;
      m.firm!.till -= 10;
      s.cash += 10000;
      note(
        s,
        "You paid yourself $10,000. The accountant made a small noise, like a kettle a long way off.",
      );
      return true;
    case "sell":
      if (!shown()) return false;
      sell(s);
      return true;
    case "leave":
      if (!shown() || !onTv(s)) return false;
      leave(
        s,
        m.trips >= 3 && m.post === "foreign" ? "home" : "left",
        m.trips >= 3 && m.post === "foreign"
          ? "You told the desk you weren’t going back. You gave away the vest, and kept the boots by the door for another year."
          : "You left television. You walked out with a pot plant that had always belonged to somebody else.",
      );
      return true;
  }
  return false;
}
const arrivals: Partial<Record<Post, string>> = {
  weather:
    "You got the weather. You’ve started apologising to people for Thursdays.",
  reporter:
    "You got a reporter’s job, a coat with too many pockets and a phone that only rings at dinner.",
  foreign:
    "You got the foreign job. They gave you a satellite phone, a blank map and a form asking for three things only you would know.",
  sofa: "You got the breakfast sofa. The alarm’s set for ten to three. The sofa is much harder than it looks.",
  quiz: "You got the game show. You have eleven jackets, and a podium with your initials on it in light bulbs.",
  anchor:
    "You got the evening news. The chair’s still warm, and set for somebody taller. Two million people said goodnight back.",
  chat: "You got your own chat show. Your name’s on the curtain. You’ve been behind it for ten minutes, holding on to it.",
};
