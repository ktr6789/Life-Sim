import type { Life } from "../life";
import { clamp } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { lately, vary } from "../wording";
import { noticed, nothingYears } from "./aims";
import { context, type Context } from "./events";
import {
  begin,
  bond,
  chance,
  did,
  employed,
  first,
  firstYear,
  hire,
  idle,
  later,
  mixed,
  move,
  note,
  onJob,
  part,
  startAfresh,
  strain,
  sync,
  who,
  type Way,
} from "./state";

// Things you did at work that came back years later as a line in the journal.
const news: Record<string, (c: Context) => string> = {
  "n:surgeon": () =>
    "Mr Lascelles retired. At the party he took you to one side and held out both hands, and they were shaking. “Thirteen,” he said. “You counted as well.” The thirteenth had been in March.",
  "n:warren": () =>
    "A tall young man came up to you at a bus stop. “I’m Warren,” he said. “From the cupboard.” You’ve still got the towel. You’d always thought you’d know what to say.",
  "n:kasper": ({ did }) =>
    did("ed:kept")
      ? "A book about pigeons won a prize. The front page says, “For the one who didn’t sign.” Kasper Dunn wore a suit to collect it. The sleeve was slightly burnt."
      : did("ed:lost")
        ? "A man in a minibus company jacket shouted your name across a petrol station. It was Kasper Dunn. He’s got nine minibuses. He put his seat belt on before he waved."
        : "You saw Kasper Dunn outside the station. He knew you straight away. He asked how the college was, and he really wanted to know.",
  "n:rory": () =>
    "Rory Prewett designed a footbridge. It’s in the paper, in two halves. He’s spelled his name right in the apology.",
  "n:covered": ({ whom }) =>
    `${whom("fo:covered")} has opened a restaurant. On the bottom of the menu, very small, it says, “No nuts. Ever. Thank you.” Your table’s always free.`,
  "n:imogen": () =>
    "They let Imogen Vale out. Somebody else had confessed, on a boat. She came to see you with her son, who’s taller than she is. He shook your hand and didn’t let go for a bit.",
  "n:brian": () =>
    "You had a letter from Brian, whose account you once deleted. He’d thought about it a lot. He’d gone on to delete everything else, moved to an island and got a goat. It’s called Table.",
  "n:dog": () =>
    "Waffles, the sad dog you put on the cancel button, has been banned in eleven countries. A judge watched him for forty minutes and had to leave the room.",
  "n:glenn": () =>
    "You were served at a petrol station by a man called Glenn. He’d lost a house once. “Somebody moved up one,” he said. He gave you the right change.",
  "n:tin": () =>
    "The old lady with the biscuit tin in her wall died. In her diary she’d written, “Told the electricians about the wall so they’d find it. Lovely people. They must have needed it.”",
  "n:retract": () =>
    "A student wrote to you. She’d checked her own thermometer because of you. It was wrong as well. It’s been wrong everywhere. There’s going to be a conference.",
  "n:milk": () =>
    "A girl of about twelve gave you an envelope outside the shop. It had the price of four tins in it, and a school photo. Her mother was waiting by the trolleys. She nodded.",
  "n:torch": () =>
    "The big yellow painting turned up in a bishop’s bathroom. The bishop says that he’d no idea. He says it was given to him by a brave young guard.",
  "n:floor": () =>
    "The student who’d copied, and then wrote it again on your floor, has got a first. There was a card under your door. It said “Oh. Oh, I see.”",
  "n:fern": () =>
    "A building in the middle of town won a prize for its stairs. The architect couldn’t be found. You know which fern he’s behind, or you knew.",
  "n:howard": ({ s }) =>
    `Howard, whom you sacked over his own cake, has started a cake shop. It’s called Friday. He’s ${s.cash > 0 ? "doing much better than you" : "asked if you’d like a job"}. There’s a lemon one named after you, and it’s quite sour.`,
  "n:stapler": ({ whom }) =>
    `The villa was on the news. The police had found the file from when ${whom("let down")} first told them, with nothing in it but a name and “one person only”. You’ve still got the stapler.`,
  "n:fall": ({ s, boss, mate }) => {
    move(s, -14);
    bond(s, "boss", -10);
    return `${boss} has a new favourite. They laughed at something about a pipe. You’ve lost the window, the Friday and the cake. ${mate} moved up at lunch, after a moment, to let you in.`;
  },
  "n:monster": ({ whom }) =>
    `You saw ${whom("monster")} in a garden centre, being shouted at by a much older woman. “That’s a two,” she was saying. You put your plant down and left them to it.`,
  "n:goodone": ({ whom }) =>
    `${whom("let go")}’s company was sold for eleven million. The four people who’d gone got a share each. ${whom("let go")} sent you a chair.`,
  "n:wednesdays": ({ whom }) =>
    `You were ill for a fortnight, and when you got back all of your work had been done, in colour. ${whom("wednesdays")} said it had been like that when they came in.`,
  "n:sentoff": ({ whom }) =>
    `${whom("sent off")}, whom you once sent off with a good reference, was on television, explaining something. At the end they were asked where they’d learned it. They said your name. They even spelled it.`,
  "n:empty": ({ whom }) =>
    `You ran into ${whom("feud:won")} on the ferry. You’d both got older. You talked for an hour about ceilings, and it was the best conversation you’ve had for years. Then it docked.`,
  "n:cactus": ({ whom }) =>
    `You got a postcard of a desert from ${whom("mutiny:won")}. “Best thing that ever happened,” it said. The cactus is planted out, and it’s nine feet tall.`,
  "n:letter": () =>
    "There’s a letter going round with thirty-one signatures on it. It’s about you. You recognised most of it. You’d written it.",
  "n:speech": () =>
    "A stranger in a queue did your speech. They did all of it, to a man at a till, including the biscuits. They’d learned it at school.",
  "n:folder": () =>
    "There’s a statue of a person holding a folder in the square where your old office was. Nobody knows who paid for it. There’s a menu in the folder.",
};
export const newsKeys = Object.keys(news);

const habits: Record<Way, (c: Context) => string[]> = {
  climber: ({ boss, mate }) => [
    `You found out what ${boss} likes, and by June you liked it too.`,
    "You sat next to somebody important on a train by accident. It had taken three weeks to arrange.",
    `${mate} asked if you were coming for a drink. You asked who else was going.`,
    "You learned the names of all the directors’ dogs, and one director.",
  ],
  coaster: ({ boss }) => [
    "You left at five every day. At four, on Fridays. The building is still up.",
    "You’ve found a corridor that isn’t on the plans. There’s a sofa in it.",
    `${boss} asked how the project was going. You said it was “with them”. ${boss} nodded.`,
    "You finished the crossword on more days than you didn’t.",
  ],
  craft: () => [
    "You did it again from the beginning because of something nobody else could see.",
    "You bought a better version of a small tool. You’ve been thinking about it all year.",
    "Somebody asked how you’d got it so smooth. You talked for an hour and ten minutes.",
    "You got one thing exactly right, on a Tuesday in October. You didn’t tell anyone.",
  ],
  saint: ({ mate }) => [
    `You did nineteen of other people’s shifts. ${mate} did one of yours and it’s come up twice.`,
    "You remembered everybody’s birthday. Somebody remembered that you do that.",
    "Three people cried in your car. You’ve started to keep tissues in the door.",
    "You organised the collection for a man who never liked you. He got a very good lamp.",
  ],
  snake: ({ rival, mate }) => [
    `You copied someone in. ${rival} went the colour of paper.`,
    `You told ${mate} that you were worried about ${rival}. You told ${rival} that you were worried about ${mate}.`,
    "You were first to say well done to somebody whose idea it hadn’t been. You knew whose it had been.",
    "You kept a list. It’s alphabetical now.",
  ],
  union: ({ boss }) => [
    "You got everybody eleven extra minutes. It took nine months. People do nothing in them, beautifully.",
    `${boss} moved a meeting to a boat so that you couldn’t come. You’ve got a cousin with a boat.`,
    "You read out rule 12 in the lift, and a man was given his chair back.",
    "You won a kettle for the third floor. There was a small parade.",
  ],
  hopper: () => [
    "Your lanyards would go right round the house.",
    "Someone at work asked how long you’d been there. You both had to think.",
    "You’ve got four first aid certificates and no idea where anything is.",
  ],
  workaholic: ({ partner }) => [
    partner
      ? `${partner} had dinner with your coat on the chair, for company.`
      : "You ate forty dinners out of the same machine. You’ve got a favourite button.",
    "You took a day off and rang to see how it was going.",
    "The lights go off at nine unless somebody moves. You’ve learned to wave.",
    "You answered an email at a wedding. It was from the groom.",
  ],
};

export function workingYear(s: Life) {
  if (!s.working && !(mixed(s) && onJob(s) && s.age >= firstYear)) return;
  const w = begin(s);
  if (w.black !== undefined && s.age >= w.black) delete w.black;
  // Their last day at work is the day before the pension starts.
  if (s.age === retirementAge && employed(s) && w.served >= 3 && mixed(s))
    later(s, "leaving", 0);
  // One piece of old news a year.
  const old = w.due.find((d) => d.age <= s.age && Object.hasOwn(news, d.key));
  if (old && s.age < s.end) {
    w.due.splice(w.due.indexOf(old), 1);
    note(s, news[old.key](context(s)));
  }
  if (idle(s)) {
    w.idle++;
    move(s, -3, -2);
    return;
  }
  if (!onJob(s)) return;
  w.served++;
  const way = w.way;
  if (way) {
    w.years[way] = (w.years[way] ?? 0) + 1;
    follow(s, way);
    if (chance(s, "habit") < 0.3) {
      const line = vary(s, habits[way](context(s)));
      if (!lately(s, line, 12)) note(s, line);
    }
  }
  doNothing(s);
  // The same chair gets a little flatter every year, unless you love the thing itself.
  if (way !== "craft") move(s, 0, -1);
  if (w.spark < 20) {
    s.mood = clamp(s.mood - 3);
    if (!lately(s, "car park", 6))
      note(
        s,
        mixed(s)
          ? vary(
              s,
              [
                "You’ve started sitting in the car park until the very last minute. There are a few of you. You nod.",
                "You ate your lunch in the car park, facing the hedge. You know the hedge quite well now.",
                "You drove into the car park at work, and once round it, and out again. Then you went back in, because it was Tuesday.",
              ],
              0,
            )
          : "You’ve started sitting in the car park until the very last minute. There are a few of you. You nod.",
      );
  }
  // Nobody leaves while something’s about to happen to them.
  if (
    mixed(s) &&
    !old &&
    !w.aim &&
    !w.due.some((d) => d.key.startsWith("aim-"))
  )
    comings(s);
}
function follow(s: Life, way: Way) {
  const w = s.working!;
  const energy = (by: number) => {
    s.energy = clamp(s.energy + by);
  };
  if (way === "climber") {
    move(s, 3);
    bond(s, "mate", -2);
    bond(s, "boss", 2);
  } else if (way === "coaster") {
    energy(10);
    move(s, -2, 1);
  } else if (way === "craft") {
    s.skill = clamp(s.skill + 1);
    move(s, 0, 1);
  } else if (way === "saint") {
    energy(-10);
    bond(s, "mate", 4);
    bond(s, "kid", 4);
    bond(s, "rival", 2);
    move(s, 1);
  } else if (way === "snake") {
    move(s, 4, -2);
    bond(s, "rival", -3);
  } else if (way === "union") {
    bond(s, "mate", 3);
    bond(s, "rival", 1);
    bond(s, "boss", -4);
    move(s, -1, 1);
  } else if (way === "workaholic") {
    energy(-15);
    move(s, 4, -2);
    s.cash += 1000;
    if (s.age % 2) strain(s, 1);
    if (s.dating) s.people.peer.closeness = clamp(s.people.peer.closeness - 2);
  } else if (s.age - w.joined >= 3 && !w.aim) {
    startAfresh(s);
    sync(s);
    move(s, 0, 12);
    s.cash += 1500;
    note(
      s,
      vary(s, [
        `You moved on. The new place gave you $1,500 and a mug. Your boss is ${who(s, "boss")!.name}. You’ll know them for three years.`,
        `You changed jobs again. They’d already printed the wrong name on the door, and you’ve kept it. ${first(who(s, "boss")!.name)} is in charge.`,
        `You left before the leaving card had got all the way round. There’s a new desk, a new lanyard and somebody called ${first(who(s, "mate")!.name)} who’s saved you a seat.`,
      ]),
    );
  }
}
// Doing nothing is the only ambition that looks after itself.
function doNothing(s: Life) {
  const { aim } = s.working!;
  if (aim?.kind !== "nothing" || aim.steps >= nothingYears) return;
  aim.steps++;
  s.energy = clamp(s.energy + 10);
  if (aim.steps === nothingYears) later(s, "aim-nothing", 0);
  else if (chance(s, "noticed") * 100 < noticed(context(s)))
    later(s, "aim-caught", 0);
}
// People have lives of their own. Mostly you hear about it in the kitchen.
function comings(s: Life) {
  const draw = chance(s, "comings");
  const c = context(s);
  if (draw < 0.05 && c.w.served > 3) {
    part(s, "boss", "moved");
    const next = first(who(s, "boss")!.name);
    note(
      s,
      vary(s, [
        `${c.boss} left to spend more time with a boat. ${next} has the office now, and has asked everyone for a fun fact.`,
        `${c.boss} was moved to head office, which is a thing that they do. The new boss is ${next}. The plant’s been moved twice.`,
        `${next} is your boss now. ${c.boss} left a note in the drawer. It says “Good luck”, and it’s underlined.`,
      ]),
    );
  } else if (draw < 0.08 && c.has("kid") && s.age - who(s, "kid")!.from >= 3) {
    part(s, "kid", "moved");
    note(
      s,
      c.bond("kid") >= 50
        ? `${c.kid} got a job in another town, and cried, and left you the notebook. They’d written down things you don’t remember saying.`
        : `${c.kid} left. You found out from the cake.`,
    );
  } else if (draw < 0.11 && c.bond("rival") < 70) {
    part(s, "rival", "moved");
    note(
      s,
      `${c.rival} left for something better, and made sure you knew. The new one is called ${first(who(s, "rival")!.name)}, and was colour-coding by lunch.`,
    );
  } else if (draw < 0.13 && !did(s, "mate:boss")) {
    part(s, "mate", "moved");
    note(
      s,
      `${c.mate} moved away for somebody with a farm. ${first(who(s, "mate")!.name)} has the desk now. They asked if anyone was sitting there, and you had to say no.`,
    );
  } else if (draw < 0.15 && !c.has("kid") && c.w.served >= 8 && s.age < 60) {
    hire(s, "kid");
    note(
      s,
      `You’ve been given a trainee called ${first(who(s, "kid")!.name)}. Nobody had asked you, and nobody had told ${first(who(s, "kid")!.name)}.`,
    );
  }
}
