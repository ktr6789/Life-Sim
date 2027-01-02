import { deed as at, leaders, members, people, type Deed } from "./state";
import { brood, shift as shiftChild } from "../raising/state";
import { children } from "../relationships/parenting";
import { clamp, familyParents, money } from "../relationships/shared";
import type { Life } from "../life";
import { cast, note, shift, soil } from "../politics/state";
import { roll } from "../storyMix";
import { arrest } from "../crime/law";
import { begin as beginCrime } from "../crime/state";
import { active } from "./reforms";
import {
  approve,
  commander,
  lastReign,
  lean,
  nameOf,
  picked,
  posts,
  ruleRoll,
  skill,
  type Post,
  type Way,
} from "./state";

export type Fx = {
  voice?: number;
  standing?: number;
  purse?: number;
  services?: number;
  loyalty?: number;
  guard?: number;
  mood?: number;
  energy?: number;
  cash?: number;
  friend?: number;
  peer?: number;
  kid?: number;
  parent?: number;
};
type Words = string | ((s: Life) => string);
export type Pick = {
  label: Words;
  say: Words;
  fx?: Fx;
  odds?: (s: Life) => number;
  lose?: { say: Words; fx?: Fx };
  then?: (s: Life, won: boolean) => void;
};
export type Scene = {
  // Where you are in the story when it can happen.
  at: "office" | "after";
  // An earlier answer this follows, and how many years later.
  after?: [key: string, years: number, ...picks: number[]];
  when?: (s: Life) => boolean;
  title: Words;
  text: Words;
  // What the country blames or thanks you for.
  why?: string;
  picks: Pick[];
};
export const say = (w: Words, s: Life) => (typeof w === "string" ? w : w(s));

const on = (s: Life) => s.rule!.on!;
const friend = (s: Life) => s.people.friend.name;
const peer = (s: Life) => s.people.peer.name;
const parent = (s: Life) =>
  familyParents(s).find((id) => s.people[id].lostAt > s.age);
const kin = (s: Life) => s.people[parent(s)!].name;
const kid = (s: Life, from: number, to: number) =>
  children(s).find((c) => c.age >= from && c.age <= to);
const hard = (s: Life) => (s.politics?.grip ?? 0) >= 2;
const lever = (k: "courts" | "press" | "guard" | "vote") => (s: Life) =>
  on(s).iron.includes(k);
const way = (k: Way) => (s: Life) => on(s).way === k;
const post = (s: Life, p: Post) => nameOf(s, on(s).cabinet[p].id);
// The best person at the table, who is always the one in the bus shelter.
const star = (s: Life) =>
  members(on(s)).sort(
    (a, b) => skill(s, b.id, b.post) - skill(s, a.id, a.post),
  )[0];
// The dam was always going to do what it did. You just didn’t know.
const bursts = (s: Life) => roll(s.seed, "rule:dam") < 0.5;
const suspects: Post[] = ["treasury", "justice", "foreign"];
export const mole = (s: Life) =>
  suspects[Math.floor(roll(s.seed, "rule:mole") * suspects.length)];
const clue: Record<string, string> = {
  treasury: "Every number in it has been rounded down",
  justice: "It gives the clause numbers, in order, from memory",
  foreign: "It has the time right in four different capitals",
};
const accuse = (p: Post): Pick => ({
  label: (s) => `Accuse ${post(s, p)} · ${posts[p]}`,
  say: (s) =>
    p === mole(s)
      ? `You read it aloud and looked at ${post(s, p)}. They asked for a glass of water, and then for a lawyer. The leaks stopped that day.`
      : `You accused ${post(s, p)} in front of everybody. They hadn’t done it. The real one offered them a tissue.`,
  then: (s) => {
    const right = p === mole(s);
    lean(on(s), right ? 6 : -6);
    lean(on(s), right ? 12 : -18, p);
    if (right) approve(s, 3, "Finding the leak");
  },
});

export const scenes: Record<string, Scene> = {
  // Trouble
  dam: {
    at: "office",
    title: "The wall above Tarn Valley",
    text: "There’s a crack in the dam above Tarn Valley. One engineer says it’ll hold. The other has already moved their mother out. Thirty thousand people live underneath it.",
    why: "The dam",
    picks: [
      {
        label: "Empty the valley tonight",
        say: "Thirty thousand people left in the dark with their cats in boxes. Now you wait, and pay for the hotels.",
        fx: { purse: -8, voice: -3 },
      },
      {
        label: "Mend it at night and tell nobody",
        say: "The lorries went up with their lights off. The engineer wrote you a letter about it, and kept a copy.",
        fx: { purse: -3, mood: -5 },
      },
      {
        label: "Tell them, and let them choose",
        say: "You told them everything. Half went. Half said their grandfather had built that dam, and put the kettle on.",
        fx: { purse: -4, voice: 2 },
      },
    ],
  },
  damEnd: {
    at: "office",
    after: ["dam", 1],
    title: "Tarn Valley",
    why: "The dam",
    text: (s) =>
      bursts(s)
        ? `The dam went at ten to four in the morning. ${picked(s, "dam", 0) ? "It took nine hundred empty houses, a church and a pub." : picked(s, "dam", 2) ? "Most people were out. Sixty-one weren’t." : "There are four hundred names so far. Someone has asked when you knew."}`
        : `The repairs are done. The dam would’ve held all along. ${picked(s, "dam", 0) ? "Thirty thousand people want to know who’s paying for the cat hotels." : picked(s, "dam", 1) ? "Nobody will ever know. The engineer knows." : "The ones who stayed are being unbearable about it."}`,
    picks: [
      {
        label: "Go to the valley and stand in it",
        say: (s) =>
          bursts(s)
            ? picked(s, "dam", 1)
              ? "You went. Nobody shouted. They turned their backs, one row at a time."
              : "You went. An old man gave you his house number, off the gate. “You got us out,” he said. “You keep that.”"
            : "You drank eleven cups of tea and were shown a great many photographs of a dam.",
        fx: { energy: -15 },
        then: (s) =>
          approve(
            s,
            bursts(s)
              ? picked(s, "dam", 0)
                ? 16
                : picked(s, "dam", 1)
                  ? -20
                  : 2
              : 3,
            "The dam",
          ),
      },
      {
        label: "Publish everything you were told",
        say: (s) =>
          picked(s, "dam", 1)
            ? "You published the lot, with your own initials on page three. It was the worst week of your life and the only good thing in it was the truth."
            : "You published the lot. People read two pages and then, grudgingly, went back to hating the other side.",
        then: (s) =>
          approve(
            s,
            picked(s, "dam", 1) ? (bursts(s) ? -14 : -5) : bursts(s) ? 9 : 1,
            "The dam",
          ),
      },
      {
        label: "Blame the engineers",
        say: "You blamed the engineers. They’d kept everything. Engineers do.",
        then: (s) => {
          approve(s, bursts(s) ? -16 : -4, "The dam");
          soil(s, "report");
        },
      },
    ],
  },
  leak: {
    at: "office",
    title: "Six people in the room",
    text: (s) =>
      `A newspaper has printed your private cabinet notes, including what you said about the navy’s hats. ${clue[mole(s)]}. Only the people at the table had a copy.`,
    why: "The leak",
    picks: [
      accuse("treasury"),
      accuse("justice"),
      accuse("foreign"),
      {
        label: "Say nothing, and serve the next notes in invisible ink",
        say: "You said nothing. The next meeting had no paper, no phones and no biscuits. It was the biscuits that hurt.",
        fx: { loyalty: -4, voice: -3 },
      },
    ],
  },
  lorries: {
    at: "office",
    title: "Nine thousand lorries",
    text: "Nine thousand lorries have parked across the ring road. They want the fuel tax gone. The supermarkets have bread until Thursday. Somebody is running a very good barbecue on the fast lane.",
    why: "The lorries",
    picks: [
      {
        label: "Scrap the tax",
        say: "You scrapped it. They drove home hooting. The farmers, the nurses and the ferry pilots have all asked where one hires a lorry.",
        fx: { purse: -12, voice: 5, standing: -4 },
      },
      {
        label: "Wait them out",
        odds: (s) => 35 + Math.round(s.politics!.services / 3),
        say: "It rained for three days. On the fourth a lorry left, pretending to have remembered something. By night the road was empty.",
        fx: { voice: 8, standing: 6 },
        lose: {
          say: "The shelves were empty by Friday. You ate crackers on television, to show willing. You ended up paying them anyway.",
          fx: { voice: -13, purse: -12 },
        },
      },
      {
        label: "Have the army drive the bread through",
        say: "Soldiers delivered bread to nine cities. One of them took the barbecue with him. People still argue about the man with the broken arm.",
        fx: { voice: -4, standing: 7, services: 3 },
      },
    ],
  },
  trawler: {
    at: "office",
    title: "Kestrel Bank",
    text: "Veyra has seized a fishing boat off Kestrel Bank, with eleven crew. Nobody ever wanted Kestrel Bank before. It’s mostly birds. It turns out there’s gas under the birds.",
    why: "Veyra",
    picks: [
      {
        label: "Send the navy",
        say: "You sent two ships. Veyra sent three. They’ve been sailing round each other since Tuesday, like dogs in a park.",
        fx: { voice: 6, purse: -5 },
      },
      {
        label: "Offer to share the gas",
        say: (s) =>
          `You offered half. Ilse Kovar, who runs Veyra, said she’d think about it. ${nameOf(s, "rival")} said you’d given away the birds.`,
        fx: { voice: -5, standing: -3 },
      },
      {
        label: "Take them to court",
        say: "You took them to court. It sits in a converted hotel and breaks for lunch at eleven.",
        fx: { voice: -1, purse: -2 },
      },
    ],
  },
  trawlerEnd: {
    at: "office",
    after: ["trawler", 1],
    title: "A call from Veyra",
    text: (s) =>
      `Ilse Kovar is on the line. ${
        picked(s, "trawler", 0)
          ? "One of her ships has hit one of yours. It may have been the fog. She has an election next month, and so does the fog."
          : picked(s, "trawler", 1)
            ? "She’ll take your half, if her name goes first on the paper."
            : "The judges want both of you to go and count the birds."
      } The eleven crew are still learning card games in a school gym.`,
    why: "Veyra",
    picks: [
      {
        label: "Say sorry first and let her win the evening",
        say: "You said sorry first. She sent the crew home with a crate of cherries. Three years from now they’ll name a ferry after the two of you, and get both names wrong.",
        fx: { voice: 4, purse: 8, standing: -4 },
      },
      {
        label: "Call her bluff",
        odds: (s) => 30 + skill(s, on(s).cabinet.foreign.id, "foreign") * 15,
        say: (s) =>
          `She folded at a quarter to five. ${post(s, "foreign")} had told you she would. The crew walked down the gangway to a brass band.`,
        fx: { voice: 13, standing: 6, purse: 6 },
        lose: {
          say: "She wasn’t bluffing. Two sailors died over a rock with puffins on it. You know both their mothers’ kitchens now.",
          fx: { voice: -14, purse: -8, mood: -14 },
        },
      },
    ],
  },
  dark: {
    at: "office",
    title: "Every light south of the river",
    text: "A storm has taken out the power for four million people. There’s one spare generator ship. It can run the hospitals or it can run the heating. It can’t run both.",
    why: "The blackout",
    picks: [
      {
        label: "The hospitals",
        say: "The hospitals stayed lit. In the cold flats, people burned chairs. You still get photographs of chairs.",
        fx: { voice: 1, services: 3, mood: -5 },
      },
      {
        label: "The heating",
        say: "The flats stayed warm. Nurses worked by torch for two nights, and a surgeon you’ll never meet has stopped sleeping.",
        fx: { voice: 4, services: -5, mood: -6 },
      },
      {
        label: "Open every public building, Harbour House too",
        say: "Four hundred people slept in Harbour House. One of them fixed the third-floor radiator. Somebody took a spoon. You found you didn’t mind.",
        fx: { voice: 9, energy: -15, standing: -2 },
      },
    ],
  },
  shelter: {
    at: "office",
    title: "The bus shelter",
    text: (s) =>
      `${nameOf(s, star(s).id)}, your best minister, drove home from a dinner and into a bus shelter. Nobody was in it. They’d like to know if you’re going to be difficult.`,
    why: "The bus shelter",
    picks: [
      {
        label: "Sack them by breakfast",
        say: (s) =>
          `You let ${nameOf(s, star(s).id)} go over toast. They thanked you for the opportunity and took the good stapler.`,
        fx: { voice: 6, loyalty: -5 },
        then: (s) => lean(on(s), -30, star(s).post),
      },
      {
        label: "Keep them, and make them build a new shelter",
        say: (s) =>
          `${nameOf(s, star(s).id)} spent a Saturday with a spirit level and the whole street watching. They’ll do anything for you now.`,
        fx: { voice: -4 },
        then: (s) => lean(on(s), 25, star(s).post),
      },
      {
        label: "Lose the police report",
        say: "The report got lost. A dog walker has a photograph, and a very clear memory.",
        fx: { loyalty: 6 },
        then: (s) => soil(s, "report"),
      },
    ],
  },
  hotmic: {
    at: "office",
    title: "The microphone was on",
    text: "You met Doreen Spall on a doorstep. She told you about bins for nineteen minutes. In the car you called her “a human car alarm”. The microphone was on.",
    why: "Doreen Spall",
    picks: [
      {
        label: "Go back with a cake",
        say: "You went back with a cake. She gave you another nineteen minutes, and the recipe for a better one. She votes for you now, loudly.",
        fx: { voice: 7, energy: -10 },
      },
      {
        label: "Say you meant the car",
        say: "You said you’d meant the car. The car maker put out a statement.",
        fx: { voice: -6 },
      },
      {
        label: "Stand by every word",
        say: "You stood by it. Doreen sells T-shirts now. You’ve been sent four.",
        fx: { voice: -3, mood: 4 },
      },
    ],
  },
  cat: {
    at: "office",
    title: "An incident with the cat",
    text: "The Harbour House cat, whose name is Minutes, has bitten the ambassador of Veyra. It was during the toast. The ambassador says it was political.",
    why: "The cat",
    picks: [
      {
        label: "Make the cat apologise in front of cameras",
        say: "Minutes looked at the ambassador for a full minute and left the room. The clip has been seen more than every speech you’ve ever given.",
        fx: { voice: 5, mood: 4 },
      },
      {
        label: "Send the cat to the country",
        say: "Minutes went to live on a farm, really. Forty thousand people have signed something about it.",
        fx: { voice: -6, standing: 2 },
      },
      {
        label: "Promote the cat",
        say: "You made Minutes an under-secretary. The other under-secretaries have asked what its hours are.",
        fx: { voice: 3, loyalty: -3, mood: 6 },
      },
    ],
  },
  teeth: {
    at: "office",
    when: (s) => members(on(s)).some((m) => people[m.id][2] === 3),
    title: "New teeth",
    text: (s) => {
      const who = nameOf(
        s,
        members(on(s)).find((m) => people[m.id][2] === 3)!.id,
      );
      return `${who} has had their teeth done. There have been dinners. Somebody at the last one was heard to say “when”, instead of “if”.`;
    },
    why: "Cabinet gossip",
    picks: [
      {
        label: "Invite yourself to the next dinner",
        say: "You turned up with wine. Eleven people stood up very fast. You stayed until the cheese.",
        fx: { energy: -10 },
        then: (s) => ambitious(s, 14),
      },
      {
        label: "Send them to a nine-day conference on drains",
        say: "It was nine days. There were two hundred slides. They came back with a slight tan and a list.",
        then: (s) => ambitious(s, -12),
        fx: { standing: 3 },
      },
      {
        label: "Say one day it’ll be theirs",
        say: "You told them that one day it would all be theirs. They asked which day.",
        then: (s) => ambitious(s, 6),
      },
    ],
  },
  sold: {
    at: "office",
    when: (s) => s.rule!.sold.length > 0,
    title: "The new owners",
    text: (s) =>
      ({
        ports:
          "The firm that bought the ports has doubled the fees. An orange costs four dollars. A man on the radio has started weeping about oranges.",
        water:
          "The firm that bought the water has found a leak, and is charging people for it. Three towns have been told to shower by letter of the alphabet.",
        post: "The firm that bought the post office now delivers on Wednesdays. Not every Wednesday.",
      })[s.rule!.sold[0]],
    why: "What you sold",
    picks: [
      {
        label: "Buy it back",
        say: "You bought it back for half as much again. The firm threw in the brochure.",
        fx: { purse: -18, voice: 6, services: 4 },
        then: (s) => {
          s.rule!.sold.shift();
        },
      },
      {
        label: "Fine them every week until it works",
        say: "You fined them weekly. They paid, and put it on the bill. At least the bill now says whose idea it was.",
        fx: { purse: 5, voice: -4 },
      },
      {
        label: "Say the market will sort it out",
        say: "You said the market would sort it out. It did, for the firm.",
        fx: { voice: -9, services: -4, standing: 3 },
      },
    ],
  },
  queue: {
    at: "office",
    when: (s) => active(s, "rents"),
    title: "Four hundred on the stairs",
    text: "One flat came up to let in the whole city. Four hundred people are on the stairs. The landlord is choosing by whoever can hold their breath.",
    why: "Your big law",
    picks: [
      {
        label: "Let rents rise a little on empty flats",
        say: "You let rents rise on empty flats. Nine hundred came onto the market by spring. You’ve been called a traitor by people who now have a balcony.",
        fx: { voice: -4, services: 5 },
      },
      {
        label: "Pay to build more",
        say: "You paid for twelve thousand flats. They’ll be ready in four years, when somebody else will cut the ribbon.",
        fx: { purse: -9, services: 5, voice: 2 },
      },
      {
        label: "Change nothing",
        say: "You changed nothing. The winner held their breath for a minute and fifty seconds.",
        fx: { voice: -3 },
      },
    ],
  },
  friday: {
    at: "office",
    when: (s) => active(s, "fourday"),
    title: "Friday",
    text: "It’s Friday and the whole country is off. You’re the only person in Harbour House. The phones have stopped. You can hear a clock you’d never noticed.",
    why: "Your big law",
    picks: [
      {
        label: "Go home",
        say: "You went home. You made a soup. It wasn’t a good soup, and you’d like to do it again.",
        fx: { mood: 10, energy: 10, peer: 6, kid: 6 },
      },
      {
        label: "Read every folder on the desk",
        say: "You read all of them. Folder nine had been waiting for somebody to read it since before you were elected.",
        fx: { services: 6, mood: -3 },
      },
    ],
  },
  released: {
    at: "office",
    when: (s) => active(s, "mercy") || active(s, "stern"),
    title: "Case 4411",
    text: (s) =>
      active(s, "mercy")
        ? "A man let out early under your law has robbed a chemist. Another has opened a bakery. Only one of them is on the front page."
        : "A boy of nineteen got six years under your law for a stolen van. He’d have got four. His teacher has sent you his exam results.",
    why: "Your big law",
    picks: [
      {
        label: "Defend the law on television",
        say: "You defended it for forty minutes. You remembered every number and, at the end, one of the names.",
        odds: (s) => 30 + Math.round(s.skill / 2),
        fx: { voice: 6, standing: 4 },
        lose: {
          say: "You defended it. You got the name wrong twice, and the second time his mother was in the audience.",
          fx: { voice: -8 },
        },
      },
      {
        label: "Go and see the people in the file",
        say: "You went, without a camera. Nobody knows you went. You were there for three hours, and they let you do the washing up.",
        fx: { mood: -4, voice: 2, energy: -10 },
      },
    ],
  },

  // How you lead brings its own trouble.
  thursday: {
    at: "office",
    when: way("fixer"),
    title: "Everything you’ve promised",
    text: (s) =>
      `${cast(s).aide} has made a chart of every promise you’ve made in a corridor. It covers a wall. Two towns have been promised the same bridge.`,
    why: "Your promises",
    picks: [
      {
        label: "Build two bridges",
        say: "You built both. They’re four hundred metres apart. You can wave from one to the other, and people do.",
        fx: { purse: -10, standing: 9 },
      },
      {
        label: "Tell one town the truth",
        say: "You drove there and told them. They were furious, and then a bit impressed, and then furious.",
        fx: { voice: 3, standing: -5 },
      },
      {
        label: "Burn the chart",
        say: "You burned it in the garden. It set off the alarm, so eleven firefighters read most of it.",
        fx: { voice: -5, mood: 3 },
      },
    ],
  },
  tired: {
    at: "office",
    when: way("crusader"),
    title: "Asleep at the dispatch box",
    text: (s) =>
      `${post(s, "health")} fell asleep standing up, halfway through a sentence about sleep. Your ministers haven’t had a Sunday since you moved in.`,
    why: "Your pace",
    picks: [
      {
        label: "Give everybody August off",
        say: "You gave them August. They came back brown, kind and full of ideas you’d had in May.",
        fx: { loyalty: 12, standing: -3, mood: 5 },
      },
      {
        label: "One more push",
        say: "You got another law through by Christmas. Two of them have spelled your name wrong on a card. You think it was on purpose.",
        fx: { loyalty: -10, voice: 6, services: 4 },
      },
    ],
  },
  beige: {
    at: "office",
    when: way("steady"),
    title: "Who?",
    text: "A survey asked people to name the prime minister. A third of them said you. A third said somebody who died in the spring. The rest asked if it was a trick.",
    why: "Being forgettable",
    picks: [
      {
        label: "Be delighted",
        say: "You had it framed. The trains were on time that month. Nobody mentioned that either.",
        fx: { mood: 7, services: 4 },
      },
      {
        label: "Do something memorable",
        odds: () => 40,
        say: "You jumped in the harbour for charity. There’s a mug.",
        fx: { voice: 10 },
        lose: {
          say: "You jumped in the harbour for charity. The trunks didn’t. There’s a mug.",
          fx: { voice: -6, mood: -4 },
        },
      },
    ],
  },
  silence: {
    at: "office",
    when: way("hammer"),
    title: "Any questions",
    text: (s) =>
      `You asked if there were any questions. There weren’t. Afterwards ${friend(s)} told you your flies had been open for the whole meeting, and that no one had dared say.`,
    why: "Your temper",
    picks: [
      {
        label: "Ask them what else they haven’t told you",
        say: "It took them a while to start. It took four hours to stop. You had to send out for more paper.",
        fx: { loyalty: 10, services: 6, mood: -4 },
      },
      {
        label: "Sack whoever was sitting nearest",
        say: "You sacked the nearest one. Everybody now sits at the far end, so you have to raise your voice.",
        fx: { loyalty: -8, standing: 6, voice: -3 },
      },
    ],
  },

  // Home
  move: {
    at: "office",
    when: (s) => s.dating || !!kid(s, 3, 17),
    title: "Forty rooms and one shower",
    text: (s) =>
      `Harbour House has forty rooms and one working shower. ${s.dating ? peer(s) : kid(s, 3, 17)!.name} has been round it once, in a coat, and would like to know if you’re all really going to live there.`,
    picks: [
      {
        label: "Move in, and make one corner yours",
        say: "You painted one kitchen yellow. The nation has views about the yellow. Breakfast happens in it anyway.",
        fx: { peer: 5, kid: 6, voice: -2 },
      },
      {
        label: "Stay at home and travel in",
        say: "You stayed at home. There’s a policeman in the hedge. He’s very good about the recycling.",
        fx: { peer: 9, kid: 9, energy: -10 },
      },
      {
        label: "Move in by yourself",
        say: "You moved in alone. At night you can hear the shower, and there’s no one in it.",
        fx: { peer: -10, kid: -10, standing: 4 },
      },
    ],
  },
  placard: {
    at: "office",
    when: (s) => !!kid(s, 14, 40),
    title: "The third placard from the left",
    text: (s) =>
      `There’s a crowd at the gate with placards about you. The third from the left is well spelled. ${kid(s, 14, 40)!.name} is holding it.`,
    why: "The placard",
    picks: [
      {
        label: "Go out and read it properly",
        say: (s) =>
          `You went out and read it. It made a good point about rivers. You and ${kid(s, 14, 40)!.name} argued across the barrier for an hour, and then they asked what was for dinner.`,
        fx: { kid: 14, voice: 5 },
      },
      {
        label: "Send out sandwiches and say nothing",
        say: "You sent sandwiches. They were handed round. One came back with a note in it that said NICE TRY, and a kiss.",
        fx: { kid: 6 },
      },
      {
        label: "Have the crowd moved on",
        say: "The police moved them on. There’s a photograph. You’re in it, at the window, very small.",
        fx: { kid: -20, voice: -6, standing: 4 },
      },
    ],
  },
  phonein: {
    at: "office",
    when: (s) => !!parent(s),
    title: "A caller on line four",
    text: (s) =>
      `${kin(s)} has rung a radio phone-in about the price of eggs. They didn’t give a surname. They did say that somebody they knew personally ought to be ashamed.`,
    why: "The eggs",
    picks: [
      {
        label: "Ring in as well",
        say: (s) =>
          `You rang in. ${kin(s)} asked if you were eating. The presenter put down his headphones and let it run for twenty minutes.`,
        fx: { voice: 9, parent: 8, mood: 5 },
      },
      {
        label: "Do something about eggs",
        say: "Eggs came down by eleven cents. You got a text with a thumb in it. It’s the nearest you’ve had to a medal.",
        fx: { purse: -4, voice: 3, parent: 10 },
      },
      {
        label: "Ask them never to do that again",
        say: (s) =>
          `You asked. ${kin(s)} said they’d had a much nicer conversation with the presenter.`,
        fx: { parent: -12 },
      },
    ],
  },
  chairs: {
    at: "office",
    title: "Nine thousand chairs",
    text: (s) =>
      `${friend(s)} has gone into chairs. The country needs nine thousand for its schools. They’re good chairs. They’re not the cheapest chairs. “I’m only mentioning it,” says ${friend(s)}.`,
    why: "The chairs",
    picks: [
      {
        label: "Give them the contract",
        say: (s) =>
          `The chairs arrived. Nobody can fault the chairs. ${friend(s)} sent you one, and you’ve started keeping it out of photographs.`,
        fx: { friend: 16 },
        then: (s) => soil(s, "nephew"),
      },
      {
        label: "Tell them to bid like everybody else",
        say: (s) =>
          `${friend(s)} bid, and came fourth. They’ve told you it’s fine in a voice you’ve known since school.`,
        fx: { friend: -10, voice: 2 },
      },
    ],
  },
  supper: {
    at: "office",
    when: (s) => s.dating,
    title: "The other diary",
    text: (s) =>
      `${peer(s)} has written to your office to ask for an appointment. They’ve filled in the form. Under “purpose of meeting” they’ve put “supper”.`,
    picks: [
      {
        label: "Clear the evening",
        say: (s) =>
          `You cleared it. A small war started without you, and stopped. ${peer(s)} talked about ordinary things, and you’d forgotten how many there were.`,
        fx: { peer: 16, mood: 9, standing: -4 },
      },
      {
        label: "Give them fifteen minutes on Thursday",
        say: (s) =>
          `You gave ${peer(s)} fifteen minutes. They were escorted out on time by somebody very polite.`,
        fx: { peer: -16, mood: -4 },
      },
    ],
  },

  // The other road
  joke: {
    at: "office",
    when: (s) => on(s).iron.includes("press") || hard(s),
    title: "The impression",
    text: "A comedian has been arrested for doing you. You’ve watched the clip. It’s the walk. It’s exactly the walk. You’ve been trying to walk differently all day.",
    why: "The comedian",
    picks: [
      {
        label: "Let him go, and ask for front-row seats",
        say: "You sat in the front row. He did the walk. Nobody breathed until you laughed, and then they all laughed too long.",
        fx: { voice: 7, guard: -5 },
      },
      {
        label: "Leave him where he is",
        say: "He’s still inside. Children do the walk now, in playgrounds, when they think the teacher’s gone.",
        fx: { voice: -8, guard: 4, friend: -10 },
      },
    ],
  },
  banquet: {
    at: "office",
    when: (s) => hard(s),
    title: "The empty chairs",
    text: (s) =>
      `There were forty places at your birthday dinner. Eleven people had a cold. ${friend(s)} sent a card with no message. The ones who came ate very quickly and praised the soup.`,
    picks: [
      {
        label: "Ask for the list of who had a cold",
        say: "You got the list. All eleven are better now, and two of them are in different jobs, in a lighthouse.",
        fx: { guard: 8, loyalty: -8, voice: -3 },
      },
      {
        label: "Take the cake to the people on the door",
        say: "You ate cake with the night shift. One of them nearly told you something. Then he looked at the other one.",
        fx: { guard: 12, mood: 2 },
      },
      {
        label: "Ring your friend",
        say: (s) =>
          `${friend(s)} picked up on the ninth ring. You talked about school. They asked, once, if you were all right. There was a click on the line, and you both heard it.`,
        fx: { friend: 12, mood: -6 },
      },
    ],
  },
  poet: {
    at: "office",
    when: lever("press"),
    title: "An ode",
    text: "The one newspaper left has printed a poem about you. It rhymes your name with “sun”. It doesn’t rhyme. The poet has been given a flat, and looks frightened of it.",
    picks: [
      {
        label: "Ask for the newspapers back",
        say: "You gave out forty licences in a morning. Thirty-nine of the front pages were about you. None of them rhymed.",
        fx: { voice: -6, mood: 6 },
        then: (s) => {
          on(s).iron = on(s).iron.filter((k) => k !== "press");
          s.politics!.grip = Math.min(s.politics!.grip, on(s).iron.length);
          if (s.politics!.grip < 2) {
            delete on(s).throne;
            on(s).iron = on(s).iron.filter((k) => k !== "vote");
          }
        },
      },
      {
        label: "Commission a second verse",
        say: "There are nine verses now. Schoolchildren know them. You heard a man mutter one on the stairs, like a toothache.",
        fx: { voice: -4, guard: 3, mood: 3 },
      },
    ],
  },
  sanctions: {
    at: "office",
    when: (s) => on(s).throne !== undefined,
    title: "No more oranges",
    text: "Six countries have stopped trading with you until there’s an election. Ilse Kovar read out the list. The shops have turnips, and on Fridays there are different turnips.",
    why: "The sanctions",
    picks: [
      {
        label: "Eat turnips on television",
        say: "You ate a turnip on television. In the palace kitchen someone put the oranges back in the cupboard.",
        fx: { voice: -5, purse: -8, services: -6 },
      },
      {
        label: "Sell them Kestrel Bank",
        say: "You sold the birds, the gas and eleven lighthouses. The oranges came back. Fishermen turn your picture to the wall.",
        fx: { purse: 14, voice: -9, guard: -8 },
      },
      {
        label: "Promise an election in two years",
        say: "You promised. They believed you, or they wanted oranges sold. You’ve written a date down now, and people have started to count.",
        fx: { voice: 8, guard: -8, purse: 4 },
        then: (s) => {
          s.politics!.next = s.age + 2;
        },
      },
    ],
  },
  heir: {
    at: "office",
    when: (s) => on(s).throne !== undefined && !!kid(s, 18, 60),
    title: "After you",
    text: (s) =>
      `The generals would like to know who comes next. They’d like it to be ${kid(s, 18, 60)!.name}, who has never run anything, and who once cried at a parade.`,
    picks: [
      {
        label: "Name them your heir",
        say: (s) =>
          `You told ${kid(s, 18, 60)!.name} over breakfast. They put down the spoon. Their face is going on the stamps.`,
        fx: { kid: -12, guard: 15, voice: -6 },
        then: (s) => {
          on(s).heir = kid(s, 18, 60)!.name;
        },
      },
      {
        label: "Put them on a plane with a new name",
        say: (s) =>
          `You had a passport made for ${kid(s, 18, 60)!.name}. They rang from an airport and called you by your first name, in case.`,
        fx: { kid: 15, guard: -10, mood: -8 },
      },
      {
        label: "Say you don’t intend to die",
        say: "You said you didn’t intend to die. The generals wrote it down.",
        fx: { guard: -4 },
      },
    ],
  },
  doctor: {
    at: "office",
    when: (s) => hard(s) && s.age >= 58,
    title: "Nothing to worry about",
    text: "Your doctor says there’s nothing to worry about. He said it to the carpet. He’s packed a bag, and it’s behind the door, where he thinks you can’t see it.",
    picks: [
      {
        label: "Promise he won’t be punished for the truth",
        say: "He made you write it down and sign it. Then he told you. You take two tablets a day now, and he’s unpacked one shirt.",
        fx: { mood: -6 },
        then: (s) => {
          s.fitness = clamp(s.fitness + 10);
        },
      },
      {
        label: "Thank him and let him catch his train",
        say: "He caught the train. The new doctor says you have the heart of a horse. He’s seen the last one’s chair.",
        then: (s) => {
          s.fitness = clamp(s.fitness - 8);
        },
      },
    ],
  },
  gold: {
    at: "office",
    when: (s) => lever("guard")(s) && on(s).throne !== undefined,
    title: "A lorry in the courtyard",
    text: () =>
      `${commander}, who runs your guard, has the country’s gold in a lorry. It’s only a precaution. They need to know where it’s going, and how much of it is yours.`,
    picks: [
      {
        label: () => `Put ${money(600000)} of it in your name`,
        say: "It’s in a bank in Bellune, under a cousin you don’t have. Brandt took a little too. You both pretended not to count.",
        fx: { cash: 600000, purse: -14, guard: 10 },
        then: (s) => {
          on(s).loot += 600000;
        },
      },
      {
        label: "Have it driven back",
        say: "You had it driven back. Two bars were missing. So was the driver, and then so was the question.",
        fx: { guard: -14, voice: 2 },
      },
    ],
  },

  // Afterwards
  kettle: {
    at: "after",
    title: "Tuesday",
    text: "You woke at five, with no folders. The phone hasn’t rung since March. You’ve learned that the kettle in your own kitchen has a knack to it, and that everybody else knew.",
    picks: [
      {
        label: "Learn the kettle",
        say: "It’s a sort of jiggle. You were as proud of it as of anything you ever signed.",
        fx: { mood: 9, peer: 6, kid: 6 },
      },
      {
        label: "Ring the office to see if they need anything",
        say: "They didn’t need anything. They were so kind about it that you had to sit on the stairs.",
        fx: { mood: -7, standing: 3 },
      },
    ],
  },
  bus: {
    at: "after",
    title: "The number nine bus",
    text: (s) =>
      (lastReign(s)?.voice ?? 0) >= 45
        ? "A man on the number nine bus keeps looking at you. He gets up. He says his mother had your picture on the fridge, and that she’d have wanted him to give you his seat."
        : "A man on the number nine bus keeps looking at you. He gets up. He says he lost his shop the year you were in, and he’s been thinking for a long time about what he’d say.",
    picks: [
      {
        label: "Sit down with him and listen",
        say: "You went six stops past yours. He shook your hand at the end, or held it anyway, while he worked something out.",
        fx: { mood: 7, voice: 3 },
      },
      {
        label: "Say you’re often mistaken for them",
        say: "You said people often told you that. “Lucky for you you’re not,” he said. You got off in the rain.",
        fx: { mood: -6 },
      },
    ],
  },
  knife: {
    at: "after",
    when: (s) => lastReign(s)?.how === "knifed" && !!lastReign(s)?.by,
    title: "Two old colleagues",
    text: (s) =>
      `${lastReign(s)!.by}, who took your job, has lost it. They’re on your doorstep, holding the same cardboard box you carried out. “You might have warned me,” they say.`,
    picks: [
      {
        label: "Put the kettle on",
        say: "You talked until two. It turns out there are only about nine people alive who know what that room smells like at night.",
        fx: { mood: 9, standing: 4 },
      },
      {
        label: "Say how sorry you are, and close the door",
        say: "You closed it gently. Then you stood behind it and did a small dance you’re not proud of.",
        fx: { mood: 6 },
      },
    ],
  },
  inquiry: {
    at: "after",
    when: (s) => {
      const last = lastReign(s);
      return (
        !!last &&
        s.age >= last.to + 2 &&
        !["ousted", "jailed"].includes(last.how) &&
        !s.crime?.case &&
        (last.iron >= 2 ||
          last.loot > 0 ||
          (picked(s, "dam", 1) && bursts(s) && !!at(s, "damEnd")))
      );
    },
    title: "The inquiry",
    text: (s) =>
      `There’s an inquiry into your years at Harbour House. It has a jug of water, nine lawyers and ${lastReign(s)!.loot ? "a photograph of a lorry" : lastReign(s)!.iron >= 2 ? "a list of everybody you locked up" : "an engineer’s letter, with a copy"}. You’re first.`,
    picks: [
      {
        label: "Answer every question",
        say: "You answered for three days. On the second afternoon you said “I knew”, and the stenographer stopped, and then carried on.",
        fx: { mood: -6, voice: 6 },
        then: (s) => charge(s, 40),
      },
      {
        label: "Say you don’t recall",
        odds: (s) => (lastReign(s)!.loot ? 30 : 50),
        say: "You didn’t recall two hundred and six times. Somebody made it into a song. The report blamed “a culture”.",
        fx: { voice: -8 },
        lose: {
          say: (s) =>
            `You didn’t recall. Then they played a recording of you recalling it. ${cast(s).aide} had kept everything.`,
          fx: { voice: -12, mood: -10 },
        },
        then: (s, won) => {
          if (!won) charge(s, 80);
        },
      },
    ],
  },
  archive: {
    at: "after",
    when: (s) => s.age >= (s.rule!.past[0]?.to ?? 200) + 20,
    title: "Box nineteen",
    text: (s) =>
      `It’s been twenty years, so they’ve opened your papers. Fabian Rusk, a historian with crumbs on him, has read all of it. ${
        picked(s, "dam", 1)
          ? "He’s found the engineer’s letter."
          : s.rule!.past.some((x) => x.throne)
            ? "He’d like to ask about the year with no election in it."
            : "He says the margins are the best part. You drew a great many ducks."
      }`,
    picks: [
      {
        label: "Tell him what isn’t in the boxes",
        say: "You talked for a week. He switched off the recorder twice, and you told him to put it back on.",
        fx: { mood: 7, voice: 6 },
      },
      {
        label: "Ask him to leave out box nineteen",
        say: "He left it out. There’s a footnote where it should be. Footnotes get read by exactly the wrong people.",
        fx: { voice: -4, mood: -4 },
      },
      {
        label: "Correct his punctuation",
        say: "You sent back four hundred pages with the commas fixed. He’s dedicated the book to you, with one in the wrong place.",
        fx: { mood: 8 },
      },
    ],
  },
  school: {
    at: "after",
    when: (s) => s.age >= lastReign(s)!.to + 4,
    title: "The school with your name on it",
    text: (s) =>
      lastReign(s)!.iron >= 2
        ? "There’s a school with your name on it, from when that was how you got a school. The pupils have voted to change it. They’ve invited you, as a courtesy, and they’ve done a slideshow."
        : "A school on a new estate would like to be named after you. They had a vote. You beat a footballer and an otter. The otter was close.",
    picks: [
      {
        label: "Go, and say what you think",
        say: (s) =>
          lastReign(s)!.iron >= 2
            ? "You watched the slideshow. It was accurate. You said so. A girl of eleven thanked you for coming, and meant it, and that was the part you thought about."
            : "You told them they’d have been better off with the otter. They’ve put an otter on the badge.",
        fx: { mood: 6, voice: 5 },
      },
      {
        label: "Write a polite letter instead",
        say: "You wrote. They framed it in the corridor, by the lost property.",
        fx: { voice: 1 },
      },
    ],
  },
  scrapped: {
    at: "after",
    when: (s) => s.rule!.reforms.some((r) => r.gone),
    title: "What they took down",
    text: (s) =>
      `${s.politics!.chief} has scrapped the thing you were proudest of. They did it on a Wednesday. A newspaper wants eight hundred words from you by five.`,
    picks: [
      {
        label: "Write something magnificent and bitter",
        say: "It was magnificent and bitter. It was passed round every dinner table for a week, and changed nothing, and you slept like a child.",
        fx: { mood: 8, standing: -8, voice: 3 },
      },
      {
        label: "Write that it’s their turn now",
        say: "You wrote that it was their turn now. It was very short. You’ve had more letters about it than about anything you did.",
        fx: { voice: 8, mood: 2 },
      },
    ],
  },
  border: {
    at: "after",
    when: (s) =>
      lastReign(s)?.how === "exiled" &&
      !s.crime?.case &&
      s.abroad !== undefined,
    title: "Passport control",
    text: "The officer has had your passport for eleven minutes. Your face was on her first banknote. She picks up the phone, and puts it down, and picks it up.",
    picks: [
      {
        label: "Tell her to make the call",
        say: "She made the call. She let you finish your coffee first. It was the first thing anybody here had done for you without being asked in a long time.",
        then: (s) => charge(s, 65),
      },
      {
        label: "Say you’re only a tourist",
        odds: () => 35,
        say: "“Then enjoy your stay,” she said, looking at the wall. You live here quietly now, in a hat.",
        fx: { mood: -4 },
        lose: {
          say: "“Whereabouts are you staying?” she said. You gave her the address of Harbour House. It just came out.",
        },
        then: (s, won) => {
          if (!won) charge(s, 85);
        },
      },
    ],
  },
};
const ambitious = (s: Life, by: number) => {
  for (const m of members(on(s)))
    if (people[m.id][2] === 3) lean(on(s), by, m.post);
};
// Puts you in front of a court. The charge sheet takes over from here.
export function charge(s: Life, evidence: number) {
  beginCrime(s);
  if (s.crime!.case || s.crime!.inside) return;
  arrest(
    s,
    (lastReign(s)?.iron ?? 0) >= 2 ? "tyranny" : "corruption",
    evidence,
  );
}

export function apply(s: Life, fx: Fx, why: string) {
  const p = s.politics!;
  const r = s.rule!;
  if (fx.voice) approve(s, fx.voice, why);
  shift(p, {
    standing: fx.standing ?? 0,
    purse: fx.purse ?? 0,
    services: fx.services ?? 0,
  });
  if (r.on) {
    if (fx.loyalty) lean(r.on, fx.loyalty);
    if (fx.guard) r.on.guard = clamp(r.on.guard + fx.guard);
  }
  if (fx.mood) s.mood = clamp(s.mood + fx.mood);
  if (fx.energy) s.energy = clamp(s.energy + fx.energy);
  if (fx.cash) s.cash += fx.cash;
  if (fx.friend)
    s.people.friend.trust = clamp(s.people.friend.trust + fx.friend);
  if (fx.peer && s.dating) {
    s.people.peer.closeness = clamp(s.people.peer.closeness + fx.peer);
    s.people.peer.trust = clamp(s.people.peer.trust + Math.round(fx.peer / 2));
  }
  if (fx.parent)
    for (const id of familyParents(s))
      s.people[id].trust = clamp(s.people[id].trust + fx.parent);
  if (fx.kid)
    for (const c of brood(s))
      shiftChild(s, c, { warm: fx.kid, trust: fx.kid / 2 });
}
const due = (s: Life, key: string) => {
  const need = scenes[key].after;
  if (!need) return true;
  const d = at(s, need[0]);
  return (
    !!d &&
    s.age >= d.age + need[1] &&
    (need.length === 2 || need.slice(2).includes(d.pick))
  );
};
// Everything that could happen to this life this year.
export function available(s: Life) {
  const r = s.rule;
  if (!r) return [];
  const here = r.on ? "office" : "after";
  if (!r.on && !r.past.length) return [];
  return Object.keys(scenes).filter((key) => {
    const x = scenes[key];
    return (
      x.at === here &&
      !at(s, key) &&
      due(s, key) &&
      (!x.when || x.when(s)) &&
      // Every life leaves a few of these out.
      (!!x.after ||
        ["inquiry", "border", "archive"].includes(key) ||
        roll(s.seed, "rule:scene:" + key) < 0.72)
    );
  });
}
export function nextScene(s: Life) {
  const keys = available(s);
  const first = keys.find(
    (k) => scenes[k].after || ["inquiry", "border", "archive"].includes(k),
  );
  return first ?? keys[Math.floor(ruleRoll(s, "which") * keys.length)];
}
const chance = (s: Life, x: Pick) =>
  Math.min(95, Math.max(5, Math.round(x.odds!(s))));
export function scenePlan(s: Life, key: string) {
  const x = scenes[key];
  const options: Record<string, string> = {};
  x.picks.forEach((pick, i) => {
    const tired = -(pick.fx?.energy ?? 0);
    const cost = -(pick.fx?.cash ?? 0);
    if (tired > s.energy || (cost > 0 && cost > s.cash)) return;
    options[`rule:ev:${key}:${i}`] =
      say(pick.label, s) +
      (pick.odds ? ` · ${chance(s, pick)}%` : "") +
      (cost > 0 ? ` · ${money(cost)}` : "") +
      (tired > 0 ? ` · ${tired} energy` : "");
  });
  return { title: say(x.title, s), text: say(x.text, s), options };
}
export function answerScene(s: Life, key: string, index: number) {
  const x = scenes[key];
  const pick = x?.picks[index];
  const r = s.rule;
  if (!pick || !r || r.told === s.age || !available(s).includes(key))
    return false;
  if (!Object.hasOwn(scenePlan(s, key).options, `rule:ev:${key}:${index}`))
    return false;
  const won = !pick.odds || ruleRoll(s, "ev:" + key) * 100 < chance(s, pick);
  const end = won ? pick : pick.lose!;
  // The words come first, because what happens next can change who they’re about.
  note(s, say(end.say, s));
  const made: Deed = { key, pick: index, age: s.age };
  r.deeds.push(made);
  r.told = s.age;
  apply(s, end.fx ?? {}, x.why ?? say(x.title, s));
  pick.then?.(s, won);
  return true;
}
