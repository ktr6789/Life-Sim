import { threads, nextThreads, type Scene } from "./threads";
import type { Life, Choice } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { clamp, money } from "../relationships/shared";
import { available, note, type Call, type Haul } from "./state";
import { flying, illicit, type Load } from "./routes";

const scenes: Record<Exclude<Call, keyof typeof threads>, Scene> = {
  auction: [
    "Lot nineteen",
    "Your old seat is being sold at auction. The split in the vinyl still has your bus ticket in it.",
    [
      "Bid for it",
      "You found enough loose change underneath for a bus home.",
      -65,
    ],
    [
      "Let it go",
      "A young driver tried it for size. The springs held.",
      0,
      "3",
    ],
  ],
  locker: [
    "The spare locker",
    "Dot has a parcel of things nobody claimed after your last shift. A wedding ring is taped to the lid.",
    [
      "Trace the owner",
      "Vic recognised the inscription. He had paid for it twice.",
      0,
      "4",
    ],
    ["Post it back", "Dot added it to a string of keys above the desk.", -15],
  ],
  fare: [
    "A lift east",
    "A van stops beside you in the rain. The driver knows you from an old depot photograph.",
    [
      "Take the lift",
      "You could still tell the next bend by the sound of the tyres.",
      0,
      "3",
    ],
    [
      "Pay for the fuel",
      "The driver kept the receipt inside the sun visor.",
      -60,
    ],
  ],
  turning: [
    "One last turn",
    "They want you to open the new turning circle. Somebody has painted your name on the kerb.",
    [
      "Cut the ribbon",
      "A bus took the corner wide and missed your name by inches.",
      0,
      "3",
    ],
    [
      "Send Dot a speech",
      "You heard her read it over the radio. She did all the voices.",
      0,
      "2",
    ],
  ],
  nell: [
    "Seat number one",
    "Nell finds you after twenty years. She runs the town orchestra now. There’s a seat for you in the cello section. She remembers what you said about never getting lessons.",
    [
      "Take the bow",
      "Nell put a pencil mark where your thumb went. You made a noise like a ferry leaving.",
    ],
    [
      "Sit out front",
      "Nell played the tune you used to whistle at the wheel. She got the end wrong. So had you.",
    ],
  ],
  vic: [
    "Two sets of books",
    "Vic used to race you to the pass. Now he wants you to sign a statement about the hours you both worked.",
    [
      "Sign it",
      "Vic won back pay for eleven drivers. He sent your share in a biscuit tin.",
      1400,
    ],
    [
      "Refuse",
      "Vic posted you a copy anyway. Your name came up on every page.",
    ],
  ],
  bell: [
    "A leaving present",
    "Bell is retiring from customs. She wants to know what you carried on the night she nearly had you.",
    [
      "Tell her",
      "Bell took a little notebook from her bag. Your answer was already in it.",
    ],
    [
      "Buy her tea instead",
      "Bell produced a receipt for the tea. She asked you to declare it.",
    ],
  ],
  ira: [
    "The other name",
    "Your co-pilot Ira has two names. One is on a licence. The other still appears on a list of people missing after a border raid. Ira wants to send word home.",
    [
      "Lend your phone",
      "You flew the next leg alone. Ira’s brother came to collect the uniform.",
    ],
    [
      "Ask Ira to stay",
      "Ira tore up the number. For years you found little blue squares in the cockpit.",
    ],
  ],
  radio: [
    "Last call",
    "After 35 years you finally see Dot from dispatch. You know her by the way she says nine. She’s at the counter asking for a job.",
    [
      "Share the shift",
      "You did the numbers. Dot did the voices. Everyone on the radio knew her at once.",
    ],
    [
      "Let her apply alone",
      "Dot got the job. At nine precisely your phone rang. Neither of you could stop laughing.",
    ],
  ],
  widow: [
    "The empty chair",
    "The family of the person who died asks to meet. They want to know what happened in the hour before the crash.",
    [
      "Go alone",
      "You answered what you could. When you got the time wrong a woman opened a file and read it back.",
    ],
    ["Write instead", "You sent a letter. No one wrote back."],
  ],
  union: [
    "The toll gate",
    "Five years on, Vic has a cheque for the drivers who blocked the road. Two names are missing.",
    [
      "Wait for everyone",
      "Vic came back on foot with two more envelopes.",
      900,
    ],
    [
      "Take yours",
      "One of the missing drivers had brought you hot food every night.",
      1200,
    ],
  ],
  dog: [
    "The number on the collar",
    "A retired greyhound turns up at your door. A woman from the kennels says it keeps trying to climb into white vans.",
    [
      "Keep the dog",
      "For the rest of its life it slept sitting up against the front door.",
    ],
    [
      "Ring the old number",
      "A boy answered. You heard him run the whole length of the house.",
    ],
  ],
  heart: [
    "A birthday card",
    "A stranger sends a card every year on the date of the transplant. This time it contains a wedding invitation.",
    ["Go", "The bride made you dance with the ambulance driver."],
    [
      "Send a card",
      "You wrote that it had been a beautiful night to fly. You remembered every cloud.",
    ],
  ],
  island: [
    "The postbag",
    "The island school has closed. The last teacher saved the letters the children wrote to the pilot.",
    ["Read them", "Seven children wanted your job. One wanted your dog."],
    ["Give them to the archive", "They filed you under Public Transport."],
  ],
  home: [
    "Two cups",
    "Dot offers an extra shift. Someone has laid out breakfast for two at home.",
    ["Go home · clear fatigue", "You stayed long enough for the second pot."],
    ["Work", "You took a photograph of the table before you left.", 750],
  ],
  crate: [
    "A breathing box",
    "The crate says OFFICE CHAIRS. There’s a wet nose at one of the holes.",
    ["Call Bell", "Bell found six pups and a very tired mother."],
    ["Send it back", "The same crate came past you twice more that day."],
  ],
  names: [
    "Roll call",
    "A man from the border asks you to name the others who travelled with him. He’s looking for his sister.",
    ["Pass his number on", "Someone phoned him before you hung up."],
    ["Keep quiet", "He left a picture. You knew the coat."],
  ],
  fog: [
    "Half a mile",
    "Vic wants you to go first into the fog. He says your tail lights are brighter.",
    [
      "Pull over",
      "Vic pulled in behind you. He admitted he couldn’t see your lights at all.",
    ],
    [
      "Lead",
      "Halfway up the hill Vic turned back. You finished his round too.",
      600,
    ],
  ],
  boots: [
    "Size eleven",
    "Dot has put you down for safety boots. You work sitting down. She says that’s how the last pair lasted so well.",
    ["Take them", "You found the last driver’s shopping list in the toe."],
    ["Take cash", "Dot counted it out in parking coins.", 80],
  ],
  tiger: [
    "Loose freight",
    "A radio call warns of a tiger by the depot. The circus says it’s made of plaster.",
    ["Check", "You tapped it. A small man inside asked you to stop."],
    ["Wait", "The tiger caught the afternoon bus."],
  ],
  pie: [
    "The pie account",
    "The cafe has put your name on a pie. There’s a bill for the sign.",
    ["Pay the bill", "You got a corner of the sign to take home.", -90],
    ["Demand royalties", "They changed one letter and named it after Vic."],
  ],
  piano: [
    "Upstairs",
    "The invoice says ground floor. The piano is in the attic.",
    [
      "Hire help",
      "Four sisters took it apart in silence and played it downstairs.",
      -350,
    ],
    [
      "Walk away",
      "The owner followed you down the street playing a mouth organ.",
    ],
  ],
  fuel: [
    "The favour",
    "Vic needs fuel money. Last winter he took your best customer.",
    ["Lend it", "Vic sent back the customer. He kept the money.", -220],
    [
      "Say no",
      "He sold his spare wheel. You saw him buying it back in spring.",
    ],
  ],
  lamp: [
    "Night light",
    "A child flashes a torch from a farmhouse every time you pass.",
    ["Flash back", "The whole upstairs lit up."],
    ["Keep going", "On the return trip a second torch had joined in."],
  ],
  stamp: [
    "Open late",
    "The depot clerk is asleep on the stamp pad. You need a signature.",
    ["Wake him", "He signed backwards. The date on his cheek was yesterday."],
    ["Wait", "He woke up and made two coffees."],
  ],
  seat: [
    "An empty seat",
    "A man wants to pay for an empty seat beside him. He says he made the booking before his wife died.",
    ["Leave it empty", "He folded her coat over the back."],
    ["Refund him", "He asked you to put it towards someone else’s ticket."],
  ],
  map: [
    "A paper town",
    "There’s a town on Dot’s map that nobody can find. She offers a prize.",
    [
      "Look for it",
      "You found one chimney and a letter box. Dot accepted the photograph.",
      180,
    ],
    [
      "Ask the post office",
      "The postmaster said he was born there. He wouldn’t say where.",
    ],
  ],
  wings: [
    "On the sleeve",
    "A new pilot has sewn the stripes on upside down. Nobody else has said anything.",
    ["Tell her", "She handed you a needle. You did the second sleeve."],
    ["Leave it", "By Friday the whole crew wore them that way."],
  ],
  lift: [
    "Little wheels",
    "The depot cat has stopped walking. It still gets from one end of the yard to the other.",
    ["Follow it", "It had learnt the forklift timetable."],
    ["Ask Dot", "Dot said it was on the payroll."],
  ],
  storm: [
    "Weather delay",
    "The roof comes off the waiting room. The passengers are voting on who should tell the manager.",
    ["Volunteer", "He asked whether the roof had gone far."],
    ["Find the roof", "It had landed neatly over the smoking area."],
  ],
  road: [
    "The bypass",
    "The new bypass will save you an hour. The old cafe will be gone by June.",
    ["Take the old road", "They let you keep the salt shaker."],
    ["Save the hour", "You spent it in the queue at the new cafe."],
  ],
  tin: [
    "The collection",
    "The yard is collecting for Dot’s birthday. Nobody knows when it is.",
    ["Put in a note", "Dot spent it on a cake with a question mark.", -20],
    ["Ask Dot", "She gave you three different dates."],
  ],
};
function pool(s: Life, q: Haul) {
  const late: Call[] = [],
    work: Call[] = [];
  const due = (key: Call, age?: number, delay = 5) => {
    if (age !== undefined && s.age - age >= delay) late.push(key);
  };
  const took = (l: Load) =>
    q.runs.find((r) => r.load === l && r.result === "paid")?.age;
  due("nell", took("lift"), 20);
  due("radio", q.from, 35);
  due("widow", q.runs.find((r) => r.result === "death")?.age);
  due("bell", q.runs.find((r) => illicit.includes(r.load))?.age, 12);
  due("union", took("convoy"));
  due("dog", took("dogs"), 7);
  due("names", took("people"), 9);
  due("heart", took("hearts"), 11);
  due("island", took("mail"), 15);
  if (!q.end) {
    if (q.runs.some((r) => flying(r.route)))
      work.push("ira", "seat", "wings", "storm");
    if (q.runs.some((r) => !flying(r.route)))
      work.push("vic", "fog", "piano", "road", "fuel");
    work.push(
      "home",
      "crate",
      "boots",
      "tiger",
      "pie",
      "lamp",
      "stamp",
      "map",
      "lift",
      "tin",
    );
  }
  const unseen = (k: Call) => !q.answers[k];
  if (q.end) work.push("auction", "locker", "fare", "turning");
  const extra = nextThreads(s, q);
  const waiting = [...late.filter(unseen), ...extra.follow];
  if (
    waiting.length &&
    (q.end || !extra.work.length || yearRoll(s, "haul:priority") < 0.72)
  )
    return waiting;
  if (extra.work.length && yearRoll(s, "haul:route") < 0.68) return extra.work;
  return [...work.filter(unseen), ...extra.work, ...waiting];
}
export function haulBirthday(s: Life, answer?: string): Choice | null {
  const q = s.haul;
  if (
    !q ||
    !available(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length ||
    Object.values(q.answers).some((a) => a.age === s.age)
  )
    return null;
  if (
    !answer &&
    (quietYear(s, true) || yearRoll(s, "haul:call") >= (q.end ? 0.055 : 0.265))
  )
    return null;
  const list = pool(s, q);
  if (!list.length) return null;
  const key = answer
    ? (answer.split(":")[2] as Call)
    : list[Math.floor(yearRoll(s, "haul:who") * list.length)];
  if (!Object.hasOwn(scenes, key) && !Object.hasOwn(threads, key)) return null;
  const [title, text, a, b] = Object.hasOwn(threads, key)
    ? threads[key as keyof typeof threads][1]
    : scenes[key as keyof typeof scenes];
  const options: Record<string, string> = {};
  for (const [yes, [name, line, pay = 0, effect]] of [
    [true, a],
    [false, b],
  ] as const) {
    const mood =
      effect && !isNaN(Number(effect))
        ? Number(effect)
        : !effect && !pay
          ? yes
            ? 2
            : 1
          : 0;
    const tag =
      effect === "safe"
        ? "crash risk -2%"
        : effect === "ice"
          ? "ice risk -3%"
          : effect === "block"
            ? "lose spraying"
            : effect === "jets"
              ? "lose lunch flights"
              : effect === "rest"
                ? "clear fatigue"
                : effect === "bond" && s.dating
                  ? s.people.peer.name + " +6"
                  : mood
                    ? "mood " + (mood > 0 ? "+" : "") + mood
                    : "";
    if (pay < 0 && s.cash < -pay) continue;
    const id = "haul:event:" + key + ":" + (yes ? "a" : "b");
    options[id] =
      name +
      (tag ? " · " + tag : "") +
      (key === "home" && s.dating
        ? " · " + s.people.peer.name + (yes ? " +4" : " -4")
        : "") +
      (pay ? " · " + (pay > 0 ? "earn " : "") + money(Math.abs(pay)) : "");
    if (id === answer) {
      q.answers[key] = { age: s.age, yes };
      s.cash += pay;
      s.mood = clamp(s.mood + mood);
      if (effect === "rest") q.tired = 0;
      if (effect === "bond" && s.dating)
        s.people.peer.closeness = clamp(s.people.peer.closeness + 6);
      note(s, line);
      if (key === "home" && yes) q.tired = 0;
      if (key === "home" && s.dating)
        s.people.peer.closeness = clamp(
          s.people.peer.closeness + (yes ? 4 : -4),
        );
    }
  }
  if (Object.keys(options).length < 2) {
    const id = "haul:event:" + key + ":pass";
    options[id] = "Turn it down · mood -1";
    if (answer === id) {
      q.answers[key] = { age: s.age, yes: false };
      s.mood = clamp(s.mood - 1);
      note(s, "You had to turn it down.");
    }
  }
  return answer && !options[answer] ? null : { title, text, options };
}
