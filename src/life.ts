import { schoolYear } from "./childhood";

export type Choice = {
  title: string;
  text: string;
  options: Record<string, string>;
};
export type Life = {
  seed: number;
  name: string;
  age: number;
  job: string;
  track: string;
  rank: number;
  cash: number;
  pay: number;
  home: string;
  friend: string;
  trust: number;
  partner: string;
  love: number;
  dating: boolean;
  nsfw: boolean;
  used: string[];
  memories: string[];
  helped: boolean;
  skill: number;
  fitness: number;
  mood: number;
  energy: number;
  project: number;
  choice: Choice | null;
  log: {
    age: number;
    text: string;
    private?: boolean;
    fromAge?: number;
    saved?: number;
  }[];
  end: number;
};
export const money = (n: number) => "$" + n.toLocaleString("en-AU");
export const school: Choice = {
  title: "What comes after school?",
  text: "You have a university offer, a paid apprenticeship and a job at the café near home.",
  options: {
    tech: "Study software engineering",
    trade: "Train as an electrician",
    food: "Work at the café",
  },
};
export function start(seed: number, name: string, age: 0 | 18 = 0): Life {
  const s: Life = {
    seed,
    name,
    age,
    job: age === 0 ? "Early years" : "School leaver",
    track: "",
    rank: 0,
    cash: age === 0 ? 0 : 2400,
    pay: 0,
    home: "Family home",
    friend: ["Maya", "Leo", "Riley"][seed % 3],
    partner: ["Alex", "Sam", "Jamie"][Math.floor(seed / 3) % 3],
    trust: 60,
    love: 20,
    dating: false,
    nsfw: false,
    used: [],
    memories: age === 0 ? [] : ["fairGame"],
    helped: false,
    skill: 0,
    fitness: 68,
    mood: 80,
    energy: 85,
    project: 0,
    choice: age === 0 ? null : school,
    log: [],
    end: 76 + (seed % 17),
  };
  s.log.push({
    age: 0,
    text: "You were born in Sydney, Australia, on a rainy Sunday morning.",
  });
  if (age === 0) return s;
  s.log.push(
    {
      age: 6,
      text:
        "You met " +
        s.friend +
        " on the school bus. You shared a seat for the next twelve years.",
    },
    { age: 15, text: "You saved your weekend wages for a second-hand laptop." },
    {
      age: 17,
      text:
        "You and " +
        s.friend +
        " made a game for the school fair. Three people played it. One came back twice.",
    },
    {
      age: 18,
      text: "You finished school with " + money(s.cash) + " in savings.",
    },
  );
  return s;
}
const careers: Record<string, [string, number][]> = {
  tech: [
    ["Engineering student", 1650],
    ["Junior developer", 4900],
    ["Software engineer", 6900],
    ["Senior engineer", 9200],
  ],
  trade: [
    ["Apprentice electrician", 2900],
    ["Electrician", 5200],
    ["Site supervisor", 6600],
    ["Project manager", 8000],
  ],
  food: [
    ["Barista", 3400],
    ["Shift leader", 4100],
    ["Café manager", 5200],
    ["Area manager", 6700],
  ],
};
export const cost = (s: Life) =>
  s.age < 18
    ? 0
    : s.home === "Family home"
      ? 950
      : s.home === "Studio"
        ? 3000
        : 1900;
const clamp = (n: number) => Math.min(100, Math.max(0, n));
function note(s: Life, text: string) {
  s.log.push({ age: s.age, text });
}
function recordSavings(s: Life, amount: number) {
  const last = s.log.at(-1);
  const previous =
    last?.saved !== undefined && last.age === s.age - 1
      ? s.log.pop()
      : undefined;
  const saved = (previous?.saved ?? 0) + amount;
  s.log.push({
    age: s.age,
    fromAge: previous?.fromAge ?? s.age,
    saved,
    text: "You saved " + money(saved) + " after living costs.",
  });
}
function workOnGame(s: Life) {
  s.project++;
  if (s.project < 3) {
    note(s, "You designed a level with " + s.friend + ".");
    return;
  }
  const sales = 500 + s.skill * 50 + s.trust * 10;
  s.cash += sales;
  note(
    s,
    `You released a game with ${s.friend}. Your cut was ${money(sales)}.`,
  );
  s.project = 0;
}
function appoint(s: Life) {
  const [job, pay] = careers[s.track][s.rank];
  s.job = job;
  s.pay = pay;
  note(
    s,
    (job === "Engineering student"
      ? "You enrolled in engineering and picked up weekend work."
      : "Your new role is " + job + ".") +
      " You take home " +
      money(pay) +
      " a month.",
  );
}
function advance(s: Life) {
  s.energy = 85;
  if (s.age < 18) {
    s.age++;
    s.used = [];
    if (s.age === 18) {
      s.job = "School leaver";
      s.choice = school;
      note(s, "You finished school with " + money(s.cash) + " in savings.");
      return;
    }
    const year = schoolYear(s);
    note(s, year.text);
    s.choice = year.choice ?? null;
    return;
  }
  const net = s.pay - cost(s);
  s.cash += 12 * net;
  s.age++;
  s.trust = clamp(s.trust - 1);
  if (s.dating && !s.used.includes("date")) s.love = clamp(s.love - 3);
  s.fitness = clamp(s.fitness - 1);
  s.used = [];
  if (s.age === s.end) {
    note(s, "You died peacefully in Sydney at " + s.age + ".");
    return;
  }
  if (s.age === 22 && s.track !== "food") {
    note(
      s,
      s.track === "tech"
        ? "You graduated with a software engineering degree."
        : "You finished your apprenticeship.",
    );
    s.rank = 1;
    appoint(s);
  } else if (s.age === 65) {
    s.job = "Retired";
    s.pay = 3100;
    note(
      s,
      "You retired. Your monthly retirement income is " + money(s.pay) + ".",
    );
  } else if (s.age > 28) {
    recordSavings(s, 12 * net);
  } else {
    const lines = [
      "You and " +
        s.friend +
        " watched the sun rise over Coogee after missing the last bus home.",
      s.memories.includes("fairGame")
        ? "You found your old school game on a hard drive. It still runs."
        : "You found your old school shirt. You can still read every signature.",
      "Your neighbours started a Sunday lunch tradition. You brought dessert.",
      "You took the long way home along the harbour.",
      "Your family spent a rainy weekend sorting through old photos.",
      "You got a handwritten birthday card from " + s.friend + ".",
      "You finally beat " + s.friend + " at chess.",
      "You spent your birthday swimming at Bronte.",
      "You helped a neighbour move into the flat next door.",
      "You caught up with an old schoolmate on the ferry.",
    ];
    note(s, lines[(s.age + s.seed) % lines.length]);
  }
  if (s.age === 19)
    note(s, "You met " + s.partner + " at a friend's housewarming.");
  if (s.age === 20)
    s.choice = {
      title: "A spare key",
      text:
        s.friend +
        " needs somewhere to stay for a few weeks. Your family has a spare room.",
      options: {
        host: "Offer the spare room",
        decline: "Help look for another place",
      },
    };
  if (s.age === 23) {
    const share: Record<string, string> = {};
    if (s.helped && s.trust >= 60)
      share.share = "Move in with " + s.friend + " · $1,900/mo";
    s.choice = {
      title: "Moving out",
      text:
        "Your family is downsizing." +
        (share.share
          ? " " +
            s.friend +
            " remembers the spare room and offers you one in return."
          : ""),
      options: {
        ...share,
        studio: "Rent a studio · $3,000/mo",
        stay: "Move with family · $950/mo",
      },
    };
  }
  if (s.age === 25) {
    const event = s.memories.includes("fairRun")
      ? "relay"
      : s.memories.includes("fairFood")
        ? "food stall"
        : "games booth";
    s.choice = {
      title: "Back at the fair",
      text: `${s.friend} passed your name on to your old school. They remember the ${event} and want to pay you to run it again this weekend.`,
      options: {
        returnFair: "Run the event · earn $500",
        passFair: "Keep the weekend free",
      },
    };
  }
  if (s.age === 30)
    s.choice = {
      title: "One more play",
      text: s.memories.includes("fairGame")
        ? `${s.friend} found a local games night. Want to revive your school project together?`
        : `${s.friend} found a local games night. Want to enter something together?`,
      options: { build: "Work on the game", rest: "Just go along for fun" },
    };
  if (s.age === 48 && s.memories.includes("returnFair"))
    s.choice = {
      title: "A familiar name",
      text: "A teacher remembers you running the fair when she was a pupil. Her class wants to take it over. Can you teach them how?",
      options: {
        mentor: "Coach the new organisers",
        advise: "Send them your old plans",
      },
    };
  if (s.age === 70)
    s.choice = {
      title: "The time capsule",
      text: s.memories.includes("mentor")
        ? "The kids you coached have dug up the school time capsule. They want you there when they open it."
        : `${s.friend} sends a photo of a rusty tin. Your old school is opening its time capsule on Friday.`,
      options: {
        reunion: `Go back with ${s.friend}`,
        letter: "Write to the next class instead",
      },
    };
}
export function canSkipYears(s: Life) {
  return !s.choice && s.age >= 28 && s.age < 70 && s.age < s.end - 1;
}

export function act(prev: Life, id: string): Life {
  if (id === "skipSchool" && prev.age === 0)
    return { ...start(prev.seed, prev.name, 18), nsfw: prev.nsfw };
  if (id === "toggle")
    return {
      ...prev,
      nsfw: !prev.nsfw,
      choice: prev.choice?.options.sex ? null : prev.choice,
    };
  if (
    prev.age >= prev.end ||
    (prev.choice && !Object.hasOwn(prev.choice.options, id))
  )
    return prev;
  if ((id === "sex" || id === "wait") && !eligible(prev)) return prev;
  const s = structuredClone(prev);
  if (id === "skipYears" && canSkipYears(s)) {
    do {
      advance(s);
    } while (s.age !== 65 && canSkipYears(s));
    return s;
  }
  if (id === "startSchool" && s.age < 5) {
    while (s.age < 5) advance(s);
    return s;
  }
  if (prev.choice) {
    s.choice = null;
    switch (id) {
      case "map":
        s.skill = clamp(s.skill + 5);
        note(
          s,
          `You drew a winding map. ${s.friend} buried a biscuit at the X.`,
        );
        break;
      case "race":
        s.fitness = clamp(s.fitness + 5);
        note(
          s,
          `You raced ${s.friend} around the fig tree until the bell rang.`,
        );
        break;
      case "team":
        s.trust = clamp(s.trust + 10);
        note(s, `You and ${s.friend} ran the busiest stall at the fête.`);
        break;
      case "lead":
        s.skill = clamp(s.skill + 5);
        note(
          s,
          "You learnt to give clear directions after half your helpers went to the wrong oval.",
        );
        break;
      case "coding":
        s.skill = clamp(s.skill + 10);
        note(s, "You made a tiny game about a magpie chasing a cyclist.");
        break;
      case "athletics":
        s.fitness = clamp(s.fitness + 10);
        note(s, "You learnt how to take the baton without looking back.");
        break;
      case "shifts":
        note(s, "You set your alarm for five and laid out your apron.");
        break;
      case "tutor":
        s.skill = clamp(s.skill + 15);
        note(
          s,
          "You learnt to break a hard task into steps a six-year-old could follow.",
        );
        break;
      case "fairGame":
        s.project++;
        note(
          s,
          "Three people played your magpie game at the fair. One came back twice.",
        );
        break;
      case "fairRun":
        s.fitness = clamp(s.fitness + 10);
        note(
          s,
          "You organised a relay. The teachers beat the seniors by a shoelace.",
        );
        break;
      case "fairFood":
        s.trust = clamp(s.trust + 10);
        note(s, `You and ${s.friend} sold out of toasties before noon.`);
        break;
      case "tech":
      case "food":
      case "trade":
        s.track = id;
        appoint(s);
        break;
      case "host":
        s.helped = true;
        s.trust = clamp(s.trust + 20);
        note(s, "You gave " + s.friend + " a spare key.");
        break;
      case "decline":
        note(s, "You helped " + s.friend + " find a short-term rental.");
        break;
      case "share":
      case "stay":
      case "studio":
        s.home =
          id === "stay"
            ? "Family home"
            : id === "share"
              ? "Flat with " + s.friend
              : "Studio";
        note(
          s,
          "You settled into your new place. Monthly living costs are " +
            money(cost(s)) +
            ".",
        );
        break;
      case "returnFair":
        s.cash += 500;
        s.memories.push(id);
        note(
          s,
          "You earned $500 at the fair. The kids made you sign their shirts.",
        );
        break;
      case "passFair":
        s.mood = clamp(s.mood + 10);
        note(s, "You turned down the fair and spent Saturday in your pyjamas.");
        break;
      case "mentor":
        s.memories.push(id);
        s.skill = clamp(s.skill + 10);
        note(
          s,
          "You helped the class plan the fair. They put you down as a referee on their first job applications.",
        );
        break;
      case "advise":
        s.mood = clamp(s.mood + 5);
        note(
          s,
          "You sent the class your notes. They sent back a much better rain plan.",
        );
        break;
      case "reunion":
        s.trust = clamp(s.trust + 15);
        note(
          s,
          `You and ${s.friend} found your names side by side in the old class roll.`,
        );
        break;
      case "letter":
        s.mood = clamp(s.mood + 10);
        note(
          s,
          "You wrote to the next class about the first time you were brave at school.",
        );
        break;
      case "build":
        workOnGame(s);
        break;
      case "rest":
        s.mood = clamp(s.mood + 10);
        note(s, "You spent the evening playing other people's games.");
        break;

      case "sex":
        s.log.push({
          age: s.age,
          text:
            "You and " +
            s.partner +
            " had sex after talking about what you both wanted.",
          private: true,
        });
        break;
      case "wait":
        note(s, "You stayed up talking with " + s.partner + " until sunrise.");
        break;
      default:
        return prev;
    }
    if (s.age < 18) s.memories.push(id);
  } else if (id === "age") advance(s);
  else {
    if (!Object.hasOwn(actions(s), id)) return prev;
    s.used.push(id);
    s.energy -= 20;
    switch (id) {
      case "study":
        s.skill = clamp(s.skill + 5);
        note(s, "You stayed after class until the tricky bits made sense.");
        break;
      case "ask":
        if (s.love < 40 + (s.seed % 3) * 10)
          s.log.push({
            age: s.age,
            text:
              s.partner +
              " said they weren’t ready for sex. You respected that and watched a movie together.",
            private: true,
          });
        else
          s.choice = {
            title: "A night together",
            text:
              s.partner +
              " says they’d like to have sex with you. How do you feel?",
            options: { sex: "Have sex", wait: "Just spend time together" },
          };
        break;
      case "date":
        note(
          s,
          s.dating
            ? "You took " +
                s.partner +
                " to the little restaurant where you first got together."
            : "Over dinner, you and " + s.partner + " decided to start dating.",
        );
        s.dating = true;
        s.love = clamp(s.love + 25);
        break;
      case "visit":
        s.trust = clamp(s.trust + 12);
        note(
          s,
          "You made dumplings with " +
            s.friend +
            " and took the leftovers home.",
        );
        break;
      case "practice":
        s.skill = clamp(s.skill + 20);
        note(s, "You took a short course. Your work skills improved.");
        break;
      case "raise":
        if (s.skill + ((s.seed + s.age) % 11) >= s.rank * 20 + 20) {
          s.rank++;
          appoint(s);
        } else
          note(
            s,
            "Your manager suggested more training before the next promotion review.",
          );
        break;
      case "run":
        s.fitness = clamp(s.fitness + 10);
        note(s, "You joined a running group in the park.");
        break;
      case "game":
        workOnGame(s);
        break;
    }
  }
  return s;
}
// The only romantic contact in this slice is a peer of the same age.
const eligible = (s: Life) => s.nsfw && s.age >= 19 && s.dating;
export function display(entry: Life["log"][number], nsfw: boolean) {
  return entry.private && !nsfw
    ? "You spent a quiet evening together."
    : entry.text;
}
export function actions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 5 || s.choice || s.age >= s.end || s.energy < 20) return options;
  options.visit = "Catch up with " + s.friend;
  if (s.age < 18 && s.skill < 100) options.study = "Study after class";
  if (s.age >= 19)
    options.date = (s.dating ? "Go on a date with " : "Ask out ") + s.partner;
  if (eligible(s)) options.ask = "Talk about sex";
  if (s.age >= 18 && s.age < 65) {
    if (s.skill < 100) options.practice = "Take a course";
    if (s.rank < 3 && (s.track === "food" || s.age >= 22))
      options.raise = "Ask for a promotion";
  }
  options.run = "Go running";
  if (s.age >= 18)
    options.game = "Work on your game (" + Math.min(3, s.project + 1) + "/3)";
  for (const key of s.used) delete options[key];
  return options;
}
