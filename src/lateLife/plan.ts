import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { available } from "../relationships/connections";
import { clamp, money } from "../relationships/shared";
import { present } from "./events";
import { doJob, oldFlame, plotOdds, plots } from "./dreams";
import { confess, wordsFor } from "./ending";
import { early, hearingOdds, hireCarer, sellCar, setWill } from "./family";
import { esteem, escapeOdds, voteOdds } from "./resident";
import {
  begin,
  careAge,
  carerFee,
  cast,
  cheer,
  deed,
  did,
  due,
  favourite,
  free,
  grown,
  inCare,
  jobs,
  kin,
  lateAge,
  leavePlace,
  movePlace,
  nemesis,
  note,
  placeName,
  placePhrase,
  placeRate,
  secrets,
  shift,
  tire,
  warm,
  warmth,
  ways,
  wins,
  type Job,
  type Way,
  type Wishes,
} from "./state";
import { wayTerms } from "./year";

export const canGrowOld = (s: Life) =>
  s.age >= lateAge && s.age < s.end && !away(s);
const sections = {
  way: "What kind of old person to be",
  dream: "One last big idea",
  family: "Family and money",
  help: "Getting by",
  end: "How it ends",
};
type Section = keyof typeof sections;
type Deal = { section: Section; label: string; run: () => void };

const sendTerms: Record<NonNullable<Wishes["send"]>, [string, number]> = {
  plain: ["A plain service with stacking chairs", 0],
  party: ["A party with a band · no black allowed", 4000],
  grand: ["Six black horses and a brass band", 18000],
  sea: ["Off the back of the ferry", 1500],
  secret: ["No funeral. Tell them afterwards", 0],
};
const noticeTerms: Record<NonNullable<Wishes["notice"]>, string> = {
  true: "Let the paper write it",
  lies: "Write it yourself, and lie",
  short: "One line only",
};

function deals(s: Life) {
  const l = begin(s);
  const c = cast(s);
  const k = kin(s);
  const list = new Map<string, Deal>();
  // Bigger things take a good part of the year, so each comes round once.
  const offer = (
    section: Section,
    key: string,
    label: string,
    run: () => void,
    { energy = 0, once = true, ok = true } = {},
  ) => {
    const id = "late:do:" + key;
    if (!ok || s.energy < energy || (once && s.used.includes(id))) return;
    list.set(id, {
      section,
      label: label + (energy ? ` · ${energy} energy` : ""),
      run: () => {
        if (once) s.used.push(id);
        tire(s, energy);
        run();
      },
    });
  };
  const rich = free(s);
  const settled = !s.dropout;

  for (const way of Object.keys(ways) as Way[])
    offer(
      "way",
      "way-" + way,
      `${ways[way]} · ${wayTerms[way]}`,
      () => {
        l.way = way;
        note(
          s,
          {
            menace: "You’ve decided to be a menace. You’ve bought a whistle.",
            romantic:
              "You’ve decided to be a romantic. You’ve had the scarf cleaned.",
            miser:
              "You’ve decided to hold on to every cent. You wrote that down on the back of something.",
            rebel:
              "You’ve decided to make trouble. You’ve bought a folding stool, for the long ones.",
            recluse: "You’ve decided to see nobody. You told nobody.",
            head: "You’ve decided to run the family. The family hasn’t been told. They’ll notice.",
            rover:
              "You’ve decided to keep moving. You’ve given away the plants.",
          }[way],
        );
      },
      {
        once: false,
        ok: l.way !== way && (way !== "head" || !!grown(s).length),
      },
    );
  offer(
    "way",
    "way-none",
    "Stop all that and take it as it comes",
    () => {
      delete l.way;
      note(
        s,
        "You stopped being any particular kind of old person. It’s quite restful.",
      );
    },
    { once: false, ok: !!l.way },
  );

  // One last big idea.
  if (l.job) {
    const job = l.job;
    const plot = plots[job.kind];
    offer(
      "dream",
      "ready",
      `Prepare for the job with ${c.driver.split(" ")[0]} and ${c.hands.split(" ")[0]} · better odds next time`,
      () => {
        job.ready++;
        shift(s, { body: -1 });
        cheer(s, 5);
        note(
          s,
          [
            `You walked the route twice. ${c.driver} timed it. ${c.hands} brought a flask, and wrote “flask” on the list of things to bring.`,
            `You held a rehearsal in ${c.hands}’s garage. ${c.talker} played the police and got carried away.`,
            "You did the whole thing in the dark, against the clock. You were only stopped once, by somebody asking if you were lost.",
          ][Math.min(2, job.ready - 1)],
        );
      },
      { energy: 20, ok: job.ready < 3 },
    );
    offer(
      "dream",
      "go",
      `${plot.name} · ${plotOdds(s, job)}% to pull it off · ${money(plot.take)} · otherwise 55% you’re arrested`,
      () => doJob(s),
      { energy: 30, ok: settled },
    );
    offer("dream", "drop", "Call the job off", () => {
      delete l.job;
      deed(s, "called off");
      note(
        s,
        `You called it off in the garden centre café. ${c.talker} looked ten years older. ${c.hands} ate the evidence, which was a napkin.`,
      );
    });
    if (!job.ready)
      for (const kind of jobs.filter((x) => x !== job.kind))
        offer(
          "dream",
          "plot-" + kind,
          `Do a different job. ${plots[kind].name} · ${money(plots[kind].take)}`,
          () => {
            l.job = { kind, since: job.since, ready: 0 };
            note(s, plots[kind].text);
          },
          { once: false },
        );
  } else
    offer(
      "dream",
      "gang",
      `Get ${c.driver.split(" ")[0]}, ${c.hands.split(" ")[0]} and ${c.talker.split(" ")[0]} together for a job`,
      () => {
        const kind: Job["kind"] = "turn";
        l.job = { kind, since: s.age, ready: 0 };
        note(
          s,
          `You bought four teas and shut the door. ${plots[kind].text} Everybody looked at their tea. Then ${c.hands} said, “What sort of lock?”`,
        );
      },
      {
        energy: 10,
        ok: settled && !["job:won", "job:caught"].some((d) => did(s, d)),
      },
    );
  offer(
    "dream",
    "bolt",
    `Leave a note and start again in ${c.town} · ${money(placeRate(s, "bolt"))}/mo${s.pay && s.age < 65 ? " · give up your job" : ""}`,
    () => {
      warm(s, -16);
      cheer(s, 20);
      deed(s, "vanished");
      const from = inCare(s);
      movePlace(s, "bolt");
      shift(s, { say: 12 });
      note(
        s,
        from
          ? `You walked out of ${c.home} in somebody else’s hat and got on a coach. You’re ${s.age}. You’ve taken a room above the bait shop in ${c.town} and told them you’re between things.`
          : `You left a note on the kitchen table. It said, “Gone. Plants need water.” There’s a room above the bait shop in ${c.town}, and by Friday you had a usual table.`,
      );
    },
    { energy: 20, ok: settled && l.place?.kind !== "bolt" && s.cash >= 1000 },
  );
  offer(
    "dream",
    "leave-bolt",
    "Give up the room and go back to town",
    () => {
      leavePlace(s);
      deed(s, "went back");
      warm(s, 5);
      note(
        s,
        "You gave the key back to the bait shop. They kept your place at dominoes. You’re renting a studio in town and it has no sound in it at all.",
      );
    },
    { ok: l.place?.kind === "bolt" },
  );
  offer(
    "dream",
    "love",
    "Go to the bowls club dance · 60% you meet someone",
    () => {
      if (wins(s, "bowls", 60)) s.choice = present(s, "dance");
      else {
        cheer(s, 4);
        note(
          s,
          "You danced with a widower called Clive who counted out loud. You danced with a chair. You had two sherries and walked home singing.",
        );
      }
    },
    { energy: 20, ok: !s.dating && available(s).length > 0 && !inCare(s) },
  );
  const flame = oldFlame(s);
  offer(
    "dream",
    "flame",
    `Go and find ${flame?.name}`,
    () => {
      s.choice = present(s, "again");
    },
    {
      energy: 20,
      ok: !s.dating && !!flame && !did(s, "sorry") && !did(s, "asked again"),
    },
  );
  offer(
    "dream",
    "grudge",
    `Look up ${nemesis(s).name}, who ${nemesis(s).why}`,
    () => {
      s.choice = present(s, "nemesis");
    },
    { energy: 10, ok: !did(s, "grudge") },
  );
  offer(
    "dream",
    "horse",
    "Buy a leg of a racehorse · $20,000",
    () => {
      s.cash -= 20000;
      cheer(s, 10);
      warm(s, -6);
      deed(s, "horse");
      due(s, "horse");
      note(
        s,
        "You bought a leg of a horse called Sensible Shoes. You asked which leg. They said it was more of a principle.",
      );
    },
    { ok: rich && s.cash >= 20000 && !did(s, "horse") },
  );
  offer(
    "dream",
    "cruise",
    "Go round the world and book the good cabin · $30,000",
    () => {
      s.cash -= 30000;
      cheer(s, 26);
      shift(s, { body: 5 });
      warm(s, -7);
      deed(s, "blew it");
      note(
        s,
        `You went round the world. You were sick in two oceans and proposed to in a third. ${k.name} followed the ship on a website, and the money, too, in a way.`,
      );
    },
    { energy: 20, ok: rich && s.cash >= 30000 && settled },
  );

  // Family and money.
  offer(
    "family",
    "dinner",
    "Announce something about the will over dinner",
    () => {
      s.choice = present(s, "dinner");
    },
    { ok: rich && s.age >= 65 },
  );
  const wills: [string, string, string, boolean][] = [
    [
      "split",
      "Leave it in equal shares",
      "You left it in equal shares. It’s the most boring document you’ve ever signed, and you slept very well.",
      grown(s).length > 1,
    ],
    [
      "contest",
      "Leave it to whichever child is kindest at the end",
      "You left it to whichever of them turns out kindest. You’ve told the solicitor to keep a straight face. You haven’t told anybody else.",
      grown(s).length > 1,
    ],
    [
      "cats",
      "Leave it to the cat sanctuary",
      "You left it to the cat sanctuary. You don’t like cats. That’s rather the point.",
      true,
    ],
    [
      "tin",
      "Bury it, and leave a map",
      "Your solicitor has the map. You drew a palm tree on it. There are no palm trees.",
      true,
    ],
  ];
  for (const [key, label, text, ok] of wills)
    offer(
      "family",
      "will-" + key,
      label,
      () => {
        setWill(s, "will:late:" + key);
        deed(s, "will", key);
        note(s, text);
      },
      {
        once: false,
        ok:
          ok && rich && s.age >= 65 && !s.memories.includes("will:late:" + key),
      },
    );
  offer(
    "family",
    "early",
    `Give ${grown(s).length > 1 ? "the children" : (favourite(s)?.name ?? "")} ${money(early(s))} now, while you can watch`,
    () => {
      const sum = early(s);
      s.cash -= sum;
      warm(s, 14);
      cheer(s, 8);
      deed(
        s,
        "early",
        grown(s).length > 1 ? "the children" : favourite(s).name,
      );
      note(
        s,
        `You handed over ${money(sum)} in envelopes, in person. You’d thought there’d be a speech. Somebody made toast.`,
      );
    },
    { ok: rich && grown(s).length > 0 && early(s) >= 5000 },
  );
  offer(
    "family",
    "strangers",
    `Give ${money(Math.floor(s.cash / 2))} away to strangers`,
    () => {
      s.cash -= Math.floor(s.cash / 2);
      cheer(s, 24);
      warm(s, -14);
      shift(s, { say: -14 });
      deed(s, "gave away");
      if (s.age >= 66) due(s, "tribunal");
      note(
        s,
        "You gave it out at the bus station, in envelopes. One man tried to give it back. A girl bought a cello. You’ll never know about most of them, and you think about it every night with enormous pleasure.",
      );
    },
    { ok: rich && s.cash >= 20000 },
  );
  for (const child of grown(s))
    offer(
      "family",
      "see-" + child.id,
      `Turn up at ${child.name}’s with a cake`,
      () => {
        const good = warmth(s, child.id) >= 25;
        warm(s, good ? 9 : 3, child.id);
        cheer(s, good ? 6 : -4);
        note(
          s,
          good
            ? `You turned up with a cake. ${child.name} was in the bath. You sat on the stairs and talked through the door for an hour, and it was the best talk you’d had in years.`
            : `You turned up with a cake. ${child.name} took it at the door, said thank you, and held the door exactly that wide.`,
        );
      },
      { energy: 20 },
    );
  offer(
    "family",
    "hearing",
    `Ask the tribunal for your money back · ${hearingOdds(s)}%`,
    () => {
      if (wins(s, "appeal", hearingOdds(s))) {
        delete l.guard;
        shift(s, { say: 30 });
        cheer(s, 20);
        deed(s, "freed");
        note(
          s,
          "You did it without notes. You asked for your chequebook back and got it, in a plastic bag, like a coat after hospital. You wrote one there and then, to the parking machine.",
        );
      } else {
        cheer(s, -10);
        note(
          s,
          "They said to come back next year. You said you intended to. You asked them to minute that.",
        );
      }
    },
    { energy: 20, ok: !!l.guard },
  );

  // Getting by.
  offer(
    "help",
    "car",
    "Give up driving before somebody asks",
    () => {
      sellCar(s);
      shift(s, { say: 4 });
      deed(s, "keys");
      note(
        s,
        "You sold the car before anybody could ask for the keys. You did it on a Tuesday and brought it up on the Sunday, casually, like a card you’d been holding.",
      );
    },
    { ok: !!s.vehicle && s.age >= 68 },
  );
  offer(
    "help",
    "carer",
    `Hire a carer · ${money(carerFee)}/mo · +10 energy a year`,
    () => {
      hireCarer(s);
      note(
        s,
        `${c.carer} started on the Tuesday. By the Friday you’d been told off about the fridge, and it had been a while since anybody cared about your fridge.`,
      );
    },
    { ok: rich && !l.carer && !l.place && settled && s.age >= careAge },
  );
  offer(
    "help",
    "letgo",
    `Let ${l.carer?.name} go`,
    () => {
      delete l.carer;
      shift(s, { body: -4 });
      note(
        s,
        "You said you could manage. You had a cup of tea together first, and washed one cup each.",
      );
    },
    { ok: !!l.carer },
  );
  const near = grown(s)
    .filter((x) => x.age >= 24 && warmth(s, x.id) >= 40)
    .sort((a, b) => warmth(s, b.id) - warmth(s, a.id))[0];
  offer(
    "help",
    "ask",
    `Ask ${near?.name} if you can move in`,
    () => {
      s.choice = present(s, "movein");
    },
    { ok: !!near && !l.place && settled && !s.dating && s.age >= careAge },
  );
  for (const kind of ["council", "private"] as const)
    offer(
      "help",
      kind,
      kind === "council"
        ? `Move to the ${c.home} council home · ${money(placeRate(s, kind))}/mo from your pension`
        : `Move to ${c.home} House · ${money(placeRate(s, kind))}/mo · cinema`,
      () => {
        movePlace(s, kind);
        shift(s, { body: kind === "private" ? 10 : 6, say: 4 });
        deed(s, "care", c.home);
        note(
          s,
          `You chose it yourself, before anybody left you a brochure. ${kind === "council" ? "You got the room by the fire door, for the breeze and the options." : "You had a window put in the contract. An actual window."}`,
        );
      },
      {
        ok:
          s.age >= careAge &&
          settled &&
          l.place?.kind !== kind &&
          (kind === "council" || (rich && s.cash >= 60000)),
      },
    );
  if (l.place && l.place.kind !== "bolt")
    offer(
      "help",
      "own",
      "Move out and rent a place of your own",
      () => {
        leavePlace(s);
        shift(s, { say: 10, body: -5 });
        deed(s, "moved out");
        note(
          s,
          "You moved out and got a place of your own, with a kettle at the height you like. The first night was very quiet. You put the radio on in both rooms.",
        );
      },
      { energy: 20 },
    );
  if (inCare(s)) {
    const p = l.place!;
    offer(
      "help",
      "vote",
      `Stand for ${p.post ? "chair" : "a seat"} on the residents’ committee · ${voteOdds(s)}%`,
      () => {
        const won = wins(s, "ballot", voteOdds(s));
        if (won) {
          p.post++;
          shift(s, { say: 8 });
          if (p.post === 2) deed(s, "chair");
        }
        cheer(s, won ? 12 : -5);
        esteem(s, won ? 8 : -3);
        note(
          s,
          won
            ? p.post === 2
              ? `You’re in the chair. It’s an actual chair, with arms. ${c.manager} now knocks.`
              : `You got a seat by nine votes to seven, with one paper eaten. ${c.resident} is asking for a recount.`
            : `You lost to ${c.resident}, who promised everyone the window seat. There are thirty-one of you and one window seat.`,
        );
      },
      { energy: 20, ok: p.post < 2 },
    );
    offer(
      "help",
      "cards",
      "Run a card school after lights out",
      () => {
        const caught = wins(s, "cards", 25);
        const gain = caught ? 0 : 300 + p.standing * 12;
        s.cash += gain;
        esteem(s, caught ? 4 : 10);
        cheer(s, 7);
        note(
          s,
          caught
            ? `${c.manager} walked in on a full house. It was all put down to insomnia. You had three aces and will never get over it.`
            : `You cleared ${money(gain)}, a wristwatch and somebody’s Thursday trifle. ${c.resident} cheats. You’re almost sure ${c.resident} knows you do.`,
        );
      },
      { energy: 10 },
    );
    offer(
      "help",
      "sit",
      "Sit with whoever nobody sits with",
      () => {
        esteem(s, 12);
        cheer(s, 5);
        note(
          s,
          "You sat with the man who shouts. He was a piano tuner for fifty years. It’s the lift he’s shouting at. It’s flat.",
        );
      },
      { energy: 10 },
    );
    offer(
      "help",
      "escape",
      `Escape over the garden wall · ${escapeOdds(s)}% to get away`,
      () => {
        if (wins(s, "wall", escapeOdds(s))) {
          const { town } = c;
          movePlace(s, "bolt");
          cheer(s, 26);
          warm(s, -6);
          shift(s, { say: 14 });
          deed(s, "escaped");
          note(
            s,
            `${c.resident} held the ladder. You went over in two cardigans with a torch in your teeth. By morning you were in ${town}, in a room above a bait shop, giving your name as Clive.`,
          );
        } else {
          shift(s, { body: -8, say: -8 });
          esteem(s, 14);
          cheer(s, -2);
          deed(s, "wall");
          note(
            s,
            `You got one leg over. You were up there for forty minutes. Somebody brought you a blanket and a biscuit. ${c.manager} has had the wall painted with something.`,
          );
        }
      },
      { energy: 20 },
    );
  }

  // How it ends.
  for (const { key, what } of secrets(s)) {
    offer("end", "tell-" + key, `Own up now about ${what}`, () =>
      confess(s, key),
    );
    offer(
      "end",
      "seal-" + key,
      `Seal a letter about ${what} for afterwards`,
      () => {
        l.letters.push({
          key,
          age: s.age,
          ...(key === "affair" && s.dating ? { name: s.people.peer.name } : {}),
        });
        cheer(s, 4);
        note(
          s,
          `You wrote it all down about ${what}, signed it and sealed it. The solicitor weighed it in one hand and didn’t ask.`,
        );
      },
      { ok: l.letters.length < 10 },
    );
  }
  const sealed = (key: string) => l.letters.some((d) => d.key === key);
  const post = (key: string, name: string, label: string, text: string) =>
    offer(
      "end",
      "letter-" + key,
      label,
      () => {
        l.letters.push({ key, age: s.age, name });
        cheer(s, 4);
        note(s, text);
      },
      { ok: !sealed(key) && l.letters.length < 10 },
    );
  for (const child of grown(s))
    post(
      child.id,
      child.name,
      `Write ${child.name} a letter for afterwards`,
      `You wrote to ${child.name}. You crossed out the advice and left in the story about the rain. It’s one page. It took you all winter.`,
    );
  post(
    "friend",
    s.people.friend.name,
    `Write ${s.people.friend.name} a letter for afterwards`,
    `You wrote to ${s.people.friend.name}. There are three jokes in it that nobody else alive would get.`,
  );
  if (did(s, "grudge"))
    post(
      "enemy",
      nemesis(s).name,
      `Write ${nemesis(s).name} a letter for afterwards`,
      `You wrote to ${nemesis(s).name}, for afterwards. You numbered the points. You ran out of numbers.`,
    );
  for (const [key, [label, price]] of Object.entries(sendTerms))
    offer(
      "end",
      "send-" + key,
      `Funeral. ${label}${price ? " · " + money(price) + " paid now" : ""}`,
      () => {
        s.cash -= price;
        l.wishes.send = key as Wishes["send"];
        cheer(s, 3);
        note(
          s,
          {
            plain:
              "You chose the plain one. The undertaker said it was very dignified. You could tell what she was thinking about the horses.",
            party:
              "You paid a deposit on a band. They asked for a date. You said you’d let them know.",
            grand:
              "You booked six black horses. You went to meet them. You took carrots, to be on the safe side.",
            sea: "You’ve been down to have a word with the ferry. They’ll slow down. They won’t stop, there’s a timetable.",
            secret:
              "You’ve arranged for there to be nothing at all. You feel like someone who’s got away with something.",
          }[key]!,
        );
      },
      {
        once: false,
        ok: l.wishes.send !== key && (!price || (rich && s.cash >= price)),
      },
    );
  for (const key of ["where", "words"] as const)
    offer(
      "end",
      key,
      key === "where"
        ? "Say where you’d like to be"
        : l.wishes.words && l.wishes.words !== "none"
          ? `Change your last words from “${wordsFor(s, l.wishes.words)}”`
          : "Choose your last words",
      () => {
        s.choice = present(s, key);
      },
    );
  for (const [key, label] of Object.entries(noticeTerms))
    offer(
      "end",
      "notice-" + key,
      "Obituary. " + label,
      () => {
        l.wishes.notice = key as Wishes["notice"];
        note(
          s,
          {
            true: "You’ve left your obituary to the paper. They’ve already got a file. They wouldn’t say how thick.",
            lies: "You’ve written your own obituary. You come out of it extremely well. There’s a bit about popes.",
            short: "You’ve told them one line. You’ve always hated padding.",
          }[key]!,
        );
      },
      { once: false, ok: l.wishes.notice !== key },
    );
  return list;
}

function outlook(s: Life) {
  const l = begin(s);
  const lines: string[] = [];
  if (l.place) lines.push(`You live ${placePhrase(s)}.`);
  lines.push(
    l.body >= 70
      ? "You’re in good shape, and tell people so."
      : l.body >= 45
        ? "Stairs have become a decision."
        : "You plan the day around the chairs.",
  );
  if (l.fog >= 45)
    lines.push(
      "Some days the words are in the wrong drawers. Some days they’re not.",
    );
  else if (l.fog >= 15) lines.push("You’ve started losing the ends of things.");
  if (l.guard) lines.push(`${l.guard.name} looks after your money.`);
  else if (l.say < 45)
    lines.push("People have started talking about you in the kitchen.");
  if (l.carer) lines.push(`${l.carer.name} comes twice a week.`);
  if (l.job)
    lines.push(
      `The job is on. ${plots[l.job.kind].name}. ${l.job.ready ? `You’ve rehearsed ${l.job.ready} ${l.job.ready === 1 ? "time" : "times"}.` : "Nobody’s rehearsed."}`,
    );
  if (l.way) lines.push(`These days, ${wayNow[l.way]}.`);
  for (const c of grown(s)) {
    const w = warmth(s, c.id);
    lines.push(
      w >= 70
        ? `${c.name} rings most days.`
        : w >= 40
          ? `${c.name} rings on Sundays.`
          : w >= 20
            ? `${c.name} rings when there’s a reason.`
            : `${c.name} doesn’t ring.`,
    );
  }
  return lines.join(" ");
}
const wayNow: Record<Way, string> = {
  menace: "you’re a menace",
  romantic: "you’re a romantic",
  miser: "you’re watching every cent",
  rebel: "you’re making trouble",
  recluse: "you’re seeing nobody",
  head: "you’re running the family",
  rover: "you’re rarely in",
};
export function latePlan(s: Life, section?: Section): Choice {
  const all = deals(s);
  const options: Record<string, string> = {};
  if (section) {
    for (const [id, deal] of all)
      if (deal.section === section) options[id] = deal.label;
    options["late:menu"] = "Back to growing old";
    return {
      title: sections[section],
      text: {
        way: "It carries on each year until you change your mind. People will remember it.",
        dream:
          "You’ve less to lose than you’ve ever had, and nobody’s looking at you.",
        family: `${outlook(s)} You have ${money(Math.max(0, s.cash))} in savings.`,
        help: outlook(s),
        end: "You can change any of this until you can’t. Letters stay sealed until the funeral.",
      }[section],
      options,
    };
  }
  for (const [key, label] of Object.entries(sections) as [Section, string][])
    if ([...all.values()].some((d) => d.section === key))
      options["late:go:" + key] = label;
  options["late:back"] = "Back to life";
  return { title: "Growing old", text: outlook(s), options };
}
export function lateLabel(s: Life) {
  const l = s.late;
  return (
    "Growing old" +
    (l?.place ? " · " + placeName(s) : l?.job ? " · The job" : "")
  );
}
export function menuAction(s: Life, id: string) {
  if (!canGrowOld(s)) return false;
  if (id === "late:back") return true;
  if (id === "late:menu") {
    s.choice = latePlan(s);
    return true;
  }
  if (id.startsWith("late:go:")) {
    const section = id.slice(8);
    if (!Object.hasOwn(sections, section)) return false;
    s.choice = latePlan(s, section as Section);
    return true;
  }
  const deal = deals(s).get(id);
  if (!deal) return false;
  deal.run();
  s.mood = clamp(s.mood);
  return true;
}
