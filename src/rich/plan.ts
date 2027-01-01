import { arrest } from "../crime/law";
import { begin as beginCrime, remember, shift } from "../crime/state";
import { record } from "../empire/state";
import { holdings } from "../invest";
import type { Choice, Life } from "../life";
import { serving } from "../politics/state";
import { married } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { present, ready } from "./events";
import {
  add,
  begin,
  bent,
  chance,
  deed,
  did,
  finish,
  forged,
  fortune,
  grownKids,
  idle,
  later,
  missions,
  note,
  ownWorth,
  roles,
  runningCost,
  saleOf,
  sellThing,
  sources,
  staff,
  thingIds,
  thingName,
  things,
  threshold,
  touchKids,
  touchPeer,
  undo,
  wake,
  wayIds,
  ways,
  wills,
  type Meter,
  type Mission,
  type Thing,
  type Will,
} from "./state";

const prefix = "rich:do:";
export const allowance = 60000;
const sections = {
  own: "What you own",
  staff: "Who works for you",
  way: "What sort of rich person to be",
  people: "The people around you",
  power: "What it can do",
  end: "When you’re done, or gone",
  ...Object.fromEntries(thingIds.map((id) => [id, things[id].name])),
} as Record<Section, string>;
type Section = "own" | "staff" | "way" | "people" | "power" | "end" | Thing;
type Deal = { section: Section | "top"; label: string; run: () => void };
type Terms = {
  cost?: number;
  energy?: number;
  // Free to change your mind about.
  often?: boolean;
  ok?: boolean;
};

export function deals(s: Life) {
  const r = s.rich!;
  const list = new Map<string, Deal>();
  const offer = (
    section: Deal["section"],
    key: string,
    label: string,
    run: () => void,
    { cost = 0, energy = 0, often = false, ok = true }: Terms = {},
  ) => {
    const id = prefix + key;
    if (
      !ok ||
      s.energy < energy ||
      (cost && s.cash < cost) ||
      (!often && s.used.includes(id))
    )
      return;
    list.set(id, {
      section,
      label:
        label +
        (cost ? " · " + money(cost) : "") +
        (energy ? ` · ${energy} energy` : ""),
      run: () => {
        if (!often) s.used.push(id);
        s.cash -= cost;
        s.energy = clamp(s.energy - energy);
        run();
      },
    });
  };
  const move = (by: Partial<Record<Meter, number>>) => {
    for (const k of Object.keys(by) as Meter[]) add(r, k, by[k]!);
  };
  const friend = s.people.friend;
  const kids = grownKids(s);

  for (const id of thingIds) {
    const t = things[id];
    const o = r.own[id];
    if (!o) {
      if (id === "yacht" || id === "house")
        offer(
          "own",
          "wake:" + id,
          id === "yacht"
            ? "Put a crew on the Tax Return · $250,000 a year"
            : "Open up the house with two ballrooms · $480,000 a year",
          () => {
            wake(s, id);
            note(
              s,
              id === "yacht"
                ? "You put a crew on the Tax Return. She’d been tied up so long that there was a duck in charge."
                : "You had the shutters taken down in the house with two ballrooms. There was a man in the second one. He’d won the table tennis, and was waiting for somebody to tell.",
              5,
            );
          },
          { ok: idle(s, id) },
        );
      offer(
        "own",
        "buy:" + id,
        `Buy ${t.name} · ${kinds[id]} · about ${money(Math.round(t.price * t.rate))} a year to run`,
        () => {
          if (id === "yacht") undo(r, "tax return");
          if (id === "house") undo(r, "ballrooms");
          r.own[id] = { since: s.age, value: t.price, wear: 5 };
          move({ shine: id === "island" ? 2 : 6, grudge: 4 });
          note(s, t.bought, 8);
        },
        { cost: t.price },
      );
      continue;
    }
    const mend = Math.max(5000, Math.round((o.value * o.wear) / 100000) * 100);
    offer(
      id,
      "mend:" + id,
      "Put it right · as good as new",
      () => {
        o.wear = 0;
        note(
          s,
          {
            house:
              "You had Quillon Park mended from top to bottom. It took nineteen men and a hawk.",
            island:
              "You had the jetty done and the pump replaced. You could have a bath now, if there were a bath.",
            yacht:
              "She came back from the yard with everything shining. You weren’t allowed to walk on any of it.",
            plane:
              "They took the plane apart and put it back together. There were two screws over. Maud’s keeping an eye on it.",
            art: "You had the pictures cleaned. The woman’s been waiting for a heron in much better weather.",
            paper:
              "You bought the Sentinel a new press. For one whole day nothing came out backwards.",
          }[id],
        );
      },
      {
        cost: mend,
        ok: o.wear >= 15 && !(id === "art" && o.known && forged(s)),
      },
    );
    offer(
      id,
      "sell:" + id,
      `Sell ${id === "paper" || id === "art" ? "it" : thingName(s, id)} · receive ${money(saleOf(o))}`,
      () => {
        const name = thingName(s, id);
        const fake = id === "art" && forged(s) && !o.known;
        const got = sellThing(s, id);
        note(
          s,
          `You sold ${name} for ${money(got)}. You’d paid more. Everybody has.${fake ? " The buyer’s having it looked at next week. You weren’t sure why he’d told you." : ""}`,
        );
        if (fake) {
          add(r, "dirt", 10);
        }
      },
      { ok: !(id === "art" && o.known && forged(s)) },
    );
  }
  const own = r.own;
  offer(
    "house",
    "party",
    "Fill the house for a weekend · fame +8, your friend’s trust +3",
    () => {
      move({ shine: 8, grudge: 3 });
      friend.trust = clamp(friend.trust + 3);
      own.house!.wear = clamp(own.house!.wear + 6);
      note(
        s,
        [
          "You had eighty people for the weekend. On the Monday there were eighty-three.",
          "You filled the house. Somebody rode a horse up the stairs. It’s easy to get them up.",
          "They all came. By Sunday two of them were engaged, though they’d arrived with other people.",
        ][s.age % 3],
        6,
      );
    },
    { cost: 40000, energy: 10, ok: !!own.house },
  );
  offer(
    "house",
    "garden",
    "Open the gardens on Sundays · fame +3, dirt −4",
    () => {
      move({ shine: 3, dirt: -4 });
      note(
        s,
        "You opened the gardens. A retired couple told you what was wrong with your roses. They come every week now, to see if you’ve done it.",
        4,
      );
    },
    { cost: 12000, ok: !!own.house },
  );
  offer(
    "island",
    "alone",
    "Go there for a month and see nobody · mood +10, fame −5",
    () => {
      move({ shine: -5 });
      note(
        s,
        s.age % 2
          ? "You had a month on Skerry Nought. By the second week you were talking to a crab. By the third you were letting it finish."
          : "You spent a month on the island. You read one book, twice, because of the rain, and noticed that you were humming.",
        10,
      );
    },
    { energy: 10, ok: !!own.island },
  );
  offer(
    "island",
    "family",
    "Take the family there for the summer · closer to all of them",
    () => {
      touchKids(s, 7);
      touchPeer(s, 6);
      note(
        s,
        "You took everybody to Skerry Nought. There’s one bathroom. By August you all knew far too much about each other, and nobody wanted to go home.",
        6,
      );
    },
    {
      cost: 25000,
      energy: 10,
      ok: !!own.island && (s.dating || !!s.raising?.kids.child),
    },
  );
  offer(
    "yacht",
    "sail",
    "Take your friends round the headland · your friend’s trust +8, fame +4",
    () => {
      move({ shine: 4 });
      friend.trust = clamp(friend.trust + 8);
      note(
        s,
        `You took ${friend.name} and some others out for four days. ${friend.name} was sick over the side, the whole way, with every sign of enjoying it.`,
        6,
      );
    },
    { cost: 30000, energy: 5, ok: !!own.yacht },
  );
  offer(
    "yacht",
    "charter",
    "Hire it out for the season · receive $60,000, a good deal of wear",
    () => {
      s.cash += 60000;
      own.yacht!.wear = clamp(own.yacht!.wear + 18);
      note(
        s,
        "You hired the boat out for the season. They’ve returned it with a hot tub that you never had. You daren’t ask.",
      );
    },
    { ok: !!own.yacht },
  );
  offer(
    "plane",
    "home",
    "Be home for supper, from anywhere, all year · closer at home",
    () => {
      touchPeer(s, 10);
      touchKids(s, 4);
      note(
        s,
        "You were home for supper every night this year. One night it was from Oslo. It was fish fingers, and you were nearly late.",
        6,
      );
    },
    { cost: 45000, ok: !!own.plane },
  );
  offer(
    "plane",
    "lend",
    "Lend it to a minister · pull +12, dirt +8",
    () => {
      move({ pull: 12, dirt: 8 });
      note(
        s,
        "You lent the plane to a minister. He left a very nice note, and his other phone.",
      );
    },
    { ok: !!own.plane },
  );
  offer(
    "art",
    "look",
    "Have the paintings looked at by somebody honest",
    () => {
      own.art!.known = true;
      if (forged(s)) {
        own.art!.value = 40000;
        note(
          s,
          "The woman from the museum was very kind about it. “They’re lovely,” she said. “They’re about nine years old.” The heron in the corner has a wristwatch. You’d never noticed.",
          -10,
        );
      } else
        note(
          s,
          "They’re real. All eleven. The woman from the museum had to sit down. You’d been keeping your coat over one of them.",
          9,
        );
    },
    { cost: 20000, ok: !!own.art && !own.art.known },
  );
  offer(
    "art",
    "museum",
    "Lend them to the museum for a year · fame +6, dirt −3",
    () => {
      if (!own.art!.known && forged(s)) {
        own.art!.known = true;
        own.art!.value = 40000;
        move({ shine: 12, dirt: 10 });
        note(
          s,
          "You lent the paintings to the museum. There was a ribbon and a mayor. Then a boy of nine asked, in a very clear voice, why the heron was wearing a watch.",
          -12,
        );
        return;
      }
      move({ shine: 6, dirt: -3 });
      note(
        s,
        "You lent them out for a year. You went to look at them on a wet Tuesday, and queued. A guard told you to stand back.",
        5,
      );
    },
    { ok: !!own.art && !(own.art.known && forged(s)) },
  );
  offer(
    "art",
    "loo",
    "Hang the woman in the downstairs toilet · mood +7",
    () => {
      delete own.art;
      deed(s, "loo");
      note(
        s,
        "You’ve hung her in the downstairs toilet, and given the rest to people who like birds. She’s never looked better. Nobody’s ever quick in there.",
        7,
      );
    },
    { ok: !!own.art?.known && forged(s) },
  );
  offer(
    "art",
    "passon",
    "Sell them as real anyway · receive $700,000, dirt +26 · 30% chance you’re caught and charged",
    () => {
      delete own.art;
      s.cash += 700000;
      move({ dirt: 26 });
      note(
        s,
        "You sold them to a man who didn’t look closely. You knew just what that was like. You told him that the big one was your favourite.",
      );
      if (chance(s, "passon") < 0.3) {
        const c = beginCrime(s);
        remember(c, "fraud", s.age);
        shift(c, { heat: 12 });
        if (!c.case) arrest(s, "fraud", 65);
      }
    },
    { ok: !!own.art?.known && forged(s) && !s.crime?.case },
  );
  offer(
    "paper",
    "bury",
    "Have a story lost · dirt −14, pull +3",
    () => {
      move({ dirt: -14, pull: 3 });
      own.paper!.wear = clamp(own.paper!.wear + 10);
      note(
        s,
        "There was going to be a story on page four. There’s a large photograph of an owl there. Everybody in the building knows what the owl means.",
        -2,
      );
    },
    { ok: !!own.paper && r.dirt > 0 },
  );
  offer(
    "paper",
    "free",
    "Let them print whatever they find · fame +5, dirt +6, mood +6",
    () => {
      move({ shine: 5, dirt: 6, pull: -4 });
      own.paper!.wear = clamp(own.paper!.wear - 10);
      note(
        s,
        "You told the newsroom to print what they liked. By Thursday they’d brought down a mayor, and got the crossword wrong. By Friday they’d started on you.",
        6,
      );
    },
    { ok: !!own.paper },
  );
  offer(
    "paper",
    "strake",
    "Put Hespera Strake on the front page · fame +4, Strake’s grudge +16",
    () => {
      move({ shine: 4, grudge: 16 });
      note(
        s,
        "The Sentinel ran four pages on Hespera Strake’s teeth. She’s had them framed. The pages. You think it was the pages.",
        5,
      );
    },
    { ok: !!own.paper && !did(r, "spoke") },
  );

  for (const id of roles) {
    const p = r.posts[id];
    const who = staff[id];
    if (!p) {
      offer(
        "staff",
        "hire:" + id,
        `Take on ${who.role} · ${money(who.wage)} a year · ${who.text}`,
        () => {
          r.posts[id] = { since: s.age, trust: 45, taken: 0 };
          note(
            s,
            {
              rooke:
                "Hildegard Rooke came for an interview, and interviewed you. You start on Monday.",
              casimir:
                "You’ve taken on a driver. He’s called Casimir. He held the door and you both waited for the other one to get in.",
              tollemache:
                "Lucian Tollemache will be looking after your money. He’s got lovely hands. He looked at the figures as if you’d brought him a puppy.",
            }[id],
          );
        },
        { ok: s.cash >= who.wage && !did(r, "sacked:" + id) },
      );
      continue;
    }
    offer(
      "staff",
      "raise:" + id,
      `Give ${who.name} a proper bonus · loyalty ${p.trust} → ${clamp(p.trust + 14)}`,
      () => {
        p.trust = clamp(p.trust + 14);
        note(
          s,
          {
            rooke:
              "You gave Hildegard Rooke a bonus. She counted it in front of you. You got a second biscuit with your tea.",
            casimir:
              "You gave Casimir a bonus. He sent all of it to somebody, and wouldn’t say who, and whistled for a week.",
            tollemache:
              "You gave Lucian Tollemache a bonus. He seemed quite moved. He had to look out of the window.",
          }[id],
          2,
        );
      },
      { cost: 20000 },
    );
    offer(
      "staff",
      "sack:" + id,
      `Let ${who.name} go`,
      () => {
        delete r.posts[id];
        deed(s, "sacked:" + id);
        add(r, "dirt", p.trust < 40 ? 6 : 2);
        note(
          s,
          {
            rooke:
              "You let Hildegard Rooke go. She handed over a ring with a hundred and nine keys on it. None of them are labelled.",
            casimir:
              "You let Casimir go. He drove himself to the station, in your car, and then he drove it back, and then he walked.",
            tollemache:
              "You let Lucian Tollemache go. He shook your hand for slightly too long. He’s still got your pen.",
          }[id],
          -3,
        );
      },
      { often: true },
    );
  }
  offer(
    "staff",
    "hear",
    "Ask Casimir what he’s heard",
    () => {
      const p = r.posts.casimir!;
      const line =
        p.trust < 50
          ? "“Nothing,” said Casimir. He said it like somebody shutting a drawer."
          : bent(s) && r.posts.tollemache!.taken > 0
            ? "“Mr Tollemache tips very well,” said Casimir. He let you have that for about two miles. “Very well.”"
            : r.dirt >= 60
              ? "“There’s a car,” said Casimir. “It’s been behind us since March.” He didn’t turn round. “It’s a different one on Sundays.”"
              : r.grudge >= 40
                ? "“Miss Strake’s driver says she’s got a photograph of you,” said Casimir. “On the dartboard.” He thought about it. “It’s a good one.”"
                : own.art && !own.art.known && forged(s)
                  ? "“That Severin,” said Casimir. “My cousin sold him nine easels.”"
                  : "“They like you well enough,” said Casimir. “They think you’re lonely.” You looked out of the window. It was raining on your side.";
      note(s, line);
      p.trust = clamp(p.trust + 3);
    },
    { ok: !!r.posts.casimir },
  );
  offer(
    "staff",
    "audit",
    "Have the books gone through by a stranger",
    () => {
      const p = r.posts.tollemache!;
      deed(s, "audit");
      if (bent(s) && p.taken > 0) {
        deed(s, "caught");
        note(
          s,
          `It took a woman with a ruler six days. Lucian Tollemache has had ${money(p.taken)} out of you. It’s beautifully done. There’s a column headed “Aunt”.`,
          -8,
        );
      } else {
        p.trust = clamp(p.trust - 12);
        note(
          s,
          "It all adds up, to the cent. Lucian Tollemache brought the last box down himself. “I hope you found what you were looking for,” he said.",
        );
      }
    },
    { cost: 15000, ok: !!r.posts.tollemache && !did(r, "caught") },
  );
  offer(
    "staff",
    "report",
    `Report him, and get some of it back`,
    () => {
      const got = Math.round((r.posts.tollemache?.taken ?? 0) * 0.4);
      delete r.posts.tollemache;
      undo(r, "caught");
      deed(s, "sacked:tollemache");
      s.cash += got;
      add(r, "shine", 4);
      note(
        s,
        `They took Lucian Tollemache away in a very ordinary car. You got ${money(got)} back, and a letter. “I’d like you to know,” it says, “that I was always fond of you.” You think that it’s probably true.`,
      );
    },
    { ok: !!r.posts.tollemache && !!did(r, "caught") },
  );
  offer(
    "staff",
    "keep",
    "Keep him on, and let him know that you know · loyalty +40, dirt +10",
    () => {
      const p = r.posts.tollemache!;
      p.trust = clamp(p.trust + 40);
      // From now on he only steals for you.
      p.since = honest(s);
      p.taken = 0;
      undo(r, "caught");
      add(r, "dirt", 10);
      note(
        s,
        "You put the ledger on his desk and asked him how his aunt was. He went the colour of paper. He’s never been late since. He’s very good, it turns out, when he’s frightened.",
      );
    },
    { ok: !!r.posts.tollemache && !!did(r, "caught") && honest(s) > 0 },
  );

  for (const id of wayIds)
    offer(
      "way",
      "way:" + id,
      `${ways[id].name} · ${ways[id].cost ? money(ways[id].cost) + " a year · " : ""}${ways[id].terms}`,
      () => {
        r.way = id;
        note(s, ways[id].begun);
      },
      { ok: r.way !== id, often: true },
    );
  offer(
    "way",
    "way:none",
    "Stop all that",
    () => {
      delete r.way;
      note(
        s,
        "You’ve stopped being any particular sort of rich person. You’re just somebody with a lot of coats.",
      );
    },
    { ok: !!r.way, often: true },
  );
  offer(
    "top",
    "count",
    "Count it · mood +4, and one friend fewer to see it",
    () => {
      friend.trust = clamp(friend.trust - 3);
      note(
        s,
        "You spent the weekend counting it. You’ve got a system, and a small stool.",
        4,
      );
    },
    { ok: r.way === "hoarder" },
  );
  offer(
    "top",
    "bash",
    "Throw the party of the year · fame +16, Strake’s grudge +8",
    () => {
      move({ shine: 16, grudge: 8 });
      friend.trust = clamp(friend.trust + 2);
      note(
        s,
        [
          "You threw the party of the year. There was an ice rink. In the morning there was a lake.",
          "Nine hundred people came. You’d a cannon. You’ve been asked not to have it again.",
          "It was in all the papers. You looked for yourself in the photographs, and you were in one, getting somebody a chair.",
        ][s.age % 3],
        7,
      );
    },
    { cost: 160000, energy: 10, ok: r.way === "showoff" },
  );
  offer(
    "top",
    "chance",
    "Pay for somebody’s chance · mood +7, dirt −3",
    () => {
      deed(s, "paid");
      move({ dirt: -3, shine: 2 });
      if (!r.seen.some((d) => d.key === "yolanda")) later(s, "yolanda", 6);
      note(
        s,
        [
          "You paid for a man to learn to fly. He’s sixty-eight. He’s got a hat.",
          "You bought somebody an oven. You’ve had bread every Friday since. You’re very nearly sick of it.",
          "You cleared a stranger’s debts. She rang up to ask what she owed you. You said it was only the call.",
          "You paid for a boat, a violin and somebody’s knees. The knees were the best value.",
        ][s.age % 4],
        7,
      );
    },
    { cost: 80000, ok: r.way === "patron" },
  );
  offer(
    "top",
    "view",
    "Buy the houses either side and leave them empty · mood +5, fame −10",
    () => {
      move({ shine: -10, dirt: 6 });
      note(
        s,
        "You bought the houses on both sides, so that nobody could look in. It’s very dark now. You’ve found that you miss a boy who used to practise the trumpet.",
        5,
      );
    },
    { cost: 350000, ok: r.way === "recluse" && !did(r, "view") },
  );
  offer(
    "top",
    "ring",
    "Ring somebody · pull +10, dirt +7",
    () => {
      move({ pull: 10, dirt: 7 });
      note(
        s,
        [
          "You rang somebody, who rang somebody. By four o’clock a thing that was going to happen wasn’t.",
          "You had lunch with a judge, a bishop and a man who does the roads. Only the man who does the roads could help.",
          "You got somebody’s nephew into something. He’s terrible at it. That’s two favours.",
        ][s.age % 3],
      );
    },
    { cost: 40000, energy: 5, ok: r.way === "fixer" },
  );

  const agreed = did(r, "prenup")?.name === s.people.peer.name;
  const odds = clamp(Math.round(75 - s.people.peer.trust * 0.7));
  offer(
    "people",
    "prenup",
    `Ask ${s.people.peer.name} to sign something before you marry · trust at home −8 · ${odds}% chance of a no`,
    () => {
      const no = chance(s, "prenup") * 100 < odds;
      touchPeer(s, no ? -18 : -8);
      if (!no) deed(s, "prenup", s.people.peer.name);
      note(
        s,
        no
          ? `${s.people.peer.name} read it to the end. “You’ve had the flowers costed,” said ${s.people.peer.name}, and gave you back the pen, and went for a walk that took all evening.`
          : `${s.people.peer.name} signed it on the car bonnet, without reading it. “If I ever leave you,” said ${s.people.peer.name}, “it won’t be for the lamps.”`,
      );
    },
    { ok: s.dating && !married(s) && !agreed },
  );
  offer(
    "people",
    "tear",
    "Tear up the agreement you both signed · trust at home +18",
    () => {
      undo(r, "prenup");
      touchPeer(s, 18);
      note(
        s,
        `You tore it up at breakfast. ${s.people.peer.name} watched the bits go in the bin. “I’ve got a copy,” said ${s.people.peer.name}, and went and got it, and tore that up as well.`,
        6,
      );
    },
    { ok: s.dating && agreed },
  );
  const policy = (key: "spoil" | "earn" | "none", line: string) => () => {
    r.kids = key;
    r.due = r.due.filter((d) => !["spoil", "earn", "none"].includes(d.key));
    if (!r.seen.some((d) => d.key === key)) later(s, key, 5);
    note(s, line);
  };
  const parent = !!s.memories.find((k) => k.startsWith("child:arrival:"));
  for (const [key, label, line] of [
    [
      "spoil",
      `Give the children whatever they ask for · ${money(allowance)} a year · warmer, and worse for them`,
      "You’ve told the children that they can have what they like. They looked at each other. They’d thought that they already did.",
    ],
    [
      "earn",
      "Make the children start at the bottom · they’ll learn, and mind",
      "You’ve told the children that they’ll start at the bottom, like you did. “You didn’t,” one of them said.",
    ],
    [
      "none",
      "Tell the children there’ll be nothing · colder, and it may be the making of them",
      "You told the children, over breakfast, that they’d get nothing. It was for their own good. Somebody asked for the jam.",
    ],
  ] as const)
    offer("people", "kids:" + key, label, policy(key, line), {
      ok: parent && r.kids !== key,
      often: true,
    });
  offer(
    "people",
    "street",
    `Turn up at ${friend.name}’s with a bag of chips · your friend’s trust +9`,
    () => {
      friend.trust = clamp(friend.trust + 9);
      friend.closeness = clamp(friend.closeness + 5);
      note(
        s,
        `You went round to ${friend.name}’s on the bus. ${friend.name} looked past you for the car. You sat on the back step until you were both too cold to be polite.`,
        6,
      );
    },
    { energy: 10 },
  );
  offer(
    "people",
    "peace",
    "Ask Hespera Strake to lunch · Strake’s grudge −18",
    () => {
      move({ grudge: -18 });
      note(
        s,
        r.grudge >= 40
          ? "She came. She’d brought her own salt. Neither of you ate anything, and you both said how nice it was, and it was very nearly fun."
          : "She was early. So were you. You talked about knees. You’ve been arguing for so long that nobody else knows the words.",
        3,
      );
    },
    { cost: 2000, energy: 5, ok: !did(r, "spoke") && r.grudge > 0 },
  );

  if (!r.fund)
    for (const m of Object.keys(missions) as Mission[])
      offer(
        "power",
        "fund:" + m,
        `Start a foundation to ${missions[m]} · fame +8`,
        () => {
          r.fund = { mission: m, since: s.age, pot: 750000, good: 10 };
          move({ shine: 8, dirt: -8 });
          later(s, "plaque", 2);
          later(s, "clarice", 8);
          later(s, "legacy", 21);
          note(
            s,
            `You started a foundation to ${missions[m]}. You cut a ribbon. They’d given you the wrong scissors, and it took some time.`,
            7,
          );
        },
        { cost: 750000 },
      );
  else
    offer(
      "power",
      "endow",
      `Put more into the foundation · good done ${r.fund.good} → ${clamp(r.fund.good + 12)}`,
      () => {
        r.fund!.pot += 200000;
        r.fund!.good = clamp(r.fund!.good + 12);
        move({ dirt: -5, shine: 2 });
        note(
          s,
          r.fund!.good >= 60
            ? "You sent the foundation some more. You had a letter from somebody that it had helped. It was short, and there was a drawing."
            : "You sent the foundation some more. Clarice said that it was just what they needed. She said it standing in front of a new carpet.",
          4,
        );
      },
      { cost: 200000 },
    );
  offer(
    "power",
    "lawmaking",
    serving(s)
      ? "Put your own law through · pull −25, dirt +22"
      : "Have a law written for you · pull −30, dirt +22 · 15% chance you’re charged",
    () => {
      deed(s, "law");
      move({ pull: serving(s) ? -25 : -30, dirt: 22 });
      later(s, "law", 5);
      note(
        s,
        "It’s one line, in the middle of a bill about herring. Forty people voted for it. Two of them had read it, and one of those was you, from the gallery. Your taxes went down on the first of the month.",
        4,
      );
      if (!serving(s) && chance(s, "lawmaking") < 0.15) {
        const c = beginCrime(s);
        remember(c, "corruption", s.age);
        shift(c, { heat: 12 });
        if (!c.case) arrest(s, "corruption", 55);
      }
    },
    {
      cost: serving(s) ? 90000 : 400000,
      ok: r.pull >= 35 && !did(r, "law") && !s.crime?.case,
    },
  );
  offer(
    "power",
    "town",
    "Buy the glassworks at Dunmarrow, and the town that lives off it · $90,000 a year",
    () => {
      r.town = { since: s.age, faith: 50 };
      deed(s, "town");
      later(s, "queue", 1);
      later(s, "kiln", 6);
      note(
        s,
        "You bought the glassworks at Dunmarrow. You’d thought that it was a building.",
        4,
      );
    },
    { cost: 900000, ok: !r.town && !did(r, "town") },
  );
  offer(
    "power",
    "walk",
    "Walk round Dunmarrow and be told things · Dunmarrow’s faith +10",
    () => {
      r.town!.faith = clamp(r.town!.faith + 10);
      note(
        s,
        "You walked round Dunmarrow. You were told about the drains, the bus and somebody’s mother. You were given four pies, and it would have been rude.",
        4,
      );
    },
    { cost: 15000, energy: 10, ok: !!r.town },
  );
  offer(
    "power",
    "free-town",
    "Give the glassworks to the people who work there · dirt −10, fame +8",
    () => {
      delete r.town;
      deed(s, "freed");
      move({ dirt: -10, shine: 8 });
      r.due = r.due.filter((d) => d.key !== "kiln" && d.key !== "queue");
      later(s, "parade", 12);
      note(
        s,
        "You gave the glassworks to Dunmarrow. They voted on it, and it was close. Then somebody rang the shift bell, and wouldn’t stop.",
        9,
      );
    },
    { ok: !!r.town },
  );
  const quarter = Math.floor(Math.max(0, s.cash) / 4000) * 1000;
  offer(
    "power",
    "shore",
    `Send ${money(quarter)} somewhere warm · dirt +9 · hidden from tax and divorce, until somebody finds it`,
    () => {
      s.cash -= quarter;
      r.shore += quarter;
      deed(s, "shore");
      move({ dirt: 9 });
      note(
        s,
        "Some of your money’s gone to live on an island that you’ve never been to. It’s got an address there. It’s a box, and nine thousand companies share it.",
      );
    },
    { ok: quarter >= 100000 },
  );
  offer(
    "power",
    "ashore",
    `Bring it home, and pay what’s due · receive ${money(Math.round(r.shore * 0.7))}, dirt −12`,
    () => {
      s.cash += Math.round(r.shore * 0.7);
      r.shore = 0;
      undo(r, "shore");
      move({ dirt: -12 });
      note(
        s,
        "You brought the money home. A clerk stamped the form, and then she fetched another clerk to see it. Nobody had ever come in on their own before.",
        3,
      );
    },
    { ok: r.shore > 0 },
  );
  offer(
    "power",
    "answer",
    "Answer the questions people are asking · there’s going to be an inquiry",
    () => {
      s.choice = present(s, "inquiry");
    },
    { ok: r.dirt >= 90 },
  );

  offer(
    "top",
    "front",
    "Keep up appearances · fame +5, mood +3",
    () => {
      move({ shine: 5 });
      note(
        s,
        [
          "You hired a car for the evening, and got out of it slowly. You went home on the bus with your shoes in a bag.",
          "You had everybody round. You’d borrowed the chairs. One of the guests recognised hers.",
          "You sent the wine back. You’ve always sent the wine back. You had a glass of water, and the bread.",
        ][s.age % 3],
        3,
      );
    },
    { cost: 25000, ok: !!r.fell },
  );
  const saviour =
    roles.some((id) => did(r, "kept:" + id)) ||
    r.deeds.filter((d) => d.key === "paid").length >= 2;
  offer(
    "top",
    "help",
    "Ring somebody you once paid",
    () => {
      s.choice = present(s, saviour ? rescuer(s) : "cutoff");
    },
    {
      ok: !!r.fell && ready(s, saviour ? "rescue" : "cutoff") && s.age > r.fell,
    },
  );

  for (const w of Object.keys(wills) as Will[])
    offer(
      "end",
      "will:" + w,
      wills[w],
      () => {
        r.will = w;
        note(
          s,
          {
            plain:
              "You’ve told the solicitor to sell the lot when you’re gone. He asked if there was anything that you’d like kept. You couldn’t think of anything, all the way home.",
            keep: "You’ve left Quillon Park to be lived in. The solicitor asked if the child knew about the roof.",
            people:
              "You’ve left what you own to the people who worked for you. The solicitor read it back. “Everything?” he said. “To the driver?”",
            town: "You’ve left what you own to Dunmarrow. Nobody’s told them. They’d only worry.",
            strake:
              "You’ve left something to Hespera Strake. You had it put in the first line, so that everybody would have to sit through it.",
          }[w],
        );
      },
      {
        often: true,
        ok:
          r.will !== w &&
          (w !== "keep" || kids.length > 0) &&
          (w !== "town" || !!r.town || !!did(r, "freed")),
      },
    );
  const all = everything(s);
  offer(
    "end",
    "gave",
    `Give it all away · ${money(all)} · keep $60,000 and your ordinary home · finish`,
    () => {
      give(s);
    },
    { ok: all >= 500000 },
  );
  offer(
    "end",
    "museum",
    "Leave Quillon Park to the public, and move into the gatehouse · finish",
    () => {
      const rest = cashOut(s, "house");
      finish(
        s,
        "museum",
        `You gave Quillon Park to anybody who wants to look at it. You’ve kept the gatehouse, a kettle and ${money(rest)} from the rest. On the last night you slid down the banister. You’d been meaning to for years.`,
        10,
      );
    },
    { cost: 500000, ok: !!own.house && !did(r, "ballrooms") },
  );
  for (const c of kids.filter((c) => c.age >= 25))
    offer(
      "end",
      "heir:" + c.id,
      `Hand it all over to ${c.name} · keep $250,000 · finish`,
      () => {
        const spare = Math.max(0, s.cash - 250000);
        r.left = ownWorth(r) + spare;
        s.cash -= spare;
        deed(s, "heir", c.name);
        touchKids(s, 10, c.name);
        const name = c.name;
        finish(
          s,
          "heir",
          did(r, "ruined")
            ? `You gave it all to ${name}. The solicitor asked you twice, and then he asked you again on the stairs. ${name} said, “Finally.”`
            : `You gave it all to ${name}, on a Wednesday, in a car park. ${name} didn’t say anything for a while. “What if I’m no good at it?” You said that nobody had ever noticed with you.`,
          6,
        );
      },
      { ok: ownWorth(r) + Math.max(0, s.cash - 250000) >= 500000 },
    );
  offer(
    "end",
    "sealed",
    "Go to Skerry Nought and stop answering · finish",
    () => {
      cashOut(s, "island");
      s.people.friend.closeness = clamp(friend.closeness - 25);
      finish(
        s,
        "sealed",
        "You put the island into a trust that nobody can sell, including you. You keep a room in town for the dentist. Everything else is Skerry Nought, and Ninian, and the weather. You put the phone in a bucket and the bucket in the sea.",
        8,
      );
    },
    { cost: 300000, ok: !!own.island && (r.ways.recluse ?? 0) >= 5 },
  );
  offer(
    "end",
    "sold",
    "Sell up, pay everybody off and be ordinary · finish",
    () => {
      const got = cashOut(s);
      finish(
        s,
        "sold",
        `You sold up. ${got ? `It came to ${money(got)}.` : "There wasn’t much to sell."} A man with a van asked if you wanted a hand down the steps. It was the first time in years that anybody had asked for nothing.`,
        6,
      );
    },
    {
      ok:
        !!r.fell ||
        thingIds.some((id) => own[id]) ||
        roles.some((id) => r.posts[id]),
    },
  );
  return list;
}
// The first year in which he’d have been straight, because that’s what he is from now on.
function honest(s: Life) {
  const now = s.rich!.posts.tollemache?.since ?? 0;
  for (let age = now; age <= s.age; age++) {
    const was = s.rich!.posts.tollemache!;
    const straight = !bent({
      ...s,
      rich: {
        ...s.rich!,
        posts: { ...s.rich!.posts, tollemache: { ...was, since: age } },
      },
    });
    if (straight) return age;
  }
  return 0;
}
// Who it was. They’d rather that you didn’t ask.
export function rescuer(s: Life) {
  const r = s.rich!;
  const who = roles.find((id) => did(r, "kept:" + id));
  if (who && !did(r, "rescuer:" + who)) deed(s, "rescuer:" + who);
  return "rescue";
}
// Sells what’s left, apart from the thing that’s being given up another way.
function cashOut(s: Life, but?: Thing) {
  const r = s.rich!;
  let got = r.shore;
  s.cash += r.shore;
  r.shore = 0;
  for (const id of thingIds)
    if (r.own[id] && id !== but) got += sellThing(s, id);
  return got;
}
const everything = (s: Life) =>
  ownWorth(s.rich!) +
  Math.max(0, s.cash - 60000) +
  (s.bank?.debt ? 0 : (s.bank?.balance ?? 0)) +
  holdings(s);
function give(s: Life) {
  const total = everything(s);
  s.cash = Math.min(s.cash, 60000);
  if (s.bank && !s.bank.debt) s.bank.balance = 0;
  if (s.portfolio) {
    s.portfolio.received += holdings(s);
    s.portfolio.fund = s.portfolio.firm = 0;
    delete s.portfolio.issuer;
  }
  const f = s.empire?.firm;
  if (f && !f.heir) {
    delete s.empire!.firm;
    s.empire!.moved = s.age;
    record(
      s,
      "You gave your share of the company to the people who work there. They thought that you’d come about the parking.",
    );
  }
  if (s.empire) s.empire.assets = s.empire.assets.filter((a) => a === "gift");
  deed(s, "gave");
  finish(
    s,
    "gave",
    `You gave it all away. ${money(total)}. It took eleven weeks, and a woman called Clarice, and in the end a wheelbarrow. You kept $60,000 and the good knife. On the way home you bought a bag of chips, and counted the change, and it mattered.`,
    18,
  );
}

const size = (n: number) =>
  n >= 70 ? "very high" : n >= 45 ? "high" : n >= 20 ? "some" : "little";
export function home(s: Life, worth: number): Choice {
  const r = begin(s, worth);
  const list = deals(s);
  const options: Record<string, string> = {};
  for (const [id, d] of list) if (d.section === "top") options[id] = d.label;
  for (const key of [
    "own",
    "staff",
    "way",
    "people",
    "power",
    "end",
  ] as const) {
    const things = thingIds.filter((id) => r.own[id]).length;
    if (
      [...list.values()].some((d) => d.section === key) ||
      (key === "own" && things)
    )
      options["rich:open:" + key] =
        sections[key] +
        (key === "own" && things ? ` · ${things}` : "") +
        (key === "way" && r.way ? " · " + ways[r.way].name : "");
  }
  options["rich:close"] = "Close";
  const total = fortune(s, worth);
  return {
    title: "Filthy rich",
    text:
      (r.fell
        ? `You used to be rich. At your best you were worth ${money(r.peak)}. Now it’s ${money(Math.round(total))}. Get back over ${money(threshold)} and people will remember your name again. `
        : `You’re worth ${money(Math.round(total))}, from ${sources[r.source]}. `) +
      `Being you costs ${money(runningCost(r))} a year, on top of how you live. If you can’t find it in cash, savings or shares, things get sold for you, cheaply. ` +
      `Fame ${r.shine}, pull ${r.pull} and dirt ${r.dirt}, out of 100. Dirt comes out at 100. Hespera Strake’s grudge is ${r.grudge}.`,
    options,
  };
}
const kinds: Record<Thing, string> = {
  house: "a country house",
  island: "an island",
  yacht: "a yacht",
  plane: "a private plane",
  art: "an art collection",
  paper: "a newspaper",
};
export function section(s: Life, key: string): Choice | null {
  const r = s.rich!;
  if (!Object.hasOwn(sections, key)) return null;
  const list = [...deals(s)].filter(([, d]) => d.section === key);
  const options = Object.fromEntries(list.map(([id, d]) => [id, d.label]));
  if (key === "own")
    for (const id of thingIds)
      if (r.own[id])
        options["rich:open:" + id] =
          `${upper(thingName(s, id))} · worth ${money(r.own[id].value)}`;
  options["rich:open:" + (thingIds.includes(key as Thing) ? "own" : "home")] =
    "Back";
  const thing = r.own[key as Thing];
  const id = key as Thing;
  const dear = thingIds.filter((k) => !r.own[k] && s.cash < things[k].price);
  return {
    title: thing ? upper(thingName(s, id)) : sections[key as Section],
    text: thing
      ? `${id === "house" && did(r, "ballrooms") ? "Two ballrooms, and a lake somebody else dug." : things[id].text} Worth ${money(thing.value)}${id === "art" && !thing.known ? ", if they’re what he said they are" : ""}. Costs ${money(Math.round(thing.value * things[id].rate))} a year. ${thing.wear >= 60 ? "It’s falling apart." : thing.wear >= 30 ? "It needs work." : "It’s in good order."}`
      : {
          own: `Things cost money to buy and more to keep. You’d get back less than you gave. You have ${money(Math.max(0, s.cash))} in cash.${dear.length ? ` Out of reach for now: ${dear.map((k) => `${kinds[k]}, ${money(things[k].price)}`).join("; ")}.` : ""}`,
          staff:
            roles
              .filter((k) => r.posts[k])
              .map(
                (k) =>
                  `${staff[k].name}’s loyalty is ${r.posts[k]!.trust} out of 100.`,
              )
              .join(" ") ||
            "Nobody works for you. You open your own post. People who stay a long time and like you may still be there when the money isn’t.",
          way: `${r.way ? `You’re ${ways[r.way].name.toLowerCase()} for now. ` : ""}What sort of rich person are you? It changes every year that follows, and who turns up. You can change your mind.`,
          people: `You have more money than anybody you know, and they all know it. ${r.kids ? { spoil: "The children get whatever they ask for.", earn: "The children start at the bottom.", none: "The children get nothing." }[r.kids] : ""}`,
          power: `You have ${size(r.pull)} pull. A law needs 35.${r.fund ? ` Your foundation was set up to ${missions[r.fund.mission]}. Good done, ${r.fund.good} out of 100.` : ""}${r.town ? ` Dunmarrow’s faith in you is ${r.town.faith} out of 100.` : ""}${r.shore ? ` There’s ${money(r.shore)} somewhere warm.` : ""}`,
          end: `Now · ${wills[r.will]}. This covers what you own here. Money in the bank follows your ordinary will. The choices marked “finish” end this part of your life.`,
        }[key as "own" | "staff" | "way" | "people" | "power" | "end"].trim(),
    options,
  };
}
const upper = (text: string) => text[0].toUpperCase() + text.slice(1);
