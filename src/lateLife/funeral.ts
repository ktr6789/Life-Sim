import { chefNotice } from "../chef/state";
import { oddNotice } from "../odd/state";
import type { Life } from "../life";
import { reputation } from "../youth/state";
import { pastimeFacts } from "./pastimes";
import { careerPath } from "../careers";
import { away, cast as crimeCast, offences, onRun } from "../crime/state";
import { beneficiaryId } from "../laterLife";
import { homeYears } from "../homeLife/state";
import { heartFacts, heartMourners } from "../loveLife/story";
import { beliefFacts, beliefMourners, beliefRites } from "../belief/story";
import { mateFacts, mateMourners, mateRites } from "../friends/story";
import { studentFacts } from "../student/story";
import { conFacts } from "../mask/story";
import { landFacts } from "../land/story";
import { summerObituary } from "../summers/story";
import { crossNotice } from "../cross/state";
import { seaNotice } from "../sea/story";
import { haulNotice } from "../haul/story";
import { teachNotice } from "../teach/story";
import { pressNotice } from "../press/story";
import { eyeNotice } from "../eye/story";
import { marketNotice } from "../market/story";
import { spyNotice } from "../spy/state";
import { questNotice } from "../quest/story";
import { goodNotice } from "../good/state";
import { richNotice } from "../rich/story";
import { nightNotice } from "../nights/story";
import { labNotice } from "../lab/state";
import { tvNotice, tvTrade } from "../tv/state";
import { ruleNotice } from "../rule/story";
import { fashionNotice } from "../fashion/state";
import { medicNotice, medicTrade } from "../medic/state";
import { orbitNotice, orbitTrade } from "../orbit/story";
import { coParent } from "../relationships/connections";
import { grandchildren } from "../relationships/grandchildren";
import { children } from "../relationships/parenting";
import { raisingFacts, rites } from "../raising/story";
import { pawsFacts } from "../paws/story";
import {
  history as abroadStories,
  location as abroadLocation,
} from "../abroad/state";
import { married } from "../relationships/romance";
import { city } from "../relationships/shared";
import { asRole, branches, isBranch, rankName } from "../service/state";
import { roofNotice } from "../roof/story";
import { workMourners, workNotice } from "../working/story";
import { wordsFor } from "./ending";
import {
  cast,
  did,
  favourite,
  grown,
  nemesis,
  note,
  placePhrase,
  warmth,
  type Late,
  type Way,
} from "./state";

const and = (list: string[]) =>
  list.length < 2
    ? (list[0] ?? "")
    : list.slice(0, -1).join(", ") + " and " + list.at(-1);
const years = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;
const top = (l: Late) =>
  (Object.entries(l.ways) as [Way, number][]).sort((a, b) => b[1] - a[1])[0];

// Wills that the ordinary list can’t describe. Laterlife.ts treats these like any other name.
export function lateHeirs(s: Life): Record<string, string> {
  const l = s.late;
  if (!l) return {};
  const names: Record<string, string> = {
    "will:late:cats": "the cat sanctuary",
    "will:late:tin": "whoever finds the map",
  };
  const kids = grown(s);
  if (kids.length > 1) {
    names["will:late:split"] = "your children in equal shares";
    names["will:late:contest"] =
      s.age >= s.end
        ? favourite(s).name + ", who’d been kindest at the end"
        : "whichever child is kindest at the end";
  }
  const carer = did(s, "carer")?.name;
  if (carer) names["will:late:carer"] = carer;
  return names;
}
// What a child receives when the will isn’t in their name alone.
export function lateShare(s: Life, bequest: string | undefined, id: string) {
  const cash = Math.max(0, s.cash);
  if (bequest === "will:late:split" && grown(s).length > 1)
    return grown(s).some((c) => c.id === id)
      ? Math.floor(cash / grown(s).length)
      : 0;
  if (bequest === "will:late:contest" && grown(s).length > 1)
    return favourite(s).id === id ? cash : 0;
  return 0;
}

export function lateDeath(s: Life) {
  const l = s.late;
  if (!l || (!l.place && !l.wishes.where && !l.wishes.words)) return null;
  const where = {
    home: l.place
      ? "in your own bed " + placePhrase(s)
      : "at home, with the window open",
    sea: "in a room by the sea, a little after the tide turned",
    ward: "in hospital, with the machines doing exactly what they should",
    crowd: "in a room full of people, halfway through somebody else’s song",
    none: "in " + (abroadLocation(s) ?? city(s)),
  }[l.wishes.where ?? (l.place ? "home" : "none")];
  const said = l.wishes.words && wordsFor(s, l.wishes.words);
  return (
    `You died at ${s.age} ${where}.` +
    (said
      ? ` Your last words were “${said}”`
      : l.wishes.words === "none"
        ? " You didn’t say a word. You smiled, and they’re still arguing about it."
        : "")
  );
}

// Everyone who’d come, from the life as it was lived.
export function mourners(s: Life) {
  const l = s.late!;
  if (l.wishes.send === "secret") return 0;
  const kids = grown(s).filter((c) => warmth(s, c.id) >= 30).length;
  const long = (s.service?.past ?? []).some((p) => p.to - p.from >= 10);
  const alone = l.ways.recluse ?? 0;
  const n =
    3 +
    kids * 2 +
    grandchildren(s).length +
    (s.dating ? 1 : 0) +
    Math.round(s.people.friend.closeness / 25) +
    mateMourners(s) +
    (long ? 40 : 0) +
    [0, 12, 25, 60, 240][s.politics?.best ?? 0] +
    (s.crime?.seen.includes("boss") ? 35 : 0) +
    (s.empire ? 12 : 0) +
    beliefMourners(s) +
    Math.round((s.homeLife?.standing ?? 0) / 5) +
    Math.round((l.place?.standing ?? 0) / 6) +
    2 * (l.ways.head ?? 0) +
    2 * (l.ways.rebel ?? 0) +
    (l.ways.menace ?? 0) +
    (did(s, "saved library") ? 30 : 0) +
    (did(s, "comic") ? 15 : 0) +
    workMourners(s) -
    2 * l.deeds.filter((d) => d.key === "lost").length -
    3 * alone;
  return Math.max(0, Math.round(n * (l.wishes.send === "party" ? 1.4 : 1)));
}
export function funeral(s: Life) {
  const l = s.late;
  // Prison buries its own, and nobody comes to a false name.
  if (!l || away(s)) return;
  const n = mourners(s);
  const kids = grown(s);
  const best = kids.length ? favourite(s) : undefined;
  const cold = kids.filter((c) => warmth(s, c.id) < 30);
  const c = cast(s);
  const lines: string[] = [];
  const send = l.wishes.send ?? "plain";
  if (send === "secret")
    lines.push(
      "There was no funeral. You’d arranged that. A van came on a Tuesday, and by the time people heard, there was nothing to bring a sandwich to.",
    );
  else
    lines.push(
      {
        plain: "It was a plain service in a room with stacking chairs.",
        party:
          "It was in a function room, there was a band, and black was banned.",
        grand:
          "There were six black horses and a brass band. One of the horses did what horses do, and people said it was the most honest moment of the day.",
        sea: n
          ? "They took you out on the ferry. The wind changed at the wrong moment, and most of you ended up on the purser."
          : "They took you out on the ferry. The purser took off his cap, and then the wind took it.",
      }[send],
      n === 0
        ? "Nobody came. The celebrant read it all out anyway, to the chairs, and did it properly."
        : n < 6
          ? n === 1
            ? "One person came. It was raining, and there were biscuits."
            : `${n} people came, and one of those was sheltering from the rain.`
          : n < 25
            ? `${n} people came. Two were only checking.`
            : n < 90
              ? `${n} people came, and they ran out of egg.`
              : `${n} people came. There were barriers.`,
    );
  if (s.dating && send !== "secret")
    lines.push(
      s.lovers?.affair
        ? `${s.people.peer.name} sat at the front. ${s.lovers.affair.name} sat at the back, crying too much for a friend. ${s.people.peer.name} turned round once.`
        : `${s.people.peer.name} wore your coat.`,
    );
  const rows = heartMourners(s);
  if (rows && send !== "secret" && n >= 6) lines.push(rows);
  if (send !== "secret" && n) lines.push(...beliefRites(s));
  if (send !== "secret" && n > 0) lines.push(...mateRites(s));
  if (best && warmth(s, best.id) >= 30 && send !== "secret")
    lines.push(
      warmth(s, best.id) >= 65
        ? `${best.name} got through the first page and handed the second to the person next to them.`
        : `${best.name} said you were “a character”, and let that do a lot of work.`,
    );
  if (send !== "secret")
    for (const k of kids) lines.push(...[rites(s, k.id) ?? []].flat());
  if (cold.length)
    lines.push(
      `${and(cold.map((k) => k.name))} didn’t come. ${cold.length > 1 ? "Each of them" : cold[0].name} drove past, twice.`,
    );
  if (did(s, "found:kept") && send !== "secret")
    lines.push(`${did(s, "found:kept")!.name} played the organ.`);
  if (l.place?.standing && l.place.standing >= 60 && send !== "secret")
    lines.push(
      `The whole second floor of ${c.home} came in a minibus. The keys had been counted.`,
    );
  if (did(s, "grudge:kept"))
    lines.push(`${nemesis(s).name} sent a card. It said, “Finally.”`);
  // Letters do what you’d hoped, or don’t.
  for (const d of l.letters) lines.push(opened(s, d.key, d.name));
  lines.push(...reading(s));
  note(s, lines.join(" "));
  note(s, obituary(s));
}
function opened(s: Life, key: string, name = "") {
  switch (key) {
    case "affair":
      return s.dating
        ? `${name} read your letter about the affair in the car, folded it up and asked for the music to be turned off.`
        : "Your letter about the affair went to an address where nobody remembered either of you.";
    case "crime":
      return "A detective opened your letter, read it twice and shouted for somebody to bring up four boxes from the basement.";
    case "service":
      return "The inquiry opened your letter. It took them a year. They changed a sentence on a plaque.";
    case "politics":
      return "Your letter to the papers ran over three days. They’ve renamed the swimming pool.";
    case "baby":
      return "Your letter about the baby was read out at the kitchen table, and then somebody went to look for an address.";
    case "job":
      return "Your letter explained where the money came from. Nobody believed it until they found the trolley.";
    case "friend":
      return `${name} keeps your letter in the car, for red lights.`;
    case "enemy":
      return `${name} got your letter. It was eleven pages, with footnotes.`;
    default:
      return `${name} hasn’t opened your letter. It’s on the shelf by the door. ${name} says good morning to it.`;
  }
}
function reading(s: Life) {
  const id = beneficiaryId(s);
  const lines: string[] = [];
  const cash = Math.max(0, s.cash);
  if (id === "will:late:cats" && cash)
    lines.push(
      `The cat sanctuary got the lot. It’s building a wing.${s.late?.wishes.send === "secret" ? "" : " There was a scuffle in the car park, and somebody hit somebody with a wreath."}`,
    );
  else if (id === "will:late:tin" && cash)
    lines.push(
      "You’d left a map. They dug up the garden, then next door’s garden. It took them until August, and it was the most time they’d ever spent together.",
    );
  else if (id === "will:late:contest" && grown(s).length > 1 && cash)
    lines.push(
      `The solicitor read out that ${favourite(s).name} had been kindest. ${favourite(s).name} said, “I didn’t know it was marked.”`,
    );
  else if (id === "will:late:split" && grown(s).length > 1 && cash)
    lines.push(
      "It was equal shares, to the cent. They argued about the clock.",
    );
  else if (id === "will:late:carer" && cash)
    lines.push(
      did(s, "caught carer")
        ? "Everything went to the carer you’d sacked. You’d never changed it back. The bank rang twice to check."
        : `Everything went to ${did(s, "carer")!.name}, who’d gone back to work that morning and had to be fetched from somebody else’s kitchen.`,
    );
  else if (id === "will:child" || id === "will:second") {
    const cut = grown(s).find((c) => "will:" + c.id !== id);
    if (cut && did(s, "cut off"))
      lines.push(
        `${cut.name} was left the gravy boat. ${cut.name} has it on the mantelpiece, facing the wall.`,
      );
  }
  return lines;
}

// Written only from what this life did.
export function obituary(s: Life) {
  const l = s.late!;
  const lines: string[] = [];
  if (l.wishes.notice === "lies") lines.push(...tallTales(s));
  else {
    const all = facts(s);
    if (s.youth?.length) all.push("At school, " + reputation(s) + ".");
    lines.push(...(l.wishes.notice === "short" ? all.slice(0, 1) : all));
  }
  const intro =
    l.wishes.notice === "lies"
      ? "The paper printed the notice you’d written yourself. "
      : l.wishes.notice === "short"
        ? "The paper charged by the word, and you’d told them so. "
        : "The paper ran an obituary. ";
  return `${intro}“${s.name}, who has died aged ${s.age}, ${lines.join(" ")} ${survivors(s)}”`;
}
function working(s: Life) {
  const h = homeYears(s);
  if (h >= 10)
    return `ran a home for ${years(h)} and would like it called work`;
  const past = [...(s.pastJobs ?? []), { track: s.track, rank: s.rank }]
    .filter((j) => !isBranch(j.track) && j.track !== "security")
    .sort((a, b) => b.rank - a.rank)[0];
  if (!past || s.homeLife?.never) return "never had a job and never missed one";
  const role = careerPath({
    ...s,
    pastJobs: [],
    track: past.track,
    rank: past.rank,
  }).at(-1);
  return role ? `worked as ${asRole(role)}` : "kept busy";
}
function facts(s: Life) {
  const lines: string[] = [];
  const p = s.politics;
  const stint = [...(s.service?.past ?? [])].sort(
    (a, b) => b.to - b.from - (a.to - a.from),
  )[0];
  const c = s.crime;
  const prison = c?.record.filter((r) => r.years) ?? [];
  const lead =
    p?.best === 4
      ? `was prime minister of ${p.nation}${p.years ? ` for ${years(p.years)}` : ", briefly"}, and never quite stopped`
      : prison.some((r) => r.kind === "racket" || r.kind === "killing")
        ? `ran ${crimeCast(s).crew} and went to prison for it`
        : stint && stint.to - stint.from >= 5
          ? `served in ${branches[stint.branch].name} for ${years(stint.to - stint.from)} and left as ${asRole(rankName(stint.branch, stint.rank))}`
          : (orbitTrade(s) ?? medicTrade(s) ?? tvTrade(s) ?? working(s));
  lines.push(lead + ".");
  const job = workNotice(s);
  if (job) lines.push(job);
  const roof = roofNotice(s);
  if (roof) lines.push(roof);
  const sea = seaNotice(s);
  if (sea) lines.push(sea);
  const haul = haulNotice(s);
  if (haul) lines.push(haul);
  const teacher = teachNotice(s);
  if (teacher) lines.push(teacher);
  const press = pressNotice(s);
  if (press) lines.push(press);
  const eye = eyeNotice(s);
  if (eye) lines.push(eye);
  const market = marketNotice(s);
  if (market) lines.push(market);
  const spy = spyNotice(s);
  if (spy) lines.push(spy);
  const quest = questNotice(s);
  if (quest) lines.push(quest);
  const good = goodNotice(s);
  if (good) lines.push(good);
  const crossed = crossNotice(s);
  if (crossed) lines.push(crossed);
  const rich = richNotice(s);
  if (rich) lines.push(rich);
  const nights = nightNotice(s);
  if (nights) lines.push(nights);
  const chef = chefNotice(s);
  const odd = oddNotice(s);
  if (chef) lines.push(chef);
  if (odd) lines.push(odd);
  const lab = labNotice(s);
  if (lab) lines.push(lab);
  const rule = ruleNotice(s);
  if (rule) lines.push(rule);
  const fashion = fashionNotice(s);
  if (fashion) lines.push(fashion);
  const medic = medicNotice(s);
  if (medic) lines.push(medic);
  const tv = tvNotice(s);
  if (tv) lines.push(tv);
  const orbit = orbitNotice(s);
  if (orbit) lines.push(orbit);
  if (p?.best && p.best < 4)
    lines.push(
      p.best === 3
        ? "Led a party, but never the country."
        : "Sat in parliament.",
    );
  if (p && p.grip >= 2) lines.push("There was a statue. There isn’t now.");
  if (s.empire?.history.length)
    lines.push(
      s.empire.history.some((h) => h.includes("bankruptcy"))
        ? "Started a company and lost it, in front of everybody."
        : "Built a company out of nothing much.",
    );
  if (prison.length && !lead.includes("prison"))
    lines.push(
      `Served ${prison.length === 1 ? "a sentence" : prison.length + " sentences"} for ${offences[prison[0].kind].charge}.`,
    );
  else if (did(s, "told:crime"))
    lines.push("Confessed late, to rather more than anybody had asked about.");
  if (c?.runs?.length)
    lines.push(`Was for a time also known as ${c.runs[0].name}.`);
  const drift = (key: string) => s.memories.includes("drift:" + key);
  if (drift("street")) lines.push("Slept rough, and said so.");
  else if (drift("road")) lines.push("Spent years on the road.");
  else if (drift("hill")) lines.push("Lived in a commune with a long table.");
  else if (drift("land")) lines.push("Lived off the grid, near enough.");
  const b = s.birthright;
  if (b)
    lines.push(
      {
        old: "Was born into Grebe Hall and its roof.",
        royal:
          b.status === "crown"
            ? "Was sovereign of Orra. The ferries sailed at half mast."
            : "Was once in line for the throne of Orra.",
        hard: "Grew up above a tyre shop, owing money.",
        famous: "Sneezed on the evening news at an early age.",
      }[b.kind],
    );
  lines.push(...raisingFacts(s));
  lines.push(...pawsFacts(s));
  lines.push(...abroadStories(s, true));
  lines.push(...heartFacts(s), ...beliefFacts(s));
  lines.push(...mateFacts(s));
  lines.push(...studentFacts(s));
  lines.push(...conFacts(s));
  lines.push(
    ...landFacts(
      s,
      familyNotice(s).far.map((c) => c.name),
    ),
  );
  lines.push(...pastimeFacts(s));
  const place = summerObituary(s);
  if (place) lines.push(place);
  const l = s.late!;
  const late: [string, string][] = [
    ["job:caught", "Was arrested in old age beside a pork pie."],
    ["saved library", "Saved a library, and still owed it a book."],
    ["minibus", "Stole a minibus and took five friends to the sea."],
    ["custard won", "Won the custard dispute."],
    ["horse won", "Once kissed a racehorse, for good reason."],
    ["comic", "Took up comedy when most people take up bowls."],
    ["vanished", "Left without saying where, and sent a postcard."],
    ["lion tamer", "Claimed to have tamed lions. This couldn’t be confirmed."],
    ["late love", `Fell in love again at ${did(s, "late love")?.age}.`],
    ["care love", "Caused a policy to be written."],
    ["night drives", "Was known to the local foxes."],
  ];
  lines.push(
    ...late
      .filter(([key]) => did(s, key))
      .slice(0, 3)
      .map(([, text]) => text),
  );
  const way = top(l);
  if (way && way[1] >= 3)
    lines.push(
      {
        menace: "Will be missed by some of the street.",
        romantic: "Never learned, and was glad.",
        miser: "Died with every light off.",
        rebel: "Leaves eleven complaints outstanding.",
        recluse: "Asked not to be written about.",
        head: "Was in charge.",
        rover: "Was last seen at a bus stop, looking pleased.",
      }[way[0]],
    );
  if (did(s, "told:affair"))
    lines.push("Was married to the truth only towards the end.");
  return lines;
}
function tallTales(s: Life) {
  const lines = [
    "was a concert pianist, a champion swimmer and a loyal friend to three popes.",
  ];
  if (s.crime?.record.length)
    lines.push("Travelled extensively, at the government’s expense.");
  if (s.exes?.length || s.dating) lines.push("Was adored.");
  if (s.politics?.best) lines.push("Never lost an election that counted.");
  if (s.dropout || s.memories.some((k) => k.startsWith("drift:")))
    lines.push("Kept several homes, none of them locked.");
  lines.push(
    `Is not, whatever anybody tells you, the person who hit the ${did(s, "crash") ? "bakery" : "letterbox"}.`,
  );
  return lines;
}
function familyNotice(s: Life) {
  const kids = children(s).filter((c) => c.age >= 0);
  const near = kids.filter((c) => c.age < 18 || warmth(s, c.id) >= 30);
  const far = kids.filter((c) => !near.includes(c));
  return { near, far };
}
function survivors(s: Life) {
  const { near, far } = familyNotice(s);
  const names = [
    ...(s.dating ? [s.people.peer.name] : []),
    ...near.map((c) => c.name),
    ...grandchildren(s).map((g) => g.name),
  ];
  return (
    (names.length
      ? `Survived by ${and(names)}.`
      : `Survived by ${s.people.friend.name}, who has the good stories.`) +
    (far.length
      ? ` ${and(far.map((c) => c.name))} asked not to be mentioned.`
      : "")
  );
}

export const lateWidowed = (s: Life) =>
  did(s, "widowed")?.name === coParent(s).name;

const deedLines: Record<string, (name: string) => string> = {
  "late love": (n) =>
    `You fell in love with ${n} when you’d thought you were done.`,
  "care love": (n) => `You and ${n} broke a care home’s rules about slippers.`,
  "late affair": (n) =>
    `You started an affair with ${n} at an age when people were offering you seats.`,
  vanished: () => "You got on a coach one day and didn’t come back.",
  bolted: () => "You once ran away for a week and overdid it by a day.",
  "job:won": () => "You pulled off a robbery with a bus pass in your pocket.",
  "job:caught": () =>
    "You were arrested with two other pensioners and a van that wouldn’t start.",
  "job:lost": () =>
    "You planned a crime for ages and got sandwiches out of it.",
  "found:kept": (n) =>
    `${n}, the child you’d placed with another family, found you and stayed.`,
  refused: (n) =>
    `${n} wrote to you once. You kept the letter and didn’t answer.`,
  denied: (n) => `You told your family that ${n} was the man about the piano.`,
  "grudge:said": (n) => `You finally told ${n} what you thought.`,
  "grudge:shoe": (n) => `You settled things with ${n} by kicking a shoe.`,
  "grudge:forgave": (n) => `You ended up having lunch with ${n} every week.`,
  "grudge:outlived": (n) => `You outlived ${n} on purpose.`,
  scammed: () => "A nice young man from the bank wasn’t.",
  comic: () => "You stood up in a pub and made strangers laugh.",
  toured: () => "You toured eleven towns with a magician.",
  "saved library": () => "The Sandgate library is still open because of you.",
  "horse won": () => "You owned part of a horse that won.",
  "blew it": () => "You spent the inheritance yourself.",
  "gave away": () => "You gave half your money to strangers.",
  early: (n) => `You gave ${n} their inheritance while you could watch.`,
  "cut off": (n) => `You cut ${n} out of your will over dinner.`,
  dangled: () => "You kept them all guessing about the will.",
  guarded: (n) => `${n} was put in charge of your money.`,
  freed: () => "You took your own money back from a tribunal.",
  "won tribunal": () =>
    "A tribunal found you to be of sound mind and difficult.",
  keys: () => "You gave up driving.",
  crash: () => "You drove into a bakery.",
  "moved in": (n) => `You moved into ${n}’s back room.`,
  "hid grandchild": (n) =>
    `You hid ${n} for eight days and never regretted it.`,
  scissors: (n) => `You and ${n} made it up over a pair of scissors.`,
  "caught carer": (n) => `${n} looked after you and robbed you.`,
  "wronged carer": (n) => `You sacked ${n} for something you’d done yourself.`,
  "trusted carer": (n) => `You trusted ${n}, and you were right to.`,
  care: (n) => `You ended up at ${n}, and it never quite recovered.`,
  "custard won": () => "You led thirty-one people in a pudding strike and won.",
  chair: () => "You were elected chair of the residents’ committee.",
  minibus: () => "You stole a minibus and drove it to the sea.",
  escaped: () => "You escaped from a care home.",
  "lion tamer": () => "One town still thinks you tamed lions.",
  diagnosed: () => "You were told your memory was going, and made plans.",
  "place set": (n) => `You kept a place set for ${n}.`,
  wandered: () =>
    "You went back to school at five in the morning in a dressing gown.",
  "made up": (n) => `You and ${n} made it up in time.`,
  "refused peace": (n) => `You never apologised to ${n}.`,
  "podcast lie": () => "You invented a Belgian, and he’s now quite famous.",
  "told:affair": () => "You told the truth about the affair.",
  "told:crime": () => "You confessed to crimes nobody had solved.",
  "told:service": () => "You put the record straight about what you’d signed.",
  "told:politics": () => "You told a historian how you really won.",
  "first class": () =>
    "You flew first class to nowhere in particular and drank the bottle.",
};
export function lateStories(s: Life) {
  const l = s.late;
  if (!l) return [];
  const lines: string[] = [];
  const add = (line: string) => {
    if (!lines.includes(line)) lines.push(line);
  };
  const way = top(l);
  if (way && way[1] >= 3)
    add(
      {
        menace: "You spent your old age being a menace.",
        romantic: "You spent your old age in love, or looking.",
        miser: "You spent your old age spending nothing.",
        rebel: "You spent your old age on picket lines with a flask.",
        recluse: "You spent your old age with the door shut.",
        head: "You ran the family from an armchair.",
        rover: "You spent your old age somewhere else.",
      }[way[0]],
    );
  const lost = l.deeds.filter((d) => d.key === "lost" && d.name);
  if (lost.length) add(`You outlived ${and(lost.map((d) => d.name!))}.`);
  const partner = did(s, "widowed")?.name;
  if (partner)
    add(
      `You were with ${partner} until they died.` +
        (did(s, "nursed") ? " You did the nursing yourself." : "") +
        (s.people.peer.name === partner && married(s)
          ? " You wore the ring."
          : ""),
    );
  for (const d of l.deeds)
    if (Object.hasOwn(deedLines, d.key))
      add(deedLines[d.key](d.name ?? "someone"));
  if (l.place && s.age < s.end) add(`You live ${placePhrase(s)}.`);
  if (s.age >= s.end && !onRun(s)) add(obituary(s));
  return lines;
}
