import { arrest } from "../crime/law";
import { begin as beginCrime } from "../crime/state";
import type { Life } from "../life";
import type { Story } from "./events";
import {
  begin,
  cast,
  cheer,
  deed,
  depart,
  did,
  first,
  lucky,
  raise,
  setOut,
  shift,
  swindle,
} from "./state";

const keeper = (s: Life) => s.belief!.rank >= 2;

// Ordinary congregation life. A bellhouse, a roof and forty people who’ve known each other too long.
export const flockStories: Record<string, Story> = {
  rota: {
    on: ["flock"],
    odds: 0.85,
    yearly: 0.45,
    when: (s) => s.belief!.rank < 2,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "The rota",
        text: `${zeal} has run the flower rota for thirty-one years. It’s laminated. You’re down for four Sundays running, and for Christmas. ${first(zeal)} says it isn’t a punishment. Nobody had said it was.`,
        answers: {
          do: [
            "Do the four Sundays",
            { standing: 12, tire: 20, faith: 2 },
            `You did carnations four times. On the last Sunday ${first(zeal)} moved one of them a centimetre, stood back and said, “Yes.” You’ve had pay rises that meant less.`,
          ],
          swap: [
            "Rub your name out and write in somebody dead",
            { cheer: 7, standing: -4, deed: "rota" },
            `You put down Mr Abery, who’d died in March. Nobody liked to say anything. On the Sunday there were flowers. Nobody has ever found out who did them, and ${first(zeal)} has kept him on.`,
          ],
          sheet: [
            "Offer to put it on a spreadsheet",
            { standing: -10, cheer: 3 },
            `There was a meeting. It lasted three hours, and a woman who’d never spoken before stood up and said, “Over my dead body.” You withdrew the spreadsheet. ${first(zeal)} has started spelling it out when you walk past.`,
          ],
        },
      };
    },
  },
  roof: {
    on: ["flock"],
    odds: 0.9,
    yearly: 0.3,
    scene: (s) => ({
      title: "The thermometer",
      text: "The roof fund has a painted thermometer outside. It’s been stuck at $4,100 since before you were born, and last night the rain got into the thermometer. The bucket under the bell now has its own bucket.",
      answers: {
        pay: [
          "Pay for a good chunk of it",
          { cash: -5000, standing: 20, cheer: 5 },
          "You gave $5,000. They wanted to put up a plaque. You said no plaque. There’s a plaque. It says “Somebody who asked us not to say”, and your name.",
        ],
        hush: [
          "Do a sponsored silence",
          { tire: 20, standing: 10, faith: 4, cheer: 2 },
          "You said nothing for two days and raised $1,340. Several people who know you well paid double.",
        ],
        climb: [
          "Go up there yourself · 30% chance you come down quickly",
          { standing: 6 },
          () => {
            if (lucky(s, "roof", 30)) {
              s.fitness = Math.max(0, s.fitness - 14);
              shift(s, { standing: 8 });
              return "You mended two slates and arrived in the rhododendrons with a third. You broke a wrist and a cherub. The sympathy raised $9,000.";
            }
            cheer(s, 8);
            return "You were up there until dark with a bucket of slates. From the ridge you can see the sea, and the back of the shopping centre. Nobody had told you about the sea.";
          },
        ],
        tin: [
          s.belief!.rank < 3 ? "Offer to look after the money" : null,
          { standing: 4, deed: "tin" },
          "They were delighted. Nobody else had wanted to. You were given a biscuit tin, a cash book that stops in 2009 and a key that fits something else.",
        ],
      },
    }),
  },
  tin: {
    on: ["flock"],
    odds: 1,
    yearly: 0.55,
    when: (s) => !!did(s, "tin") && !did(s, "stole tin"),
    scene: (s) => ({
      title: "What’s in the tin",
      text: "There’s $11,000 in the biscuit tin. Nobody knows but you, because nobody else has counted. You’ve counted it nine times. It’s on the kitchen table, next to the real biscuits.",
      answers: {
        take: [
          "Borrow $8,000 · a crime, if anybody can add up",
          { cash: 8000, faith: -8, deed: "stole tin", due: ["count", 2] },
          () => {
            swindle(s, 4);
            return "You wrote yourself an IOU and put it in the tin. Then you took out the IOU, because it looked bad, and ate a biscuit to make room.";
          },
        ],
        bank: [
          "Open them a bank account",
          { standing: 10 },
          "You opened an account. The interest came to $31 in the first year. It was announced from the front, with your name, and there was a gasp.",
        ],
        more: [
          "Put in $500 and say nothing",
          { cash: -500, faith: 8, cheer: 6 },
          "You put in $500 and it threw the books out by $500. A committee was set up to find the mistake. They’re still meeting. It’s the most fun they’ve had in years.",
        ],
      },
    }),
  },
  count: {
    forced: true,
    on: ["flock"],
    when: (s) => !!did(s, "stole tin"),
    scene: (s) => {
      const { doubt, mentor } = cast(s);
      return {
        title: `${first(doubt)} has counted it`,
        text: `${doubt} does the teas, doesn’t believe a word of it and has never been wrong about money. The tin’s $8,000 short. ${first(doubt)} has told nobody yet, and has made you a cup of tea to go with it.`,
        answers: {
          back: [
            "Put it back tonight",
            { cash: -8000, faith: 6, cheer: 4, deed: "paid back" },
            () => {
              if (s.crime)
                s.crime.open = s.crime.open.filter((o) => o.kind !== "fraud");
              return `You paid it back in an envelope. ${first(doubt)} counted it in front of you, twice, and wrote “found behind radiator” in the book. You’ve never been let off so completely by somebody who thinks there’s nobody to let you off.`;
            },
          ],
          blame: [
            `Say ${first(mentor)} had the key`,
            {
              standing: -4,
              faith: -14,
              cheer: -10,
              deed: "blamed",
              name: mentor,
            },
            `${first(mentor)} is seventy and had the key. ${first(mentor)} looked at you across the committee table and said, “Then I must have,” and resigned. The coat was left on the hook for whoever was next.`,
          ],
          police: [
            "Say what you did, out loud, on a Sunday",
            { faith: 12, standing: -25, deed: "confessed" },
            () => {
              beginCrime(s);
              arrest(s, "fraud", 60);
              return "You stood up after the eighth bell and told them. Nobody shouted. Somebody’s grandmother said, “Oh, love.” Then the treasurer rang the police, because you have to.";
            },
          ],
        },
      };
    },
  },
  told: {
    on: ["flock"],
    odds: 0.8,
    yearly: 0.35,
    when: keeper,
    scene: (s) => {
      const { saved } = cast(s);
      return {
        title: "Something you can’t repeat",
        text: `${saved} has stayed behind to help with the cups. ${saved} was driving the car, in 1994. The one that never stopped. The boy was Robbie Dunmore, and his parents sit three rows from the front. ${saved} has dried the same cup for ten minutes. “You can’t tell anyone,” says ${saved}. “That’s right, isn’t it?”`,
        answers: {
          keep: [
            "Say that’s right",
            {
              faith: -4,
              cheer: -8,
              standing: 2,
              due: ["told2", 4],
              deed: "kept it",
              name: saved,
            },
            `You said that was right. Every Sunday Mrs Dunmore shakes your hand at the door, and every Sunday ${saved} is behind her in the queue.`,
          ],
          walk: [
            `Walk ${saved} to the police station yourself`,
            {
              faith: 6,
              cheer: 2,
              standing: 6,
              tire: 20,
              deed: "walked them",
              name: saved,
            },
            `It’s a twenty-minute walk and it took three hours. You sat on a wall for one of them. ${saved} went in alone and came out a different size. The Dunmores have a date now, and a reason. They still come.`,
          ],
          ring: [
            "Ring the police when they’ve gone",
            { faith: -10, standing: -14, deed: "broke it", name: saved },
            `They came for ${saved} on the Monday. The Dunmores thanked you. Nobody else has told you anything since. They stop you after the service and say the weather’s been good.`,
          ],
        },
      };
    },
  },
  told2: {
    forced: true,
    on: ["flock"],
    when: (s) => !!did(s, "kept it"),
    scene: (s) => {
      const saved = did(s, "kept it")!.name!;
      return {
        title: "Three rows from the front",
        text: `${saved} died in the spring and left a letter with the solicitor. The Dunmores have read it. It says who was driving. It says you’ve known for four years. Mrs Dunmore has come to the door at the usual time and has put out her hand, as usual, and isn’t letting go.`,
        answers: {
          sorry: [
            "Say you should’ve found another way",
            { faith: 4, standing: -10, cheer: -6 },
            "She said, “Yes, you should.” Then she let go. They’ve moved to the back row. She said it’s nearer the door, in case.",
          ],
          rule: [
            "Say it wasn’t yours to tell",
            { standing: 6, faith: 4, cheer: -8 },
            "“No,” she said. “It was mine.” You’ve turned that over most nights since, and it’s the same on both sides.",
          ],
          leave: [
            "Take off the coat and give it to her",
            { cheer: -4 },
            () => {
              depart(s, "doubt");
              return "She didn’t know what to do with it. You left it over the back of a chair, with the key in the pocket. She’s kept it. Nobody has asked for it back, and nobody will.";
            },
          ],
        },
      };
    },
  },
  dunstan: {
    on: ["flock"],
    odds: 0.8,
    yearly: 0.3,
    when: keeper,
    scene: (s) => ({
      title: "Eleven minutes on Mr Dunstan",
      text: "Mr Dunstan is dead and you’ve got to say something about him. You’ve rung nine people. He poisoned a hedge. He once charged a child for a ball. Forty-two people have come, and several are here to make sure.",
      answers: {
        true: [
          "Tell the truth",
          { standing: 8, cheer: 6, voice: 1, deed: "honest funeral" },
          "You said he was a difficult man and that he’d be missed by the solicitors. There was a silence, and then a laugh started at the back and went round the room like a tray. His sister thanked you. She said it was the first time she’d recognised him.",
        ],
        lie: [
          "Say he was “very much his own person”",
          { standing: 3, faith: -2 },
          "You said he was his own person, that he had firm views and that he loved his hedge. You filled eleven minutes. His dog, in the front row, looked at you the whole way through.",
        ],
        ask: [
          "Ask if anybody has one nice thing to say",
          { faith: 6, cheer: 4 },
          "Nobody moved for a full minute. Then a boy of about nine stood up. “He gave it back in the end,” he said. “The ball.” They buried him on that.",
        ],
      },
    }),
  },
  fourteen: {
    on: ["flock"],
    odds: 0.75,
    yearly: 0.3,
    when: (s) => s.belief!.rank === 2,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "Fourteen people and a gym",
        text: `The area office has done the sums. There are fourteen people in your bellhouse, and a gym would pay $900,000 for it. They’d like you to close it nicely. There’d be a bigger job afterwards. ${zeal} has chained the flower cupboard shut and is standing in front of it.`,
        answers: {
          close: [
            "Close it nicely · the bigger job",
            { standing: -8, faith: -8, cheer: -8, deed: "closed it" },
            () => {
              raise(s, 3);
              return "You rang eight for the last time, and waited, and then they brought in the treadmills. You’ve got an office now, with a view of the gym. The fourteen go to a bellhouse across town. They stand at the back, like luggage.";
            },
          ],
          fight: [
            "Fight it · 55% chance",
            { tire: 20, standing: 8, faith: 4 },
            () => {
              if (lucky(s, "gym", 55)) {
                deed(s, "saved it");
                shift(s, { standing: 14 });
                return "You found a covenant from 1902 saying that the land was only ever to be used for “bells and cabbages”. You’ve planted the cabbages. The gym has gone in next to the bus station.";
              }
              shift(s, { standing: -4 });
              return "You lost. On the last day all fourteen came, and so did about three hundred people who’d always meant to. You’ve been given another bellhouse, with a better roof. You hate the roof.";
            },
          ],
          share: [
            "Let the gym have it on weekdays",
            { standing: 2, cheer: 7 },
            "On Sundays you move the mats. Two weightlifters have started staying for the eighth bell. They’re very good at the silence. One of them does the roof.",
          ],
        },
      };
    },
  },
  nothing: {
    on: ["flock"],
    odds: 0.85,
    yearly: 0.22,
    when: (s) => s.age - s.belief!.since >= 4,
    scene: (s) => {
      const { doubt } = cast(s);
      const lead = keeper(s);
      return {
        title: "The gap",
        text: `The eighth bell went and you waited, and there was nothing in it. There’s always been something. ${lead ? "Sixty faces are looking at you to see what it was." : "Everybody else has their eyes shut."} At the back ${doubt} is putting out cups. ${first(doubt)} has heard nothing for nineteen years and does the best teas in the district.`,
        answers: {
          on: [
            "Carry on as if you’d heard it",
            { faith: -12, standing: 4 },
            `You carried on. You’ve got quite good at the face. ${first(doubt)} brought you a cup of tea without being asked, with two sugars, which is what you give people after an accident.`,
          ],
          say: [
            "Tell them",
            { faith: 6, standing: lead ? -4 : 2, cheer: 5, deed: "said so" },
            "You said, “I didn’t hear anything today.” Nobody spoke. Then a man you’d always taken for certain said, “Nor me,” and it went along the rows like that. It was the closest they’d ever been. The area office wrote you a letter.",
          ],
          tea: [
            `Go and help ${first(doubt)} with the cups`,
            { faith: -4, cheer: 8, standing: 2 },
            `“You get used to it,” ${first(doubt)} said, and handed you a tea towel. “I stopped listening and started counting saucers.” There are eighty-one. It isn’t nothing.`,
          ],
          out: [
            "Get your coat",
            { cheer: 4 },
            () => {
              depart(s, "doubt");
              shift(s, { faith: -25 });
              return "You got your coat and went out by the side door, during the wait, so as not to disturb anybody. It was a bright day. A bus went past. You’d thought there’d be more to it.";
            },
          ],
        },
      };
    },
  },
  ninth: {
    on: ["flock"],
    odds: 0.75,
    yearly: 0.25,
    when: (s) => s.age - s.belief!.since >= 6 && !did(s, "blamed"),
    scene: (s) => {
      const { mentor } = cast(s);
      return {
        title: `${first(mentor)} would like a word`,
        text: `${mentor} is dying, in a bed with a bar on it, and has sent everybody else out for ice. ${first(mentor)} gave fifty-one years to the Ninth Bell and has one question. “Did you ever hear it? The ninth? Only I never did. I thought it might be me.”`,
        answers: {
          yes: [
            "Say yes, once, and describe it",
            { faith: -4, cheer: 2, deed: "lied kindly", name: mentor },
            `You said it was low, and further off than you’d think, and that it sounded like somebody putting down something heavy. ${first(mentor)} shut their eyes. “Yes,” said ${first(mentor)}. “I expect it would.”`,
          ],
          no: [
            "Say no. Nobody has",
            { faith: 6, cheer: -2, deed: "told the truth", name: mentor },
            `“No,” you said. ${first(mentor)} started to laugh and couldn’t stop, and the nurse came in. “All of us!” said ${first(mentor)}. “Every week!” They died the next day, still quite amused.`,
          ],
          ring: [
            "Go and ring it. Nine times. It’s forbidden",
            {
              faith: 14,
              standing: -12,
              cheer: 10,
              deed: "rang nine",
              name: mentor,
              due: ["trial", 1],
            },
            `You broke the seal on the rope and rang nine. The whole valley heard it. People came out of the shops. In the bed with the bar on it, ${first(mentor)} opened one eye, said, “Oh, it’s in F,” and went.`,
          ],
        },
      };
    },
  },
  trial: {
    forced: true,
    on: ["flock"],
    when: (s) => !!did(s, "rang nine"),
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "The matter of the ninth",
        text: `Five people in dark coats have come on a coach to decide about you. In four hundred years nobody has rung the ninth on purpose. ${zeal} wrote to them. ${first(zeal)} is sitting at the side with a folder and won’t look at you, and has been crying.`,
        answers: {
          recant: [
            "Say you lost count",
            { faith: -12, standing: 6 },
            "You said you’d lost count. They wrote it down with great relief. You’ve got to go on a course about counting. It’s run by a man with nine fingers, and nobody mentions it.",
          ],
          stand: [
            "Say you’d do it again · 55% chance they throw you out",
            { faith: 14, cheer: 4 },
            () => {
              if (lucky(s, "trial", 55)) {
                deed(s, "thrown out");
                depart(s, "expelled");
                return `They asked for the coat, there and then. Eleven people walked out with you and stood in the car park, and then everybody realised that you’d have to say something. ${first(zeal)} watched from the window.`;
              }
              shift(s, { standing: 25 });
              return `The oldest of the five asked what it had sounded like. You told her. She was quiet for so long that somebody checked. “Case dismissed,” she said. ${first(zeal)} brought you flowers. They weren’t on the rota.`;
            },
          ],
          own: [
            "Leave before they ask, and take the people who heard it with you",
            { cheer: 8 },
            () => {
              deed(s, "thrown out");
              setOut(s, "own");
              s.belief!.creed = {
                name: "the Ninth",
                core: "lost",
                rule: "lunch",
                ask: "tin",
              };
              s.belief!.crowd = 24;
              begin(s).standing = 55;
              return "Twenty-four of you met in a scout hut on the Sunday. You hadn’t got a bell. Somebody had brought a saucepan. You rang it nine times, and everybody cried, and then you all had lunch.";
            },
          ],
        },
      };
    },
  },
  cupboard: {
    on: ["flock"],
    odds: 0.9,
    yearly: 0.5,
    when: (s) => s.belief!.rank >= 4,
    scene: (s) => {
      const { press } = cast(s);
      return {
        title: "The First Keeper’s cupboard",
        text: `It’s a lovely office. Behind the panelling there’s a cupboard, and in the cupboard there are thirty years of letters. For thirty years the treasurer lived off the widows’ fund. Four First Keepers before you have read these, and each has put them back in better order. ${press} from the paper rang on Tuesday about something else.`,
        answers: {
          publish: [
            "Ring the paper back",
            {
              standing: -20,
              faith: 10,
              voice: 6,
              cheer: 4,
              deed: "opened it",
              name: press,
            },
            "It ran for nine days. A third of the bellhouses stopped paying in. The widows were paid out of the roof fund, the car fund and the First Keeper’s salary. Six of them came to your office with a cake. It hadn’t got any writing on it. They said they didn’t know what you put.",
          ],
          back: [
            "Put them back in better order",
            {
              standing: 10,
              faith: -18,
              cheer: -8,
              deed: "shut it",
              due: ["leak", 5],
            },
            "You added an index. It’s the best-kept secret in the building, in both senses.",
          ],
          pay: [
            "Pay the widows quietly and burn the rest",
            { cash: -12000, standing: 4, faith: -4, deed: "burned it" },
            "The widows each got a cheque and a note thanking them for their patience. The letters took all night. The caretaker brought you a potato to put in.",
          ],
        },
      };
    },
  },
  leak: {
    forced: true,
    when: (s) => !!did(s, "shut it"),
    scene: (s) => {
      const { press } = cast(s);
      return {
        title: "It’s a very good index",
        text: `${press} has all of it. The caretaker sold it for a caravan. ${first(press)} is on your step with one question. “It’s about the index,” says ${first(press)}. “Whose handwriting is that?”`,
        answers: {
          mine: [
            "Say it’s yours",
            {
              faith: 6,
              voice: -8,
              standing: -30,
              kids: -5,
              cheer: -8,
              deed: "exposed",
              name: press,
            },
            () => {
              if (s.belief!.road === "flock") depart(s, "scandal");
              return "You said it was yours. It was on every front page, very clearly reproduced. A handwriting expert said that you were tidy and tired. You were asked to give back the ring, the car and the office. You asked if you could keep the potato fork.";
            },
          ],
          theirs: [
            "Say it’s the last one’s",
            { faith: -14, voice: -3, cheer: -6, deed: "blamed the dead" },
            "He’d been dead for two years and couldn’t say otherwise. They’ve taken down his portrait. There’s a pale square on the wall outside your door, and it’s about the size of a person.",
          ],
        },
      };
    },
  },
};
