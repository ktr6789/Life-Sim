import type { Life } from "../life";
import { begin as beginCrime, cast as streetCast } from "../crime/state";
import { partyName, gain, shift as pushPolitics } from "../politics/state";
import {
  bond,
  deed as kidDeed,
  did as kidDid,
  minor,
  shift as kidShift,
} from "../raising/state";
import type { Scene, Story } from "./events";
import {
  cast,
  deed,
  first,
  kidsAt,
  lucky,
  roadName,
  shift,
} from "./state";

const leads = (s: Life) => {
  const b = s.belief!;
  return (
    (b.road === "flock" && b.rank >= 3) ||
    ((b.road === "stage" || b.road === "own") && b.crowd >= 1000)
  );
};
const teen = (s: Life) =>
  kidsAt(s, 12, 17).find((c) => minor(c) && !c.kid.place);
export const raisedIn = (s: Life) =>
  kidsAt(s, 19, 60).find(
    (c) =>
      c.kid.gone === undefined &&
      (kidDid(c, "field") || kidDid(c, "dragged")) &&
      !kidDid(c, "asked why"),
  );

// Things that can happen to anybody with something to believe in.
export const sharedStories: Record<string, Story> = {
  bloc: {
    on: ["flock", "stage", "own"],
    odds: 0.9,
    yearly: 0.3,
    when: leads,
    scene: (s) => {
      const p = s.politics;
      const mine = !!p && p.party !== "none";
      const { doubt } = cast(s);
      return {
        title: mine ? "How are they voting?" : "The minister drops in",
        text: mine
          ? `The campaign manager has done a count. Your people vote, all of them, early, and in groups. “You wouldn’t have to say who,” she says. “You’d just have to say you’d been thinking about it.” ${doubt} is pretending to fix the microphone.`
          : `A minister has come to your Sunday do. He knew nobody and he sang with his eyes shut. Afterwards he said how much he admired what you’d built, and how close the election is, and what a shame it would be about the parking.`,
        answers: {
          tell: [
            mine
              ? `Tell them to vote for ${partyName(p!)}`
              : "Tell them how to vote",
            { faith: -8, heat: 8, crowd: -0.08, standing: -4, deed: "bloc" },
            () => {
              if (mine) {
                gain(p!, "standing", 14);
                gain(p!, "voice", 10);
                pushPolitics(p!, { polls: 4 });
                return "You said you’d been thinking about it. The queue at the polling station went round the block, humming. You won three streets by a number the officials asked to see again.";
              }
              s.cash += 15000;
              return "You said that you’d been thinking about the parking. He got in by two hundred and six votes. You got the car park, and a consultancy with no duties. A few people left. One of them said that she’d come to get away from him.";
            },
          ],
          stand: [
            "Tell them to argue about it over lunch",
            { faith: 8, standing: 8, heat: -4, voice: 3 },
            "They argued for four hours. A table was damaged. Nobody changed their mind, and everybody stayed for the washing-up. You’ve been told it was dangerous, and it’s the proudest you’ve been.",
          ],
          leak: [
            "Repeat what was said to you, from the front, word for word",
            { heat: 10, crowd: 0.15, voice: 5, cheer: 8, deed: "repeated it" },
            "You did the voice and everything. It was in the papers by six. He’s asked for his hymn sheet back. You’ve lost the parking.",
          ],
        },
      };
    },
  },
  visit: {
    on: ["flock", "cloister"],
    odds: 0.75,
    yearly: 0.25,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const known = !!s.crime?.record.length || !!s.crime?.jobs;
      const name = known ? streetCast(s).cell : "Moss";
      return {
        title: "Thursdays on C wing",
        text: `You do Thursdays at the prison now, with a trolley. ${known ? `${name} looked up from his bunk and laughed until he had to sit on it. You’ve shared a wall, or people who have. “Look at you,” says ${name}. “What’s the angle?”` : `A man called ${name} has asked to see you every week for a year.`} He doesn’t want saving. He wants somebody to take a letter out without the office reading it.`,
        answers: {
          take: [
            "Take the letter · against the law",
            { heat: 6, faith: -2, deed: "carried letter", name },
            () => {
              if (lucky(s, "letter", 30)) {
                const c = beginCrime(s);
                c.heat = Math.min(100, c.heat + 12);
                shift(s, { standing: -14 });
                return "They searched the trolley. It was addressed to his mother and it was all about a budgie. You’re not allowed on C wing now. The officer said that it’s the principle, and that he was sorry about the budgie.";
              }
              return `You posted it. It was to his daughter. She was at the gate when he got out, eight years later, and neither of them knew what to do with their arms. ${name} still thinks there was an angle.`;
            },
          ],
          read: [
            "Offer to help him write one they can read",
            { standing: 8, faith: 6, tire: 20, deed: "wrote letter", name },
            `It took eleven Thursdays. He’d say a sentence, and then he’d say, “No, not that.” In the end it was four lines. The officer who checked it had to go and stand in the yard.`,
          ],
          play: [
            "Say no, and get out the draughts",
            { faith: 3, cheer: 5 },
            `He beat you every Thursday for six years. He never once mentioned the bell and nor did you. When he got out he sent you the board. There’s a letter taped underneath it, and it’s not to you, so you’ve left it.`,
          ],
        },
      };
    },
  },
  wontcome: {
    on: ["flock", "stage", "own"],
    odds: 0.9,
    yearly: 0.4,
    when: (s) => !!teen(s),
    scene: (s) => {
      const c = teen(s)!;
      const where = roadName(s);
      return {
        title: `${c.name} isn’t coming`,
        text: `Everybody’s in the car. ${c.name} is on the stairs in a dressing gown. “I don’t believe in it,” says ${c.name}. “I don’t think I ever did. I just liked the biscuits.” People will notice. ${c.name} has sat in the front row for ${where} since before there were teeth.`,
        answers: {
          make: [
            "Put them in the car",
            { standing: 6, faith: -2 },
            () => {
              kidShift(s, c, { warm: -13, trust: -12, load: 10, free: -8 });
              kidDeed(s, c, "dragged");
              return `${c.name} came, in the dressing gown, and sat in the front row and looked at you. ${c.name} never took their eyes off you. You lost your place twice. People said how nice it was to see the whole family.`;
            },
          ],
          stay: [
            "Throw them the house keys",
            { standing: -4, cheer: 2, faith: 2 },
            () => {
              kidShift(s, c, { warm: 11, trust: 13, free: 8, load: -5 });
              kidDeed(s, c, "let off");
              return `You threw the keys and ${c.name} caught them, very surprised. When you got back there was lunch. It was terrible. ${c.name} asked how it went, and seemed to want to know.`;
            },
          ],
          swap: [
            "Stay at home and ask what they do think",
            { standing: -10, faith: 6, cheer: 6 },
            () => {
              kidShift(s, c, { warm: 14, trust: 14, load: -8 });
              kidDeed(s, c, "truth");
              return `You sat on the stairs. ${c.name} thinks that when you’re dead you’re dead, and that it’s quite peaceful, and that you’d make a good teacher. You were rung eleven times. You let it ring.`;
            },
          ],
        },
      };
    },
  },
  why: {
    on: ["flock", "stage", "group", "own", "against", "quiet"],
    odds: 1,
    yearly: 0.35,
    when: (s) => !!raisedIn(s),
    scene: (s) => askWhy(s),
  },
  whylater: {
    odds: 1,
    yearly: 0.35,
    when: (s) => !!raisedIn(s),
    scene: (s) => askWhy(s),
  },
  sister: {
    on: ["flock", "group", "own", "quiet"],
    odds: 0.75,
    yearly: 0.22,
    when: (s) => s.people.friend.trust >= 25,
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: `${f} has a question`,
        text: `${f} has known you since you were six and has watched all this from a polite distance. It’s late. There’s one drink left in the bottle. “Can I ask you something?” says ${f}. “Do you actually believe it? Not them. You. When it’s four in the morning and there’s nobody there.”`,
        answers: {
          yes: [
            "Say yes",
            { faith: 8, friend: 2 },
            `“All right,” said ${f}, and thought about it, and poured you the last one. “I’m a bit jealous, to be honest,” said ${f}. It hasn’t come up since. ${f} has started asking you to put in a word about parking spaces.`,
          ],
          four: [
            "Say not at four in the morning",
            { faith: -4, friend: 10, cheer: 6 },
            `You said that at four in the morning you believe in the kettle. ${f} laughed so much that a neighbour knocked. You both sat there until it got light, and it did get light, and neither of you made anything of it.`,
          ],
          come: [
            `Say ${f} should come along and see`,
            { friend: -10, standing: 4 },
            () => {
              if (lucky(s, "friend", 35)) {
                deed(s, "brought friend", f);
                shift(s, { standing: 8 });
                return `${f} came to be polite, and stayed for the coffee, and is now on more committees than you are. You’d liked having one person to talk to who wasn’t in it.`;
              }
              return `${f} finished the drink. “I asked you a question,” said ${f}, “and you gave me a leaflet.” There wasn’t a leaflet. You knew what was meant.`;
            },
          ],
        },
      };
    },
  },
  service: {
    on: ["flock", "cloister", "stage", "group", "own", "against", "quiet"],
    odds: 0.95,
    yearly: 0.35,
    when: (s) => s.age >= 66,
    scene: (s) => {
      const { doubt, zeal } = cast(s);
      return {
        title: "Who’ll do yours?",
        text: `You’ve been to a lot of funerals. On the way home from this one you’ve started counting, and you’ve worked out that it’s fairly soon. ${zeal} has offered to do yours, and has shown you the draft. ${doubt} says that somebody ought to say what you were really like, and would do it for a sandwich.`,
        answers: {
          zeal: [
            `Let ${first(zeal)} do it`,
            { faith: 4, deed: "rites zeal", name: zeal },
            `${first(zeal)}’s draft is forty minutes long, with a sung bit. You come out of it very well. You asked who it was about.`,
          ],
          doubt: [
            `Ask ${first(doubt)}`,
            { cheer: 8, deed: "rites doubt", name: doubt },
            `“I’ll say you were wrong about nearly everything and I’ll miss it,” said ${first(doubt)}. You shook on it. ${first(doubt)} has asked what sort of sandwich.`,
          ],
          none: [
            "Ask for eight bells and a wait",
            { faith: 8, cheer: 4, deed: "rites bell" },
            "You don’t want anybody to say anything. Just the eight, and then however long people can stand it. You timed it at home, on the stairs. You got to about a minute.",
          ],
        },
      };
    },
  },
};
function askWhy(s: Life): Scene {
  const c = raisedIn(s)!;
  const field = !!kidDid(c, "field");
  const done = () => kidDeed(s, c, "asked why");
  return {
    title: `${c.name} has made a list`,
    text: field
      ? `${c.name} is ${c.age} and has come with a list, because the person ${c.name} talks to on Tuesdays suggested one. “I still can’t eat beans,” says ${c.name}. “I still answer to the other name. I’d like to know why you thought it was all right.” There are nineteen things on it. That was the first two.`
      : `${c.name} is ${c.age} and has come with a list, on the back of an old hymn sheet. “Front row,” says ${c.name}. “Every week. In a dressing gown, once. I’d like to know who it was for.” You can see that it goes over the page.`,
    answers: {
      hear: [
        "Hear the whole list and don’t say anything",
        { cheer: -8, faith: 4 },
        () => {
          done();
          kidShift(s, c, { warm: 16, trust: 14, load: -14 });
          kidDeed(s, c, field ? "mended:field" : "mended:dragged");
          return `It took two hours and ten minutes. You’d three times opened your mouth. At the end ${c.name} folded it up and looked about nine years old, and lighter. “Right,” said ${c.name}. “I’m starving.” You didn’t have beans.`;
        },
      ],
      meant: [
        "Say you meant well",
        { faith: 2 },
        () => {
          done();
          kidShift(s, c, { warm: -6, trust: -6 });
          return `“That’s number eleven,” said ${c.name}, and held out the list, and it was. “‘Will say they meant well.’”`;
        },
      ],
      right: [
        "Say you’d do it again",
        { faith: 6 },
        () => {
          done();
          kidShift(s, c, { warm: -22, trust: -12, load: 6 });
          if (bond(s, c) < 25) {
            c.kid.gone = s.age;
            return `${c.name} nodded, slowly, and put the list on your table, and went. It’s still there. You’ve read as far as nine. ${c.name} doesn’t answer the phone, under either name.`;
          }
          return `“I thought you might,” said ${c.name}. There’s a card at Christmas now, with a printed message. You’ve kept them all. You turn them over, each time, in case there’s something on the back.`;
        },
      ],
    },
  };
}
