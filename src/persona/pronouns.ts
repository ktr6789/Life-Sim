import type { Life } from "../life";
import { siblingInfo } from "../relationships/siblings";
import { children } from "../relationships/parenting";
import { datable } from "../relationships/connections";
import { grandchildren } from "../relationships/grandchildren";
import { characters } from "./characters";
import { genderOf, type Gender } from "./gender";

// The stories were written with “they” for everybody, because anybody could be anyone.
// This turns “they” into “she” or “he” when it’s being shown, and only when one named person can be meant.
// Anything that might be a group stays as it was written.
const words = {
  f: ["she", "her", "her", "hers", "herself"],
  m: ["he", "him", "his", "his", "himself"],
} as const;

// Everybody in this life with a name and a gender.
export function cast(s: Life): Map<string, Gender> {
  const names = [
    ...Object.values(s.people).map((p) => p.name),
    siblingInfo(s)?.name,
    s.lovers?.affair?.name,
    ...(s.connections?.others ?? []).map((r) => r.person.name),
    ...datable,
    ...children(s).map((c) => c.name),
    ...grandchildren(s).map((g) => g.name),
    ...Object.values(s.raising?.kids ?? {}).map((k) => k.guest?.name),
    ...(s.friends?.mates ?? []).map((m) => m.name),
    ...(s.friends?.foes ?? []).map((e) => e.name),
  ].filter((n): n is string => !!n && /^\p{Lu}/u.test(n));
  const near = new Set(names.filter((n) => n !== s.name));
  // Somebody in your life comes before a stranger with the same first name.
  const taken = new Set([s.name, ...near].map((n) => n.split(" ")[0]));
  return new Map([
    ...[...near].map((n) => [n, genderOf(s, n)] as const),
    ...[...characters].filter(([n]) => !taken.has(n.split(" ")[0])),
  ]);
}

const set = (text: string) => new Set(text.split(/\s+/));
// Groups of people, or somebody nobody has named. After one of these, “they” could be them.
const crowd = set(
  "people children kids neighbours parents friends students guests customers strangers actors dancers players fans visitors tourists workers nurses doctors teachers officers soldiers police crew crews team teams band family families couple couples crowd audience staff board council committee panel class classes twins sisters brothers siblings cousins grandchildren grandparents lawyers solicitors builders removalists cooks waiters drivers sailors pilots farmers men women girls boys babies dogs cats birds ducks geese hens cows sheep goats horses bees animals pigeons cockatoos ibises puppies kittens cast regular regulars everybody everyone somebody someone anybody anyone nobody whoever others both pair company bank hospital school office agency publisher university owners tenants judges critics reporters readers listeners viewers followers members volunteers voters colleagues mates lovers partners victims patients pupils partner spouse sibling child baby doctor nurse teacher manager boss landlord landlady neighbour stranger man woman girl boy lady driver officer detective lawyer judge editor agent coach captain director producer waiter vet builder plumber uncle aunt cousin grandma grandad nan nephew niece brother sister mother father mum dad parent friend client customer buyer clerk receptionist vicar priest registrar person each all most some none many",
);
// Only people do these things, so chairs and tickets can’t be meant.
const human = set(
  "said say says asked ask told tell thought think laughed laugh cried cry smiled smile want wanted wanted know knew love loved like liked hate hated remember remembered forgot forget promised promise agreed agree offered offer believe believed hope hoped wish wished decide decided apologised apologise admitted admit nodded nod shrugged shrug waved wave sighed wrote write read rang ring called call texted bought buy paid pay ate eat drank drink slept sleep sat sit walked walk ran drove drive cooked cook wore wear knew met meet married marry thanked thank hugged hug kissed kiss whispered shouted answered answer explained listened listen noticed notice pretended pretend refused understand understood care cared talk talked sing sang danced dance played play need needed gave give put took take left leave made make showed show brought bring sent send found find should must paints painted",
);
// “They” forms that change with one person, and those that don’t.
const verbs: Record<string, string> = {
  were: "was",
  are: "is",
  have: "has",
  do: "does",
  "weren’t": "wasn’t",
  "aren’t": "isn’t",
  "haven’t": "hasn’t",
  "don’t": "doesn’t",
  "weren't": "wasn't",
  "aren't": "isn't",
  "haven't": "hasn't",
  "don't": "doesn't",
  go: "goes",
};
const base = set(
  "say want ask come think know take tell get look need agree turn make love keep find start send ring stop run remember call write talk stand pass live walk offer miss hold believe work wait trust see mean leave give feel choose carry thank use stay sound sit seem save raise open notice mend matter lose laugh knock forget finish fall drift earn drive accept wonder watch visit trace throw taste spend snore smell sign show share sell return retire regret recommend race push print play plant pay pretend organise move mind mention meet listen lend learn lean kiss join inherit hear happen grow follow fetch feed fancy face enjoy dismiss die describe deliver commute clap check charge buy bring break blame belong begin arrive answer act achieve like hate hope wish eat drink sleep cook wear help try pick pull press reach lift hug smile nod wave shrug sigh sing dance read stare point wink explain insist promise worry prefer hang fold wash drop cry marry understand become bet blink borrow catch check cough dare dream expect feel fill fix frown gasp grin guess hand hide hum jump kick lay lie lock manage nurse own pack pat phone pour practise quit refuse repeat reply rest roll rub rush scratch shake shout slam slip speak spell squeeze stretch suggest swap swear swim switch tap teach tear tease tip touch type wake wander warn weigh whisper win wipe count line unload",
);
const adverbs = set(
  "never always just still also really only even already often sometimes usually probably clearly actually quietly finally then once now rarely hardly nearly almost both simply secretly",
);
// Words like “pensioners” and “tourists” are people. These only look like it.
const lifeless = set(
  "letters papers flowers numbers shoulders drawers corners covers computers posters jumpers feathers matters orders offers answers dinners colours doors floors mirrors errors lists papers rivers towers layers batteries tissues plants pants restaurants wants",
);
const isCrowd = (w: string) =>
  crowd.has(w) || (/(ers|ors|ists|ians|ants)$/.test(w) && !lifeless.has(w));
// “Nobody listened so hard” says nothing about who “they” are in the next sentence.
const passing = set("nobody anybody anyone");
const withWhom = set(
  "with behind beside around after before near about towards past over under inside",
);
// The same now as then, so they only change in a story that’s happening now.
const either = set("put let cut read set shut hit cost spread");
// An auxiliary before “they” is the one that changes, or nothing is.
const numbers = set(
  "two three four five six seven eight nine ten eleven twelve",
);
// “Scared of them” is about a person. “A table of them” isn’t.
const ofWhom = set(
  "afraid scared frightened think thinking thought proud front fond ahead instead tired sick sight side care picture photo photograph hold rid jealous because outside sure",
);
const before: Record<string, string> = {
  were: "was",
  are: "is",
  have: "has",
  do: "does",
  "don’t": "doesn’t",
  "aren’t": "isn’t",
  "weren’t": "wasn’t",
  "haven’t": "hasn’t",
};
const third = (verb: string) =>
  verbs[verb] ??
  (/[^aeiou]y$/.test(verb)
    ? verb.slice(0, -1) + "ies"
    : /(s|sh|ch|x|z|o)$/.test(verb)
      ? verb + "es"
      : verb + "s");
const match = (from: string, to: string) =>
  /^\p{Lu}/u.test(from) ? to[0].toUpperCase() + to.slice(1) : to;
const plain = (w: string) => w.toLowerCase();

const token = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*[’']?|[^\p{L}\p{N}]+/gu;
const they = /^(they|them|their|theirs|themselves|themself)(?=$|[’'])/i;

export function voice(people: Map<string, Gender>) {
  // Longest first, so “Clifford Plumb” isn’t two people.
  const names = [...people.keys()].sort((a, b) => b.length - a.length);
  const firsts = new Map(
    names.flatMap((n) => [[n.split(" ")[0], people.get(n)!] as const]),
  );
  const known = new Set(names);
  const surnames = new Set(names.flatMap((n) => n.split(" ").slice(1)));
  return (text: string, about: string | null = null): string => {
    if (!/\b(they|them|their|themsel)/i.test(text)) return text;
    const t = text.match(token) ?? [];
    let who: string | null = about && firsts.has(about) ? about : null;
    // True while something plural and lifeless has been mentioned since the name.
    let things = false;
    // Anything else that could be plural, which only matters to “them”.
    let plural = false;
    // Whoever the last sentence began with, and whether this is the first word of one.
    let lead: string | null = null;
    let subject: string | null = null;
    let first = true;
    let paused: string | null = null;
    // Whoever is doing the thing in this part of the sentence can’t also be “them”.
    let doing: string | null = null;
    let here = false;
    let now = false;
    let wed = false;
    let quoted = false;
    const word = (i: number, step: number) => {
      for (let j = i + step; j >= 0 && j < t.length; j += step)
        if (/[\p{L}\p{N}]/u.test(t[j])) return j;
        else if (/[.!?;:“”]/.test(t[j])) return -1;
      return -1;
    };
    const near = (i: number, step: number) => {
      const j = word(i, step);
      return j < 0 ? "" : plain(t[j]);
    };
    // The verb that goes with a “they” at i, past any “never” or “just”.
    const verbAt = (i: number) => {
      let j = word(i, 1);
      while (j >= 0 && adverbs.has(plain(t[j]))) j = word(j, 1);
      return j;
    };
    for (let i = 0; i < t.length; i++) {
      const w = t[i];
      if (!/[\p{L}\p{N}]/u.test(w)) {
        if (w.includes("“")) quoted = true;
        if (w.includes("”")) quoted = false;
        if ((w.match(/"/g)?.length ?? 0) % 2) quoted = !quoted;
        if (w.includes("\n")) who = null;
        if (!quoted && /[.!?]/.test(w)) {
          lead = subject;
          subject = null;
          first = true;
          here = false;
          if (paused && !who) who = paused;
          paused = null;
        }
        if (/[.!?;:,—–]/.test(w)) doing = null;
        continue;
      }
      // What somebody says out loud is about other people.
      if (quoted) continue;
      const opening = first;
      first = false;
      const bare = w.replace(/[’']s?$/, "");
      if (firsts.has(bare)) {
        // “Priya Nolan” isn’t your mum.
        const beside = t[i + 1] === " " ? (t[i + 2] ?? "") : "";
        if (
          /^\p{Lu}/u.test(beside) &&
          !/[’']s?$/.test(w) &&
          !known.has(bare + " " + beside.replace(/[’']s?$/, ""))
        ) {
          who = null;
          continue;
        }
        // “Maya and Leo” is a group. “You and Maya” leaves Maya.
        const next = near(i, 1),
          last = near(i, -1);
        const after = word(word(i, 1), 1);
        const prior = word(word(i, -1), -1);
        const pair =
          (next === "and" &&
            after >= 0 &&
            (/^\p{Lu}/u.test(t[after]) ||
              /^(the|a|their|her|his|your|my|two|three)$/.test(t[after])) &&
            plain(t[after]) !== "you") ||
          (last === "and" &&
            prior >= 0 &&
            plain(t[prior]) !== "you" &&
            /^\p{Lu}/u.test(t[prior]) &&
            !/^(and|you)$/i.test(t[prior]));
        who = pair || wed || firsts.get(bare) === "x" ? null : bare;
        things = plural = /[’']s?$/.test(w) && /[^s’']s$/.test(next);
        if (opening && !pair) subject = bare;
        // “You drove Maya home” leaves you doing it.
        doing =
          !pair &&
          !/[’']s?$/.test(w) &&
          (opening ||
            /[,;:—–]/.test(t[i - 1] ?? "") ||
            /^(if|when|that|and|until|because|as|but|while|so|then|what|how|where|why)$/.test(
              last,
            ))
            ? bare
            : null;
        // A tip about a company goes on to talk about the company.
        if (/^ told you about/.test(t.slice(i + 1, i + 7).join(""))) who = null;
        continue;
      }
      if (surnames.has(bare)) continue;
      const low = plain(w);
      if (!they.test(w)) {
        const after = near(i, 1);
        // “Every drawing” and “all the drawings” are both “they” later.
        if (low === "every") things = true;
        // “Junia has married Hamish. They met on a ferry.”
        if (/^(married|marries|marry|marrying)$/.test(low)) {
          who = null;
          wed = true;
        }
        if (/^(you|i|we|who|when|if|because|while)([’'][a-z]+)?$/.test(low))
          doing = null;
        if (
          /[^s’'u]s$/.test(low) &&
          low.length > 3 &&
          !/^(she|he|it|who|that|which|never|always|still)$/.test(
            near(i, -1),
          ) &&
          !firsts.has(t[word(i, -1)] ?? "")
        )
          plural = true;
        if (numbers.has(low)) {
          if (after === "of") who = null;
          else if (/s$/.test(after) && !isCrowd(after)) things = here = true;
          else if (isCrowd(after)) who = null;
        } else if (passing.has(low.replace(/[’']s?$/, ""))) {
          paused ??= who;
          who = null;
        } else if (isCrowd(low.replace(/[’']s?$/, ""))) {
          // “their partner” and “a friend” bring in somebody else. “All of it” and “Grace, your parent” don’t.
          const settled =
            // “The people they grew up with.”
            after === "they" ||
            (after === "of" &&
              /^(it|their|this|that)$/.test(near(word(i, 1), 1))) ||
            (near(i, -1) === "your" &&
              /^,/.test(t[i - 3] ?? "") &&
              t[i - 4] === who);
          if (!settled) who = null;
        } else if (
          /^\p{Lu}/u.test(w) &&
          word(i, -1) >= 0 &&
          !/^I\b/.test(w) &&
          !/[“”]/.test(t[i - 1] ?? "")
        ) {
          // A capital in the middle of a sentence is a place or somebody else’s name.
          const verb = near(i, 1);
          if (human.has(verb) || near(i, -1) === "and") who = null;
        } else if (/[^s’']s$/.test(low) && !verbs[low]) {
          if (
            /^(the|some|these|those|your|my|our|of|more|other|new|old|two|few|his|her|their|for|with|and)$/.test(
              near(i, -1),
            ) ||
            /^\d+$/.test(near(i, -1))
          )
            things = here = true;
        }
        continue;
      }
      if (!who) continue;
      const g = firsts.get(who) as "f" | "m";
      const stem = plain(w.match(they)![1]);
      const tail = w.slice(stem.length);
      const next = near(i, 1);
      if (stem === "they") {
        const j = verbAt(i);
        const verb = j < 0 ? "" : plain(t[j]);
        if (/^(both|all|each)$/.test(next)) {
          who = null;
          continue;
        }
        const last = near(i, -1);
        const be =
          /^[’']re$/.test(tail) || /^(were|are|weren’t|aren’t)$/.test(verb);
        // “They were always going to pay it back.”
        const going =
          be &&
          /^ ?(?:\p{L}+ )?going to /u.test(t.slice(j + 1, j + 9).join(""));
        // Somebody who began the last sentence usually carries on into this one.
        const busy = be && /ing$/.test(tail ? verb : near(j, 1));
        const same = (opening && lead === who && !be) || busy;
        const said = /^(said|says|thought|thinks)$/.test(last);
        if (
          things &&
          !same &&
          !said &&
          !going &&
          !(tail ? /^[’'](d|ll)$/.test(tail) : human.has(verb))
        )
          continue;
        if (opening) subject = who;
        doing = who;
        const suffix = /^[’'](re|ve)$/.test(tail) ? tail[0] + "s" : tail;
        t[i] = match(w, words[g][0]) + suffix;
        if (tail) continue;
        const ahead = word(i, -1);
        const aux = ahead < 0 ? "" : plain(t[ahead]);
        // “Do they know”, but not “the work they do”.
        if (
          /^(did|can|could|will|would|should|must|might|may|had|was)$/.test(
            aux,
          ) &&
          base.has(verb)
        )
          continue;
        if (Object.hasOwn(before, aux) && !Object.hasOwn(verbs, verb)) {
          const asks = near(ahead, -1);
          if (!/^(you|we|i|they)$/.test(asks)) {
            t[ahead] = match(t[ahead], before[aux]);
            continue;
          }
        }
        if (
          j >= 0 &&
          (base.has(verb) ||
            Object.hasOwn(verbs, verb) ||
            (now && either.has(verb)))
        ) {
          if (!/^(were|weren’t)$/.test(verb)) now = true;
          t[j] = match(t[j], third(verb));
          // “They laugh and go home.”
          for (let k = j + 1; k < t.length && !/[.!?;:,“]/.test(t[k]); k++)
            if (t[k] === "to") break;
            else if (/^(and|or|but|then)$/.test(t[k])) {
              const m = word(k, 1);
              if (
                m >= 0 &&
                (base.has(plain(t[m])) || plain(t[m]) === "go") &&
                !/^you$/.test(near(k, -1))
              )
                t[m] = third(t[m]);
            }
        }
        continue;
      }
      if (stem === "them") {
        if (things || plural) continue;
        if (doing === who && !withWhom.has(near(i, -1))) continue;
      }
      // “Ships, by their horns.”
      if (stem === "their" && here && /^(by|of|from)$/.test(near(i, -1)))
        continue;
      // “all of them”, “two of them”, “both their names”.
      if (
        /^(both|all|between|among|half|most|some|none|one|two|three)$/.test(
          near(i, -1),
        ) ||
        (stem === "them" &&
          near(i, -1) === "of" &&
          !ofWhom.has(near(word(i, -1), -1)))
      )
        continue;
      const at = { them: 1, their: 2, theirs: 3, themselves: 4, themself: 4 }[
        stem
      ]!;
      t[i] = match(w, words[g][at]) + tail;
    }
    // “She can tell eleven ships apart, and do.”
    return t
      .join("")
      .replace(/((?:She|He) can [^.]*), and do\./g, "$1, and does.");
  };
}
// The one person a piece of text is about, so that the buttons under it agree with it.
export function subject(text: string, people: Map<string, Gender>) {
  const firsts = new Set([...people.keys()].map((n) => n.split(" ")[0]));
  const found = [...firsts].filter(
    (n) =>
      text.includes(n) &&
      new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, "u").test(text),
  );
  if (found.length !== 1) return null;
  const all = [...people].filter(([n]) => n.split(" ")[0] === found[0]);
  return all.every(([, g]) => g !== "x" && g === all[0][1]) ? found[0] : null;
}

type Spoken = {
  say: (text: string, about?: string | null) => string;
  about: (text: string) => string | null;
};
let last: { key: string; spoken: Spoken } | undefined;
// The journal is long and is read again after every press, so each line is only worked out once.
export function spoken(s: Life): Spoken {
  const people = cast(s);
  const key = JSON.stringify([...people]);
  if (last?.key === key) return last.spoken;
  const say = voice(people);
  const done = new Map<string, string>();
  last = {
    key,
    spoken: {
      say: (text, about = null) => {
        const id = (about ?? "") + "|" + text;
        let out = done.get(id);
        if (out === undefined) done.set(id, (out = say(text, about)));
        return out;
      },
      about: (text) => subject(text, people),
    },
  };
  return last.spoken;
}
