import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { spouse } from "../relationships/friendWedding";
import { money } from "../relationships/shared";
import { vary } from "../wording";
import { present } from "./events";
import {
  causes,
  flaws,
  jobs,
  natures,
  secrets,
  ways,
  wishes,
  type Way,
} from "./people";
import {
  back,
  begin,
  bond,
  canHate,
  chance,
  circle,
  dead,
  deed,
  did,
  drop,
  due,
  feud,
  feuds,
  far,
  foe,
  has,
  hate,
  isOld,
  join,
  lost,
  mark,
  mate,
  mateAge,
  mend,
  near,
  note,
  odd,
  onTerms,
  pairs,
  pals,
  percent,
  regard,
  rift,
  room,
  settle,
  shackStake,
  short,
  since,
  so,
  strangers,
  wins,
  type Ending,
  type Mate,
} from "./state";
import { bizStake, businessIdea } from "./together";

const effort = 20;
const go = (page: string) => "mate:go:" + page;
const act = (id: string) => "mate:do:" + id;
const home = { [go("home")]: "Back" };
const ready = (s: Life, id: string, energy = effort, cost = 0) =>
  s.energy >= energy &&
  (cost === 0 || s.cash >= cost) &&
  !s.used.includes(act(id));
function spend(s: Life, id: string, energy = effort, cost = 0) {
  s.energy -= energy;
  s.cash -= cost;
  s.used.push(act(id));
  begin(s).tried = s.age;
}

export const canMeet = (s: Life) =>
  s.age >= mateAge && s.age < s.end && !away(s) && !far(s);
export function matesLabel(s: Life) {
  const f = s.friends;
  if (!f) return "Friends and enemies";
  const e = foe(s);
  return (
    "Friends and enemies" +
    (e
      ? ` · ${short(e)}, unfortunately`
      : f.way
        ? " · " + ways[f.way].name
        : "")
  );
}

const and = (list: string[]) =>
  list.length < 2
    ? (list[0] ?? "")
    : list.slice(0, -1).join(", ") + " and " + list.at(-1);
const close = (n: number) =>
  n >= 80
    ? "as close as it gets"
    : n >= 55
      ? "close"
      : n >= 35
        ? "friendly"
        : n >= 18
          ? "drifting"
          : "nearly strangers";
const lonely = (n: number) =>
  n >= 70
    ? "You’ve started talking to the kettle."
    : n >= 45
      ? "There are evenings you could do with somebody in."
      : n <= 20
        ? "You’re not lonely. You couldn’t be if you tried."
        : "";
// What you know about somebody, and only that.
export function portrait(s: Life, m: Mate) {
  const n = m.name;
  const wed = isOld(m) ? spouse(s) : m.spouse;
  return [
    isOld(m)
      ? `${n} has known you since school, and ${natures[m.nature].learned}.`
      : `${n} ${jobs[m.job][0]}, and ${natures[m.nature].learned}.`,
    m.place === "away"
      ? `${n} has moved a long way off.`
      : m.place === "inside"
        ? `${n} is in prison.`
        : "",
    m.ill ? `${n} is ill.` : "",
    wed ? `${n} is with ${wed}.` : "",
    has(m, "sober") ? `${n} doesn’t touch it any more.` : "",
    m.known.includes("flaw") && !has(m, "sober") && !isOld(m)
      ? `${n} ${flaws[m.flaw]}.`
      : "",
    m.known.includes("wish")
      ? has(m, "wish")
        ? `${n} ${wishes[m.wish][1]}.`
        : `${n} has always wanted ${wishes[m.wish][0]}.`
      : "",
    m.known.includes("secret") && !isOld(m) ? `${n} ${secrets[m.secret]}.` : "",
    m.sore >= 35 ? `${n} is holding something against you.` : "",
  ].filter(Boolean);
}
function opinions(s: Life, m: Mate) {
  const others = circle(s).filter((x) => x !== m && !x.place);
  if (!others.length || m.place) return "";
  const list = [...others].sort((a, b) => regard(s, m, b) - regard(s, m, a));
  const best = list[0];
  const worst = list.at(-1)!;
  return [
    regard(s, m, best) >= 55 ? `${m.name} likes ${best.name}.` : "",
    odd(s, m, worst)
      ? `${m.name} isn’t speaking to ${worst.name}.`
      : regard(s, m, worst) <= 35
        ? `${m.name} thinks ${worst.name} is a bit much.`
        : "",
  ]
    .filter(Boolean)
    .join(" ");
}

const meetOdds = (s: Life) =>
  percent(
    58 +
      s.mood / 5 +
      (s.friends?.way === "organiser" || s.friends?.way === "fun" ? 10 : 0) -
      // It does get harder. It doesn’t stop.
      Math.max(0, s.age - 35) / 2,
  );
const party = 150;

export function matesPlan(s: Life): Choice {
  const f = s.friends;
  const options: Record<string, string> = {};
  if (circle(s).length) options[go("all")] = "Your people";
  if (!f && onTerms(s)) options[go("all")] = "Your people";
  if (room(s) && ready(s, "meet"))
    options[act("meet")] = `Make a friend · ${meetOdds(s)}% · ${effort} energy`;
  // You need a kitchen of your own to stand in with a tray.
  if (near(s).length >= 2 && !s.dropout && ready(s, "party", effort, party))
    options[act("party")] =
      `Have everybody round · ${money(party)} · ${effort} energy`;
  if (near(s).length) options[go("things")] = "Do something together";
  options[go("way")] = f?.way
    ? "Change what kind of friend you are"
    : "Choose what kind of friend to be";
  if (foe(s)) options[go("foe")] = `${foe(s)!.name}, your enemy`;
  else if (canHate(s) && ready(s, "hate", 0))
    options[act("hate")] = "Take against somebody";
  if (lost(s).length || feuds(s).some((e) => e.over))
    options[go("past")] = "People you used to know";
  options["mate:back"] = "Close";
  const all = pals(s);
  const row = f && feud(s);
  const group = did(s, "named")?.name;
  return {
    title: "Friends and enemies",
    text: [
      all.length
        ? `There’s ${and([...(onTerms(s) ? [s.people.friend.name] : []), ...all.map((m) => m.name)])}.`
        : onTerms(s)
          ? `There’s ${s.people.friend.name}, from school. There’s room for more.`
          : "There’s nobody, at the moment.",
      group && f?.split === undefined && all.length
        ? `Together you’re ${group}.`
        : "",
      f?.split !== undefined ? "You used to be a group." : "",
      row ? `${row[0].name} and ${row[1].name} aren’t speaking.` : "",
      f?.ward && !f.ward.left ? `${f.ward.name} lives with you.` : "",
      lonely(f?.lone ?? 30),
      foe(s) ? `And there’s ${foe(s)!.name}, who ${causes[foe(s)!.why]}.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    options,
  };
}

function allPage(s: Life): Choice {
  return {
    title: "Your people",
    text: "Pick somebody. You get one proper evening a year with each of them, if you’ve the energy.",
    options: {
      ...Object.fromEntries(
        circle(s).map((m) => [
          go("who-" + m.id),
          `${m.name} · ${m.place === "inside" ? "in prison" : m.place === "away" ? "far away" : close(bond(s, m))}`,
        ]),
      ),
      ...home,
    },
  };
}
const backing = 1500;
const backOdds = (s: Life, m: Mate) => percent(35 + bond(s, m) / 3);
function whoPage(s: Life, m: Mate): Choice {
  const n = m.name;
  const id = m.id;
  const options: Record<string, string> = {};
  if (ready(s, "see-" + id, 15))
    options[act("see-" + id)] = m.place
      ? `Write to ${n}, properly · 15 energy`
      : `Spend a whole evening with ${n} · 15 energy`;
  if (m.known.length < 3 && !m.place && ready(s, "learn", 10))
    options[act("learn-" + id)] = `Find out more about ${n} · 10 energy`;
  if (m.sore >= 20 && ready(s, "sorry", 0))
    options[act("sorry-" + id)] = `Say sorry to ${n}`;
  if (
    !isOld(m) &&
    !m.place &&
    m.known.includes("wish") &&
    !has(m, "wish") &&
    ready(s, "wish", effort, backing)
  )
    options[act("wish-" + id)] =
      `Help ${n} do the thing they’ve always wanted · ${backOdds(s, m)}% · ${money(backing)} · ${effort} energy`;
  if (!isOld(m)) options[act("end-" + id)] = `Stop seeing ${n}`;
  return {
    title: n,
    text: [...portrait(s, m), `You’re ${close(bond(s, m))}.`, opinions(s, m)]
      .filter(Boolean)
      .join(" "),
    options: { ...options, [go("all")]: "Back" },
  };
}
function wayPage(s: Life): Choice {
  const now = s.friends?.way;
  return {
    title: "What kind of friend are you?",
    text:
      (now ? `At the moment: ${ways[now].name.toLowerCase()}. ` : "") +
      "It carries on each year until you change it. It decides who stays, and what they say when you’ve left the room.",
    options: {
      ...Object.fromEntries(
        Object.entries(ways)
          .filter(([id]) => id !== now)
          .map(([id, w]) => [act("way-" + id), `${w.name} · ${w.terms}`]),
      ),
      ...(now ? { [act("way-none")]: "Stop thinking about it" } : {}),
      ...home,
    },
  };
}

type Thing = {
  label: (s: Life) => string;
  ok: (s: Life) => boolean;
  energy: number;
  cost: number;
  act: (s: Life, m: Mate) => void;
};
const tin = 500;
// Whoever you’d ask first.
const first = (s: Life) =>
  [...near(s)].sort((a, b) => b.bond - a.bond)[0] as Mate | undefined;
const things: Record<string, Thing> = {
  trip: {
    label: (s) => `Drive across the country with ${first(s)!.name}`,
    ok: (s) => since(s, "trip") < 0 || since(s, "trip") >= 10,
    energy: 20,
    cost: 900,
    act: (s, m) => {
      deed(s, "trip", m.name);
      note(
        s,
        did(s, "ditch") ||
          (s.friends?.deeds.filter((d) => d.key === "trip").length ?? 0) > 1
          ? `You and ${m.name} set off with the same cool box and the same tape. You’ve done this before, and you’d told ${m.name} all about it. ${m.name} said it’d be different. You slowed down a bit after kilometre 600.`
          : `You and ${m.name} set off with a cool box, one tape and no plan. It was marvellous as far as kilometre 611.`,
      );
      s.choice = present(s, "trip", m.id);
    },
  },
  business: {
    label: (s) =>
      `Go into business with ${first(s)!.name} · “${businessIdea(s).pitch}”`,
    ok: (s) => !did(s, "business"),
    energy: 20,
    cost: bizStake,
    act: (s, m) => {
      deed(s, "business", m.name);
      due(s, "biz@" + m.id);
      note(
        s,
        `You and ${m.name} have started ${businessIdea(s).name}. You’ve each put in ${money(bizStake)}. Everybody you’ve told has said “Oh!”, and you’ve taken that as interest.`,
      );
    },
  },
  shack: {
    label: (s) => `Buy half a shack by the sea with ${first(s)!.name}`,
    ok: (s) => !s.friends?.shack && !did(s, "shack"),
    energy: 10,
    cost: shackStake,
    act: (s, m) => {
      begin(s).shack = { with: m.id, since: s.age };
      deed(s, "shack", m.name);
      so(s, { bond: 10, cheer: 12 }, m);
      note(
        s,
        `You and ${m.name} own a shack. It’s got one room, a view, and something living in the wall. You sat on the step in the dark and said “ours” to each other in different voices.`,
      );
    },
  },
  pact: {
    label: () => "Sign a pact to live next door to each other at sixty",
    ok: (s) => !did(s, "pact") && s.age >= 19 && s.age <= 50,
    energy: 0,
    cost: 0,
    act: (s, m) => {
      deed(s, "pact", m.name);
      so(s, { all: 4, bond: 6, cheer: 6 }, m);
      note(
        s,
        `You all signed a beer mat. If you’re still here at sixty, you’ll live next door to each other, and nobody’s allowed to be boring about it. ${m.name} has kept the mat. It seemed a very long way off.`,
      );
    },
  },
  tontine: {
    label: () => "Start a tin. The last one left gets the lot",
    ok: (s) =>
      !s.friends?.tontine &&
      !did(s, "tin") &&
      circle(s).length >= 3 &&
      s.age >= 30,
    energy: 0,
    cost: tin,
    act: (s) => {
      const n = circle(s).length;
      begin(s).tontine = { since: s.age, pot: tin * (n + 1) };
      deed(s, "tin");
      so(s, { all: 3, cheer: 7 });
      note(
        s,
        `${n + 1} of you put in ${money(tin)} each, and the last one alive gets it, with interest. It’s called a tontine. You all laughed. Then each of you had a quick look round at the others.`,
      );
    },
  },
  intervene: {
    label: () => "Get everyone together to face somebody with something",
    ok: (s) => !s.friends?.seen.includes("intervene") && !!wet(s),
    energy: 0,
    cost: 0,
    act: (s) => {
      begin(s).seen.push("intervene");
      s.choice = present(s, "intervene", wet(s)!.id);
    },
  },
  reunion: {
    label: () => "Try to get the old group back together",
    ok: (s) =>
      s.friends?.split !== undefined &&
      s.age - s.friends.split >= 1 &&
      circle(s).length >= 2,
    energy: 0,
    cost: 0,
    act: (s) => {
      s.choice = present(s, "reunite");
    },
  },
};
const wet = (s: Life) =>
  near(s).find(
    (m) =>
      ["drink", "cards"].includes(m.flaw) &&
      m.known.includes("flaw") &&
      !has(m, "sober"),
  );
function thingsPage(s: Life): Choice {
  const options: Record<string, string> = {};
  for (const [id, x] of Object.entries(things))
    if (x.ok(s) && ready(s, "thing-" + id, x.energy, x.cost))
      options[act("thing-" + id)] =
        x.label(s) +
        (x.cost ? " · " + money(x.cost) : "") +
        (x.energy ? ` · ${x.energy} energy` : "");
  return {
    title: "Do something together",
    text: Object.keys(options).length
      ? "These take years to go right, and about a week to go wrong. The bill is on the button. The rest of the cost isn’t."
      : "You’ve run out of money, energy or ideas. It’ll have to be the pub.",
    options: { ...options, ...home },
  };
}

const revenge = (s: Life) => percent(62 - (foe(s)!.heat - 50) / 5);
const ruinOdds = (s: Life) =>
  percent(14 + foe(s)!.score / 3 + (s.cash >= 60000 ? 10 : 0));
const peaceOdds = (s: Life) =>
  percent(58 - foe(s)!.heat / 2 + Math.min(20, s.age - foe(s)!.since));
const plot = 3000;
function foePage(s: Life): Choice {
  const e = foe(s)!;
  const n = short(e);
  const years = s.age - e.since;
  const options: Record<string, string> = {};
  if (ready(s, "petty", 10))
    options[act("petty")] =
      `Do something small and mean · ${revenge(s)}% · 10 energy`;
  if (years >= 1 && ready(s, "plot", effort, plot))
    options[act("plot")] =
      `Try to finish them · ${ruinOdds(s)}% · ${money(plot)} · ${effort} energy`;
  if (
    e.heat >= 40 &&
    ready(s, "sue", 0) &&
    s.cash >= 500 &&
    !s.friends!.seen.includes("f-court")
  )
    options[act("sue")] = "Let it go to court";
  if (ready(s, "peace", 0))
    options[act("peace")] = `Go round there and say sorry · ${peaceOdds(s)}%`;
  if (ready(s, "ignore", 0))
    options[act("ignore")] = `Don’t think about ${n} for a whole year`;
  return {
    title: e.name,
    text: [
      `${n} ${causes[e.why]}. ${years ? `It’s been ${years} ${years === 1 ? "year" : "years"}.` : "It’s only just begun."}`,
      e.score >= 65
        ? "You’re ahead."
        : e.score <= 35
          ? `${n} is ahead.`
          : "It’s about even.",
      e.heat >= 65
        ? "It’s got quite out of hand."
        : e.heat <= 20
          ? "It’s mostly habit now."
          : "",
      e.cost ? `It’s cost you ${money(e.cost)} so far.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, ...home },
  };
}
const endings: Record<Ending, string> = {
  won: "you won",
  ruin: "they lost everything",
  tired: "you both forgot to go on with it",
  court: "a judge asked you to stop",
  peace: "you made it up",
  friends: "you ended up friends",
  died: "you outlived them",
};
const leavings = {
  drift: "you lost touch",
  row: "there was a row",
  left: "they let you go",
  outgrown: "you let it lapse",
  foe: "it turned into something else",
  died: "they died",
};
function pastPage(s: Life): Choice {
  const gone = lost(s)
    .filter((m) => m.gone!.how !== "foe")
    .slice(-6);
  const ex = gone.filter((m) => m.gone!.how !== "died").at(-1);
  return {
    title: "People you used to know",
    text:
      [
        ...gone.map((m) => `${m.name}. ${upper(leavings[m.gone!.how])}.`),
        ...feuds(s)
          .filter((e) => e.over)
          .map((e) => `${e.name}, your enemy. ${upper(endings[e.over!.how])}.`),
      ].join(" ") || "Nobody yet.",
    options: {
      ...(ex && pals(s).length < 6 && ready(s, "ring", 10)
        ? {
            [act("ring-" + ex.id)]:
              `Ring ${ex.name}, after all this time · ${ringOdds(s, ex)}% · 10 energy`,
          }
        : {}),
      ...(dead(s).length && ready(s, "grave", 0)
        ? { [act("grave")]: `Go and tell ${dead(s).at(-1)!.name} the news` }
        : {}),
      ...home,
    },
  };
}
const ringOdds = (s: Life, m: Mate) =>
  percent(
    (m.gone!.how === "row" ? 38 : 58) + Math.min(15, s.age - m.gone!.age),
  );
const upper = (t: string) => t[0].toUpperCase() + t.slice(1);

function meet(s: Life) {
  const odds = meetOdds(s);
  const who = strangers(s)[0];
  spend(s, "meet");
  if (!wins(s, "meet", odds)) {
    so(s, { cheer: -4, lone: 4 });
    note(
      s,
      vary(s, [
        "You went to a pottery evening. It was all couples. You made an ashtray for nobody, and nobody smokes.",
        "You joined a five-a-side team. They already had five.",
        "You told somebody at a party a story about yourself. They told you they’d been there. It had been their story.",
        "You sat next to somebody at a talk about eels and got on very well. They were from out of town. So, it turned out, were the eels.",
      ]),
    );
    return;
  }
  const m = join(s, who, 46);
  so(s, { cheer: 9, lone: -10 });
  const n = m.name;
  note(
    s,
    vary(s, [
      `You’ve met ${n}, who ${jobs[m.job][0]}. You’d both gone to the same quiz on the wrong night. You came third out of two.`,
      `You’ve met ${n}. You were both hiding from the same host. ${n} ${natures[m.nature].learned}, and knew where the good crisps were.`,
      `You’ve got a new friend. ${n} ${jobs[m.job][0]}. ${n} rang the next day, which nobody does, and just carried on the sentence.`,
      `You and ${n} reached for the same awful lamp at a jumble sale. Neither of you wanted the other to have it. You’ve got joint custody.`,
    ]),
  );
}
function evening(s: Life, m: Mate) {
  const n = m.name;
  spend(s, "see-" + m.id, 15);
  so(s, { bond: m.place ? 9 : 11, sore: -5, cheer: 6, lone: -5 }, m);
  note(
    s,
    m.place
      ? vary(s, [
          `You wrote ${n} four pages about nothing. ${n} wrote back five. ${n} had drawn the view, with an arrow to where you’d be standing.`,
          `You sent ${n} a parcel with a jumper and the local paper. ${n} says they’ve read the bus times out loud, for the sound.`,
        ])
      : vary(s, [
          `You and ${n} meant to have one drink and ended up helping a stranger look for a tortoise.`,
          `${n} cooked. It was brown. You both had seconds, out of respect, and then you both had toast.`,
          `You and ${n} watched a film about a submarine and talked all the way through it. You’ve no idea who got off the submarine.`,
          `You and ${n} walked about until the buses stopped, and then had to walk back.`,
          `${n} came round to borrow a ladder and left at midnight without it.`,
          `You and ${n} sat on a wall and put the world right. It’s since gone wrong again, but not in the parts you did.`,
        ]),
  );
}
function menu(s: Life, id: string): boolean {
  const f = begin(s);
  if (id.startsWith("way-")) {
    const way = id.slice(4);
    if (way === "none") {
      delete f.way;
      note(
        s,
        "You’ve stopped thinking about what kind of friend you are. Two people have said you seem better.",
      );
      return true;
    }
    if (!Object.hasOwn(ways, way)) return false;
    f.way = way as Way;
    note(s, ways[f.way].said);
    return true;
  }
  if (id.startsWith("thing-")) {
    const key = id.slice(6);
    const m = first(s);
    if (!m || !Object.hasOwn(things, key)) return false;
    const x = things[key];
    spend(s, id, x.energy, x.cost);
    x.act(s, m);
    return true;
  }
  const [verb, who] = id.split("-");
  const m = who ? mate(s, who) : undefined;
  if (who && !m) return false;
  const e = foe(s);
  switch (verb) {
    case "meet":
      meet(s);
      return true;
    case "see":
      evening(s, m!);
      return true;
    case "party": {
      spend(s, "party", effort, party);
      const row = feud(s);
      if (row && wins(s, "party:mend", 45)) {
        mend(s, ...row);
        so(s, { all: 6, cheer: 10, lone: -10 });
        note(
          s,
          `You sat ${row[0].name} next to ${row[1].name} by accident, on purpose. There was a bad ten minutes. Then somebody set fire to a napkin and they put it out together.`,
        );
        return true;
      }
      const low = [...pairs(s)].sort(
        (p, q) => regard(s, ...p) - regard(s, ...q),
      )[0];
      if (!row && low && regard(s, ...low) < 40 && wins(s, "party:row", 30)) {
        rift(s, ...low);
        so(s, { all: 2, cheer: 2, lone: -4 });
        note(
          s,
          `Everybody came. It went well until the word “actually”. ${low[0].name} left by the front door and ${low[1].name} by the back, and they met at the bins.`,
        );
        return true;
      }
      so(s, { all: 6, cheer: 10, lone: -10 });
      note(
        s,
        vary(s, [
          "Everybody came round. There weren’t enough chairs. Somebody sat on the ironing board, and it held.",
          "You had them all in one room. You stood in the kitchen for a minute with a tray, just to hear it through the wall.",
          "Everybody came. Nobody went. You found the last one on the Tuesday, behind the sofa, perfectly happy.",
        ]),
      );
      return true;
    }
    case "learn": {
      const fact = (["flaw", "wish", "secret"] as const).find(
        (k) => !m!.known.includes(k),
      )!;
      s.used.push(act("learn"));
      spend(s, id, 10);
      const n = m!.name;
      if (fact === "secret" && chance(s, "learn:" + who) > 0.4) {
        so(s, { bond: 1 }, m);
        note(
          s,
          `You asked ${n} if there was anything ${n} had never told you. “Loads,” said ${n}, and got up to look at the oven. The oven wasn’t on.`,
        );
        return true;
      }
      m!.known.push(fact);
      so(s, { bond: 5, cheer: 2 }, m);
      note(
        s,
        {
          flaw: `You’ve worked something out about ${n}. ${n} ${flaws[m!.flaw]}. You’d been calling it charm.`,
          wish: `You asked ${n} what they’d do if nobody was looking. ${n} has always wanted ${wishes[m!.wish][0]}. ${n} asked you not to be nice about it.`,
          secret:
            m!.secret === "you"
              ? `${n} got as far as “I’ve never told you this”, and went pink, and asked about your boiler. You do know, actually. You’ve known for a while. You told ${n} about the boiler.`
              : `${n} told you, at the end of a long night, to the side of the fridge. ${n} ${secrets[m!.secret]}. In the morning ${n} asked if they’d said anything. You said no.`,
        }[fact],
      );
      return true;
    }
    case "sorry":
      s.used.push(act("sorry"));
      spend(s, id, 0);
      so(s, { sore: -28, bond: 4, cheer: -1 }, m);
      note(
        s,
        vary(s, [
          `You told ${m!.name} you were sorry, and what for. You’d got most of it right. ${m!.name} filled in the rest.`,
          `You said sorry to ${m!.name} in a lift, so that neither of you could leave. It was eleven floors.`,
        ]),
      );
      return true;
    case "wish": {
      const odds = backOdds(s, m!);
      s.used.push(act("wish"));
      spend(s, id, effort, backing);
      const n = m!.name;
      if (wins(s, "wish:" + who, odds)) {
        mark(s, m!, "wish");
        mark(s, m!, "saved");
        so(s, { bond: 20, cheer: 14, deed: "granted" }, m);
        note(
          s,
          `You paid for the bit that needed paying for, and stood at the side. ${n} ${wishes[m!.wish][1]}. ${n} looked round for you before anything else.`,
        );
      } else {
        so(s, { bond: 7, cheer: -3 }, m);
        note(
          s,
          `It didn’t come off. It very nearly did. ${n} said that nobody had ever got them as far as nearly, and asked if they could keep the clipboard.`,
        );
      }
      return true;
    }
    case "end":
      drop(s, m!, "outgrown");
      begin(s).tried = s.age;
      so(s, { cheer: -3, lone: 6 });
      note(
        s,
        `You’ve stopped seeing ${m!.name}. You didn’t say it. You’ve just been washing your hair, for about eight months.`,
      );
      return true;
    case "ring": {
      const odds = ringOdds(s, m!);
      s.used.push(act("ring"));
      spend(s, id, 10);
      const n = m!.name;
      if (wins(s, "ring:" + who, odds)) {
        back(s, m!, 40);
        so(s, { cheer: 11, lone: -12, deed: "rang back" }, m);
        note(
          s,
          `“It’s me,” you said. “I know it’s you,” said ${n}. “I’ve still got you in here as ‘Do Not’.” You’re seeing each other on Friday.`,
        );
      } else {
        so(s, { cheer: -5 });
        note(
          s,
          `It rang and rang. Then a child answered and asked who you were. You found it was quite a hard question. ${n} was in the garden. ${n} didn’t ring back.`,
        );
      }
      return true;
    }
    case "grave": {
      s.used.push(act("grave"));
      const d = dead(s).at(-1)!.name;
      so(s, { cheer: 4, lone: -4 });
      note(
        s,
        vary(s, [
          `You took a flask and told ${d} everything. You left the gaps where ${d} would’ve interrupted. A man with a rake waited until you’d finished.`,
          `You told ${d} who’d won. You told ${d} what it costs to park here now. You could feel the reaction.`,
          `It rained on you and on ${d} about equally. You stayed anyway. You’d been saving up the one about the bishop.`,
        ]),
      );
      return true;
    }
    case "hate": {
      s.used.push(act("hate"));
      f.tried = s.age;
      const why = [
        "space",
        "envy",
        ...(s.pay ? (["job"] as const) : []),
      ] as const;
      const made = hate(s, why[Math.floor(chance(s, "why") * why.length)]);
      so(s, { cheer: 5 });
      note(
        s,
        vary(
          s,
          [
            `You’ve decided you don’t like ${made.name}, who ${causes[made.why]}. There were other candidates. It’s wonderful to have it settled. You slept right through.`,
            `It’s ${made.name}, who ${causes[made.why]}. You’d been without one for a while, and you’d started being short with the kettle.`,
            `You’ve taken against ${made.name}, who ${causes[made.why]}. You’ve got the old notebook out. There were some good ideas in it that you’d never used.`,
            `You weren’t going to have another enemy. Then there was ${made.name}, who ${causes[made.why]}, and you felt ten years fall off you.`,
          ],
          0,
        ),
      );
      return true;
    }
    case "petty": {
      if (!e) return false;
      const n = short(e);
      const odds = revenge(s);
      spend(s, "petty", 10);
      e.moves = Math.min(1000, e.moves + 1);
      if (wins(s, "petty", odds)) {
        so(s, { score: 9, heat: 13, cheer: 8 });
        note(
          s,
          vary(s, [
            `You signed ${n} up for everything. ${n} gets a magazine about grouting, a call from the navy, and, on the first of each month, a live crab.`,
            `You had ${n}’s car professionally wrapped, as a present, with a bow. It took ${n} two days to get in.`,
            `You told every child in the street that ${n} gives out money. ${n} has disconnected the bell.`,
            `You learned the oboe, by the window that faces ${n}’s. You’re not gifted, and you’ve never let it stop you.`,
            `You entered ${n}’s garden in a competition, under “Before”. It won.`,
          ]),
        );
      } else {
        so(s, { score: -9, heat: 10, cheer: -6 });
        note(
          s,
          vary(s, [
            `You posted something through the letterbox. It was the wrong letterbox. A very old man has written to thank you for the kipper.`,
            `${n} was standing behind you the whole time, holding a torch for you.`,
            `You climbed the fence in the dark and got stuck on it. ${n} brought out a chair, sat down and ate an apple.`,
          ]),
        );
      }
      return true;
    }
    case "plot": {
      if (!e) return false;
      const n = short(e);
      const odds = ruinOdds(s);
      spend(s, "plot", effort, plot);
      e.cost += plot;
      e.moves = Math.min(1000, e.moves + 1);
      if (wins(s, "plot", odds)) {
        so(s, { score: 30, cheer: 14, lone: 6 });
        settle(s, "won");
        note(
          s,
          `It worked. It was the thing with the auditor, the brass band and the parrot. ${e.name} has sold up and gone, and people come up to you in shops. You’ve won. You went and stood in the place where ${n} used to be. It’s a lot smaller than you’d thought.`,
        );
      } else {
        so(s, { score: -16, heat: 24, cheer: -12 });
        const fine = Math.min(4000, Math.max(0, Math.floor(s.cash / 4)));
        s.cash -= fine;
        e.cost += fine;
        note(
          s,
          `It all came out. The parrot talked. ${n} has framed your plan and hung it in the hall, for guests${fine ? `, and it’s cost you another ${money(fine)}` : ""}.`,
        );
      }
      return true;
    }
    case "sue":
      s.used.push(act("sue"));
      f.tried = s.age;
      f.seen.push("f-court");
      s.choice = present(s, "f-court");
      return true;
    case "peace": {
      if (!e) return false;
      const n = short(e);
      const odds = peaceOdds(s);
      spend(s, "peace", 0);
      if (wins(s, "peace", odds)) {
        settle(s, "peace");
        so(s, { cheer: 9, lone: -5 });
        note(
          s,
          `You’d practised it on the way. ${n} opened the door with a mouth full of toothpaste. You said it anyway. ${n} went in, spat, came back and said, “Same.” It took nine seconds. You’ve added up what it would have saved you.`,
        );
      } else {
        so(s, { cheer: -6, heat: 6, score: -4 });
        note(
          s,
          `You said sorry on the step. “For which?” said ${n}. You said all of it. “List them,” said ${n}, and got out a chair.`,
        );
      }
      return true;
    }
    case "ignore":
      if (!e) return false;
      spend(s, "ignore", 0);
      so(s, { heat: -18, cheer: 1 });
      note(
        s,
        vary(s, [
          `You didn’t think about ${short(e)} all year. You kept a tally of the days.`,
          `You ignored ${short(e)} so hard you walked into a door. It’s going well, apart from that.`,
          `You crossed the road, looked at the sky and hummed. ${short(e)} seemed almost hurt.`,
        ]),
      );
      return true;
  }
  return false;
}

export function menuAction(s: Life, id: string): boolean {
  if (!canMeet(s)) return false;
  if (id === "mate:back") return true;
  if (id.startsWith("mate:go:")) {
    const page = id.slice(8);
    if (page.startsWith("who-")) {
      begin(s);
      const m = mate(s, page.slice(4));
      if (!m || m.gone) return false;
      s.choice = whoPage(s, m);
      return true;
    }
    if (page === "all") begin(s);
    const pages: Record<string, (s: Life) => Choice> = {
      home: matesPlan,
      all: allPage,
      way: wayPage,
      things: thingsPage,
      past: pastPage,
    };
    if (page === "foe" ? !foe(s) : !Object.hasOwn(pages, page)) return false;
    s.choice = page === "foe" ? foePage(s) : pages[page](s);
    return true;
  }
  if (!id.startsWith("mate:do:")) return false;
  return menu(s, id.slice(8));
}
