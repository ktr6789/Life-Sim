import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { answerScene, arrival, prefix, summerBirthday } from "./events";
import {
  canSummer,
  chance,
  did,
  fee,
  first,
  folks,
  groups,
  guests,
  host,
  kids,
  latest,
  note,
  parties,
  partner,
  pick,
  places,
  slot,
  there,
  tiring,
  warm,
  callParent,
  type Group,
  type Party,
  type Place,
  type Summers,
} from "./state";

export { canSummer, summerBirthday, type Summers };
const mending = 15,
  gift = 1000;
const mended = "same:mended",
  gave = "same:gave";

const list = (names: string[]) =>
  names.length < 2
    ? (names[0] ?? "")
    : names.slice(0, -1).join(", ") + " and " + names.at(-1);
const whoIn = (s: Life, party: Party): Group[] => {
  if (party === "solo") return [];
  const able = guests(s);
  return party === "all" ? groups.filter((g) => able[g]) : [party];
};
function names(s: Life, who: Group[]) {
  return list(
    who.flatMap((g) =>
      g === "friend"
        ? [s.people.friend.name]
        : g === "peer"
          ? [partner(s)!.name]
          : g === "kids"
            ? kids(s).map((c) => c.name)
            : folks(s).map((id) => "your " + callParent(s, id)),
    ),
  );
}
// What’s left of it, in the words you’d use standing there.
function left(q: Summers) {
  const { edge } = q;
  if (q.place === "bay")
    return did(q, "wall", 0)
      ? `There’s a wall, and behind it there are about ${Math.max(1, Math.round(edge * 0.6))} metres of cliff.`
      : `There are about ${Math.max(1, Math.round(edge * 0.6))} metres of cliff left in front of you.`;
  const at = edge >= 55 ? 0 : edge >= 25 ? 1 : 2;
  return {
    lake: [
      "The water company would like the valley back, but it isn’t in a hurry.",
      "The water company’s put up a sign. Somebody’s put it back in the lake.",
      "The water company’s painted a line on the trees. Your tent’s under it.",
    ],
    hotel: [
      "The roof leaks in two places. They’ve each got a bucket.",
      "The roof leaks in nine places, and they’re running out of buckets.",
      "The top floor’s been shut. The weather’s moved into it.",
    ],
  }[q.place][at];
}
const belong = (s: Life, q: Summers) => {
  const { name } = host(s, q);
  return q.yours < 15
    ? `${name} calls you by the name of whoever had it before.`
    : q.yours < 35
      ? `${name} knows how you like your eggs.`
      : q.yours < 65
        ? "There’s a hook with your coat on it."
        : "People ask you where things are, and you know.";
};
const times = (n: number) =>
  n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;

// Who you could take, and what that comes to.
function party(s: Life, q: Pick<Summers, "place" | "own">, start: string) {
  const options: Record<string, string> = {};
  const short: string[] = [];
  const able = guests(s);
  for (const id of parties) {
    const heads = able[id];
    if (heads === undefined) continue;
    const price = fee(q, heads);
    const who =
      id === "solo" ? "Go on your own" : `Take ${names(s, whoIn(s, id))}`;
    if (price > Math.max(0, s.cash)) short.push(money(price));
    else options[start + id] = `${who} · ${money(price)} · ${tiring} energy`;
  }
  return { options, short: short[0] };
}
const tired = (s: Life) => s.energy < tiring;
const back = { "same:back": "Back to life" };

export function summerPlan(s: Life, place?: Place): Choice {
  const q = s.summers;
  const away = s.used.includes(slot);
  const why = away
    ? "You’ve already been away this year."
    : tired(s)
      ? `It takes ${tiring} energy to get there.`
      : "";
  if (!q) {
    if (!place)
      return {
        title: "The same two weeks",
        text: "You could go somewhere new every year. Or you could go back to one place, every summer, until somebody there knows how you like your eggs. It won’t last for ever. Which one is it going to be?",
        options: {
          ...Object.fromEntries(
            (Object.keys(places) as Place[]).map((p) => [
              "same:look:" + p,
              `${up(places[p].name)} · from ${money(fee({ place: p }, 0))}`,
            ]),
          ),
          ...back,
        },
      };
    const { options, short } = party(s, { place }, `same:first:${place}:`);
    return {
      title: up(places[place].name),
      text: [
        places[place].about + ".",
        why ||
          "Two weeks every summer, and it counts as your holiday for the year. Once you’ve been, this is the place.",
        !why && short ? `It’s ${short} with more of you.` : "",
      ]
        .filter(Boolean)
        .join(" "),
      options: {
        ...(why ? {} : options),
        "same:home": "Look at the others",
        ...back,
      },
    };
  }
  const p = places[q.place];
  const options: Record<string, string> = {};
  const text: string[] = [];
  if (q.gone) {
    text.push(
      q.gone.how === "lost"
        ? `It isn’t there any more. You went ${times(q.went.length)}.`
        : `It’s flats now. You went ${times(q.went.length)}.`,
      "You’ve looked at other places. They’ve got better views, and nobody in them.",
    );
    return { title: up(p.name), text: text.join(" "), options: back };
  }
  if (!q.edge)
    return {
      title: up(p.name),
      text: "It’s shut. Nobody’s said for how long, and nobody’s said it in a way that you liked.",
      options: back,
    };
  const now = there(s, q);
  text.push(
    `You’ve been ${times(q.went.length)}, ${q.went.length === 1 ? "when you were" : "first at"} ${first(q)}.`,
    belong(s, q),
    left(q),
  );
  if (q.own !== undefined) text.push(`${up(p.yours)} is yours.`);
  if (now) {
    text.push("You’re there now.");
    if (!s.used.includes(mended) && s.energy >= mending)
      options["same:mend"] = `${p.help} · ${mending} energy`;
    const was = latest(q).who;
    const same: Party = !was.length
      ? "solo"
      : was.length === 1
        ? was[0]
        : "all";
    if (q.every === undefined && guests(s)[same] !== undefined)
      options["same:every:" + same] = "Book it every year, for the same people";
  } else if (why) text.push(why);
  else {
    const { options: go, short } = party(s, q, "same:go:");
    Object.assign(options, go);
    if (short) text.push(`It’s ${short} with more of you.`);
  }
  if (!s.used.includes(gave) && s.cash >= gift)
    options["same:give"] = `${p.give} · ${money(gift)}`;
  if (q.every !== undefined) {
    text.push("It’s booked for every year, and it’ll be paid for by itself.");
    options["same:stop"] = "Stop booking it every year";
  }
  return {
    title: up(p.name),
    text: text.join(" "),
    options: { ...options, ...back },
  };
}
const up = (t: string) => t[0].toUpperCase() + t.slice(1);

const firsts: Record<Place, string> = {
  bay: "You’d only booked it because it was cheap. There was a reason that it was cheap, and it was the sea.",
  lake: "You put your tent up on a rope that somebody had left lying down the middle of the field. It hadn’t been left.",
  hotel:
    "It had said “mountain view”. You threw open the shutters on a cement works, and it hooted.",
};
const weeks: Record<Place, string[]> = {
  bay: [
    "The sea was where you’d left it, and a bit nearer.",
    "You found old sand in your shoes, and put it back.",
    "It rained sideways, and then it rained from the other side, to be fair.",
    "A gull took a whole pie out of your hand and looked at you as if you’d been slow.",
    "The door had swollen, and you had to come and go by the window.",
    "Somebody lit a fire on the beach, and everybody pretended that they’d only been passing.",
    "You read the book that’s chained to the shelf. You’d forgotten again who did it.",
    "You could hear the sea all night, moving the furniture.",
  ],
  lake: [
    "The tent went up in nine minutes, which was a record, and came down in the night, which wasn’t.",
    "There was a duck that thought you were somebody else.",
    "You swam out to the middle and lay there, and felt the cold coming up off the roofs.",
    "It was so quiet that you could hear somebody three tents away changing their mind.",
    "You had the tap to yourself at dawn, and felt like a king.",
    "A cow put her head in and had a look round. She does it every year. She doesn’t think much of it.",
    "The man with the guitar was there. He’s learned another chord.",
    "You burnt the sausage that you always burn.",
  ],
  hotel: [
    "Your key stuck. You’ve stopped thinking of it as broken.",
    "There was soup. You asked for the recipe, and they all looked at one another.",
    "The lift took you to a floor that you hadn’t asked for, and waited to see what you’d do.",
    "Somebody played the piano in the evenings. It’s got four notes missing, and they went round them.",
    "You had the table behind the pillar. You’d asked for it.",
    "There’s a dip in the bed, and it’s yours. You’d know it anywhere.",
    "A wedding party lost the groom in the corridors until four.",
    "Everybody wore good shoes to dinner, and nobody mentioned the buckets.",
  ],
};
const jobs: Record<Place, string[]> = {
  bay: [
    "You carried rocks up from one end of the beach and put them down at the other. The sea’s been moving them back.",
    "You spent a week on the wall. It’s mostly rocks. There’s one of your gloves in it.",
    "You held the other end of a plank for three days. Nobody’s told you what it’s for, and it’s still there.",
    "You filled four hundred sandbags. You’d have said that there was enough sand there already.",
    "You moved the fence back again. It’s the same fence. It’s seen a lot.",
    "You planted grass on the edge, to hold it together. A goat came for it on the Thursday.",
    "You dug a drain behind the chalets. It’s the best drain you’ve ever dug, and you took people to see it.",
  ],
  lake: [
    "You got four hundred names against the water company. Two of them were cows.",
    "You stood outside the water company with a sign. It rained on you, and they said that this was the point.",
    "You went from door to door about the lake. You were given eleven cups of tea, and you signed things yourself.",
    "You counted the newts for the lawyer. It has to be done at night, and they don’t keep still.",
    "You painted a banner for the gate. You ran out of room, and it says “Save the la”.",
    "You measured the water against a stick every evening. Somebody’s dog kept bringing you the stick.",
    "You wrote to every member of parliament. One of them wrote back, about a different lake.",
  ],
  hotel: [
    "You were up on the roof for a week. You could see all the way to the cement works.",
    "You mended the worst of it with a tray. It’s a good tray. They’ve asked for it back.",
    "You carried slates up six floors, because the lift had gone somewhere.",
    "You painted the whole of the second-floor corridor. It’s dried a different colour from the tin.",
    "You emptied the buckets, and worked out which ones play a tune.",
    "You found a room that nobody knew about. It leaks as well.",
    "You rehung forty doors. They all shut now, and everybody’s complained about the quiet.",
  ],
};
function visit(s: Life, q: Summers, party: Party) {
  const who = whoIn(s, party);
  const price = fee(q, guests(s)[party]!);
  const fresh = !q.went.some((v) => v.age < s.age);
  q.went.push({
    age: s.age,
    who,
    ...(who.includes("peer") ? { peer: partner(s)!.name } : {}),
  });
  q.yours = clamp(q.yours + 5);
  s.cash -= price;
  s.energy -= tiring;
  s.used.push(slot);
  warm(s, who, 4);
  const with_ = who.length ? " with " + names(s, who) : "";
  note(
    s,
    `You went${fresh ? "" : " back"} to ${places[q.place].name}${with_}. ${fresh ? firsts[q.place] : pick(s, "week:" + q.place, weeks[q.place])} It was ${money(price)}.`,
    9,
  );
}
export function summerAction(s: Life, id: string) {
  if (id.startsWith(prefix)) return answerScene(s, id);
  if (!canSummer(s)) return false;
  const q = s.summers;
  if (id === "same:home") {
    // Something may have been waiting since you got there.
    s.choice =
      (q && !q.gone && there(s, q) ? arrival(s) : null) ?? summerPlan(s);
    return true;
  }
  const [, key, arg, who] = id.split(":");
  if (key === "first") {
    if (q || !Object.hasOwn(places, arg)) return false;
    const place = arg as Place;
    if (!Object.hasOwn(summerPlan(s, place).options, id)) return false;
    s.summers = { place, went: [], edge: 66, yours: 0, deeds: [] };
    visit(s, s.summers, who as Party);
    s.choice = arrival(s) ?? summerPlan(s);
    return true;
  }
  if (!Object.hasOwn(summerPlan(s).options, id)) return false;
  switch (key) {
    case "back":
      return true;
    case "look":
      s.choice = summerPlan(s, arg as Place);
      return true;
    case "go":
      visit(s, q!, arg as Party);
      s.choice = arrival(s) ?? summerPlan(s);
      return true;
    case "every":
      q!.every = arg as Party;
      break;
    case "stop":
      delete q!.every;
      break;
    case "mend":
      s.energy -= mending;
      s.used.push(mended);
      q!.edge = clamp(q!.edge + 3);
      q!.yours = clamp(q!.yours + 3);
      s.fitness = clamp(s.fitness + 2);
      note(s, pick(s, "mend", jobs[q!.place]), 2);
      break;
    case "give":
      s.cash -= gift;
      s.used.push(gave);
      q!.edge = clamp(q!.edge + 5);
      q!.yours = clamp(q!.yours + 2);
      note(
        s,
        pick(s, "give", [
          `You sent ${money(gift)} to ${places[q!.place].name}. You got a card with everybody’s name on it, and a paw.`,
          `You sent ${money(gift)} to ${places[q!.place].name}. They’ve put a small sign up with your name on it, and spelled it as it sounds.`,
          `You sent ${money(gift)} to ${places[q!.place].name}. ${host(s, q!).name} wrote back to say that you shouldn’t have, and what it had gone on.`,
        ]),
      );
      break;
    default:
      return false;
  }
  s.choice = summerPlan(s);
  return true;
}
// Call once the year has turned and your energy and holidays are your own again.
export function summerYear(s: Life) {
  const q = s.summers;
  if (!q || q.gone || !q.edge || s.age <= latest(q).age) return;
  const kept = did(q, "keys") !== undefined;
  const loss = (kept ? 0 : 1) + Math.floor(chance(s, "edge") * (kept ? 4 : 5));
  q.edge = clamp(q.edge - loss);
  if (latest(q).age < s.age - 1) q.yours = clamp(q.yours - 2);
  if (!q.edge) {
    delete q.every;
    return;
  }
  if (q.every === undefined || !canSummer(s) || tired(s)) return;
  const heads = guests(s)[q.every];
  if (heads === undefined) {
    delete q.every;
    note(
      s,
      `The form came from ${places[q.place].name}, for the same people as always. You sat and looked at the names, and didn’t send it back.`,
      -3,
    );
    return;
  }
  if (fee(q, heads) <= Math.max(0, s.cash)) visit(s, q, q.every);
}
