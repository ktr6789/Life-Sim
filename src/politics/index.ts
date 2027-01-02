import { away } from "../crime/state";
import type { Choice, Life } from "../life";
import { nation, seated } from "../parliament";
import { profile } from "../publicLife";
import { city, clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { vary } from "../wording";
import { contest, contestPlan, runCampaign, watchElection } from "./elections";
import { ruleLabel } from "../rule";
import { answerPolitics } from "./events";
import { laws, lawPlan, lawYear, openLaws, passLaw, repeal } from "./laws";
import { answerStory } from "./scandal";
import {
  base,
  begin,
  cast,
  gain,
  leaveOffice,
  minister,
  newNames,
  note,
  officeTitle,
  parties,
  partyName,
  primeMinister,
  shift,
  small,
  soil,
  upper,
  type LawId,
  type Listed,
  type Party,
  type Politics,
} from "./state";

export { lawIncome } from "./laws";
export {
  leaveOffice,
  movePolitics,
  officePay,
  officeTitle,
  serving,
  validPolitics,
  type Politics,
} from "./state";
export { politicsBirthday } from "./events";

const effort = 20;
const foundingCost = 15000;
const donation = 5000;
const selection = (p: Politics) =>
  p.party === "own" || p.party === "none" ? 0 : small(p) ? 28 : 35;
const citizen = (s: Life) =>
  city(s) !== "Wellington" || s.memories.includes("city:citizen");

export const canEnter = (s: Life) =>
  s.age >= 18 && s.age < s.end && !!s.track && !away(s);
export const politicsLabel = (s: Life) => {
  const title = officeTitle(s);
  return title ? "Politics · " + title : "Politics";
};

export function politicsPlan(s: Life): Choice {
  const p = s.politics;
  const options: Record<string, string> = {};
  const can = (id: string) =>
    s.energy >= effort && !s.used.includes("pol:" + id);
  if (!p || p.party === "none") {
    if (!p?.role && can("march"))
      options["pol:do:march"] = `March for something · ${effort} energy`;
    for (const [id, x] of Object.entries(parties))
      options["pol:join:" + id] = `Join ${x.name} · ${x.stands}`;
    if (p && (p.voice >= 30 || p.role) && s.cash >= foundingCost && citizen(s))
      options["pol:found"] = `Start your own party · ${money(foundingCost)}`;
  }
  if (p) {
    if (primeMinister(s) || minister(s)) {
      if (!s.used.includes("pol:law") && openLaws(s).length)
        options["pol:laws"] = primeMinister(s)
          ? "Choose this year’s law"
          : "Bring in a bill";
    }
    if (p.party !== "none") {
      if (can("doors"))
        options["pol:do:doors"] =
          `Knock on doors for the party · ${effort} energy`;
      if (can("speech"))
        options["pol:do:speech"] =
          `Give a speech · ${effort} energy · ${speechOdds(s)}% to land it`;
      if (can("dinner"))
        options["pol:do:dinner"] =
          `Raise campaign money over dinner · ${effort} energy`;
      if (s.cash >= donation && !s.used.includes("pol:donate"))
        options["pol:do:donate"] = `Give the party ${money(donation)}`;
      if (p.role < 3 && p.party !== "own" && !s.used.includes("pol:leak"))
        options["pol:do:leak"] =
          `Leak against ${cast(s).rival} · could come out`;
    }
    if (p.role && can("surgery"))
      options["pol:do:surgery"] =
        `Meet voters at the library · ${effort} energy`;
    if (
      !p.role &&
      !p.candidate &&
      citizen(s) &&
      (p.party !== "none" || p.voice >= 30)
    ) {
      const need = selection(p);
      if (p.standing >= need) {
        const record = hidden(s);
        options["pol:stand"] =
          p.party === "none"
            ? "Stand for parliament as an independent"
            : record
              ? "Ask to be a candidate and keep your record quiet"
              : "Ask to be a candidate for parliament";
        if (record)
          options["pol:stand:open"] =
            "Ask to be a candidate and tell them about your record";
      }
    }
    if (p.role >= 2) options["rule:home"] = ruleLabel(s);
    if (p.candidate) options["pol:withdraw"] = "Pull out of the next election";
    if (p.role === 2 && p.party !== "own" && !s.used.includes("pol:strike"))
      options["pol:strike"] = `Try to bring down ${p.chief}`;
    if (primeMinister(s) && p.next - s.age > 1)
      options["pol:early"] = "Call an early election for next year";
    if (p.role === 3 && p.party !== "own")
      options["pol:quit:leader"] = "Step down as leader";
    if (p.role) options["pol:quit:seat"] = "Leave parliament";
    if (p.party !== "none" && p.role < 3)
      options["pol:quit:party"] = `Leave ${partyName(p)}`;
  }
  return {
    title: officeTitle(s) ?? "Politics",
    text: summary(s),
    options: { ...options, "pol:back": "Back to life" },
  };
}
const hidden = (s: Life) =>
  !!s.crime?.record.length && !s.politics!.seen.includes("told:past");
const speechOdds = (s: Life) => Math.min(85, 40 + Math.round(s.skill * 0.45));

function summary(s: Life) {
  const p = s.politics;
  if (!p)
    return "Someone has to run the place. You could join a party, turn up to a march or keep shouting at the news.";
  const lines: string[] = [];
  if (p.party === "none")
    lines.push(
      p.role ? "You sit as an independent." : "You don’t belong to a party.",
    );
  else
    lines.push(
      `${upper(partyName(p))} is polling at ${p.polls}% and is ${p.power === "lead" ? "in government" : p.power === "junior" ? "the junior partner in government" : "in opposition"}.`,
      p.party === "own"
        ? "It’s your party, so nobody can sack you except the voters."
        : p.standing >= 60
          ? "The party would follow you into the sea."
          : p.standing >= 34
            ? "The party thinks you’re sound."
            : p.role
              ? "The party has started forgetting to invite you to things."
              : p.standing >= selection(p)
                ? "The branch would back you for a seat."
                : "The branch doesn’t know you well enough to put you up for a seat yet.",
    );
  lines.push(
    p.voice >= 60
      ? "People like you."
      : p.voice >= 35
        ? "The public is undecided about you."
        : p.voice >= 18
          ? "Few people know who you are."
          : p.best
            ? "The public can’t stand you."
            : "Nobody knows who you are.",
  );
  if (primeMinister(s))
    lines.push(
      p.purse < 25
        ? "The country is close to broke."
        : p.purse > 60
          ? "The country’s finances are healthy."
          : "Money is tight.",
      p.services < 35
        ? "Public services are falling apart."
        : p.services > 60
          ? "Public services are working well."
          : "Public services are just about coping.",
    );
  if (p.grip) lines.push("The emergency powers are still in force.");
  if (p.role || p.candidate)
    lines.push(
      p.next <= s.age + 1
        ? "The election is next birthday."
        : `The next election is when you’re ${p.next}.`,
    );
  if (p.fund) lines.push(`Your campaign fund holds ${money(p.fund)}.`);
  if (!citizen(s)) lines.push("You need citizenship here to stand.");
  return lines.join(" ");
}

function enter(s: Life, party: Party, name?: string) {
  const p = begin(s, 8 + profile(s) * 4);
  const defecting = p.role > 0 && p.party !== "none";
  // A council record counts for something. So does an old seat won without the party.
  const served = s.memories.includes("civic:won");
  p.party = party;
  p.roots = 0;
  delete p.name;
  if (name) p.name = name;
  p.power = "none";
  if (party !== "own" && party !== "none")
    p.power =
      yearRoll(s, "pol:incumbent") < (!small(p) ? 0.5 : 0.1)
        ? !small(p)
          ? "lead"
          : "junior"
        : "none";
  p.polls = clamp(base(p) + Math.round(yearRoll(s, "pol:start") * 6 - 3));
  p.standing = clamp(20 + (served ? 14 : 0) + (defecting ? 5 : 0));
  delete p.left;
  delete p.vacant;
  if (!p.role && seated(s) && s.parliament) {
    p.role = 1;
    p.best = Math.max(p.best, 1);
    p.next = s.parliament.age + 3;
    p.standing = clamp(p.standing + 10);
    s.parliament.resigned = true;
  }
  return p;
}

export function politicsAction(s: Life, id: string): boolean {
  if (id === "pol:back") return true;
  const [, verb, arg = "", extra = ""] = id.split(":");
  if (verb === "ev") return answerPolitics(s, arg, extra);
  if (verb === "run") return runCampaign(s, arg);
  if (verb === "news") return answerStory(s, arg);
  if (verb === "lead") return contest(s, arg);
  if (!canEnter(s)) return false;
  if (verb === "menu") {
    s.choice = politicsPlan(s);
    return true;
  }
  if (verb === "law") return passLaw(s, arg as LawId);
  if (verb === "name") return found(s, Number(arg));
  if (!Object.hasOwn(politicsPlan(s).options, id)) return false;
  const p = s.politics;
  if (verb === "do") return work(s, arg);
  if (verb === "join") {
    enter(s, arg as Listed);
    note(
      s,
      `You joined ${parties[arg as Listed].name}. The branch meets above a pub on Wednesdays. There were six people there, and three of them are married to each other.` +
        (s.politics!.role ? " You kept your seat." : ""),
    );
    return true;
  }
  if (!p) return false;
  switch (verb) {
    case "laws":
      s.choice = lawPlan(s);
      return true;
    case "found":
      s.choice = {
        title: "A name for it",
        text: `It costs ${money(foundingCost)} to register, print and rent a room. New parties usually fail. You’d lead it from the first day.`,
        options: {
          ...Object.fromEntries(
            newNames.map((n, i) => ["pol:name:" + i, upper(n)]),
          ),
          "pol:menu": "Not yet",
        },
      };
      return true;
    case "stand":
      p.candidate = true;
      if (arg === "open") {
        p.seen.push("told:past");
        shift(p, { standing: -8, voice: -3 });
        note(
          s,
          "You told the panel about your conviction before they could ask. It went quiet. Then one of them asked what prison food was like, and it was all right after that.",
        );
      } else
        note(
          s,
          p.party === "none"
            ? "You put your name down for the next election. The form asks for your party. You wrote “no thanks”."
            : p.results.length
              ? vary(s, [
                  `The panel asked if you were sure. You’re the candidate for ${city(s)} again.`,
                  `Nobody else put their name down. You’re the candidate for ${city(s)}. They’ve still got the posters.`,
                  `You’re the candidate for ${city(s)} once more. The branch has started calling it your seat, kindly.`,
                ])
              : `The panel asked you eleven questions and nodded at nine. You’re the candidate for ${city(s)}.`,
        );
      return true;
    case "withdraw":
      delete p.candidate;
      shift(p, { standing: -8 });
      note(
        s,
        "You pulled out. Somebody has four thousand leaflets with your face on.",
      );
      return true;
    case "strike":
      s.choice = contestPlan(s, true);
      return true;
    case "early":
      p.next = s.age + 1;
      note(
        s,
        "You called an early election from a lectern in the rain. Your umbrella blew into the band.",
      );
      return true;
    case "quit":
      return quit(s, p, arg);
  }
  return false;
}
function found(s: Life, index: number) {
  const p = s.politics;
  const name = newNames[index];
  if (!p || p.party !== "none" || !name || s.cash < foundingCost) return false;
  s.cash -= foundingCost;
  const { voice } = p;
  const next = enter(s, "own", name);
  next.standing = 60;
  next.polls = clamp(3 + Math.round(voice / 14));
  if (next.role) {
    next.role = 3;
    next.best = Math.max(3, next.best);
  }
  note(
    s,
    `You founded ${name}. ${s.people.friend.name} is treasurer because they own a calculator.`,
  );
  return true;
}
function quit(s: Life, p: Politics, what: string) {
  if (what === "leader") {
    p.chief = cast(s).rival;
    p.role = 1;
    delete p.since;
    p.grip = 0;
    shift(p, { voice: 4 });
    note(
      s,
      "You stepped down on a Tuesday, because nothing ever happens on a Tuesday. By Wednesday your picture had been moved.",
    );
  } else if (what === "seat") {
    leaveOffice(s);
    p.left = s.age;
    note(
      s,
      "You left parliament. They let you keep the pass, but it doesn’t open anything.",
    );
  } else {
    const old = partyName(p);
    delete p.candidate;
    delete p.vacant;
    if (p.role) {
      p.role = 1;
      delete p.brief;
      shift(p, { voice: -4 });
    }
    p.party = "none";
    delete p.name;
    p.power = "none";
    p.polls = 2;
    note(
      s,
      `You left ${old}. They took you off the mailing list in under a minute.`,
    );
  }
  return true;
}

const lines: Record<string, string[]> = {
  doors: [
    "You knocked on two hundred doors. One person asked you in for soup. One asked you to look at their boiler.",
    "You knocked on doors through a heatwave. A man told you he’d never voted, then talked for forty minutes about every government since he was born.",
    "A dog took your leaflets and seemed to agree with them.",
    "You did the tower block from the top down. By the ninth floor you’d stopped saying your name.",
    "You knocked on a door and your old teacher answered. She corrected the leaflet and promised you her vote.",
    "A woman in slippers took you out to see the pothole. Four more front doors opened. You held an impromptu meeting in the road.",
    "The first house wanted the bus stop moved. The second house was where they wanted it moved to.",
    "You spent the afternoon getting buzzed into blocks of flats and looking for the way out.",
    "You knocked just as dinner was going on the table. Three streets later you could still smell the garlic.",
    "You met a voter who kept every leaflet. They went inside for the one you’d rather they hadn’t kept.",
    "A child took your clipboard and made a very good case for a second swing.",
    "Somebody had written NO POLITICIANS on a piece of cardboard. Underneath, in smaller letters, was a question about the bins.",
  ],
  good: [
    "You gave the speech without notes. Halfway through, the room stopped rustling.",
    "You told them about the year your family couldn’t pay the electricity bill. You hadn’t planned to.",
    "Somebody heckled you and you made them laugh. Three newspapers printed the joke. One printed the policy.",
    "You spoke for six minutes. People had set aside twenty, and loved you for it.",
  ],
  bad: [
    "You said the wrong town. You said it four times. There’s a song of it now.",
    "The microphone died, came back for your worst sentence and died again.",
    "You lost your place and read the same page twice. Nobody noticed, which was worse.",
    "You tried a joke about farmers. It was a room of farmers.",
  ],
  dinner: [
    "The chicken was cold and the donors weren’t.",
    "You sat next to a man who makes gates. By dessert you knew about gates.",
    "You auctioned a tour of parliament and a signed umbrella. The umbrella went for more.",
  ],
  surgery: [
    "You sat in the library every other Saturday. You got a ramp built, a debt cancelled and a cat returned.",
    "A woman came every week about a bus stop. You moved the bus stop. She came to say it was too close now.",
    "Someone cried at your table about a letter from the council. You rang the council and used your parliament voice.",
    "Two neighbours brought you a dispute over a hedge. You’ve now met the hedge.",
  ],
  leak: [
    "You told a reporter what RIVAL says about pensioners when the microphones are off. You didn’t give your name.",
    "RIVAL’s holiday photos reached the papers the week they spoke about sacrifice. You bought every edition.",
  ],
};
function work(s: Life, id: string): boolean {
  const p = begin(s, 8 + profile(s) * 4);
  const { rival } = cast(s);
  s.used.push("pol:" + id);
  if (id !== "donate" && id !== "leak") s.energy -= effort;
  const line = (key: string) =>
    vary(
      s,
      lines[key].map((text) => text.replace("RIVAL", rival)),
    );
  switch (id) {
    case "march":
      gain(p, "voice", 8);
      if (yearRoll(s, "pol:march") < 0.12) {
        s.mood = clamp(s.mood - 4);
        note(
          s,
          "You marched, sat down in a road and spent four hours in a police cell with a retired dentist. They let you both go with a warning.",
        );
      } else {
        s.mood = clamp(s.mood + 4);
        note(
          s,
          "You marched across the bridge with nine thousand people and a tuba. You were on the news for two seconds, eating.",
        );
      }
      return true;
    case "doors":
      gain(p, "standing", 11);
      note(s, line("doors"));
      return true;
    case "speech":
      if (yearRoll(s, "pol:speech") * 100 < speechOdds(s)) {
        gain(p, "voice", 10);
        gain(p, "standing", 4);
        note(s, line("good"));
      } else {
        shift(p, { voice: -4, standing: -2 });
        s.mood = clamp(s.mood - 3);
        note(s, line("bad"));
      }
      return true;
    case "dinner": {
      const raised = 4000 + p.voice * 100 + p.role * 3000;
      p.fund += raised;
      gain(p, "standing", 3);
      note(
        s,
        `You raised ${money(raised)} for your campaign. ${line("dinner")}`,
      );
      return true;
    }
    case "donate":
      s.cash -= donation;
      gain(p, "standing", 8);
      note(
        s,
        `You gave the party ${money(donation)}. ` +
          vary(
            s,
            [
              "The chair said your name twice in one meeting.",
              "You’ve been moved up a table at the supper.",
              "There’s a plaque on the photocopier. It’s got your name on it, and a paper jam.",
              "Somebody you’d never met thanked you for all that you’d done, and you both waited to hear what.",
              "The treasurer held on to your hand for slightly too long.",
              "They named a biscuit break after you.",
              "The chair remembered your birthday, five months out.",
            ],
            0,
          ),
      );
      return true;
    case "leak":
      soil(s, "leak");
      gain(p, "standing", 14);
      note(s, line("leak"));
      return true;
    case "surgery":
      gain(p, "voice", 8);
      note(s, line("surgery"));
      return true;
  }
  return false;
}

export function politicsYear(s: Life) {
  const p = s.politics;
  if (!p || s.age >= s.end) return;
  if (away(s)) delete p.candidate;
  lawYear(s);
  const swing = (tag: string, by: number) =>
    (yearRoll(s, "pol:" + tag) * 2 - 1) * by;
  if (p.party !== "none")
    shift(p, {
      polls:
        (base(p) - p.polls) * 0.18 +
        swing("polls", 3.5) -
        (p.power === "lead" ? 1.2 : 0) +
        (p.role === 3 ? (p.voice - 42) / 14 : 0),
    });
  shift(p, {
    standing: p.role === 3 ? -5 : p.role ? -3 : -2,
    voice: primeMinister(s)
      ? -7 + (p.services - 50) / 10 + (p.purse - 45) / 20 + swing("voice", 4)
      : p.voice > 25
        ? -3
        : 0,
  });
  if (p.power === "lead" || p.role)
    shift(p, { purse: 3 + swing("purse", 5), services: -2 });
  if (p.role >= 2) {
    // High office eats the year. The people at home feel it before you do.
    const load = primeMinister(s) ? 35 : 20;
    s.energy = Math.max(20, s.energy - load);
    if (s.dating) s.people.peer.closeness = clamp(s.people.peer.closeness - 3);
  }
  if (primeMinister(s)) p.years++;
  if (s.age >= p.next && !p.role && !p.candidate) {
    if (p.left === undefined && p.party !== "none" && !away(s))
      watchElection(s);
    else {
      p.next = s.age + 3;
      if (p.laws.length) repeal(s, 0.08);
    }
  }
}

export function politicsStories(s: Life) {
  const p = s.politics;
  if (!p) return [];
  const lines: string[] = [];
  if (p.best === 4)
    lines.push(
      p.years
        ? `You were prime minister of ${p.nation} for ${p.years} ${p.years === 1 ? "year" : "years"}.`
        : `You were prime minister of ${p.nation}, briefly.`,
    );
  else if (p.best === 3) lines.push("You led a party but never the country.");
  else if (p.best === 2)
    lines.push("You reached the front bench in parliament.");
  else if (p.best === 1) lines.push("You sat in parliament.");
  else if (p.results.length)
    lines.push("You stood for parliament and never won a seat.");
  if (p.party === "own") lines.push(`You founded ${p.name}.`);
  const kept = p.laws.filter(
    (l) => !l.gone && l.id !== "tuition" && l.id !== "pension",
  );
  if (kept.length)
    lines.push(
      `Still in force because of you: ${kept.map((l) => laws[l.id].name).join(", ")}.`,
    );
  const gone = p.laws.filter((l) => l.gone);
  if (gone.length)
    lines.push(
      `Undone by those who came after: ${gone.map((l) => laws[l.id].name).join(", ")}.`,
    );
  const seen = (k: string) => p.seen.includes(k);
  if (seen("war:won") || seen("war:lost") || seen("war:on"))
    lines.push(
      seen("war:won")
        ? "You sent soldiers to the Halden Strait and the war was won."
        : seen("war:lost")
          ? "You sent soldiers to the Halden Strait and brought home fewer."
          : "You sent soldiers to the Halden Strait.",
    );
  if (seen("war:aid"))
    lines.push("You opened the ports to families from the Halden Strait.");
  if (seen("toppled"))
    lines.push(
      "You took powers nobody had given you, and a crowd took them back.",
    );
  else if (p.grip >= 2)
    lines.push(
      "You ruled without fair elections. Nobody could say so in print.",
    );
  if (p.best === 4)
    lines.push(
      p.voice >= 50
        ? "People still name children after you."
        : p.voice >= 25
          ? "Historians argue about you, politely."
          : "Your name is used to frighten new candidates.",
    );
  return lines;
}
// A child who plays on inherits a name that opens doors, whether they like it or not.
export function inheritName(parent: Life, child: Life) {
  const p = parent.politics;
  if (!p || p.best < 3 || nation(city(child)) !== p.nation) return;
  begin(child, clamp(Math.round(p.voice / 2) + 10));
}
