import { current as overseas, places } from "../abroad/state";
import { raise as standing } from "./effects";
import type { Life } from "../life";
import { politician } from "../politics/state";
import { bigHouse, clamp, money } from "../relationships/shared";
import { buy, did, means, price, type Where } from "./state";

type Answer = {
  label: string;
  say: string;
  tire?: number;
  // Hides an answer that isn’t possible in this life.
  when?: boolean;
  deed?: string;
  due?: [key: string, years: number];
  // May replace the line that’s written down.
  run?: () => string | void;
};
export type Scene = {
  at: Where[];
  // Only comes from something you did.
  forced?: boolean;
  when?: (s: Life) => boolean;
  scene: (s: Life) => {
    title: string;
    text: string;
    answers: Record<string, Answer>;
  };
};
const cheer = (s: Life, by: number) => {
  s.mood = clamp(s.mood + by);
};
const friend = (s: Life, trust: number, closeness = 0) => {
  const f = s.people.friend;
  f.trust = clamp(f.trust + trust);
  f.closeness = clamp(f.closeness + closeness);
};
const heat = (s: Life, by: number) => {
  if (s.crime) s.crime.heat = clamp(s.crime.heat + by);
};
const crooked = (s: Life) =>
  (s.crime?.earned ?? 0) >= 40000 || (s.con?.past.length ?? 0) > 0;
const served = (s: Life) => !!s.crime?.record.some((r) => r.years > 0);
const cloistered = (s: Life) =>
  !!s.belief?.past.some((p) => p.road === "cloister" && p.to - p.from >= 2);

export const scenes: Record<string, Scene> = {
  // The farmhouse.
  locked: {
    at: ["farm"],
    when: (s) => s.age - s.land!.on!.from >= 1,
    scene: (s) => {
      const farm = s.land!.on!.name;
      return {
        title: "The room that wouldn’t open",
        text: `There’s a door at ${farm} that’s been stuck since you came. This morning it was open. There’s a bed in there, made up, and a calendar with every day crossed off until one. It’s the best room in the house. The window looks straight down the valley, and somebody’s left a chair where they’d sat to look at it.`,
        answers: {
          let: {
            label: "Let it, to somebody quiet",
            deed: "lodger",
            say: "",
            run: () => {
              s.cash += 2400;
              return "You put a card in the feed store. A night-shift baker took it, and paid $2,400 for the year. You’ve met twice. There’s a loaf on the table every morning, and you’ve started leaving eggs. It’s one of the better conversations that you’ve ever had.";
            },
          },
          sleep: {
            label: "Move into it yourself",
            say: "You moved your bed. You woke up with the whole valley in the window, and lay there until a quarter past eight, and everything that needed feeding came and stood underneath and told you about it.",
            run: () => cheer(s, 9),
          },
          shut: {
            label: "Pull the door to, and say sorry",
            deed: "shut",
            say: "You straightened the pillow, and pulled the door to. It’s stuck again. You say good night to it on your way past, which you hadn’t meant to start.",
            run: () => cheer(s, 3),
          },
        },
      };
    },
  },
  bell: {
    at: ["farm"],
    when: (s) => served(s) || cloistered(s),
    scene: (s) => {
      const monk = cloistered(s);
      return {
        title: "Ten to five",
        text: monk
          ? "Nobody rings anything here. You still wake at ten to five, and you’re standing on the boards before you’ve remembered that there’s nowhere to go and sing. It’s black outside. Something in the barn has heard you get up, and has said so."
          : "Nobody unlocks anything here. You still wake at ten to five, and lie there waiting to be counted. You’ve never once shut the bedroom door. A hen has worked this out.",
        answers: {
          use: {
            label: monk
              ? "Go out and sing it to the animals"
              : "Get up, and count something else",
            tire: 5,
            say: monk
              ? "You sang the whole of it, in the barn, in the dark, in a coat. Nothing walked out. You’ve done it every morning since, and the milk’s up."
              : "You went out and counted the animals. They were all there. You told them so. It’s how every day starts now, and it’s the right way round.",
            run: () => {
              cheer(s, 9);
              const l = s.land!;
              l.craft = clamp(l.craft + 3);
              l.on!.beast.love = clamp(l.on!.beast.love + 8);
            },
          },
          stay: {
            label: "Make yourself stay in bed",
            say: monk
              ? "It took you until March. You slept until seven, and woke up in a panic, and it was only birds."
              : "It took you until March. One morning you woke at seven with the sun on your feet, and nobody had said that you could.",
            run: () => cheer(s, 6),
          },
        },
      };
    },
  },
  // The bunk.
  bunk: {
    at: ["boat"],
    scene: () => ({
      title: "The warm bunk",
      text: "There are eleven of you and six bunks, so you sleep in turns. Somebody else gets out of yours as you’re coming off the deck. You’ve never seen them. They’re a dent in the pillow, and a smell of oranges. Tonight there’s a note under the blanket. It says, “You snore in the shape of a question. Are you all right?”",
      answers: {
        write: {
          label: "Write back",
          deed: "bunk",
          due: ["bunkmate", 6],
          say: "You wrote, “Mostly. Who’s asking?” It went on until the last port. You know about the sister, and the knee, and the thing that they’re frightened of. You got off at different ends of the same quay.",
        },
        orange: {
          label: "Leave an orange, and say nothing",
          deed: "bunk",
          say: "You left an orange. The next night there was half of it, peeled, on a clean handkerchief.",
        },
        swap: {
          label: "Ask for a different bunk",
          say: "You were given the one over the engine. Nobody writes to you there. You couldn’t hear them if they did.",
        },
      },
    }),
  },
  bunkmate: {
    at: ["farm", "boat", "squat", "share", "big", "room", "other"],
    forced: true,
    scene: (s) => ({
      title: "A smell of oranges",
      text: "You were in a queue, for stamps. The person in front was explaining about their knee. You’d never heard the voice before. You knew what the knee was going to do next, and what the sister had said about it. They turned round to apologise for taking so long, and you said, “Is it the left one that’s frightened of stairs?”",
      answers: {
        tea: {
          label: "Say which bunk you had",
          deed: "bunkmate",
          say: "They put their hand on the counter. Then they said, “Say something in your sleep.” You had tea until the place shut. You still write. It’s always on small paper, folded to go under a blanket.",
          run: () => cheer(s, 12),
        },
        go: {
          label: "Say you must have been thinking of somebody else",
          say: "They looked at you, and you looked at the stamps. When you got to the counter there was an orange on it. The clerk said that it was for you.",
          run: () => cheer(s, 2),
        },
      },
    }),
  },
  // Somebody else’s house.
  meter: {
    at: ["squat"],
    scene: (s) => ({
      title: "Officially, there’s nobody in",
      text: `There’s a person at the door about the meter. The house has been empty for years. They’ve got it written down. They look at the smoke, and the washing, and you. “According to this,” they say, “you’re using $900 of electricity by not being here.”${politician(s) ? " They look at you again. “You’re not that one off the leaflet?”" : ""} They’ve only got a box for “occupier”, and it wants a name.`,
      answers: {
        name: {
          label: "Give your own name, and pay it",
          when: s.cash >= 900,
          deed: "meter",
          due: ["letter", 4],
          say: "You paid the $900, and signed. They tore off the pink copy and gave it to you. It’s got your name on it, and the address, next to each other. You’ve put it up in the kitchen.",
          run: () => {
            s.cash -= 900;
            cheer(s, 5);
          },
        },
        ghost: {
          label: "Agree that there’s nobody in",
          say: "“Right you are,” they said, and wrote “no change”. They shouted “Goodbye, nobody,” from the gate. The power went off on the Thursday. You’ve got very good at soup.",
          run: () => {
            cheer(s, -3);
            s.fitness = clamp(s.fitness - 2);
          },
        },
        in: {
          label: "Ask if they’d like to come in and get warm",
          tire: 5,
          say: "They stayed for an hour. They live with their brother, in his box room, with his exercise bike. They wrote something down, and it wasn’t about the meter. In April they moved in upstairs. The bills have stopped coming, and nobody’s asked them why.",
          run: () => cheer(s, 8),
        },
      },
    }),
  },
  letter: {
    at: ["squat"],
    forced: true,
    when: (s) => did(s, "meter"),
    scene: (s) => ({
      title: "The first thing that ever came for you",
      text: "Something’s come through the letter box. It’s the electricity, and it’s to you, by name, at this address. It’s the fourth one. There’s somebody at the housing office who says that four of those, in a row, is what they call “a history”.",
      answers: {
        office: {
          label: "Take all four to the housing office",
          tire: 10,
          say: "",
          run: () => {
            cheer(s, 10);
            const o = s.land?.on;
            if (o?.way === "squat") {
              o.from = Math.max(18, o.from - 3);
              return "They read all four, and stamped something. It’s going to count towards the twelve years. You went home a different way, so as to come up to the house from the front.";
            }
            s.cash += 1500;
            return "They read all four, and stamped something. If anybody wants you out now, they’ve got to pay you $1,500, and they already have. You’ve still got the room. Nobody can explain it, so you’ve stopped asking.";
          },
        },
        keep: {
          label: "Put it up with the others",
          say: "You put it up next to the pink one. People have pictures of ships.",
          run: () => cheer(s, 4),
        },
      },
    }),
  },
  // The shared flat.
  milk: {
    at: ["share"],
    when: (s) => s.age >= 38,
    scene: (s) => {
      const { name } = s.people.friend;
      return {
        title: "Your name’s on the milk",
        text: `You’re ${s.age}, and your name’s on the milk. ${name}’s is on the other milk. You’ve both got proper jobs, or you’ve both had them. ${s.dating ? `${s.people.peer.name} has asked, twice, whether there’s a plan. ` : ""}Tonight somebody at a party asked how the two of you knew each other. You said, “We’re flatmates,” and ${name} said, “We’re between places,” at the same time.`,
        answers: {
          one: {
            label: "Buy one big milk",
            deed: "milk",
            say: `You bought one big milk and didn’t write anything on it. ${name} looked at it for a while. “Is this a proposal?” said ${name}. It isn’t. It’s the other thing, that there isn’t a card for.`,
            run: () => {
              friend(s, 14, 14);
              cheer(s, 8);
            },
          },
          plan: {
            label: "Ask what you’re both waiting for",
            say: `You talked until two. Neither of you was waiting for anything. It was a bit of a shock. ${name} got the good glasses down, off the top of the cupboard, where they’d been since you moved in.`,
            run: () => {
              friend(s, 8, 6);
              cheer(s, 4);
            },
          },
          away: {
            label: "Look at studios on your phone in the bath",
            say: `You looked at eleven. ${name} knocked to ask if you’d be long, and you said no, and you’ve both been careful with each other since.`,
            run: () => friend(s, -8, -4),
          },
        },
      };
    },
  },
  cupboard: {
    at: ["share"],
    when: (s) => (s.crime?.stash ?? 0) >= 3000 || (!!s.con?.on && s.cash > 0),
    scene: (s) => {
      const { name } = s.people.friend;
      const cut = Math.min(2000, Math.max(0, s.crime?.stash ?? 0));
      return {
        title: "Behind the towels",
        text: `${name} was looking for a towel. That’s all it was. You came home and ${name} was sitting on the edge of the bath with wet hair, holding a bag that isn’t a towel. “I live here,” said ${name}. “I’d just like you to think about that for a second. That I live here.”`,
        answers: {
          truth: {
            label: "Tell them all of it",
            deed: "cupboard",
            say: `You told ${name} everything. It took until the water went cold. ${name} put the bag back, and folded two towels over it, and said, “I never found it.” The next day there was a lock on ${name}’s door. It’s a small one. You both pretend that it came with the flat.`,
            run: () => {
              friend(s, 6, 8);
              cheer(s, 3);
            },
          },
          move: {
            label: "Have it out of the flat by morning",
            tire: 15,
            say: `You had it out by morning, in a pushchair. ${name} said thank you. You still get asked where you’ve been, but it’s in a different voice.`,
            run: () => {
              friend(s, -4);
              heat(s, 4);
            },
          },
          cut: {
            label: `Offer them ${money(cut)} for the rent`,
            when: cut >= 1000,
            say: `${name} looked at the money, and then at you. “That’s what you think I am,” said ${name}, and went to stay with a cousin for a month. The rent was on the table, in an envelope, in full.`,
            run: () => {
              friend(s, -22, -14);
              cheer(s, -8);
            },
          },
        },
      };
    },
  },
  // A room abroad.
  wall: {
    at: ["abroad"],
    when: (s) => overseas(s)!.language < 70,
    scene: (s) => {
      const a = overseas(s)!;
      const speak = (n: number) => {
        a.language = clamp(a.language + n);
      };
      return {
        title: "The other side of the wall",
        text: `The wall of your room in ${places[a.place].name} is made of something like cardboard. The couple on the other side talk every night from ten. You’ve learned “where”, “your mother” and “I never said that”. Tonight there’s a new word. They both say it, over and over, and then nobody says anything. You’ve looked it up. It means “sold”.`,
        answers: {
          knock: {
            label: "Go round with something to eat",
            tire: 5,
            deed: "wall",
            say: "You’d practised a sentence. It came out as “I am sorry for your wall.” They had you in. The whole building’s been sold, and yours is one of the walls. You were at the meeting on the Monday, and you understood nearly all of it, including your own name.",
            run: () => {
              speak(12);
              a.roots = clamp(a.roots + 14);
              cheer(s, 6);
            },
          },
          listen: {
            label: "Keep listening. It’s free",
            deed: "wall",
            say: "You got the whole of the subjunctive that way. They moved out in June. It’s very quiet, and you’ve found that you miss them, and that you know how to say so, and that there’s nobody who you could say it to.",
            run: () => {
              speak(18);
              cheer(s, -4);
            },
          },
          bang: {
            label: "Bang on it",
            say: "It went quiet. Then somebody banged back, twice, politely. It’s the first thing that anybody’s said to you all week.",
            run: () => {
              a.roots = clamp(a.roots - 4);
            },
          },
        },
      };
    },
  },
  // The cell.
  initials: {
    at: ["cell"],
    scene: (s) => ({
      title: "Under the windowsill",
      text: "Your cell’s got a bed, a hook and a window. You were cleaning under the sill, on your knees, and there were letters in the wood. It’s initials. There are nine sets, one under another, and dates. The oldest is older than the roof. Under the last ones there’s a gap, and it’s been sanded.",
      answers: {
        carve: {
          label: "Put yours",
          deed: "initials",
          say: "You did it with a teaspoon. It took most of Lent. At confession you said that you’d damaged the building, and there was a pause, and the voice on the other side asked which wall. “Ah,” it said. “I’m the fourth one down.”",
          run: () => {
            cheer(s, 10);
            standing(s, 2, 0);
          },
        },
        learn: {
          label: "Find out who they were",
          tire: 10,
          say: "It’s in the big book. Six of them died here, and two of them left, and one of them’s only got a date, and “gone out for bread”. You’ve put all nine in your prayers. You always leave a bit of a gap after the ninth.",
          run: () => standing(s, 4, 5),
        },
        leave: {
          label: "Polish it, and get up",
          say: "You polished it. It’s supposed to be somebody’s room and nobody’s. You think about that gap more than you think about most people.",
          run: () => standing(s, 3, 3),
        },
      },
    }),
  },
  officer: {
    at: ["cell"],
    when: (s) =>
      !!s.crime?.record.length || !!s.con?.past.some((p) => p.how === "prison"),
    scene: (s) => ({
      title: "The new one in the next cell",
      text: "Somebody’s taken the cell next to yours. They’ve got the haircut already. At supper they passed you the salt, and you both held on to it for slightly too long. They did thirty years in the police. The last time that you two shared a table there was a tape recorder on it.",
      answers: {
        wash: {
          label: "Ask to be put on washing-up together",
          deed: "officer",
          say: "It was four months before either of you said anything that wasn’t “plate”. Then they said, “I never believed that alibi.” You said, “Which one?” You’re not supposed to laugh in the scullery. You were both given the drains.",
          run: () => {
            cheer(s, 12);
            standing(s, 2, 4);
          },
        },
        tell: {
          label: "Tell them what they never found out",
          say: "You told them, in the garden, in the hour when you’re allowed. They listened with their eyes shut. “Thursday,” they said. “I had it down as a Thursday.” They’ve slept better since, and so have you. The wall’s thin, so you both know.",
          run: () => {
            cheer(s, 7);
            standing(s, 6, 2);
          },
        },
        avoid: {
          label: "Learn which stairs they don’t use",
          say: "It’s a big house, and there are forty of you, and you’ve managed not to be alone with one person for a year. You’ve done harder things. You did them for the same reason.",
          run: () => cheer(s, -6),
        },
      },
    }),
  },
  // The big house.
  gates: {
    at: ["share", "room", "other"],
    when: (s) =>
      crooked(s) &&
      s.age >= 28 &&
      s.mortgage === undefined &&
      s.home !== bigHouse &&
      means(s) >= price + 20000,
    scene: (s) => ({
      title: "Fourteen rooms and a pair of gates",
      text: `You’ve got more money than you can explain, and you’re living in ${s.home === "Temporary room" ? "one room" : "a place with one good chair"}. There’s a big house on Cutler’s Hill. It’s been for sale for nine years. It’s got fourteen rooms and gates with pineapples on. The agent walks you round, and says what it costs, and adds, very quietly, to a curtain, that the owner “isn’t fussy about how”.`,
      answers: {
        buy: {
          label: `Buy it, and move in · ${money(price)}${s.crime?.stash ? ", hidden money first" : ""}`,
          say: "You bought it. It took one afternoon and four carrier bags. The agent gave you the keys, all sixty of them, on a ring like a jailer’s. That night you ate chips in the hall, and every time you swallowed you could hear it come back from upstairs.",
          run: () => {
            buy(s);
            heat(s, 14);
            cheer(s, 10);
          },
        },
        drive: {
          label: "Drive past it now and then",
          say: "You go round by Cutler’s Hill on your way home from things. You’ve picked which room would’ve been yours. Somebody’s put a light in it, and you were quite hurt.",
          run: () => cheer(s, 2),
        },
        small: {
          label: "Say that it’s got too many windows",
          say: "“For what?” said the agent. You said, “For people to look in.” The agent wrote that down, and then looked at it, and then tore off the page and gave it to you.",
          run: () => heat(s, -4),
        },
      },
    }),
  },
  kitchen: {
    at: ["big"],
    scene: (s) => {
      const { name } = s.people.friend;
      return {
        title: "You live in the kitchen",
        text: `You’ve got fourteen rooms and you live in the kitchen. The bed’s in there now, next to the boiler. You did try the others. ${name} came to stay, and got lost on the way to the bathroom, and rang you. “Which one are you in?” said ${name}. You could hear them through the wall and on the phone. “Do you know that I’ve never asked you?” said ${name}. “How you got it?”`,
        answers: {
          tell: {
            label: "Tell them, over the phone, through the wall",
            say: `It was easier like that. When you’d finished there was a long quiet, on both. Then ${name} said, “I’m in a room with a harp.” They stayed until the Sunday. They’ve not been back, but they ring, and they always ask which room.`,
            run: () => {
              friend(s, -6, 10);
              cheer(s, 6);
            },
          },
          fill: {
            label: "Fill it. Ask everybody you know with nowhere to go",
            tire: 20,
            say: "There are eleven of them. There’s a plumber, two sisters, and a man who only sleeps in baths. Somebody plays the harp, badly, from six. You’ve had to put a lock on the kitchen, and you’ve never been so cross, or slept so well.",
            run: () => {
              cheer(s, 16);
              s.cash -= 2000;
              friend(s, 8, 6);
              heat(s, -6);
            },
          },
          lie: {
            label: "Say that you had an aunt",
            say: `“You had an aunt,” said ${name}. You heard them put the phone down, and then you heard them go on standing there.`,
            run: () => friend(s, -14, -8),
          },
        },
      };
    },
  },
  judge: {
    at: ["big"],
    when: (s) => s.age >= 30,
    scene: (s) => {
      const known = !!s.crime?.record.length;
      return {
        title: "Next door’s come round",
        text: `The other house on Cutler’s Hill has a retired judge in it. They’ve come round with a marrow. It’s the thing to do up here, apparently.${known ? " They look at you, with their head on one side. “I’m so sorry,” they say. “I never forget a face, and I’ve quite forgotten where yours was.”" : ""} They’d love to see what you’ve done with the ballroom. There’s ${s.crime?.stash ? "a good deal of paper money" : "a bed, a van seat and nineteen boxes"} in the ballroom.`,
        answers: {
          dinner: {
            label: "Give them dinner, in the kitchen",
            tire: 10,
            deed: "judge",
            say: "",
            run: () => {
              if (s.seed % 3 === 0) {
                heat(s, 10);
                cheer(s, -2);
                return "They had two helpings, and stopped with the spoon halfway. “It was courtroom four,” they said. “You wore a brown tie.” They finished the pudding. They thanked you very much. A car’s been parked across from the gates since Tuesday.";
              }
              heat(s, -10);
              cheer(s, 9);
              return "They had two helpings, and told you the name of everybody who’d ever paid them not to notice something. They come on Thursdays now. It turns out that the marrow was a test, and that nobody else on the hill had ever cooked it.";
            },
          },
          door: {
            label: "Take the marrow, and shut the door",
            say: "You said that the ballroom was being decorated. It’s been being decorated for a year now. You had to hire somebody to carry a ladder in and out.",
            run: () => {
              s.cash -= 400;
              heat(s, 2);
            },
          },
        },
      };
    },
  },
};
