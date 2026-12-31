import { arrest } from "../crime/law";
import type { Life } from "../life";
import { money } from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import type { Story } from "./events";
import {
  asks,
  cast,
  cheer,
  cores,
  deed,
  depart,
  did,
  due,
  first,
  fund,
  gather,
  kids,
  kidsAt,
  lucky,
  percent,
  shift,
  since,
  swindle,
  takings,
  type Creed,
} from "./state";

const creed = (s: Life) => s.belief!.creed!;
const upper = (t: string) => t[0].toUpperCase() + t.slice(1);
const n = (x: number) => x.toLocaleString("en-AU");
export const audit = (s: Life) =>
  percent(
    s.belief!.heat * 0.8 +
      (creed(s).ask === "all" ? 20 : creed(s).ask === "tenth" ? 8 : -10) +
      (s.belief!.take === "lots" ? 20 : 0),
  );
export function promise(s: Life, years: number) {
  s.belief!.clock = s.age + years;
  due(s, "theday", years);
}
const by = <T>(s: Life, table: Record<Creed["core"], T>) =>
  table[creed(s).core];

// Your own. You only said it once, and somebody wrote it down.
export const ownStories: Record<string, Story> = {
  notebook: {
    on: ["own"],
    odds: 1,
    yearly: 0.8,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "Pass the salt",
        text: `${zeal} came to your kitchen table for the third Thursday running, with a casserole and a notebook. ${first(zeal)} is writing down everything you say. You said, “Pass the salt.” ${first(zeal)} wrote it down, looked at it, went pale and passed it to somebody else.`,
        answers: {
          stop: [
            "Say you only wanted the salt",
            { faith: 4, standing: -2, deed: "salt explained", name: zeal },
            `“Of course,” said ${first(zeal)}, and wrote that down too. It’s become the second teaching. There’s some disagreement about whether you wanted the salt.`,
          ],
          let: [
            "Say nothing and see what happens",
            { crowd: 2, faith: 6, deed: "salt", name: zeal },
            "By spring there were eleven of them passing the salt, from hand to hand, all the way round, before anybody ate. A man wept. You haven’t had salt on anything since. It never gets to you.",
          ],
          book: [
            "Offer to look over the notebook for $30",
            {
              cash: 240,
              faith: -10,
              crowd: 1,
              heat: 4,
              deed: "salt sold",
              name: zeal,
            },
            () => {
              s.belief!.fraud = true;
              return `You corrected the spelling and charged $30. Eight people wanted a copy. ${first(zeal)} said it was the most beautiful thing anybody had ever proofread.`;
            },
          ],
        },
      };
    },
  },
  scone: {
    on: ["own"],
    odds: 0.7,
    yearly: 0.3,
    when: (s) => s.belief!.crowd >= 20,
    scene: (s) => {
      const { zeal, doubt } = cast(s);
      return {
        title: "A question about scones",
        text: `There’s been a fight. ${zeal} says that you put the jam on first. ${doubt} says it was the cream. Nine people are no longer speaking to seven others. They’ve come to you, in two groups, by separate doors. You had a scone in March. You don’t remember it.`,
        answers: {
          jam: [
            "Jam",
            { standing: 4, crowd: -0.15, cheer: 4, deed: "scones" },
            "You said jam. The Creams left on foot that night with their things on a sledge. They’ve got a hall in Dubbo now and are said to be doing well. On your birthday they send a scone, the wrong way up.",
          ],
          both: [
            "Eat one of each in front of them, in silence",
            { standing: 14, faith: 4, cheer: 6, deed: "scones" },
            "You ate two scones. It took nine minutes and nobody blinked. Afterwards everybody hugged. It’s a feast day now. You’re expected to do it every year, and the scones are getting bigger.",
          ],
          neither: [
            "Tell them to go home and be ashamed of themselves",
            { crowd: -0.05, faith: 6, standing: 6, cheer: 3 },
            "They went home and were ashamed of themselves. They’ve asked if it could be a regular thing. It’s on Wednesdays, and it’s your best-attended night.",
          ],
        },
      };
    },
  },
  land: {
    on: ["own"],
    odds: 0.95,
    yearly: 0.45,
    when: (s) => s.belief!.crowd >= 60 && !did(s, "compound"),
    scene: (s) => ({
      title: "Forty acres and a cattle grid",
      text: `A follower called Marguerite has died and left ${creed(s).name} her farm. It’s forty acres, two sheds and a cattle grid. Thirty of them have already packed. Somebody’s made a sign. Her nephew is standing by the gate with a solicitor, and says that he used to spend his summers here.`,
      answers: {
        move: [
          "Let them move in",
          { standing: 14, crowd: 0.3, heat: 12, deed: "compound" },
          "They moved in on the Saturday. By Sunday there was a rota, by Monday there was a gate, and by Wednesday somebody had asked you, quite reasonably, which way the lock should go.",
        ],
        nephew: [
          "Give it back to the nephew",
          {
            standing: 4,
            faith: 10,
            heat: -12,
            cheer: 6,
            deed: "gave farm back",
          },
          "You gave him the key. He stood there for a bit and then asked if you’d all like to stay for lunch. It’s once a year now, in August. He doesn’t believe a word, and does the barbecue.",
        ],
        sell: [
          "Sell it",
          { pot: 210000, heat: 10, faith: -8, standing: -8, deed: "sold farm" },
          `You sold it for ${money(210000)}. There are nineteen houses on it now, on a road called Marguerite Close. The nephew bought one. You see him at the lights.`,
        ],
      },
    }),
  },
  circle: {
    on: ["own"],
    odds: 0.85,
    yearly: 0.35,
    when: (s) => s.belief!.crowd >= 40,
    scene: (s) => {
      const { zeal, doubt, owed } = cast(s);
      return {
        title: "The chair on your right",
        text: `There’s an empty chair on your right and it’s causing trouble. ${zeal} would repaint the sea if you said it looked tired. ${doubt} thinks you’re wrong about nearly everything and does the accounts. ${owed} gave up a career for this, has never asked for anything and is stacking chairs.`,
        answers: {
          zeal: [
            `Put ${first(zeal)} in it`,
            {
              standing: 12,
              heat: 10,
              crowd: 0.15,
              deed: "right hand zeal",
              name: zeal,
            },
            `${first(zeal)} hasn’t slept since. Everything’s laminated. You’ve stopped mentioning things you like, because the next day there’s forty of them.`,
          ],
          doubt: [
            `Put ${first(doubt)} in it`,
            {
              heat: -14,
              faith: 4,
              standing: -2,
              deed: "right hand doubt",
              name: doubt,
            },
            `Whenever you start a sentence with “I’ve had a vision”, ${first(doubt)} says, “Have you?” It’s saved you twice from a lake.`,
          ],
          owed: [
            `Put ${first(owed)} in it`,
            {
              faith: 8,
              cheer: 6,
              standing: 4,
              deed: "right hand owed",
              name: owed,
            },
            `${first(owed)} looked behind to see who you meant. ${first(owed)} sat down very carefully, as if it might be somebody else’s. The chairs have never been stacked right since.`,
          ],
        },
      };
    },
  },
  rival: {
    on: ["own"],
    odds: 0.85,
    yearly: 0.3,
    when: (s) => s.belief!.crowd >= 40 && s.age - s.belief!.since >= 3,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: `${first(zeal)} has had a vision as well`,
        text: `${zeal} stood up on Thursday, during your bit, and had a vision. It was better than yours. It had colours. ${by(s, { lost: "In it, everybody’s lost things were on a beach, in alphabetical order.", guests: "In it, the guests had already sent their coats on ahead.", end: "In it, the last day was a Wednesday.", me: `In it, the answer was ${first(zeal)}.` })} Half the hall is still looking in that direction.`,
        answers: {
          bless: [
            "Say you had the same one",
            { standing: 6, crowd: 0.15, heat: 4, faith: -6 },
            `You said you’d had it too, and you’d been waiting to see who’d speak. ${first(zeal)} was overcome. It’s cost you Thursdays. You nod along in the front row, and you’ve been told you’ve got a very humble nod.`,
          ],
          throw: [
            `Tell ${first(zeal)} to go`,
            {
              crowd: -0.3,
              standing: 6,
              heat: 14,
              deed: "cast out",
              name: zeal,
              due: ["coup", 4],
            },
            `${first(zeal)} went, with a third of the hall and the good urn. It was all very quiet. At the door ${first(zeal)} turned round and forgave you, at some length.`,
          ],
          debate: [
            "Have it out, in public, one vision each · 60% chance",
            { cheer: 4 },
            () => {
              if (lucky(s, "rival", 60)) {
                gather(s, s.belief!.crowd * 0.35);
                shift(s, { standing: 14 });
                return `${first(zeal)} went first and did the colours. Then you stood up, said, “I haven’t got one tonight,” and sat down again. There was a gasp. You’d simply forgotten. They talk about it still.`;
              }
              gather(s, -s.belief!.crowd * 0.35);
              shift(s, { standing: -14 });
              due(s, "coup", 3);
              return `${first(zeal)} was magnificent. You heard yourself clapping. You did yours, and it had a lake in it, and somebody asked whether it was the same lake as last time.`;
            },
          ],
        },
      };
    },
  },
  date: {
    on: ["own"],
    odds: 1,
    yearly: 0.45,
    when: (s) =>
      s.belief!.crowd >= 25 &&
      s.belief!.clock === undefined &&
      !did(s, "theday"),
    scene: (s) => ({
      title: "They’d like a date",
      text: `${by(s, { lost: "They’re very happy that everything lost will be given back. They’d like to know when, because one of them has been without a brother since 1988.", guests: "They’ve made up the spare room. They’ve made up every spare room. They’d like to know which night the guests are coming, because of the milk.", end: "They’ve accepted that it’s a Tuesday. They’d like to know which one, because there’s a caravan booked.", me: "They’re all agreed that the answer’s you. They’d like to know when it starts." })} ${n(s.belief!.crowd)} people have got their diaries out.`,
      answers: {
        soon: [
          "Name a day, three years off",
          { crowd: 0.8, standing: 14, heat: 14, deed: "named day" },
          () => {
            promise(s, 3);
            return "You picked it because it’s your mother’s birthday and you’d remember. People gasped and wrote it down. Somebody handed in their notice there and then. You’ve started noticing the date on yoghurts.";
          },
        ],
        far: [
          "Name a day, thirty years off",
          { crowd: 0.15, standing: 4, faith: -4, deed: "far day" },
          "You named a day when you’d be very old or excused. They were so happy. A young man worked it out on his fingers, and said he’d be sixty and he’d wear the blue.",
        ],
        never: [
          "Say nobody can know, and that includes you",
          { faith: 12, crowd: -0.15, heat: -12, standing: 4, deed: "no day" },
          "“Not even you?” they said. You said especially not you. Fifteen of them left. The rest closed their diaries. It was the first time you’d noticed how tired they looked, and somebody put the kettle on.",
        ],
      },
    }),
  },
  theday: {
    forced: true,
    on: ["own"],
    when: (s) => s.belief!.clock !== undefined && s.age >= s.belief!.clock,
    scene: (s) => {
      const { owed } = cast(s);
      return {
        title: "The day",
        text: `${n(s.belief!.crowd)} people are on a hill in their good clothes. ${by(s, { lost: "They’ve brought bags to put things in.", guests: "There’s a banner that says WELCOME and a second one, in case, that says SORRY ABOUT THE WEATHER.", end: "It’s a Tuesday. Nobody’s cancelled the milk, you’ve noticed. Most of them have made sandwiches for after.", me: "They’re all looking at you. They’ve brought their own chairs." })} The time you said was noon. It’s ten to one. A dog has been sick. ${owed}, who sold a house because of you, is holding your coat.`,
        answers: {
          sorry: [
            "Say you were wrong",
            {
              crowd: -0.55,
              faith: 10,
              standing: 10,
              cheer: 6,
              heat: -15,
              deed: "theday",
              due: ["house", 1],
            },
            () => {
              delete s.belief!.clock;
              deed(s, "said sorry");
              return "You said, “I was wrong. I’m so sorry. I think you should go home.” Nobody moved. Then a woman at the front opened her sandwiches and offered you half. The ones who stayed, stayed for that. You’ve never been able to explain it.";
            },
          ],
          inside: [
            "Say it’s happened, but on the inside",
            {
              crowd: -0.2,
              faith: -12,
              standing: 4,
              heat: 6,
              deed: "theday",
              due: ["house", 1],
            },
            () => {
              delete s.belief!.clock;
              deed(s, "inside");
              return "“Can’t you feel it?” you said. They tried. You could see them trying, all the way down the hill, with their eyes shut. One by one they began to nod. The last one to nod was looking at the one before.";
            },
          ],
          again: [
            "Say you got the sum wrong. It’s in four years",
            {
              crowd: -0.35,
              standing: -10,
              heat: 14,
              faith: -8,
              deed: "theday",
            },
            () => {
              deed(s, "again");
              promise(s, 4);
              return "You’d forgotten to carry the one. There was a groan, and then, from somewhere at the back, a very small cheer. They’ve kept the banner. They’ve got it down to an hour and a half to put up the chairs.";
            },
          ],
          party: [
            "Ask who’s brought music",
            {
              crowd: -0.3,
              cheer: 16,
              standing: 12,
              heat: -8,
              faith: 4,
              deed: "theday",
            },
            () => {
              delete s.belief!.clock;
              deed(s, "party");
              return "Somebody had an accordion. It went on until four in the morning. Two couples met. A man who’d given away his car walked home in a borrowed hat, singing. They do it every year on the same hill, and nobody remembers what it was meant to be the end of.";
            },
          ],
        },
      };
    },
  },
  house: {
    forced: true,
    scene: (s) => {
      const { owed } = cast(s);
      return {
        title: `${first(owed)}’s house`,
        text: `${owed} sold a house and gave the money away, because you’d named a day. That was last year. ${first(owed)} is living in a caravan behind a garage and has never once complained. You found out from somebody else. “It’s got a little sink,” says ${first(owed)}. “I’d only have worried about the gutters.”`,
        answers: {
          pay: [
            "Buy it back for them",
            {
              cash: -30000,
              cheer: 10,
              faith: 6,
              deed: "house back",
              name: owed,
            },
            `You put down ${money(30000)} and signed for the rest. ${first(owed)} walked round every room and turned on all the taps. “You didn’t have to,” said ${first(owed)}, which isn’t true, and you both let it stand.`,
          ],
          room: [
            "Give them your spare room",
            { peer: -8, cheer: 4, deed: "gave room", name: owed },
            `${first(owed)} came for a fortnight and stayed for three years. Every morning there was a cup of tea outside your door and no mention of anything. You’d have found shouting easier.`,
          ],
          thank: [
            "Thank them for their faith",
            { faith: -12, cheer: -8, deed: "thanked them", name: owed },
            `${first(owed)} said, “That’s all right.” The caravan’s got a view of the back of a tyre shop. You sent a hamper. ${first(owed)} sent back the basket, in case you needed it.`,
          ],
        },
      };
    },
  },
  tax: {
    on: ["own"],
    odds: 0.95,
    yearly: 0.35,
    when: (s) => s.belief!.pot >= 20000 && s.age - s.belief!.since >= 4,
    scene: (s) => {
      const odds = audit(s);
      return {
        title: "Mr Lomas, from the tax office",
        text: `Mr Lomas has a grey suit, a packed lunch and one question. Is ${creed(s).name} a religion or a business? They’re taxed differently. He’s got a form. You take in about ${money(takings(s))} a month, by way of ${asks[creed(s).ask].toLowerCase()}. He’d like to see the books and wonders if there’s somewhere he could sit.`,
        answers: {
          books: [
            `Show him the books · ${odds}% chance he finds something`,
            { heat: -10 },
            () => {
              if (!lucky(s, "tax", odds)) {
                deed(s, "exempt");
                fund(s, 20000);
                return "He was there for nine days. He found that you’d overpaid. He stamped a form that says you’re a religion, officially, and shook your hand. You went and sat in the car. You’d never been sure until then.";
              }
              const bill = Math.round(s.belief!.pot * 0.6);
              fund(s, -bill);
              deed(s, "taxed");
              shift(s, { standing: -6 });
              return `He found the boat. You owe ${money(bill)}, out of the tin. He was quite apologetic. He said that in his experience it was nearly always a boat.`;
            },
          ],
          join: [
            "Ask him to stay to supper · 35% chance",
            { cheer: 3 },
            () => {
              if (lucky(s, "lomas", 35)) {
                deed(s, "lomas");
                shift(s, { heat: -30, standing: 8 });
                return "He stayed to supper. He stayed on. He’s called Mr Lomas and he won’t take a new name. He does the forms. He says that he’d been to four hundred of these places with that lunch, and nobody had ever asked him to put it away.";
              }
              shift(s, { heat: 12 });
              return "He said he’d brought his own. He ate it looking at the boat.";
            },
          ],
          fire: [
            `Have a small fire in the office · ${Math.min(90, odds + 15)}% chance of arrest`,
            { heat: 10, faith: -8, deed: "small fire" },
            () => {
              if (lucky(s, "fire", Math.min(90, odds + 15))) {
                swindle(s, 20);
                shift(s, { standing: -15 });
                gather(s, -s.belief!.crowd * 0.4);
                deed(s, "tax arrest");
                arrest(s, "fraud", Math.min(90, 35 + odds));
                return "It was a very small fire. It burned the curtains, a chair and nothing in the filing cabinet, which is fireproof. It says so on the side. Mr Lomas had copies. He’d taken them on the Monday, just in case.";
              }
              return "The books went up beautifully. Mr Lomas stood on the lawn with his lunch and watched. “That’s a shame,” he said, and wrote it down. He sends a card each year, on the anniversary.";
            },
          ],
        },
      };
    },
  },
  winter: {
    on: ["own"],
    odds: 0.8,
    yearly: 0.35,
    when: (s) => !!did(s, "compound") && since(s, "compound") >= 1,
    scene: (s) => {
      const { zeal, owed } = cast(s);
      return {
        title: "The bad winter",
        text: `The generator’s gone, the road’s gone and there’s sixty people in two sheds. The old ones have started coughing. ${zeal} says that nobody should ring anyone, because you once said that everything they needed was here. You did say that. You were talking about lunch. ${owed} isn’t getting up.`,
        answers: {
          ring: [
            "Ring for everybody. Ambulances, the army, the nephew",
            {
              standing: -10,
              heat: 16,
              faith: 6,
              crowd: -0.2,
              cheer: 4,
              deed: "rang",
            },
            `They came with helicopters. It was on the news, with an arrow. ${first(owed)} went out on a stretcher, waving, like the Queen. The council has condemned the sheds. Nobody died. You say that a lot, and it’s the only thing about that winter that you do say.`,
          ],
          hold: [
            "Hold on. It’ll thaw · 45% chance somebody dies",
            { standing: 6, faith: 4 },
            () => {
              if (lucky(s, "winter", 45)) {
                deed(s, "froze", owed);
                cheer(s, -22);
                shift(s, { heat: 35, standing: -15 });
                gather(s, -s.belief!.crowd * 0.35);
                const fine = Math.min(60000, s.belief!.pot);
                fund(s, -fine);
                return `It thawed on the Sunday. ${first(owed)} died on the Saturday, apologising. There was an inquest. The coroner said “avoidable” four times, looking at you. ${fine ? `${creed(s).name === "the Ninth" ? "The Ninth" : upper(creed(s).name)} paid ${money(fine)} to a sister you’d never heard about.` : "There was a sister. You’d never heard about her."}`;
              }
              return "It thawed. Everybody came out and stood in the yard, thin and very pleased with you. There’s a song about it. It doesn’t mention the chickens.";
            },
          ],
          walk: [
            "Walk out for help yourself, eleven kilometres",
            {
              tire: 30,
              fit: -6,
              standing: 20,
              heat: 4,
              cheer: 8,
              deed: "walked",
            },
            "You walked eleven kilometres in the snow, in a robe, talking to yourself. The man at the garage thought you were somebody else and gave you soup. You came back on the snowplough. It’s the only miracle you’re sure about, and it was a snowplough.",
          ],
        },
      };
    },
  },
  statue: {
    on: ["own"],
    odds: 0.65,
    yearly: 0.25,
    when: (s) => s.belief!.crowd >= 150,
    scene: () => ({
      title: "It’s meant to be you",
      text: "They’ve made a statue. It was a surprise. It’s nine feet tall and it’s got somebody else’s nose. The sculptor gave up his job to do it. Everybody has gone very quiet, and he’s watching your face, the real one.",
      answers: {
        love: [
          "Say it’s exactly you",
          { standing: 12, cheer: 4, faith: -2, deed: "statue" },
          "You said it was exactly you. Since then people have been slightly disappointed when you turn round. Two of them have had their noses done.",
        ],
        down: [
          "Ask them to take it down and make a bench",
          { faith: 12, standing: 4, heat: -6, cheer: 5, deed: "bench" },
          "They made a bench. It’s a good bench. If you know where to look, there’s a nose under the left arm.",
        ],
        pay: [
          "Say it’s lovely, and could they do small ones for the shop",
          { pot: 45000, faith: -10, heat: 6, deed: "statue" },
          "You’ve sold four thousand. They’re made in a factory that also does garden otters, and in some lights you can tell. Somebody’s left one on your doorstep with the nose sanded off.",
        ],
      },
    }),
  },
  accident: {
    on: ["own", "stage"],
    odds: 0.55,
    yearly: 0.2,
    when: (s) => s.belief!.crowd >= 60,
    scene: (s) => {
      const { press } = cast(s);
      return {
        title: "You said there’d be a flood",
        text: `You said there’d be a flood. You say a lot of things. You’d meant it as a picture. On Friday the dam at Upper Merrow went, and eleven of your people weren’t in their houses, because you’d told them to go to their sisters’. ${press} is on the phone. For once ${first(press)} hasn’t got a question ready.`,
        answers: {
          luck: [
            "Say it was luck",
            { faith: 6, heat: -14, voice: 4, cheer: 2, deed: "flood" },
            `“That’s it?” said ${first(press)}. “That’s the quote?” It ran on page nine. Eleven people have hung page nine in their halls. One of them’s got a baby called Friday.`,
          ],
          knew: [
            "Say you knew",
            { faith: -6, crowd: 1, heat: 10, deed: "flood" },
            "The hall was full on Sunday, and so was the road. They want to know about their knees, their husbands and the 3.40 at Randwick. You lie awake going through everything you’ve ever said, looking for weather.",
          ],
          shovel: [
            "Hang up and go and dig",
            {
              tire: 25,
              standing: 14,
              faith: 10,
              heat: -20,
              cheer: 6,
              deed: "flood",
            },
            `You dug for nine days with everybody you could fit on a bus. Nobody mentioned the thing you’d said. A man gave you a tin of peaches out of his roof. ${first(press)} turned up on the third day, without a notebook, and asked where you kept the shovels.`,
          ],
        },
      };
    },
  },
  home: {
    on: ["own", "stage"],
    odds: 0.9,
    yearly: 0.4,
    when: (s) => s.dating && s.belief!.crowd >= 40,
    scene: (s) => {
      const peer = s.people.peer;
      const what =
        s.belief!.road === "own" ? creed(s).name : "nine hundred strangers";
      return {
        title: "Three in the bed, and a casserole",
        text: `${peer.name} came down this morning and found eleven people in the kitchen, being quiet. One of them was wearing ${peer.name}’s dressing gown. “I married you,” says ${peer.name}, “or I might, one day. I didn’t sign up for ${what}. Do you do that voice at them, or is it only me who gets the voice?”`,
        answers: {
          out: [
            "Turn them all out, and lock the door on Mondays",
            { peer: 14, standing: -6, cheer: 6, kids: 5 },
            `Mondays are yours. The two of you play cards. Sometimes there’s singing from the pavement, very soft, and ${peer.name} gets up, opens the window and joins in with the wrong words until they stop.`,
          ],
          in: [
            `Ask ${peer.name} to come up on the platform with you`,
            { crowd: 0.2, peer: 2, deed: "side by side", name: peer.name },
            () => {
              const odds = peer.trust >= 55 ? 65 : 30;
              if (lucky(s, "platform", odds)) {
                s.people.peer.trust = Math.min(100, peer.trust + 6);
                return `${peer.name} wore the good jacket and was, it turned out, much better at it than you. People ask for ${peer.name} now. You hold the microphone.`;
              }
              s.people.peer.trust = Math.max(0, peer.trust - 14);
              return `${peer.name} stood up there under the lights and looked at all those faces looking up. ${peer.name} said, “You do know they snore?” and went to wait in the car.`;
            },
          ],
          voice: [
            "Use the voice",
            { peer: -25, faith: -6, standing: 4 },
            () => {
              if (peer.trust < 25) {
                endRelationship(
                  s,
                  `You used the voice. ${peer.name} listened to all of it, quite interested, as if at a zoo. Then ${peer.name} went upstairs and packed. The eleven people helped with the bags.`,
                );
                kids(s, -8, 8);
                return "";
              }
              return `You put a hand on ${peer.name}’s arm and used the voice. ${peer.name} looked at the hand. It’s been three months. You’ve been getting the voice back, at breakfast, about the marmalade.`;
            },
          ],
        },
      };
    },
  },
  coup: {
    forced: true,
    on: ["own"],
    when: (s) => s.belief!.crowd >= 15,
    scene: (s) => {
      const { zeal } = cast(s);
      const c = creed(s);
      return {
        title: `You’ve been expelled from ${c.name}`,
        text: `There was a meeting. You weren’t told, because it was about you. ${zeal} has shown everybody the notebook. You’ve gone against eleven of your own teachings, two of them about lunch. It was a very fair vote. You’re out, and they’d like the robe, and they’re all being so kind about it.`,
        answers: {
          fight: [
            "Say you ARE the notebook · 45% chance",
            { heat: 6 },
            () => {
              if (lucky(s, "coup", 45)) {
                shift(s, { standing: 18 });
                gather(s, -s.belief!.crowd * 0.25);
                return `“Read out page one,” you said. ${first(zeal)} read it out. It said, “Pass the salt.” Nobody could look at anybody. They’ve asked you to stay on. ${first(zeal)} has kept the notebook, though, and is still writing.`;
              }
              deed(s, "expelled by own", zeal);
              depart(s, "expelled");
              return `They looked it up, and you aren’t. It’s in the appendix. ${first(zeal)} drove you to the station, and carried your bag, and asked for your blessing. You gave it. It turned out not to count.`;
            },
          ],
          name: [
            "Go. Then come back on Thursday in a false moustache and join",
            { cheer: 14, faith: 6, deed: "moustache" },
            () => {
              deed(s, "expelled by own", zeal);
              depart(s, "expelled");
              return `You’re called Colin. You sit at the back. It’s much better from there. You had no idea how good some of it was. In your second year, Colin was told by ${first(zeal)}, quite sharply, that he hadn’t understood the bit about the salt.`;
            },
          ],
          split: [
            "Take your half and call it the Original",
            { standing: 10, heat: 4, faith: -4, deed: "schism", name: zeal },
            () => {
              gather(s, -s.belief!.crowd * 0.5);
              c.name = c.name.startsWith("the Original ")
                ? c.name
                : ("the Original " + c.name.replace(/^the /, "")).slice(0, 78);
              return `There are two of you now, on the same street. Theirs has better parking. Every Christmas somebody goes over with a plate of something, and gets converted, and somebody comes back the other way.`;
            },
          ],
        },
      };
    },
  },
  handover: {
    on: ["own"],
    odds: 1,
    yearly: 0.5,
    when: (s) => s.age >= 62 && s.age - s.belief!.since >= 5,
    scene: (s) => {
      const { zeal } = cast(s);
      const c = creed(s);
      const child = kidsAt(s, 21, 60).find((x) => x.kid.gone === undefined);
      return {
        title: "What happens to it when you don’t",
        text: `They want to know who’s next. You’re ${s.age}. ${n(s.belief!.crowd)} people have built their week around something you said in a kitchen. ${upper(cores[c.core])}. You still think so, on good days. ${zeal} has already had the robe taken in.${child ? ` ${child.name} has come home for the weekend and is keeping very close to the back door.` : ""}`,
        answers: {
          child: [
            child ? `Ask ${child.name}` : null,
            {},
            () => {
              const willing =
                !!child && child.kid.warm >= 45 && lucky(s, "heir", 60);
              if (willing) {
                kids(s, 6, 10);
                deed(s, "gave to child", child!.name);
                depart(s, "handed on");
                return `${child!.name} thought about it for a long time. “Can I change the scones thing?” said ${child!.name}. Attendance has doubled. You sit in the third row, and you’ve been asked, very nicely, not to nod.`;
              }
              shift(s, { standing: -4 });
              return `“I spent my whole childhood sharing you with them,” said ${child?.name}. “No. Thank you.” ${child?.name} washed up, and dried, and stood there holding the cloth. You’ve still got it, then. You’ve still got all of it.`;
            },
          ],
          zeal: [
            `Give it to ${first(zeal)}`,
            { faith: -4, cheer: 2, deed: "gave to zeal", name: zeal },
            () => {
              depart(s, "handed on");
              return `${first(zeal)} cried, put on the robe and had the locks changed. There’s a uniform now. Your portrait’s in the hall, and every year they take a bit off the chin. You’re allowed in on Sundays, with a pass.`;
            },
          ],
          all: [
            "Give it to everybody. No robe, no chair, no books",
            { faith: 14, cheer: 12, deed: "gave to all" },
            () => {
              depart(s, "handed on");
              return "You burned the robe in a dustbin and gave them the kettle. Everybody said it wouldn’t last a month. It’s mostly a lunch now. Nobody can quite remember who started it, and there’s a woman there who’ll tell you, if you ask, that you’re very welcome, and is it your first time?";
            },
          ],
          close: [
            "Close it, and tell them to ring their families",
            { cheer: 4, faith: -6, heat: -20, deed: "closed own" },
            () => {
              depart(s, "closed");
              return "You stood on a chair and told them it was finished, and thanked them, and said they should ring somebody. There was a queue for the phone until two in the morning. A few of them asked you what they were meant to do on Thursdays. You said you’d been wondering that yourself.";
            },
          ],
        },
      };
    },
  },
};
