import type { Life, Choice } from "../life";
import { clamp, money } from "../relationships/shared";
import { roll } from "../storyMix";
import { vary } from "../wording";
import {
  affordable,
  context,
  label,
  settle,
  type Ctx,
  type Opt,
} from "./context";
import {
  atHome,
  chance,
  first,
  leave,
  move,
  note,
  soil,
  wars,
  withKids,
  type Trip,
  type War,
} from "./state";

export type Scene = {
  title: string;
  text: (c: Ctx) => string;
  options: (c: Ctx) => Opt[];
};
const scene = (
  title: string,
  text: (c: Ctx) => string,
  ...options: ((c: Ctx) => Opt)[]
): Scene => ({ title, text, options: (c) => options.map((o) => o(c)) });
const bond = (c: Ctx, by: number) => {
  const f = c.m.fixers[c.m.trip!.war]!;
  f.bond = clamp(f.bond + by);
};

export const ways = {
  embed: ["Travel with the soldiers", 6, 1, 1],
  fixer: ["Go by road with your fixer", 11, 7, 2],
  roof: ["Report from the hotel roof", 0, 0, 0],
} as const;
// Percentages for being hurt, held or killed.
export function risks(s: Life, war: War, way: Trip["way"]) {
  const m = s.tv!;
  const raw = m.trained ? 1 : 2;
  const [, hurt, held, death] = ways[way];
  return {
    hurt: Math.round(hurt * raw * (war === "osk" ? 1.4 : 1)),
    held: Math.round(held * raw * (war === "tavar" ? 1.7 : 1)),
    death: death * raw,
  };
}

// What you find when you get there. Each happens once in a life.
export const sights: Record<string, Scene> = {
  osk_bread: scene(
    "The bread queue",
    (c) =>
      `${c.fixer("osk")} taught geography here until the school was hit. ${c.Fixer("osk")} finds people like you a way through now. The bread queue forms at five. The guns open at ten past.`,
    (c) => ({
      label: "Film from inside the queue",
      line: `You stood in it. A woman gave you her place, because you looked cold. ${c.Fixer("osk")} translated what she said about your coat.`,
      fx: { trust: 8, name: 4, strain: 6 },
      then: () => bond(c, 8),
    }),
    () => ({
      label: "Film it from across the square",
      line: "It was a good wide shot. You could see all of them. You could see the whole thing.",
      fx: { name: 7, strain: 10 },
    }),
  ),
  osk_choir: scene(
    "The cellar choir",
    () =>
      "Forty people sing in a cellar every night, to cover the noise. They’d like to be on television. They’d also like you not to say which cellar.",
    () => ({
      label: "Film them in the dark",
      line: "You showed a black screen and forty voices. The switchboard at home stopped ringing for three minutes.",
      fx: { trust: 9, craft: 5, name: 5 },
    }),
    () => ({
      label: "Light it properly",
      line: "You could see every face, and a street sign through the grating. They had to find another cellar. You heard the next one had a worse echo.",
      fx: { name: 9, trust: -5, mood: -6, strain: 6 },
      then: (c) => bond(c, -14),
    }),
  ),
  osk_surgeon: scene(
    "By torchlight",
    (c) =>
      `A surgeon is operating by torch. One of the torches is your camera light. ${c.camera}, behind it, has twelve minutes of battery left, and you’re due on air in ten.`,
    () => ({
      label: "Give up the battery",
      line: "You missed the slot. The boy’s called Anton. He writes to you every spring, mostly about football.",
      fx: { crew: 12, trust: 4, ratings: -4, strain: 4 },
    }),
    (c) => ({
      label: "Go on air",
      line: `You went live from the corridor. It won a prize. ${c.Cam} didn’t come to the dinner.`,
      fx: { name: 12, crew: -15, strain: 14, mood: -6 },
    }),
  ),
  tavar_toll: scene(
    "The third checkpoint",
    (c) =>
      `${c.fixer("tavar")} drives a yellow taxi along the coast and knows every boy on every roadblock. This one is new. He’s about fourteen, and he wants your boots.`,
    () => ({
      label: "Give him the boots",
      line: "You filed in hotel slippers. He waved you through for the rest of the year, in your boots, two sizes too big.",
      fx: { craft: 4, trust: 2, mood: 1 },
      then: (c) => bond(c, 6),
    }),
    (c) => ({
      label: "Refuse",
      odds: 70,
      line: `He thought about it for a long time. ${c.Fixer("tavar")} told him a joke. You still have the boots, and you don’t wear them.`,
      fx: { name: 3, strain: 8 },
      miss: [
        "He fired at the ground. A piece of the road went into your leg. He looked more frightened than you were.",
        { fitness: -8, strain: 14 },
      ],
    }),
  ),
  tavar_price: scene(
    "The going rate",
    (c) =>
      `A militia will sell you an interview with their hostages. ${money(900)}, and you can hold up today’s paper. ${c.fixer("tavar")}, who got you the meeting, won’t come in.`,
    () => ({
      label: "Pay, and go in",
      line: "Nine people, one blanket. One of them mouthed a street name at you. The militia bought a generator.",
      fx: { cash: -900, name: 11, trust: -7, strain: 10 },
      then: (c) => bond(c, -10),
    }),
    () => ({
      label: "Report the price",
      line: "You read out the price list instead. Governments that had denied paying it asked where you’d got it.",
      fx: { trust: 9, craft: 4 },
      then: (c) => bond(c, 8),
    }),
  ),
  tavar_wedding: scene(
    "A wedding, mostly",
    (c) =>
      `${c.fixer("tavar")}, who drives you, has a niece getting married between two front lines. You’re invited. The desk wants the front lines.`,
    () => ({
      label: "Film the wedding",
      line: "They danced with the curtains shut. It was the only thing you sent all year that people asked to see again.",
      fx: { trust: 7, name: 6, strain: -8, mood: 6 },
      then: (c) => bond(c, 15),
    }),
    () => ({
      label: "Film the front lines",
      line: "Both of them looked like a field. You could hear the band from there.",
      fx: { ratings: 5, name: 4, strain: 8 },
      then: (c) => bond(c, -6),
    }),
  ),
  velland_minder: scene(
    "The minder",
    (c) =>
      `The government says there’s no war in Velland, only roadworks. ${c.fixer("velland")} is your official minder. They’ve shown you nine roads. On the tenth they say, without moving their mouth, “Look left.”`,
    () => ({
      label: "Look left, and film it",
      line: "There was a village there on the map. You filmed what was there now. The ministry called it drainage.",
      fx: { name: 11, trust: 9, strain: 12 },
      then: (c) => bond(c, -5),
    }),
    (c) => ({
      label: "Look left, and keep quiet",
      line: `You didn’t turn your head again. Nobody searched ${c.Fixer("velland")}. You both breathed out at the airport.`,
      fx: { craft: 4, strain: 8 },
      then: (c) => bond(c, 18),
    }),
  ),
  velland_digger: scene(
    "The digger driver",
    () =>
      "A digger driver wants to tell you what he was paid to bury. He’ll say it once, to camera, with his face showing. He hasn’t told his wife.",
    () => ({
      label: "Hide his face anyway",
      line: "He was angry about it. He was also alive, two years later, and sent you a photograph of a fish.",
      fx: { trust: 9, craft: 4, strain: 6 },
    }),
    () => ({
      label: "Film it his way",
      line: "The world believed him because it could see him. So could the people who had paid him. You know the date.",
      fx: { name: 14, strain: 18, mood: -9 },
    }),
  ),
  velland_tea: scene(
    "Tea with the colonel",
    () =>
      "The colonel has a lovely garden and a prisoner doing the weeding. He’ll give you the whole interview over tea. He asks if you take sugar.",
    () => ({
      label: "Ask about the gardener",
      line: "The colonel said he was a volunteer. The gardener didn’t look up. You used the silence, all nine seconds.",
      fx: { trust: 11, name: 5, strain: 6 },
    }),
    () => ({
      label: "Take the interview as offered",
      line: "He came across very well. You take your tea without sugar now.",
      fx: { name: 7, trust: -8, mood: -5 },
    }),
  ),
  any_piano: scene(
    "The hotel bar",
    (c) =>
      `Everybody’s here. ${c.rival}, from the other side, has filed four pieces today without going outdoors. One describes the smell of a street that isn’t there any more.`,
    () => ({
      label: "Tell them so, loudly",
      line: "There was a short fight, of the kind had by people who are mostly lungs. The barman sold tickets.",
      fx: { rival: -15, name: 3, mood: 3 },
    }),
    (c) => ({
      label: "Take them out with you tomorrow",
      line: `${c.Rival} was quiet all the way back, and never said thank you, but did stop writing about smells.`,
      fx: { rival: 20, strain: 3, craft: 3 },
    }),
  ),
  any_call: scene(
    "One line out",
    (c) =>
      `The line opens for two minutes. The desk wants a live update. ${c.peer ? `It’s ${c.peer}’s birthday, and they’ve` : `${c.friend} has had bad news, and they’ve`} been sitting beside the phone.`,
    (c) => ({
      label: c.peer ? "Ring home" : `Ring ${c.friend}`,
      line: "You talked about a boiler. It was the best two minutes of the month. The desk ran a photograph of you from four years ago.",
      fx: { peer: 10, friend: c.peer ? 0 : 10, ratings: -3, strain: -6 },
    }),
    (c) => ({
      label: "Ring the desk",
      line: `You were live for ninety seconds. ${c.peer || c.friend} watched it with the sound off.`,
      fx: { name: 5, peer: -10, friend: c.peer ? 0 : -6, strain: 4 },
    }),
  ),
  any_helmet: scene(
    "One good helmet",
    (c) =>
      `The station has sent one helmet for two people. ${c.camera}, who carries the camera, points out which of you can’t duck.`,
    (c) => ({
      label: `Give it to ${c.Cam}`,
      line: "You wore a saucepan for a week. It was in all the shots. The station sent a second helmet out of embarrassment.",
      fx: { crew: 16, name: 4, strain: 3 },
    }),
    () => ({
      label: "Toss a coin",
      line: "You won. You both looked at it on your head for the rest of the trip.",
      fx: { crew: -10, strain: 5 },
    }),
  ),
};
// Once you’ve seen all that, the days run together.
const long = (c: Ctx): Scene =>
  scene(
    "The same road",
    () =>
      vary(c.s, [
        "You know which wall to stand behind. You know whose cough that is. You’ve begun giving directions.",
        "The map has been redrawn since last time. The dog outside the hotel hasn’t moved.",
        "Somebody has painted the hotel. Nobody can tell you why, and everybody has a theory.",
      ]),
    () => ({
      label: "Push further up the road",
      line: vary(c.s, [
        "You got the pictures nobody else had. Nobody else had been stupid enough.",
        "You found a family living in a bus. They made you a coffee and apologised for the cup.",
      ]),
      fx: { name: 5, strain: 9 },
    }),
    () => ({
      label: "Talk to the people who stayed",
      line: vary(c.s, [
        "A man showed you his tomatoes. They’d done very well. It was the rubble, he thought.",
        "You recorded eleven people saying what they’d have for dinner if they could have anything.",
      ]),
      fx: { trust: 5, strain: 4 },
    }),
  )!;

// Captivity. Three questions the first time, two the second.
export const cells: Scene[] = [
  scene(
    "The room",
    (c) =>
      `They came at a corner, and took the three of you. ${c.camera} is next door, tapping on the pipe. A man with a notebook asks who ${c.fixer(c.m.trip!.war)} is. They got you this far. They’re looking at the floor.`,
    (c) => ({
      label: "“Only a driver. I don’t know the name.”",
      line: `They hit you twice for it, without much interest. By evening ${c.Fixer(c.m.trip!.war)} had been let go. You heard the car start.`,
      fx: { fitness: -6, strain: 10 },
      then: () => bond(c, 30),
    }),
    (c) => ({
      label: "Tell them the truth",
      line: `They wrote it down, and gave you soup. They took ${c.fixer(c.m.trip!.war)} out past you. Nobody has seen them since.`,
      fx: { strain: 25, mood: -14 },
      then: () => {
        c.m.fixers[c.m.trip!.war]!.fate = "lost";
        soil(c.m, "fixer");
      },
    }),
  ),
  scene(
    "The tape",
    () =>
      "Week three. They’ve written a statement for you to read to a camera. It says your country sent you to spy. It has four spelling mistakes, and you’re the only one who’s noticed.",
    () => ({
      label: "Read it, mistakes and all",
      line: "You read out every error, exactly as written. Your old English teacher rang the ministry to say you were being made to.",
      fx: { trust: 4, strain: 8 },
    }),
    () => ({
      label: "Refuse",
      line: "They took away the blanket, then the light. You did the nine o’clock news in your head, every night, with weather.",
      fx: { fitness: -10, trust: 9, strain: 14 },
    }),
  ),
  scene(
    "The unlocked door",
    () =>
      "The boy on the night shift has gone to sleep with the key in the door. It’s four hundred metres to the river. You’ve been counting them for weeks.",
    () => ({
      label: "Run",
      odds: 60,
      line: "You got to the river with one shoe. A woman washing sheets put one over your head and carried on washing.",
      fx: { name: 15, strain: 8, mood: 4 },
      miss: [
        "You made three hundred and ten. They broke your ankle, quite neatly. It still tells you about rain. They let you go in the end, for reasons nobody gave.",
        { fitness: -16, strain: 18 },
      ],
    }),
    () => ({
      label: "Wake him up",
      line: "He’d have been shot for it. He didn’t thank you. A week later you were walked to a road and told to keep walking.",
      fx: { trust: 5, strain: 6, mood: 3 },
    }),
  ),
  scene(
    "You again",
    () =>
      "It’s a different basement with the same paint. The man says he’s seen you on television. He thinks you were better before you were famous.",
    () => ({
      label: "Agree with him",
      line: "You talked about it for a month. He had notes. Some of them were fair.",
      fx: { strain: 8, craft: 4 },
    }),
    () => ({
      label: "Say nothing at all",
      line: "You didn’t speak for nineteen days. When you did, it was to a spider, and it was about ratings.",
      fx: { strain: 18, mood: -6 },
    }),
  ),
  scene(
    "The list",
    (c) =>
      `They’re letting one of you go early. You or ${c.camera}, whose cough has got worse through the wall. The man would like you to choose. He’s eating a pear.`,
    (c) => ({
      label: `Send ${c.Cam}`,
      line: "You had eleven more weeks. You knew every brick. There was a hospital bed at the other end of it with somebody alive in it.",
      fx: { crew: 30, strain: 18, fitness: -8 },
    }),
    (c) => ({
      label: "Say your own name",
      line: `${c.Cam} came home eleven weeks after you did, and weighed what a child weighs. ${c.Cam} told you anybody would have done the same. ${c.Cam} wouldn’t have.`,
      fx: { crew: -35, strain: 22, mood: -12 },
    }),
  ),
];
const wounds = [
  "You were knocked off your feet before you heard it. The left ear doesn’t work now. You’re talking, and you can’t tell how loudly.",
  "It was a small piece of somebody’s kitchen. It went in below the ribs. You remember being annoyed about the shirt.",
  "The car went over a mine on its back wheel, which was lucky. You’ve been told it was lucky by nine people.",
];
const hurt = (c: Ctx): Scene =>
  scene(
    "Hit",
    () => wounds[c.m.hurt] ?? wounds[0],
    (c) => ({
      label: "Get on the plane",
      line: `${c.camera} held your hand the whole way and told everybody it was the other way round.`,
      fx: { fitness: -12, strain: 10, crew: 5 },
    }),
    () => ({
      label: "File first",
      line: "You did three minutes, straight to camera, with your collar turned up over it. They gave it the whole top of the programme. It healed badly.",
      fx: { fitness: -20, name: 16, strain: 16 },
    }),
  );
// One picture follows each war reporter about. This is where you decide about yours.
const pictures: Record<War, string> = {
  osk: "a girl on a kitchen chair in the road, with her shoes on the wrong feet, beside her mother",
  tavar:
    "a man on the beach, holding one end of a stretcher. Nobody has the other end",
  velland: "two hands in a ditch, one in the other, beside a new road",
};
const picture = (c: Ctx): Scene => {
  const war = c.m.trip!.war;
  const keep = (shown: boolean) => () => {
    c.m.shot = { war, age: c.s.age, shown };
  };
  return scene(
    "The picture",
    () =>
      `${c.camera} doesn’t say anything. They turn the camera round. It’s ${pictures[war]}. You have four minutes until the line opens.`,
    () => ({
      label: "Show it",
      line: "It was on every front page in the world by morning. There was a ceasefire for two days. Nobody had asked the people in it.",
      fx: { name: 20, trust: 3, strain: 12 },
      then: keep(true),
    }),
    () => ({
      label: "Describe it, and don’t show it",
      line: "You told people what you’d seen in eleven words. Some of them wrote to ask if it was true. The tape is in a drawer.",
      fx: { trust: 12, crew: 4, strain: 10 },
      then: keep(false),
    }),
    (c) => ({
      label: `Ask ${c.Fixer(war)} what they’d do`,
      line: `${c.Fixer(war)} looked at it for a long time, and covered a face with one thumb. “Like that.” So you showed it like that.`,
      fx: { name: 10, trust: 7, strain: 7 },
      then: () => {
        bond(c, 12);
        keep(true)();
      },
    }),
  );
};
const file = (c: Ctx): Scene => {
  const war = c.m.trip!.war;
  return scene(
    "Three minutes",
    () =>
      vary(c.s, [
        "You have a month of this and three minutes to say it in. The desk suggests starting with the weather.",
        "The satellite’s up. Your shirt is clean, which feels like a lie. Three minutes.",
        "The desk wants it shorter than last time. Last time was shorter than the time before.",
      ]),
    () => ({
      label: "Tell it straight",
      line: vary(c.s, [
        "You used no adjectives. You noticed yourself not using them.",
        "You said what had happened, and where, and to whom. It took two minutes fifty.",
        "You let them hear the street for the last twenty seconds.",
      ]),
      fx: { trust: 7, craft: 4 },
    }),
    () => ({
      label: "Put yourself in the middle of it",
      line: vary(c.s, [
        "It was mostly about how you’d felt. People were very worried about you.",
        "You ran a few steps that didn’t need running. It looked wonderful.",
        "You wore the vest indoors. It tested well.",
      ]),
      fx: { name: 9, ratings: 5, trust: -6 },
    }),
    (c) => ({
      label: `Hand ${c.Fixer(war)} the microphone`,
      line: vary(c.s, [
        `${c.Fixer(war)} spoke for three minutes without notes. You’d been saying it slightly wrong for a year.`,
        `${c.Fixer(war)} read out some names, and stopped when the line did.`,
      ]),
      fx: { trust: 9, name: -1 },
      then: () => bond(c, 14),
    }),
  );
};

export function tripScene(c: Ctx): Scene {
  const t = c.m.trip!;
  if (t.step === "sight") return sights[t.sight] ?? long(c);
  if (t.step === "hurt") return hurt(c);
  if (t.step === "cell") return cells[t.cell];
  return c.m.shot || t.way === "roof" || c.m.fixers[t.war]!.fate
    ? file(c)
    : picture(c);
}
export function tripChoice(s: Life): Choice {
  const c = context(s);
  const now = tripScene(c);
  const options: Record<string, string> = {};
  now.options(c).forEach((o, i) => {
    if (affordable(s, o)) options["tv:trip:" + i] = label(s, o);
  });
  return { title: now.title, text: now.text(c), options };
}
export function canGo(s: Life, war: War) {
  const m = s.tv!;
  return m.fixers[war]?.fate === undefined;
}
export function go(s: Life, war: War, way: Trip["way"]) {
  const m = s.tv!;
  m.fixers[war] ??= { bond: 40 };
  const unseen = (k: string) => !m.seen.some((x) => x.key === k);
  const mine = Object.keys(sights).filter((k) => k.startsWith(war + "_"));
  const fresh = [
    ...mine,
    ...Object.keys(sights).filter((k) => k.startsWith("any_")),
  ].filter(unseen);
  // You meet your fixer first. After that it’s whatever the road has.
  const sight = unseen(mine[0])
    ? mine[0]
    : (fresh[Math.floor((chance(s, "sight") * fresh.length) / 100)] ?? "");
  // From the roof there’s only the view, and what you say about it.
  m.trip =
    way === "roof"
      ? { age: s.age, war, way, step: "file", sight: "", cell: 0 }
      : { age: s.age, war, way, step: "sight", sight, cell: 0 };
  m.tripped = m.worked = s.age;
  m.trips++;
  s.energy -= 25;
  s.choice = tripChoice(s);
}
function outcome(s: Life): "safe" | "hurt" | "cell" | "dead" {
  const m = s.tv!,
    t = m.trip!;
  const r = risks(s, t.war, t.way);
  const n = chance(s, "road");
  if (n < r.death) return "dead";
  if (n < r.death + r.held) return m.held < 2 ? "cell" : "safe";
  if (n < r.death + r.held + r.hurt) return m.hurt < 3 ? "hurt" : "safe";
  return "safe";
}
export function tripAction(s: Life, arg: string) {
  const m = s.tv!,
    t = m.trip;
  if (!t || !/^[0-2]$/.test(arg)) return false;
  const c = context(s);
  const now = tripScene(c);
  const o = now.options(c)[Number(arg)];
  if (!o || !affordable(s, o)) return false;
  if (t.step === "sight" && t.sight)
    m.seen.push({ key: t.sight, age: s.age, answer: Number(arg) });
  settle(
    c,
    o,
    o.odds === undefined || chance(s, "trip:" + t.step + t.cell) < o.odds,
    now.title,
  );
  if (t.step === "sight") {
    const end = outcome(s);
    if (end === "dead") {
      const place = wars[t.war][0];
      delete m.trip;
      leave(
        s,
        "lost",
        `You were killed on the road out of ${place}. ${c.camera} brought you home, and wouldn’t let anybody else carry the bag.`,
      );
      s.end = s.age;
      return true;
    }
    if (end === "hurt") t.step = "hurt";
    else if (end === "cell") {
      t.step = "cell";
      t.cell = m.held ? 3 : 0;
      m.held++;
    } else t.step = "file";
  } else if (t.step === "hurt") {
    m.hurt++;
    return homecoming(s, "hurt");
  } else if (t.step === "cell") {
    if (t.cell === 2 || t.cell === 4) return homecoming(s, "cell");
    t.cell++;
  } else return homecoming(s, "file");
  s.choice = tripChoice(s);
  return true;
}
function homecoming(s: Life, how: Trip["step"]) {
  const c = context(s),
    { m } = c;
  delete m.trip;
  move(m, { craft: 5, strain: how === "cell" ? 15 : 8 });
  atHome(s, how === "file" ? -5 : -2);
  withKids(s, -3);
  const who = c.peer || c.parent || c.friend;
  const weeks = 7 + Math.floor(roll(s.seed, "tv:weeks:" + m.held) * 21);
  const fee = how === "file" ? 3500 : 8000;
  s.cash += fee;
  note(
    s,
    (how === "cell"
      ? `You’d been gone ${weeks} weeks. ${who} had kept all the newspapers, and hadn’t read any of them. You couldn’t sleep with the door shut, and then you couldn’t sleep with it open.`
      : how === "hurt"
        ? `${who} met you at the airport and hugged the wrong side.`
        : vary(s, [
            `You came home. ${who} had made a cake. You stood in the supermarket for an hour, looking at all the sorts of butter.`,
            `You came home on a Tuesday. There was a parking fine. ${who} thought it was funny before you did.`,
            `You came home and slept on the floor for a week. ${who} put a blanket over you and didn’t mention it.`,
            `You came home. Somebody at a party asked ${who} what it was like for you. They said you’d never said.`,
          ])) + ` Danger money · ${money(fee)}.`,
    how === "cell" ? -6 : -2,
  );
  return true;
}
export const wayLabel = (s: Life, war: War, way: Trip["way"]) => {
  const r = risks(s, war, way);
  const name =
    way === "fixer" ? `Go by road with ${first(wars[war][2])}` : ways[way][0];
  return way === "roof"
    ? name + " · safe"
    : `${name} · ${r.hurt}% hurt, ${r.held}% held, ${r.death}% killed`;
};
