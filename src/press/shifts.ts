import type { Life } from "../life";
import { clamp, spendEnergy } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { finish, note, ratings, run, type Press } from "./state";

type Add = (id: string, label: string, energy?: number, cash?: number) => void;
const danger = (q: Press) => ((q.run?.trips ?? 0) >= 4 ? 3 : 1);
const bulletins = [
  [
    "a missing ferry",
    "The tracking aerial had fallen off. The ferry came in as you went to air.",
    "The captain waved behind the reporter under the word VANISHED.",
  ],
  [
    "a run on a bank",
    "The queue was for the bakery next door. You got the last bun.",
    "You said the bank was in trouble. By closing time it was.",
  ],
  [
    "lights over the valley",
    "The balloon club sent a map. It matched every sighting.",
    "You put a question mark after INVASION. It vanished on small sets.",
  ],
  [
    "the school closure",
    "You read out the dates of the plumbing work. Three days off.",
    "You sent a crew for the last farewell. Classes resumed on Thursday.",
  ],
  [
    "a poisoned lake",
    "The lab rang back. The pink was a reflection off the new flats.",
    "The swimming club heard your warning halfway through its fundraiser.",
  ],
  [
    "the minister’s car",
    "The driver was teaching a learner. You cropped out the shaking hands.",
    "You played the swerve six times. The learner gave up driving.",
  ],
  [
    "an empty dam",
    "You showed the second reservoir. The fishing boats were still tied up there.",
    "The line outside the bottled water depot stretched past a working fountain.",
  ],
  [
    "a teachers’ walkout",
    "You caught the teachers on their way back from a fire drill.",
    "Parents took the day off. The teachers turned up.",
  ],
  [
    "a hospital ghost",
    "It was a light coat on the back of a moving trolley. The porter took a bow.",
    "A crowd gathered by the ward. The night porter took the back stairs.",
  ],
  [
    "a bridge for sale",
    "You found the missing word on the second page. Model.",
    "The minister had to go on air in a hard hat.",
  ],
  [
    "a town with no doctor",
    "You waited for the surgery to open. The new doctor let you take the first number.",
    "The new doctor spent the morning answering calls from recruiters.",
  ],
  [
    "a sinking tower",
    "The surveyor showed you the old photographs. The whole street leans.",
    "The estate agent cancelled six viewings. The pavement filled with tripods.",
  ],
  [
    "a break at the mint",
    "You let the union explain the difference between a break and a break-in.",
    "The guard on the gate watched himself running backwards on the news.",
  ],
];
const bulletin = (s: Life) =>
  bulletins[(s.press!.run?.broadcasts ?? 0) % bulletins.length];
export function shifts(s: Life, add: Add) {
  const q = s.press!,
    t = q.run;
  const open = t?.shift !== s.age;
  if (q.desk === "tv") {
    if (open) {
      add(
        "shift:verify",
        "Check before air · ratings −5 · gain 6 readership",
        5,
      );
      add(
        "shift:hype",
        "Lead with the rumour · ratings +13 · lose 7 readership",
      );
    }
    return (
      " " +
      (t?.answers.sponsor?.first ? "Late edition" : "Six at Six") +
      " · ratings " +
      ratings(q) +
      "/100. At 65 ratings the sponsor pays another $3,000 a year." +
      (open ? " Tonight’s lead is " + bulletin(s)[0] + "." : "")
    );
  }
  if (q.desk === "war") {
    if (open) {
      add(
        "shift:cross",
        "Cross the line · earn $10,500 · " +
          danger(q) +
          "% death · 15% injury (−15 fitness) · 10% capture",
        12,
      );
      add("shift:wire", "Work from home with Seli · earn $1,800 · safe", 5);
    }
    return (
      " Orra · " +
      (t?.trips ?? 0) +
      " trips. Paid per assignment. Capture or injury ends the posting. Death risk rises to 3% after four trips."
    );
  }
  if (!open) return "";
  if (q.desk === "independent") {
    add("shift:free", "Deliver free copies · gain 9 readership", 5, 650);
    add("shift:ads", "Sell the cover · earn $1,200 · lose 6 readership");
  }
  if (q.desk === "editor") {
    add("shift:staff", "Back the investigations team · gain 7 readership", 8);
    add("shift:chain", "Run the chain insert · earn $900 · lose 4 readership");
  }
  return "";
}

// Recurring paid work gets a short receipt with this year's figures.
function receipt(s: Life, text: string, mood: number, reach: number) {
  const before = s.press!.readers;
  note(
    s,
    text +
      (before === clamp(before + reach)
        ? ""
        : " Readership " + before + " → " + clamp(before + reach) + "."),
    mood,
    reach,
  );
}
export function work(s: Life, job: string) {
  const q = s.press!,
    t = run(q);
  t.shift = s.age;
  switch (job) {
    case "verify":
    case "hype": {
      const check = job === "verify";
      if (check) spendEnergy(s, 5);
      else t.distort++;
      t.ratings = clamp(t.ratings + (check ? -5 : 13));
      note(
        s,
        bulletin(s)[check ? 1 : 2] + " Ratings · " + t.ratings + ".",
        check ? 2 : -1,
        check ? 6 : -7,
      );
      t.broadcasts++;
      break;
    }
    case "cross": {
      spendEnergy(s, 12);
      const death = danger(q),
        roll = yearRoll(s, "newsroom:cross") * 100;
      t.trips++;
      if (roll < death) {
        finish(s, "lost");
        s.end = s.age;
        return;
      }
      s.cash += 10500;
      if (roll < death + 25) {
        q.desk = "tip";
        if (roll < death + 15) {
          t.injured++;
          s.fitness = clamp(s.fitness - 15);
          note(
            s,
            "A blast blew in the hotel windows. You came home with a ringing ear and a freelance contract. −15 fitness.",
            -8,
          );
        } else {
          t.captured++;
          note(
            s,
            "They held you for eleven weeks. Seli Venn, your interpreter, recognised a bell on the proof-of-life tape. You came home to a freelance job.",
            -14,
          );
        }
      } else
        note(
          s,
          [
            "Seli Venn met you at the Hotel Minnow in Orra. Your interpreter charges by the day. It keeps two children and a father in a room above the laundry.",
            "Back in Orra, you found your old room full of radio equipment. Seli got you a bed in the linen cupboard.",
            "The hotel clerk knew your passport number. You had to look it up.",
            "Seli took you to see a school open. Six children and a teacher arrived by boat.",
            "You gave the hotel as your permanent address. The clerk crossed it out.",
            "The road into Orra has two names now. Seli wrote both on your sleeve.",
          ][(t.trips - 1) % 6],
          t.trips > 3 ? -5 : 1,
          5,
        );
      break;
    }
    case "wire":
      spendEnergy(s, 5);
      s.cash += 1800;
      receipt(
        s,
        [
          "Seli translated the list of missing people.",
          "You checked a convoy report with Seli.",
          "Seli filed the prices at the market.",
          "You helped Seli put the school roll on the wire.",
          "Seli counted the lights burning after curfew.",
        ][s.age % 5] + " You each earned $1,800.",
        2,
        2,
      );
      break;
    case "free":
      spendEnergy(s, 5);
      s.cash -= 650;
      receipt(
        s,
        "Free copies went to " +
          [
            "the clinic",
            "the wharf",
            "the library",
            "the station",
            "the market",
          ][s.age % 5] +
          " for $650.",
        2,
        9,
      );
      break;
    case "ads":
      s.cash += 1200;
      receipt(
        s,
        [
          "A furniture shop",
          "A garage",
          "A baker",
          "A carpet warehouse",
          "A builder",
          "An auctioneer",
          "A courier",
        ][s.age % 7] + " bought the cover for $1,200.",
        -1,
        -6,
      );
      break;
    case "staff":
      spendEnergy(s, 8);
      receipt(
        s,
        "You backed a month’s reporting on " +
          [
            "council expenses",
            "water bills",
            "the courts",
            "school lunches",
            "emergency beds",
          ][s.age % 5] +
          ".",
        3,
        7,
      );
      break;
    case "chain":
      s.cash += 900;
      receipt(
        s,
        "The chain paid $900 for " +
          [
            "a shopping insert",
            "a travel guide",
            "a property pull-out",
            "the centre spread",
            "a list of bargains",
          ][s.age % 5] +
          ".",
        -1,
        -4,
      );
  }
}
