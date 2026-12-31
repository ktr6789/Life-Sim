import type { Life } from "../life";
import { serving } from "../politics/state";
import { brood, isOwn, type Ctx } from "../raising/state";
import { retirementAge } from "../retirementWork";
import type { Fx } from "./effects";
import { did, grownKids, missions, warmth, type Rich } from "./state";

export type C = {
  s: Life;
  r: Rich;
  friend: string;
  peer: string;
  // Your eldest grown child.
  kid?: Ctx;
  young?: Ctx;
  // Which answer you gave, if this has come up before.
  gave: (key: string) => number | undefined;
  did: (key: string) => boolean;
};
type Line = string | ((c: C) => string);
export type Answer = [
  label: Line,
  fx: Fx,
  line: Line,
  // The odds that it goes the other way, and what happens then.
  bad?: [odds: number, fx: Fx, line: Line],
];
export type Scene = {
  title: string;
  text: Line;
  when?: (c: C) => boolean;
  // Promised scenes only come because something earlier asked for them.
  due?: true;
  // Can come round again.
  again?: true;
  // Belongs to being poor again, or to both.
  fell?: true | "either";
  answers: Answer[];
};
const has = (id: keyof Rich["own"]) => (c: C) => !!c.r.own[id];
const works = (id: keyof Rich["posts"]) => (c: C) => !!c.r.posts[id];
const alive = (c: C) =>
  (["mum", "dad"] as const).filter(
    (id) => !c.s.lineage && c.s.age < c.s.people[id].lostAt,
  );

export const scenes: Record<string, Scene> = {
  // How it begins, and how the state notices.
  lunch: {
    title: "The bank has asked you to lunch",
    due: true,
    text: "They used to send you letters with a window in them. Now there’s fish, and a man who laughs before you’ve finished. “And what sort of rich person,” he says, “are you thinking of being?” You hadn’t known that there were sorts.",
    answers: [
      [
        "The sort who keeps it",
        { way: "hoarder" },
        "“Very wise,” he said. You asked if you could take the bread. You’d thought he’d say no.",
      ],
      [
        "The sort who shows it",
        { way: "showoff", shine: 6 },
        "You bought the whole restaurant a drink. It was a Tuesday. There were four people in, and one was the chef.",
      ],
      [
        "The sort who gives people a start",
        { way: "patron" },
        "The waiter said that he’d always wanted to mend clocks. He’s got a shop now. It’s never open on time.",
      ],
      [
        "The sort nobody sees",
        { way: "recluse", shine: -8 },
        "You left by the kitchen. You’ve left most things by the kitchen since.",
      ],
      [
        "The sort who knows people",
        { way: "fixer", pull: 8 },
        "“I know some people,” he said. By the coffee you did too.",
      ],
      [
        "The same as before, but with a better coat",
        { mood: 4 },
        "He looked quite let down. You split the bill, because that’s what you do, and he had to go and find some money.",
      ],
    ],
  },
  tax: {
    title: "A man with a small case",
    due: true,
    again: true,
    text: (c) =>
      `The tax office has sent somebody. He has one small case and he sits on the edge of the chair. He’d like to ask about ${{ firm: "the company", crime: "a laundry that has washed nothing in years", con: "a name that isn’t yours", land: "a field that seems to have been sold twice", family: "the things people left you", luck: "the night in question", market: "some shares", property: "the rents", work: "your very interesting payslips" }[c.r.source]}. He says he’s in no hurry. He has brought a sandwich.`,
    answers: [
      [
        "Pay what he says you owe",
        { cash: -120000, dirt: -8, then: [["tax", 9]] },
        "He wrote you a receipt by hand. He said that you were the first this month, and ate his sandwich in the car.",
      ],
      [
        "Have it argued about for three years",
        { cash: -45000, pull: 2, then: [["tax", 7]] },
        "Your side sent eleven boxes. His side sent him. It was settled in a corridor, for less.",
        [
          40,
          { cash: -190000, dirt: 6, then: [["tax", 7]] },
          "He read all eleven boxes. In the ninth he found something that even you’d forgotten. It came to rather more.",
        ],
      ],
      [
        "Tell him there’s hardly anything here",
        { dirt: 16, then: [["tax", 6]] },
        "He looked at the ceiling for a while. It’s a very good ceiling. He wrote down one word and closed the case.",
      ],
    ],
  },

  // Quillon Park.
  slate: {
    title: "One slate",
    when: has("house"),
    text: "A man goes up to look at one slate. He comes down with his hat off. “How attached are you,” he says, “to the west side?”",
    answers: [
      [
        "Do the whole roof properly",
        { cash: -180000, wear: ["house", -45] },
        "It took two summers. They found a boot up there, and a letter inside it asking for more slates.",
      ],
      [
        "Buckets",
        { wear: ["house", 22], mood: -2 },
        "You have thirty-one buckets. In heavy rain it’s very nearly a tune.",
      ],
      [
        "Shut the west side and never speak of it",
        { wear: ["house", 12], rooke: -8 },
        "You locked the door and lost the key on purpose. At night you can hear it settling.",
      ],
    ],
  },
  coach: {
    title: "Part of the tour",
    when: has("house"),
    text: "A coach party has got into the library. They’re walking round you in a half circle. A woman reads your name off a leaflet and says, “They’ve done the hands well.”",
    answers: [
      [
        "Keep still",
        { mood: 7, shine: 4 },
        "You managed nine minutes. Then you sneezed, and a man from the coast had to sit down.",
      ],
      [
        "Give them tea",
        { cash: -400, shine: 7, dirt: -3 },
        "Forty-one teas. They’ve written to you every Christmas since, as a coach.",
      ],
      [
        "Have them seen off the land",
        { shine: -4, dirt: 7 },
        "They went without a word. One of them had left you a mint.",
      ],
    ],
  },
  lodger: {
    title: "A room that isn’t on the plans",
    when: has("house"),
    text: "You’ve found a door behind the linen. There’s a made bed, a kettle and a man of about seventy doing a crossword. He’s paid his rent on the first of the month since before you were born. He’s been paying it to somebody called Cuthbert.",
    answers: [
      [
        "Tell him to stay",
        { mood: 6, rooke: 8, deed: "lodger", then: [["lodger2", 9]] },
        "He asked whether you’d be taking over from Cuthbert. You said that Cuthbert had retired.",
      ],
      [
        "Ask for the rent yourself",
        { cash: 1200, mood: -2 },
        "He paid you in cash on the first, and asked for the window to be looked at, and waited.",
      ],
      [
        "Have him moved to a proper flat",
        { cash: -18000, dirt: 3 },
        "It’s a good flat. He’s put his bed in the cupboard. He says that he can’t sleep with all that room about.",
      ],
    ],
  },
  lodger2: {
    title: "Seven across",
    due: true,
    fell: "either",
    text: "The man behind the linen has died, in his chair, with one clue left. He’s left you a biscuit tin. It has forty years of rent in it. Cuthbert had never come to collect.",
    answers: [
      [
        "Spend it on his funeral",
        { mood: 8 },
        "There were five of you. Nobody had known his name but the tax office, which had it down as Cuthbert.",
      ],
      [
        "Keep it. It’s rent",
        { cash: 41000, mood: -5 },
        "It came to forty-one thousand dollars. You finished the crossword. The last word was “landlord”.",
      ],
    ],
  },
  path: {
    title: "A right of way",
    when: has("house"),
    text: "It turns out that there’s a path across the lawn. It’s been there since a plague. Every Sunday at ten past eight, thirty people in waterproofs walk past the breakfast room and look in at your egg.",
    answers: [
      [
        "Wave",
        { mood: 5, dirt: -4, shine: 3 },
        "They waved back. One of them does marks out of ten for the egg, with his fingers.",
      ],
      [
        "Ring somebody and have the path moved",
        { cash: -35000, pull: 5, dirt: 10, then: [["gate", 2]] },
        "The council found an old map, and then a newer old map. The path goes round by the sewage works now.",
      ],
      [
        "Eat in the kitchen",
        { rooke: 6 },
        "It’s warmer in there anyway. The cook has stopped standing up when you come in.",
      ],
    ],
  },
  gate: {
    title: "They’ve brought a drum",
    due: true,
    text: (c) =>
      c.r.own.house
        ? "There are two hundred people at the gates of Quillon Park. They’ve got a drum. There’s a large papier-mâché head, and it takes you a moment to work out why you don’t like it. It has your chin."
        : "There are two hundred people outside your front door. They’ve got a drum. There’s a large papier-mâché head, and it takes you a moment to work out why you don’t like it. It has your chin.",
    answers: [
      [
        "Go out and talk to them",
        { energy: -10, dirt: -14, shine: 6 },
        "It went on for three hours. Nobody changed their mind. At the end a girl let you wear the head.",
        [
          30,
          { mood: -10, shine: 6 },
          "Somebody threw an egg, and then so did everybody who’d brought one. They’d brought a lot. You stood there. You couldn’t think how you’d normally leave.",
        ],
      ],
      [
        "Send out soup",
        { cash: -900, dirt: -5, rooke: 5 },
        "They wouldn’t touch it. Then it got to minus two. “This doesn’t mean anything,” said a man with a second bowl.",
      ],
      [
        "Ring the police",
        { pull: -4, dirt: 12, shine: 5 },
        "There’s a photograph. In it a constable is carrying your head.",
      ],
      [
        "Wait for rain",
        { mood: -4 },
        "It rained on the fourth day. They’ve left the drum. Some nights, when the wind’s right, it does one beat.",
      ],
    ],
  },
  neighbours: {
    title: "Below stairs",
    when: (c) => !!c.r.own.house && !!c.r.posts.rooke,
    text: "You can hear them laughing in the kitchen. It’s the good kind, the kind that hurts. You go down. It stops as your foot touches the last step, and somebody asks if everything’s all right.",
    answers: [
      [
        "Say you came down for some milk",
        { mood: -5 },
        "You drank a whole glass of it, standing up, while eight people watched. Halfway up the stairs you heard it start again.",
      ],
      [
        "Ask what was funny",
        { rooke: 7, mood: 5 },
        "It was you. It was a very good impression. You asked to see it again, and gave notes.",
        [
          35,
          { rooke: -4, mood: -7 },
          "“Nothing,” said Hildegard Rooke. “It was about a horse.” There’s no horse.",
        ],
      ],
      [
        "Pay everybody more",
        { cash: -30000, rooke: 12, casimir: 6 },
        "They were pleased. They laughed for you, once, all together, the next time you came down.",
      ],
    ],
  },

  // Skerry Nought.
  crown: {
    title: "The other resident",
    when: has("island"),
    text: "It turns out that somebody else lives on your island. His name’s Ninian. He owns the jetty and the only toaster. He says that by old custom the owner of the rock is king of it, and that the king does the bins.",
    answers: [
      [
        "Do the bins",
        { mood: 9, energy: -5, deed: "king" },
        "You were crowned with a lampshade. You do them on Wednesdays, when you’re there. When you’re not, Ninian writes to complain.",
      ],
      [
        "Offer him a fortune for the jetty",
        { cash: -150000, mood: -3 },
        "He took it. He’s built a second jetty eleven feet away. That’s the one with the ladder.",
      ],
      [
        "Look at the deeds",
        { dirt: 6, mood: -4 },
        "The deeds are clear, and the jetty’s yours. He left on the Thursday boat with the toaster under his arm. You can’t work the pump.",
      ],
    ],
  },
  storm: {
    title: "Nineteen days",
    when: has("island"),
    text: (c) =>
      `The boat was meant to come on Sunday. The wind had other ideas. You’re on Skerry Nought with ${c.s.dating ? c.peer : c.friend}, one tin of peaches and a board game with the instructions missing.`,
    answers: [
      [
        "Talk. There’s nothing else to do",
        { love: 14, friend: 6, mood: 6 },
        (c) =>
          `By the second week you’d said everything. In the third week you said the other things. When the boat came, neither of you got up straight away.${c.s.dating ? "" : ` ${c.friend} has your jumper.`}`,
      ],
      [
        "Send for a helicopter",
        { cash: -38000, mood: 2, shine: 3 },
        "It landed on the tree. You were home for supper. The tree had been the only one.",
      ],
      [
        "Make up the rules as you go",
        { mood: 8, friend: 4, love: 4 },
        "You’re still playing. It’s your turn. It’s been your turn for some time, and there’s a bird involved.",
      ],
    ],
  },
  birds: {
    title: "The Skerry stint",
    when: has("island"),
    text: "Two scientists wade ashore with a tent. They’ve found a small brown bird that lives here and nowhere else. It’s been nesting under your helipad. It isn’t a good-looking bird. They ask you to keep the noise down for eleven years.",
    answers: [
      [
        "Row in and out",
        { energy: -5, mood: 6, dirt: -8, shine: 4 },
        "There were nine of them. There are sixty now. They’ve named one after you, and it bites.",
      ],
      [
        "Build them somewhere nicer",
        { cash: -60000 },
        "It has under-floor heating. The birds have never gone near it. The scientists live in it now.",
      ],
      [
        "Pretend that you never saw a bird",
        { dirt: 14 },
        "The helicopter came and went as usual. In the spring it was quieter than you’d wanted.",
      ],
    ],
  },

  // The Understatement, or whatever she’s called.
  gant: {
    title: "The crew’s dinner",
    when: has("yacht"),
    text: "Captain Gant would like a word. The crew have been on board for seven weeks. You were on board for one afternoon. In that time they’ve eaten nothing but what was left of your buffet, and what was left of it was mostly swans.",
    answers: [
      [
        "Pay them properly and send a cook",
        { cash: -70000, wear: ["yacht", -15], mood: 3 },
        "Gant saluted. You’d been hoping that somebody would. It’s surprising how long you have to hold it.",
      ],
      [
        "Ask how much a swan costs",
        { mood: -2, wear: ["yacht", 15], dirt: 5 },
        "They ate at three the next day, on deck, in front of your guests, in complete silence, with their hats on.",
      ],
      [
        "Eat with them",
        { mood: 7, energy: -5, wear: ["yacht", -8] },
        "You had what they had. The engineer taught you a card game that you’re fairly sure he’d just made up. You lost a watch.",
      ],
    ],
  },
  dinghy: {
    title: "A light where there shouldn’t be one",
    when: has("yacht"),
    text: "It’s three in the morning. There are fourteen people in a boat made for four, a long way out, and one of them is holding up a phone for a lamp. It’s nearly flat. Captain Gant has already slowed down. She’s looking at you.",
    answers: [
      [
        "Bring them aboard",
        { mood: 6, shine: 6, deed: "fourteen", then: [["fourteen", 14]] },
        "They sat in a row on the white sofas, in towels. A small boy asked how many families lived here. You counted the bedrooms for him, and then wished that you hadn’t.",
      ],
      [
        "Radio the coastguard and stay until they come",
        { mood: -2, then: [["fourteen", 14]], deed: "fourteen" },
        "It took five hours. You kept the lights on them the whole time. Nobody on either boat waved.",
      ],
      [
        "Tell her to keep going",
        { mood: -14, dirt: 22, deed: "kept going" },
        "She did as you said. She was gone from the ship by noon, and so were six of the others. You never heard what happened. You’ve looked.",
      ],
    ],
  },
  fourteen: {
    title: "The dentist",
    due: true,
    fell: "either",
    text: "You’ve a bad tooth, and a new dentist. She’s young, and good, and takes a long time over your name on the card. “You had a white sofa,” she says. “I was sick on it.”",
    answers: [
      [
        "Say that it needed replacing",
        { mood: 14 },
        "She laughed so hard she had to put the drill down. She wouldn’t let you pay. She’s got three hygienists and a view of the sea, and keeps her back to it.",
      ],
      [
        "Say nothing. You’ve got a mouth full of cotton",
        { mood: 9 },
        "She talked. Thirteen of them had done all right. She told you about each one, and you lay there with your mouth open and your eyes running, which she put down to the tooth.",
      ],
    ],
  },
  harbour: {
    title: "Two metres too long",
    when: has("yacht"),
    text: "Your boat doesn’t fit in the harbour. She sticks out of the end, like a leg out of a bath. There’s a small stone footbridge, put up in 1840, which would only have to stop being there.",
    answers: [
      [
        "Anchor outside and row in",
        { mood: 2, energy: -5 },
        "You arrive everywhere slightly damp. People seem to like you more.",
      ],
      [
        "Have the bridge taken down",
        { cash: -90000, pull: 7, dirt: 16, then: [["gate", 1]] },
        "They numbered the stones, so that it could go back up one day. Somebody’s been taking one a week. You’ve had four of them through a window.",
      ],
      [
        "Buy a shorter boat",
        { sell: "yacht", mood: -3 },
        "You felt every inch of it.",
      ],
    ],
  },

  // The plane.
  fog: {
    title: "Maud says no",
    when: has("plane"),
    text: "There’s fog on the runway and somebody’s waiting for you at the other end. It matters. You’ve told Maud that it matters. She’s sitting on the steps of the plane, eating an apple. “No,” she says.",
    answers: [
      [
        "Sit down on the steps",
        { mood: 3 },
        "She had a second apple. You missed it, whatever it was. You find it hard now to say.",
      ],
      [
        "Remind her who pays her",
        { pull: 4, mood: -3 },
        "She flew you. She put it down like an egg. Then she handed you the keys, and her hat, and went to find a bus.",
        [
          35,
          { mood: -16, energy: -25, wear: ["plane", 55], cash: -60000 },
          "You came down in a turnip field, the right way up. Maud broke a wrist. You broke a rib and a gate. In the ambulance she finished the apple, and didn’t say it.",
        ],
      ],
      [
        "Go by train",
        { cash: -90, mood: 6 },
        "You had a table, a window and somebody’s child, who drew you. You look tired in it, and quite nice.",
      ],
    ],
  },
  count: {
    title: "Class 4B",
    when: has("plane"),
    text: "A primary school has been counting your flights. They’ve made a chart. It goes round the corner and down the corridor. They’d like you to come and see it, and there’s a drawing of the sun being sick.",
    answers: [
      [
        "Go, by bus",
        { energy: -10, dirt: -8, shine: 5 },
        "You sat on a very small chair. “Why did you go to Paris for forty minutes?” said a girl in the front row. You’ve thought about it a good deal since.",
      ],
      [
        "Sell the plane",
        { sell: "plane", dirt: -12, mood: 4 },
        "They drew you again, on a bicycle, with an enormous smile. You’ve no teeth missing in this one.",
      ],
      [
        "Pay for a new corridor",
        { cash: -40000, dirt: 4 },
        "They thanked you. They’ve used it to finish the chart.",
      ],
    ],
  },

  // The collection.
  severin: {
    title: "Severin is helping the police",
    when: (c) => !!c.r.own.art && !c.r.own.art.known,
    text: "Your art dealer’s been arrested. The paper calls it “the largest studio of its kind”. There’s a photograph of nine easels in a row, and on every one of them there’s a woman waiting for a heron.",
    answers: [
      [
        "Have yours looked at",
        { cash: -20000, deed: "look" },
        "A woman from the museum came with a lamp. She was in there for an hour.",
      ],
      [
        "Hang a cloth over it",
        { mood: -5, dirt: 4 },
        "You told guests that it was resting. Some of them asked to see where it was resting.",
      ],
      [
        "Visit Severin",
        { energy: -10, mood: 5 },
        "He was delighted to see you. You asked him straight out. “Which one do you want to be real?” he said. “I can do that.”",
      ],
    ],
  },
  heron: {
    title: "The woman and the other woman",
    when: has("art"),
    text: "A woman of ninety has come a long way on two buses. She has a photograph. It shows a dining room, a family and your painting. The people in the photograph were taken away one morning in a lorry, and the painting was taken in another. She was eight. She was under the table.",
    answers: [
      [
        "Take it off the wall and give it to her",
        { wear: ["art", 40], mood: 10, dirt: -8, shine: 8, deed: "heron" },
        "She didn’t cry. She turned it round. On the back, low down, was a child’s drawing of a heron. “That one’s mine,” she said.",
      ],
      [
        "Offer to buy it from her, properly",
        { cash: -300000, deed: "heron" },
        "She thought about it for a week. She took the money. She asked if she could come and sit with it sometimes, and she does.",
      ],
      [
        "Ask your lawyers what they think",
        { cash: -50000, dirt: 18, mood: -8, then: [["gate", 1]] },
        "They thought that you’d win. You did. It took three years, and she died in the second.",
      ],
    ],
  },

  // The Sentinel.
  profile: {
    title: "Page one",
    when: has("paper"),
    text: "The editor of the Sentinel puts a proof on your desk. It’s about you. It’s good, it’s true and it’s very well written. “You did say,” she says, “no fear or favour. It’s on your mug.”",
    answers: [
      [
        "Print it",
        { shine: 10, dirt: -12, mood: -4, deed: "printed" },
        "It won a prize. You had to give them the prize. There’s a photograph of you holding up one end of it.",
      ],
      [
        "Correct the spelling and print it",
        { shine: 8, dirt: -8, mood: 3 },
        "You changed one comma. She fought you for it for an hour. It was the best hour that you ever had in that building.",
      ],
      [
        "Lose it",
        { pull: 6, dirt: 14 },
        "She cleared her desk. The mug was the first thing in the bin.",
      ],
    ],
  },
  ninety: {
    title: "Ninety jobs",
    when: has("paper"),
    text: "The Sentinel has ninety staff and eleven thousand readers. One of the readers is a budgie. You’ve been shown a plan that has six staff and a machine that writes the weather, and everything else.",
    answers: [
      [
        "Keep all ninety",
        { cash: -160000, shine: 6, mood: 4 },
        "They clapped. Next day there was a very fair piece on whether you could afford it.",
      ],
      [
        "Go with the machine",
        { cash: 110000, dirt: 14, shine: -5 },
        "On its second day it reported your death. Eleven thousand people read it. Four rang.",
      ],
      [
        "Let the staff buy it from you for a dollar",
        { cash: 1, lose: "paper", dirt: -14, shine: 8, mood: 6 },
        "They framed the dollar. They’ve been rude about you every week since, on principle.",
      ],
    ],
  },

  // The people who work for you.
  sister: {
    title: "Hildegard Rooke has a sister",
    when: works("rooke"),
    text: "In all this time you’d never asked. Her sister’s ill, and she’s five hundred miles away. Hildegard Rooke tells you this while counting spoons. She doesn’t ask for anything. She’s counted the same spoon three times.",
    answers: [
      [
        "Send her tonight, for as long as it takes",
        { cash: -25000, rooke: 25, wear: ["house", 8] },
        "She was away four months. You learned where the fuses are. When she came back she put the spoons away without counting them.",
      ],
      [
        "Bring the sister here",
        { cash: -45000, rooke: 30, mood: 4 },
        "She had the room with the morning sun, for nine weeks. You used to hear the two of them through the wall, being girls.",
      ],
      [
        "Say how sorry you are, and mention Saturday’s lunch",
        { rooke: -30 },
        "Saturday’s lunch was perfect. She’s never made a mistake since. It’s like being looked after by a clock.",
      ],
    ],
  },
  memoir: {
    title: "“Forty Rooms”",
    when: (c) => !!c.r.posts.rooke && c.r.posts.rooke.trust < 45,
    text: "A publisher has offered Hildegard Rooke a great deal of money for a book. It’s about somebody very rich who can’t work the oven. She’s left the first chapter on your breakfast tray.",
    answers: [
      [
        "Tell her that it’s good",
        { rooke: 20, shine: 9, mood: 2 },
        "It is good. You come out of it better than you’d thought, though you’d have to see it to believe the bit with the swan.",
      ],
      [
        "Pay more than the publisher",
        { cash: -140000, rooke: 5 },
        "She took it. She’s writing another one. That one, she says, is a novel.",
      ],
      [
        "Remind her what she signed",
        { rooke: -40, dirt: 10, leaves: "rooke" },
        "She had signed nothing. Nobody had ever given her anything to sign. It was in the shops by spring.",
      ],
    ],
  },
  points: {
    title: "Forty in a thirty",
    when: works("casimir"),
    text: "Casimir was at the kerb the whole time. It was you driving. It was four in the morning and you’d wanted to feel something. There’s a letter about it now, with a photograph, and in the photograph all you can see is his cap. You’d borrowed the cap.",
    answers: [
      [
        "Own up",
        { casimir: 18, shine: 3, mood: -2, cash: -900 },
        "You lost your licence for six months. Casimir drives you everywhere anyway, so it made no difference at all, and he’s never forgotten it.",
      ],
      [
        "Ask him to say it was him",
        { casimir: -25, dirt: 14, cash: -5000, deed: "points" },
        "He said it was him. He drives at twenty-nine now, everywhere, including on motorways.",
      ],
      [
        "Have the photograph lost",
        { pull: -6, dirt: 8 },
        "It was lost. So was the camera, and for a while the road.",
      ],
    ],
  },
  wedding: {
    title: "Table fourteen",
    when: works("casimir"),
    text: "Casimir’s daughter is getting married, and you’ve been asked. The card is hand-written. You’re on table fourteen, between an uncle and the toilets.",
    answers: [
      [
        "Go, and stay on table fourteen",
        { casimir: 22, mood: 10, energy: -5 },
        "The uncle taught you a dance with a chair in it. Casimir’s mother held your face in both hands and told you that you were too thin. You were home at five. He drove. He was crying.",
      ],
      [
        "Pay for the whole thing",
        { cash: -45000, casimir: -8, shine: 4 },
        "It was moved to a castle. There was a swan. Casimir thanked you twice. His mother asked which one was you.",
      ],
      [
        "Send a very big present",
        { cash: -6000, casimir: 4 },
        "You sent a fridge with a screen on it. They live on the fourth floor. It’s still on the second.",
      ],
    ],
  },
  boat: {
    title: "Lucian Tollemache has a boat",
    when: works("tollemache"),
    text: "You’ve seen your money manager on the water. He was wearing a hat. You pay him well, but you don’t pay him that well, and the boat’s called Percentage.",
    answers: [
      [
        "Ask him where he got the boat",
        { mood: -2, tollemache: -10 },
        "“An aunt,” he said. He looked right at you. You’ve decided to have the books looked at. You’ve written “aunt” on a piece of paper.",
      ],
      [
        "Ask for a ride",
        { mood: 5, tollemache: 10 },
        "It was a lovely day. He knew the name of every bird. It struck you, off the headland, that you might be paying for the birds.",
      ],
      [
        "Buy a bigger hat",
        { cash: -700, mood: 4 },
        "You wear it to all your meetings with him. Neither of you has mentioned it.",
      ],
    ],
  },
  scheme: {
    title: "Perfectly ordinary",
    when: works("tollemache"),
    text: "“It’s perfectly ordinary,” says Lucian Tollemache, for the third time. He’s drawn some boxes. Your money goes in at one side and comes out at the other with a tan. He needs a signature, and he’s got a pen, and he’s got the cap off it.",
    answers: [
      [
        "Sign",
        { cash: 160000, dirt: 24, tollemache: 10 },
        "It worked. You’ve no idea what it was. You had the pen made into a lamp, and it’s never sat straight.",
      ],
      [
        "Ask him to explain it to Casimir",
        { tollemache: -8, dirt: -5, mood: 4 },
        "He tried. Casimir listened right to the end. “So it’s stealing,” said Casimir, “but with a map.”",
      ],
      [
        "Say no",
        { tollemache: -4, dirt: -3 },
        "He put the cap back on the pen. “Everybody does it,” he said. You asked him for a list.",
      ],
    ],
  },

  // The people you had before.
  asking: {
    title: "While you’re here",
    text: (c) =>
      `${c.friend} has asked you to lunch. ${c.friend} has ordered the soup and isn’t eating it. “I’m going to say a number,” says ${c.friend}, “and then I’m going to go to the toilet, and when I come back we can have never had this conversation.” It’s forty thousand.`,
    when: (c) => c.s.people.friend.closeness >= 25,
    answers: [
      [
        "Give it, and mean give",
        { cash: -40000, friend: 12, deed: "gave friend", then: [["split", 5]] },
        (c) =>
          `You’d done it on your phone by the time ${c.friend} was back. You talked about the soup. ${c.friend} has been a bit careful with you ever since, as if you were on loan.`,
      ],
      [
        "Lend it, with a piece of paper",
        { cash: -40000, friend: -8, then: [["owed", 4]] },
        (c) =>
          `${c.friend} signed it. You both looked at it. It was a napkin, but it had a date on it.`,
      ],
      [
        "Never have had the conversation",
        { friend: -14, then: [["split", 4]] },
        (c) =>
          `${c.friend} came back and asked how your mother was. The soup had gone cold. You both agreed that it was nice.`,
      ],
    ],
  },
  owed: {
    title: "The napkin",
    due: true,
    fell: "either",
    text: (c) =>
      `${c.friend} has paid you back. All of it, in an envelope, a day early. There’s interest. You’d never said interest. It’s been worked out on the back in pencil, and the pencil has gone through the paper.`,
    answers: [
      [
        "Take it",
        { cash: 43200, friend: 6 },
        (c) =>
          `“Good,” said ${c.friend}. “That’s that, then.” It was four more months before either of you rang. It was ${c.friend} who did.`,
      ],
      [
        "Send it back",
        { friend: -16, mood: -4 },
        (c) =>
          `It came back again. You’ve both now paid it twice. The last time, ${c.friend} had only written, “Please.”`,
      ],
      [
        "Take it, and burn the napkin at the table",
        { cash: 43200, friend: 14, mood: 5 },
        "It set off the sprinklers. You were both asked to leave. You laughed so much that you had to hold on to a parking meter.",
      ],
    ],
  },
  split: {
    title: "Separate bills",
    due: true,
    text: (c) =>
      `${c.friend} has stopped asking you to things. You found out about the birthday from a photograph. When you rang, there was a pause. “We went somewhere cheap,” said ${c.friend}. “We thought you’d hate it.”`,
    answers: [
      [
        "Ask to be asked anyway",
        { friend: 14, mood: 4 },
        "You were asked to the next one. It was a pizza place with a wasp in it. You did hate it. You stayed until they put the chairs up.",
      ],
      [
        "Throw a bigger birthday",
        { cash: -26000, friend: -10, shine: 5 },
        (c) =>
          `There was a band. ${c.friend} stood by the wall holding a very small burger, and left at ten to get the last bus.`,
      ],
      [
        "Let it go",
        { friend: -12, mood: -6 },
        "You had a quiet night in. It was the third room that you’d tried it in.",
      ],
    ],
  },
  nice: {
    title: "“Must be nice”",
    text: "You’ve started to notice how often people say it. You said that you were tired. Must be nice. You said you’d been to the dentist. Must be nice. You said it was raining.",
    answers: [
      [
        "Stop mentioning things",
        { mood: -6, shine: -3 },
        "You talk about the weather, but only here, and only today’s.",
      ],
      [
        "Say that it is nice, actually",
        { mood: 6, friend: -5 },
        "There was a silence. “Well,” somebody said, “at least you’re honest.” Then they told you their number.",
      ],
      [
        "Ask how they are, and shut up",
        { mood: 3, friend: 8 },
        "It took them a while to believe it. Then it took them about two hours.",
      ],
    ],
  },
  invoice: {
    title: "Cousin Ferdinand",
    text: "A man you’ve met twice says he’s your cousin. He’s sent an invoice. “To being kind to you at a wedding, 1 day. To not mentioning the trousers, 26 years.” It comes to eighteen thousand dollars, and he’s added tax.",
    answers: [
      [
        "Pay it. It’s the best invoice you’ve ever had",
        { cash: -18000, mood: 7, then: [["invoice2", 6]] },
        "He sent a receipt. He’s put you down as a regular customer.",
      ],
      [
        "Send him one back",
        { mood: 6, then: [["invoice2", 7]] },
        "“To one shrimp, borrowed.” There’s now a whole file. You’ve each hired somebody.",
      ],
      [
        "Tell him about the trousers yourself",
        { shine: 4, mood: 3 },
        "You told a magazine. It turned out that he’d been the one with the trousers.",
      ],
    ],
  },
  invoice2: {
    title: "Final reminder",
    due: true,
    fell: "either",
    text: (c) =>
      `Ferdinand is at the door, in person. ${c.r.fell ? "He’s heard that things have gone badly. He’s brought a casserole, and an invoice for a casserole." : "He has a suitcase, two children and a folder. He’d like to talk about what he calls the family’s position."}`,
    answers: [
      [
        "Let him in",
        { mood: 5, energy: -5 },
        "He stayed for nine days. The children are quite nice. They’d been told that you bit people.",
      ],
      [
        "Give him ten thousand to go away",
        { cash: -10000, mood: -2 },
        "He went away. He’s written it up, and he’s giving talks.",
      ],
      [
        "Pretend to be somebody else",
        { mood: 3 },
        "You said that you’d gone abroad. He left a message with you, for you. It was rather moving.",
      ],
    ],
  },
  mum: {
    title: "The same kitchen",
    when: (c) => alive(c).length > 0,
    text: (c) =>
      `You’ve offered ${c.s.people[alive(c)[0]].name} a house. You’ve offered a flat, a cottage, and a bungalow with a stream. “What’s wrong with here?” There’s a bucket under the sink, and there’s always been a bucket under the sink.`,
    answers: [
      [
        "Fix the sink",
        { cash: -300, mood: 9 },
        "It took you all of a Saturday. You did it yourself, and badly. The bucket’s still there. It’s for the bucket’s sake, now.",
      ],
      [
        "Buy the whole street and say nothing",
        { cash: -420000, mood: 2, dirt: 3 },
        "The rent went down. Everybody on the street got a new roof. Nobody was fooled. You’ve been spoken to, in the kitchen, with the door shut.",
      ],
      [
        "Send money every month",
        { cash: -24000, mood: 2 },
        "It’s all in a drawer. It’s in the envelopes. “For when you need it,” you were told.",
      ],
    ],
  },
  pocket: {
    title: "What Merriam’s family has",
    when: (c) => !!c.young && c.young.age >= 6,
    text: (c) =>
      `${c.young!.name} has come home from school with a question. “Are we rich, or are we comfortable? Only Merriam says that comfortable is what rich people say.”`,
    answers: [
      [
        "Say yes, very, and it isn’t fair",
        { mood: 3, love: 3 },
        (c) =>
          `${c.young!.name} thought about it through the whole of a fish finger. “Does Merriam know it isn’t fair?” You said that you thought she probably did.`,
      ],
      [
        "Say comfortable",
        { mood: -2 },
        (c) =>
          `“Merriam said you’d say that,” said ${c.young!.name}, and went upstairs. It’s a long way upstairs.`,
      ],
      [
        "Take the bus with them for a month",
        { energy: -10, mood: 6, shine: -2 },
        (c) =>
          `You sat at the back. ${c.young!.name} knew the driver’s name, and his dog’s name. You’d been paying for a car to go past them every morning.`,
      ],
    ],
  },
  spoil: {
    title: "The wrong island",
    due: true,
    when: (c) => !!c.kid,
    text: (c) =>
      `${c.kid!.name} is ${c.kid!.age}, and has crashed something again. It’s a boat this time. It wasn’t yours. ${c.kid!.name} rang you before the coastguard. “Can you just sort it?” It isn’t rude. It’s how you’d ask somebody to pass the salt.`,
    answers: [
      [
        "Sort it",
        { cash: -140000, kid: 4, dirt: 8, deed: "ruined" },
        (c) =>
          `You sorted it. ${c.kid!.name} sent you a thumb. You realised that you’d never once heard ${c.kid!.name} say what anything cost.`,
      ],
      [
        "Say no, for the first time ever",
        { kid: -28, mood: -8, then: [["knock", 4]] },
        (c) =>
          `There was a long silence on the line. “What do you mean?” said ${c.kid!.name}. You could tell it was a real question.`,
      ],
      [
        "Go and stand on the beach with them",
        { energy: -15, kid: 12, mood: 2, then: [["knock", 5]] },
        (c) =>
          `You waited for the owner together. You made ${c.kid!.name} do the talking. It was terrible, and it took an hour, and on the way back ${c.kid!.name} fell asleep on your shoulder at the age of ${c.kid!.age}.`,
      ],
    ],
  },
  knock: {
    title: "A blue van",
    due: true,
    fell: "either",
    when: (c) => !!c.kid,
    text: (c) =>
      `There’s a blue van outside. ${c.kid!.name} gets out of it. The van says “Drains”. “It’s mine,” says ${c.kid!.name}. “I mean, it’s the bank’s. But I’m the one who’s late with it.”`,
    answers: [
      [
        "Ask to see the drains",
        { kid: 16, mood: 13 },
        (c) =>
          `You spent an afternoon looking down a hole. ${c.kid!.name} explained it all, with a torch, and was good at it. You’ve never been so proud of a smell.`,
      ],
      [
        "Offer to pay off the van",
        { kid: -8, mood: -2 },
        (c) =>
          `“No,” said ${c.kid!.name}, quite gently. “That’s the best bit of it.”`,
      ],
    ],
  },
  earn: {
    title: "A payslip",
    due: true,
    when: (c) => !!c.kid,
    text: (c) =>
      `${c.kid!.name} has worked for you for a year, from the bottom, as agreed. There’s been no special treatment. ${c.kid!.name} has brought you a list of eleven things that you’re doing wrong. Number four is “you”.`,
    answers: [
      [
        "Go through the list",
        { kid: 14, mood: 4, energy: -5, deed: "decent" },
        (c) =>
          `You argued over nine of them and lost seven. You kept the list. ${c.kid!.name} had numbered it “page 1”.`,
      ],
      [
        "Promote them on the spot",
        { kid: 4, rooke: -4, shine: 3 },
        "Everybody clapped, because you were looking.",
      ],
      [
        "Say that you’ll be the judge of that",
        { kid: -18, deed: "estranged" },
        (c) =>
          `${c.kid!.name} took a job with Hespera Strake. You found out from the Christmas card. It was her Christmas card.`,
      ],
    ],
  },
  none: {
    title: "No reply needed",
    due: true,
    when: (c) => !!c.kid,
    text: (c) =>
      `You told ${c.kid!.name} that there’d be nothing. It was for their own good, and you said it at breakfast. ${c.kid!.name} has just had a very hard year. You’ve heard about it from somebody else, who thought that you knew.`,
    answers: [
      [
        "Drive over tonight",
        { energy: -15, kid: 20, mood: 3, deed: "decent" },
        (c) =>
          `You brought soup, not money. ${c.kid!.name} looked in the bag for the catch. You washed up. You’d forgotten how. You were asked back.`,
      ],
      [
        "Send a cheque",
        { cash: -50000, kid: -6 },
        "It was cashed in a week. There was no note. You’d have liked a note. You hadn’t put one in either.",
      ],
      [
        "Stick to what you said",
        { kid: -26, mood: -6, deed: "estranged" },
        (c) =>
          `You were proved right. ${c.kid!.name} managed without you. ${c.kid!.name} got quite good at it.`,
      ],
    ],
  },
  ceilings: {
    title: "Somebody who looks at ceilings",
    when: (c) => !!c.kid && c.kid.age >= 22 && warmth(c.s, c.kid) >= 30,
    text: (c) =>
      `${c.kid!.name} has brought someone home. Good teeth. He asks what you paid for the curtains. He asks who the lake belongs to, legally. When he thinks that you’ve gone, he paces out the hall, and moves his lips.`,
    answers: [
      [
        "Say nothing, and count the spoons",
        { kid: 4, rooke: 4 },
        (c) =>
          `They were married by spring. It lasted a year and two months. ${c.kid!.name} turned up with one bag. “You could have said.” You said that you’d counted the spoons.`,
      ],
      [
        "Tell him that you’ve just lost everything",
        { mood: 8, kid: -4 },
        "He was so sorry. He left before pudding. He’d taken a spoon.",
        [
          35,
          { kid: 14, mood: 4 },
          (c) =>
            `He went white. Then he took off his jacket and started washing up. “We’ve got a sofa,” he said, “if you need it.” ${c.kid!.name} has never let you forget that, and nor has he. He measures things. It’s his job. He’s a carpet fitter.`,
        ],
      ],
      [
        "Pay him to leave",
        { cash: -60000, kid: -20 },
        (c) =>
          `He took it. Then he told ${c.kid!.name}. Then he gave ${c.kid!.name} half. They’re very happy. You aren’t invited.`,
      ],
    ],
  },
  yours: {
    title: "Whose lamp is it?",
    when: (c) => c.s.dating,
    text: (c) =>
      `${c.peer} wanted to move a lamp. Somebody came and asked ${c.peer} whether that had been cleared with you. ${c.peer} is standing in the hall, holding the lamp. “Do I live here,” says ${c.peer}, “or am I on loan?”`,
    answers: [
      [
        "Put half of something in their name",
        { cash: -200000, love: 20, mood: 3 },
        (c) =>
          `You had it done that week. ${c.peer} read every page. The lamp’s in the bath now. It looks awful. It’s staying.`,
      ],
      [
        "Speak to whoever asked",
        { love: 6, rooke: -8 },
        "You spoke to them. They were very sorry. They’ve started asking about the lamps before anybody’s touched them.",
      ],
      [
        "Say that it’s an expensive lamp",
        { love: -22, mood: -5 },
        (c) =>
          `It isn’t now. ${c.peer} let go of it. ${c.peer} did it slowly, so that you’d have time to say something else.`,
      ],
    ],
  },
  wing: {
    title: "The far end of the house",
    when: (c) => c.s.dating && !!c.r.own.house,
    text: (c) =>
      `You realise that you haven’t seen ${c.peer} since Tuesday. You both live here. There’s a note on the hall table from ${c.peer}, saying hello. It’s dated Wednesday.`,
    answers: [
      [
        "Set off with a torch",
        { love: 16, mood: 7, energy: -5 },
        (c) =>
          `You found ${c.peer} in a room that you’d never been in, eating toast. You had some. You’ve moved your bed in there. It’s eleven feet by nine, and you can hear each other breathe.`,
      ],
      [
        "Write back",
        { love: -8 },
        "It’s been quite a correspondence. It’s very well put. You might publish it.",
      ],
    ],
  },

  // A threat that you have to take seriously.
  letter: {
    title: "Cut from a magazine",
    when: (c) =>
      c.r.shine >= 25 || c.r.way === "showoff" || !c.r.posts.casimir,
    text: (c) =>
      `The letters have been cut out and glued down very neatly. It knows what time ${c.young ? c.young.name + " leaves school" : c.s.dating ? c.peer + " walks home" : "you walk home"}. It knows the colour of the coat. It says what will happen, and it says ninety thousand dollars. You read it standing up. Then you find that you’re sitting down.`,
    answers: [
      [
        "Pay, and tell nobody",
        { cash: -90000, mood: -10, then: [["glue", 2]] },
        "You left it in the bin that they’d said. You stood across the road and watched it for an hour. You never saw who came. It was just gone.",
      ],
      [
        "Go to the police",
        { mood: -4, shine: 3, then: [["glue", 1]] },
        "They were kind and they took it away in a bag. For six weeks there was a man in a parked car outside, eating crisps. You’ve never been so glad to hear anybody eat crisps.",
        [
          25,
          { mood: -18, love: -8, cash: -40000, then: [["glue", 1]] },
          (c) =>
            `Somebody was followed home that week, for eleven streets, and got in with one shoe. It was ${c.young ? c.young.name : c.s.dating ? c.peer : "you"}. Nobody was hurt. You paid for guards that night, and nobody in the house has slept with the door shut since.`,
        ],
      ],
      [
        "Put up a wall, with people on it",
        {
          cash: -130000,
          mood: -6,
          shine: -8,
          love: -4,
          then: [["glue", 2]],
        },
        "It’s a very good wall. It’s kept everybody out. The postman throws things over it.",
      ],
    ],
  },
  glue: {
    title: "The person with the glue",
    due: true,
    fell: "either",
    text: (c) =>
      `They’ve found who sent it. ${c.gave("letter") === 0 ? "He tried it on somebody else, who didn’t pay." : "They matched the glue."} It’s a man called Aurelio, who used to do your garden. He was let go one autumn. He says that he told you his wife was ill, and that you’d said “lovely”, because you were on the phone. He never would have done it, he says. He just wanted you to be frightened.`,
    answers: [
      [
        "Go to the trial and say everything that he did",
        { mood: -4, pull: 3 },
        "He got six years. You told it exactly as it had been. When you got to the word “lovely” you stopped, and the judge had to ask you to go on.",
      ],
      [
        "Ask the court to go easy",
        { mood: 6, dirt: -8 },
        "He got two. You looked up what had happened to his wife. You wished that you’d done it in the other order.",
      ],
      [
        "Look for the call in your diary",
        { mood: -9, casimir: 4, rooke: 4 },
        "You found it. It had been about a hedge. You’ve put the phone down since then when people are speaking to you. It’s harder than you’d think.",
      ],
    ],
  },

  // Hespera Strake, who minds.
  strake1: {
    title: "Hespera Strake",
    due: true,
    text: "There’s somebody richer than you at the next table. She’s about your age. She’s called Hespera Strake, and she’s wearing your coat. She looks at yours. “Oh, they still do that one,” she says. “How brave.”",
    answers: [
      [
        "Say that hers looks better on her",
        { grudge: -8, mood: 2, then: [["strake2", 6]] },
        "She couldn’t find anything wrong with it. You watched her look. It bothered her all through the fish.",
      ],
      [
        "Send a bottle to her table. The cheap one",
        { grudge: 22, shine: 5, mood: 6, then: [["strake2", 4]] },
        "She sent back a glass of water. It was tap. This was the start of thirty years.",
      ],
      [
        "Take off your coat and give it to the waiter",
        { grudge: 12, mood: 7, then: [["strake2", 5]] },
        "He still has it. She had hers burned. You both went home cold.",
      ],
    ],
  },
  strake2: {
    title: "Lot forty-one",
    due: true,
    text: "It’s an ugly vase. You don’t want it. Then a hand goes up on the other side of the room, and there’s a glove on it, and you know the glove.",
    answers: [
      [
        "Keep your hand up",
        {
          cash: -110000,
          grudge: 20,
          shine: 4,
          deed: "vase",
          then: [["strake3", 7]],
        },
        "You own the vase. It’s the most expensive umbrella stand in the country. It leaks.",
      ],
      [
        "Push her up, and then stop",
        { grudge: 26, mood: 8, then: [["strake3", 6]] },
        "She paid four times what it was worth. As the hammer came down she turned round and looked at you. It was a very long look.",
        [
          40,
          {
            cash: -160000,
            grudge: 6,
            mood: -6,
            deed: "vase",
            then: [["strake3", 6]],
          },
          "She stopped first. She folded her gloves, and smiled at you. It’s your vase.",
        ],
      ],
      [
        "Go over and ask her why she wants it",
        { grudge: -16, energy: -5, then: [["strake3", 8]] },
        "“I don’t,” said Hespera Strake. “I thought that you did.” There was a moment there. Neither of you knew what to do with it. Somebody else got the vase.",
      ],
    ],
  },
  strake3: {
    title: "She’s bought the hill",
    due: true,
    text: (c) =>
      c.r.grudge >= 45
        ? "Hespera Strake has bought the hill opposite. She’s putting something on it. It’s large and pink, and it’s been worked out, with instruments, so that you can see it from every room you own. At night it lights up. It’s a thumb."
        : "Hespera Strake has bought the hill opposite, and she’s going to build. She’s sent the plans over with a note. “I assume you’ll object. Everybody says you will.”",
    answers: [
      [
        "Buy the hill behind it, and go higher",
        {
          cash: -260000,
          grudge: 24,
          shine: 8,
          dirt: 6,
          then: [["strake4", 9]],
        },
        "Yours is a hand. It’s got hold of the thumb. People come from all over. The planes have to go round.",
      ],
      [
        "Tell the council what’s under the hill",
        { pull: -8, grudge: 14, then: [["strake4", 8]] },
        "It’s a fort, or it is now. She can’t so much as put in a gatepost. She’s had to buy a telescope.",
      ],
      [
        "Plant a row of trees and wait",
        { cash: -8000, grudge: -12, mood: 5, then: [["strake4", 10]] },
        "They were a foot high. She sent somebody over to ask how long they’d take. “About thirty years,” you said. He went back and told her. You saw her put down the binoculars.",
      ],
    ],
  },
  strake4: {
    title: "The next bed",
    due: true,
    fell: "either",
    text: (c) =>
      `You’re in for one night, for a small thing. It’s the best hospital that money can buy, so of course she’s in the next room. Hespera Strake has the better view and no visitors. ${c.r.fell ? "She knows you can’t afford this. She’s known for some time. She hasn’t told anybody." : "Through the wall you can hear her asking the nurse if you’ve had any."}`,
    answers: [
      [
        "Knock on the wall",
        {
          grudge: -45,
          mood: 10,
          deed: "truce",
          then: [["strake5", 8]],
        },
        "She knocked back. By midnight you were in there with the cards. She cheats. She’s got nobody. She said that she’d followed everything you ever did, “like a serial”.",
      ],
      [
        "Pay a brass band to visit you",
        { cash: -6000, grudge: 18, mood: 6, then: [["strake5", 7]] },
        "They played for an hour in the corridor. In the morning there was a note from next door. “Lovely. Who was it for?”",
      ],
      [
        "Go home without a word",
        { mood: -4, then: [["strake5", 7]] },
        "Your name was on the door, and hers was on hers. You’d stood between them with your bag for quite a long time.",
      ],
    ],
  },
  strake5: {
    title: "Four lines in the paper",
    due: true,
    fell: "either",
    text: (c) =>
      `Hespera Strake has died. There’s a lawyer on the phone. ${c.did("truce") ? "She’s left you the pack of cards, with a hundred and four in it, and all of them aces." : "She’s left you something in her will. He’d rather not say what it is over the phone. He’d rather not say it at all."} He asks if you’d be willing to speak at the service. You’re the only name that she put down.`,
    answers: [
      [
        "Speak",
        { mood: 6, energy: -5, deed: "spoke" },
        (c) =>
          c.did("truce")
            ? "There were six people there and a dog. You said that she was the worst person you ever knew, and that you’d thought about her every single day, and that you didn’t know what you’d do in the mornings now."
            : "She’d left you the coat. You wore it to say the words. It fitted. It had always been the better one.",
      ],
      [
        "Send the biggest wreath there’s ever been",
        { cash: -9000, mood: 4 },
        "It wouldn’t go through the door. It had to be taken round the back. She’d have been furious. You had it done in pink.",
      ],
      [
        "Say that you didn’t know her",
        { mood: -9 },
        "“No,” said the lawyer. “She said that you’d say that. She said, would I tell you she’d won.”",
      ],
    ],
  },

  // What it can do.
  mortlake: {
    title: "Dinner with Gillespie Mortlake",
    when: (c) => c.r.pull >= 15,
    text: (c) =>
      serving(c.s)
        ? "Gillespie Mortlake sits two seats along from you in parliament. He’d heard that you were one of the ones with money. He’d like some. In return he’d stop asking, in public, where it’s from."
        : "Gillespie Mortlake is running for something. He has a firm handshake and nobody has told him what the job is. He’d be grateful for a hundred and fifty thousand. He says “grateful” twice, and looks at you both times.",
    answers: [
      [
        "Pay, and let him be grateful",
        { cash: -150000, pull: 24, dirt: 14, then: [["grateful", 5]] },
        "He won. He rang you from the car. “Our night,” he said.",
      ],
      [
        "Pay his opponent as well",
        { cash: -300000, pull: 30, dirt: 18, then: [["grateful", 5]] },
        "It was a close race. You enjoyed it more than most people. You’d have been fine either way.",
      ],
      [
        "Ask him what he believes in",
        { mood: 5, pull: -3 },
        "He told you. Then he watched your face, and told you something else.",
      ],
    ],
  },
  grateful: {
    title: "He can’t quite place you",
    due: true,
    text: "Gillespie Mortlake is a minister now. Somebody’s asked him about you, on television. “I may have met them,” he says. “One meets a lot of people.” He’s wearing a watch that you know the price of.",
    answers: [
      [
        "Send him a photograph of the two of you",
        { pull: 12, dirt: 12 },
        "He rang that evening. He’d placed you.",
      ],
      [
        "Send the photograph to the papers",
        {
          pull: -25,
          dirt: 10,
          shine: 10,
          mood: 7,
          then: [["inquiry", 2]],
        },
        "He was gone by the weekend. In the photograph you’re both laughing. People have been asking what at.",
      ],
      [
        "Leave him to it",
        { mood: -3, pull: -8 },
        "He’s got a very good memory, it turned out, for people who’ve got something on him. You’d let him off. He forgot you completely.",
      ],
    ],
  },
  law: {
    title: "The Quillon Amendment",
    due: true,
    fell: "either",
    text: "Your law’s been a law for five years. It does what you paid for. It does some other things as well. A woman in a wheelchair has written to you. The lift at her clinic was cut the same week that your tax was. She isn’t angry. She’s just put the two dates next to each other, and asked if you’d noticed.",
    answers: [
      [
        "Pay for the lift",
        { cash: -85000, mood: 4, dirt: -6, then: [["law2", 16]] },
        "It’s a good lift. She sent you a photograph from the top floor. There are three hundred and eleven other clinics.",
      ],
      [
        "Get the law taken back",
        {
          cash: -200000,
          pull: -20,
          mood: 8,
          dirt: -20,
          deed: "repealed",
        },
        "It cost more to undo than it had to do. The same man took the money. He looked at you as if you’d brought back a jacket.",
      ],
      [
        "Don’t answer",
        { mood: -6, dirt: 8, then: [["law2", 15]] },
        "You told yourself that it was complicated. You had to tell yourself again that night.",
      ],
    ],
  },
  law2: {
    title: "The queue",
    due: true,
    fell: "either",
    text: "You’re old enough now to need the clinic. You sit in the corridor with a ticket. It’s number ninety-four. They’re on eleven. There’s a sign up about the funding, and it gives the name of the law. It’s got your name in it.",
    answers: [
      [
        "Wait your turn",
        { energy: -10, mood: -4 },
        "It was five hours. The man beside you had done it every month for years. He gave you half a sandwich, and told you who he blamed. He’d got the name nearly right.",
      ],
      [
        "Go private",
        { cash: -30000, mood: -8 },
        "You were seen in four minutes. You kept the ticket. It’s in a drawer. You’ve no idea why.",
      ],
    ],
  },
  inquiry: {
    title: "The inquiry",
    due: true,
    again: true,
    fell: "either",
    text: (c) =>
      `It’s all come out at once. ${c.did("law") ? "There’s the law, and who wrote it. " : ""}${c.did("shore") ? "There’s a box number on a beach. " : ""}${c.did("points") ? "There’s a photograph of a cap. " : ""}There’s a judge, a long table and a chair with your name on it, and the whole thing’s on television. They’ve given you a glass of water. Everybody’s waiting to see if your hand shakes.`,
    answers: [
      [
        "Tell them everything",
        { dirt: -70, pull: -25, shine: 12, cash: -250000, mood: 2 },
        "It took two days. You’d forgotten some of it, and heard it for the first time, like everybody else. You paid what they said. You slept.",
      ],
      [
        "Say “I don’t recall”",
        { dirt: -35, pull: -10, mood: -6 },
        "You didn’t recall a hundred and sixty-one times. Somebody’s set it to music.",
        [
          45,
          { dirt: -60, pull: -30, charge: ["corruption", 60] },
          "They had it on tape. On the tape you recalled it very well. They played it twice.",
        ],
      ],
      [
        "Let Lucian Tollemache take the blame",
        { dirt: -45, leaves: "tollemache", mood: -8, deed: "blamed" },
        (c) =>
          c.r.posts.tollemache
            ? "He took it. He hadn’t been given a choice. He looked at you across the room, and buttoned his jacket, and stood up."
            : "He hadn’t worked for you for years. It turned out that he’d kept everything. It went badly, and then it went away.",
      ],
    ],
  },
  leak: {
    title: "Forty million pages",
    due: true,
    again: true,
    fell: "either",
    text: "Somebody has walked out of a small bank on a warm island with everything. It’s all in the papers, in alphabetical order. You’re on the same page as a dictator and a man who invented a mop.",
    answers: [
      [
        "Bring it home and pay the bill",
        { cash: -140000, dirt: -10, shine: 5, undo: "shore" },
        "It was in the news for a week. Then the mop man fell off something, and it was about him.",
      ],
      [
        "Say that it’s perfectly legal",
        { dirt: 16, shine: 6, then: [["gate", 1]] },
        "It was. That was what made people so angry.",
      ],
      [
        "Say that somebody else was in charge of it",
        { dirt: 9, tollemache: -30 },
        "You said it on the steps, in the rain. Lucian Tollemache was holding the umbrella.",
      ],
    ],
  },
  plaque: {
    title: "The wrong building",
    due: true,
    text: (c) =>
      `Your foundation was meant to ${missions[c.r.fund?.mission ?? "reading"]}. It has a director called Clarice, and she’s very sorry. Your name’s gone up in brass letters four feet high. It’s on the abattoir. The builders had two jobs on.`,
    answers: [
      [
        "Leave it up",
        { mood: 9, shine: 8, good: 4 },
        "It’s been the making of the abattoir. Children think that it’s your house.",
      ],
      [
        "Have it moved",
        { cash: -22000, good: 2 },
        "They dropped the first letter getting it down. You’re now somebody else, on the right building.",
      ],
      [
        "Take your name off everything",
        { shine: -10, good: 12, dirt: -6 },
        "Clarice went quiet on the phone. “Nobody’s ever asked for that,” she said. She had to look up how you do it.",
      ],
    ],
  },
  clarice: {
    title: "Clarice has the figures",
    due: true,
    when: (c) => !!c.r.fund,
    text: (c) =>
      `Clarice has flown in with a chart. Eight years, and a great deal of money. ${{ reading: "Nine hundred people can read. One of them has read your accounts.", teeth: "The teeth are good. The children keep asking who the poster of you is.", bridges: "There are eleven bridges. Two of them meet the other side.", bees: "The bee’s doing well. It’s doing so well that it’s eating the other bees.", you: "The example of your life has been taught in forty schools. In thirty-eight it comes under History, and in two it’s under Warnings." }[c.r.fund!.mission]} And sixty cents of every dollar goes on the gala.`,
    answers: [
      [
        "Cancel the gala",
        { good: 22, shine: -6, mood: 4 },
        "You had some letters about it. They were on very good paper. None of them mentioned the work.",
      ],
      [
        "Put Clarice in charge, and stay away",
        { good: 26, pull: -5 },
        "She asked for it in writing. She changed the locks, and then everything else. It’s been marvellous. You hear about it on the radio.",
      ],
      [
        "Have a bigger gala",
        { cash: -90000, shine: 14, dirt: 8, good: -6 },
        "There was an ice sculpture of a person in need. It had gone by the speeches.",
      ],
    ],
  },
  legacy: {
    title: "What it did without you",
    due: true,
    fell: "either",
    text: (c) =>
      c.r.fund && c.r.fund.good >= 45
        ? `A young man’s holding a door for you. He sees your name on a form, and stops. “Like the foundation?” It was set up to ${missions[c.r.fund.mission]}. It’s in nine countries. He works there. He’d always thought that you were a place.`
        : "The foundation is having an anniversary, and there’s a cake. It has fourteen staff, and they organise the anniversary. You ask what else they do. Somebody goes to find out.",
    answers: [
      [
        "Say that you’re no relation",
        { mood: 10 },
        "“Shame,” he said. “We’d have given you a tour.” You asked for one anyway. You paid for the ticket.",
      ],
      [
        "Ask for your money back",
        { mood: 5, shine: -2 },
        "Everybody laughed, for quite a long time. You laughed as well. You’d half meant it.",
      ],
    ],
  },
  queue: {
    title: "Dunmarrow",
    due: true,
    when: (c) => !!c.r.town,
    text: "You bought a glassworks and it turns out that it came with a town. There are four thousand people in Dunmarrow and three thousand of them turned out to look at you. Somebody had ironed a flag. A man took off his cap and told you that his roof leaks. He waited. It dawned on you that it was your roof.",
    answers: [
      [
        "Go and look at the roof",
        { energy: -10, town: 18, mood: 4 },
        "You went up a ladder in your good shoes. By dark there was a list. You’ve a drawer for it now, and then a cupboard.",
      ],
      [
        "Make a speech",
        { town: -6, shine: 6 },
        "You said “family” five times. They clapped in all the right places. The previous owner had used the same speech.",
      ],
      [
        "Ask how long it’s been like this",
        { town: 8, dirt: -3 },
        "“Since your lot,” said the man. You told him that you’d only just got here. He nodded. They always had.",
      ],
    ],
  },
  kiln: {
    title: "The number two kiln",
    due: true,
    when: (c) => !!c.r.town,
    text: "The number two kiln has cracked, and it’s the only one that makes money. You can mend it, or you can make the glass abroad for a third of the price. The whole town knows about the crack. They knew before you did. The pub’s gone quiet, and it’s eleven miles from you, and you can hear it.",
    answers: [
      [
        "Mend it",
        { cash: -240000, town: 26, mood: 7, then: [["parade", 12]] },
        "They lit it at midnight. Everybody came. An old woman gave you a marble, still warm. She said she’d been keeping it to throw at you.",
      ],
      [
        "Close Dunmarrow",
        {
          cash: 380000,
          closeTown: true,
          dirt: 26,
          mood: -10,
          deed: "closed",
          then: [
            ["gate", 1],
            ["empty", 14],
          ],
        },
        "You did it by letter. It was a good letter. They burned it in the square, one copy each, and it was the last warm night that they had.",
      ],
      [
        "Give the works to the people who work there",
        {
          closeTown: true,
          town: 0,
          mood: 8,
          shine: 8,
          dirt: -10,
          deed: "freed",
          then: [["parade", 12]],
        },
        "They thought that it was a trick. They had it read by a lawyer, and then by a different lawyer. Then somebody rang the shift bell, and wouldn’t stop.",
      ],
    ],
  },
  parade: {
    title: "Your day",
    due: true,
    fell: "either",
    text: (c) =>
      `Dunmarrow has a holiday, and it’s you. It’s the second Saturday in May. There’s a band, a sheep race, and a child who’s dressed as you, with a cushion up the jumper. ${c.r.fell ? "They know that you’ve lost it all. They’ve put you up at the pub. Nobody will take your money, and nobody’s said why." : "They’d like you to judge the marrows."}`,
    answers: [
      [
        "Judge the marrows",
        { mood: 13, shine: 3 },
        "You gave first prize to a very small one. There was nearly a riot. You’re banned from the marrows, and booked for next year.",
      ],
      [
        "Ask the child how you walk",
        { mood: 11 },
        "The child showed you. You hadn’t known. Everybody else plainly had.",
      ],
    ],
  },
  empty: {
    title: "The museum of glass",
    due: true,
    fell: "either",
    text: "You’re driving somewhere else, and there’s a detour. It takes you through Dunmarrow. There’s nobody about. The works is a museum of itself, open on Fridays. In the window is your letter. It’s been framed, and somebody’s underlined the word “regrettably”.",
    answers: [
      [
        "Go in",
        { mood: -8, energy: -5 },
        "The woman on the desk charged you four dollars. She gave you the tour. She’d been on the number two kiln. She knew who you were from the car park onwards, and she didn’t leave anything out.",
      ],
      [
        "Drive on",
        { mood: -5 },
        "There’s one road through, and it’s got a great many traffic lights. Somebody’s kept them all working.",
      ],
      [
        "Leave a cheque in the box by the door",
        { cash: -100000, mood: 1 },
        "It came back. It had a sticker on it. “Admission only.”",
      ],
    ],
  },
  hospital: {
    title: "They’d like to name something after you",
    when: (c) => c.r.shine >= 45,
    text: "It’s a great honour. There are three things left. There’s a roundabout, a kind of rash and a wing of the prison.",
    answers: [
      [
        "The roundabout",
        { shine: 6, mood: 5 },
        "People say your name with real feeling, every weekday, at about ten to nine.",
      ],
      [
        "The rash",
        { shine: 10, mood: 6 },
        "It’s mild and it goes off on its own. The doctor who named it says that he’d met you once.",
      ],
      [
        "The prison wing",
        { cash: -50000, shine: 5, dirt: -4 },
        "You paid for a library in it. The first book out was about you. It’s been out ever since.",
      ],
    ],
  },
  manager: {
    title: "Somebody at work has looked you up",
    when: (c) =>
      c.s.pay > 0 && c.s.age < retirementAge && !c.s.dropout && !serving(c.s),
    text: "You still go in. You’ve never quite worked out why. Today your manager had your review in one hand and a magazine in the other. You’re in the magazine. “It says here,” said your manager, “that you could buy us.”",
    answers: [
      [
        "Say that you like the biscuits",
        { mood: 7 },
        "You got “meets expectations”. The biscuits have been better ever since. Everybody’s very careful what they say near the printer.",
      ],
      [
        "Ask how much",
        { mood: 4, shine: 5, dirt: 2 },
        "It was a joke. A man came down from the top floor within the hour with a folder. You were still holding a stapler.",
      ],
      [
        "Do somebody else’s late shift",
        { energy: -10, mood: 4, friend: 3 },
        "She’d a child to fetch. She said that you were a lifesaver. She said that you, of all people, must know what it’s like.",
      ],
    ],
  },

  // The sort of rich person you turned into.
  dark: {
    title: "The one lamp",
    when: (c) => c.r.way === "hoarder",
    text: "You sit in one room now, with the one lamp. You wash the foil. Last night you found yourself on the stairs with a torch, counting. You’d got to a very big number, and lost your place, and felt nothing but tired.",
    answers: [
      [
        "Start again from one",
        { mood: -8, deed: "counted" },
        "It was all there. You counted it a third time to be sure. It was light by then, so you’d saved on the lamp.",
      ],
      [
        "Turn on every light in the place",
        { cash: -600, mood: 11 },
        "A neighbour came to see if there’d been a fire. You asked them in. They’d lived there nineteen years.",
      ],
      [
        "Throw out the foil",
        { mood: 4, energy: -5 },
        "You got as far as the bin. It’s good foil. You kept one piece.",
      ],
    ],
  },
  coins: {
    title: "A dollar twenty",
    when: (c) => c.r.way === "hoarder",
    text: "You’ve had the same argument with a café for a month over a dollar twenty. You’ve written to them. You’ve been in. There’s a girl behind the counter who’s about nineteen, and she’s just put a dollar twenty of her own on the counter, and pushed it across.",
    answers: [
      [
        "Take it. It’s the principle",
        { cash: 1, mood: -6, dirt: 4 },
        "You counted it. In the street you couldn’t remember what the principle was. It was a dollar short.",
      ],
      [
        "Push it back",
        { mood: 6, cash: -2000 },
        "You left her two thousand under the saucer and ran. You were sixty yards up the road before she caught you. She’d thought that you’d forgotten it.",
      ],
    ],
  },
  fountain: {
    title: "The fountain does colours",
    when: (c) => c.r.way === "showoff",
    text: "There are six hundred people at your party. There’s a tiger, on hire. The fountain does colours. At about eleven you go to find somebody to tell about it. You go all the way round the lawn, twice. It’s very hard to find anybody that you know.",
    answers: [
      [
        "Get up on the fountain and shout",
        { shine: 12, mood: 3, cash: -8000 },
        "They cheered. They’d have cheered the tiger. You were blue at the time, and then you were green.",
      ],
      [
        "Sit with the man who’s minding the tiger",
        { mood: 11 },
        "She’s called Doreen. She’s nineteen, and she’s got one tooth. You shared his chips, and he let you hold the rope, and you didn’t go back.",
      ],
    ],
  },
  copies: {
    title: "Somebody’s got the same one",
    when: (c) => c.r.way === "showoff",
    text: "You’ve bought a watch that takes nine years to make. They only make two a year. At dinner, the person opposite reaches for the salt.",
    answers: [
      [
        "Put yours in the soup",
        { cash: -70000, shine: 14, grudge: 6 },
        "It went on ticking. You could hear it all through the main course. Everybody was too impressed to eat.",
      ],
      [
        "Ask them what the time is",
        { mood: 7 },
        "Neither of you knew. Neither of you had ever been shown how to set it.",
      ],
    ],
  },
  yolanda: {
    title: "Yolanda’s last exam",
    due: true,
    fell: "either",
    text: "You paid for a girl called Yolanda to go and learn something. You’d never met. She’d asked for thirty dollars and a map. She’s written to say that she’s finished, and that she’s changed her mind. She doesn’t want to be a surgeon. She wants to make puppets. She’d like you to hear it from her.",
    answers: [
      [
        "Tell her that it was never your money",
        { mood: 9, deed: "yolanda", then: [["yolanda2", 16]] },
        "She sent you a puppet. It’s you. It’s got your eyebrows. You’d never sent a photograph.",
      ],
      [
        "Tell her to finish being a surgeon first",
        { mood: -2, deed: "yolanda", then: [["yolanda2", 16]] },
        "She did as you’d said. She put a postcard in with the certificate. It had a stage on it, and nobody on the stage.",
      ],
      [
        "Ask for the money back",
        { cash: 20000, mood: -8, dirt: 4 },
        "It came every month for four years, in small notes. They smelled of glue.",
      ],
    ],
  },
  yolanda2: {
    title: "A small theatre",
    due: true,
    fell: "either",
    text: (c) =>
      `You’ve been sent one ticket, for the front row. ${c.gave("yolanda") === 0 ? "It’s a puppet theatre, and it’s full, and there are children on the stairs." : "She’s a surgeon. It’s her retirement. She’s made every puppet herself, at night, over sixteen years, and tonight’s the first night."} It’s about a very rich person who’s given away everything but a hat. ${c.r.fell || c.r.end ? "It’s closer than she can have known." : "You start to sweat a little."}`,
    answers: [
      [
        "Stay to the end",
        { mood: 15 },
        "In the last scene the hat’s given away too. Then the puppet stands there, with nothing on its head, and laughs. The whole room went quiet. Yolanda came out from behind and pointed at you. You didn’t know where to put your hands.",
      ],
      [
        "Slip out before the lights come up",
        { mood: 5 },
        "You were at the bus stop when a child ran up. “You forgot this,” she said. It was a very small hat.",
      ],
    ],
  },
  parcels: {
    title: "The bell",
    when: (c) => c.r.way === "recluse",
    text: "You had the bell taken off years ago. Today somebody’s knocking. They knock for a long time. It isn’t the knock of somebody who’s selling anything. It stops. Then very quietly, down by the letter box, a voice says, “I don’t need anything. I just wondered if you were all right.”",
    answers: [
      [
        "Open the door",
        { mood: 12, friend: 8, shine: 1 },
        (c) =>
          `It was ${c.friend}. You’d forgotten how to stand when somebody’s in the room. ${c.friend} didn’t say anything about the smell. You had tea in the hall, on the floor, because that was as far as you’d got.`,
      ],
      [
        "Hold your breath",
        { mood: -9 },
        "They waited eleven minutes. You counted. When you looked, there was a pie on the step. You ate it standing up, in the dark. It was the best thing that you’d eaten in a year.",
      ],
      [
        "Push a note under the door",
        { mood: 4 },
        "It said, “Yes. Are you?” It took a while. A biro came back under the door, and then the note. “Not very.” You kept that up until it got dark.",
      ],
    ],
  },
  sighting: {
    title: "A photograph of your hand",
    when: (c) => c.r.way === "recluse",
    text: "Somebody’s sold a photograph of your hand. It’s drawing a curtain. There’s been a whole programme about the hand. A doctor says that it’s eighty years old. A professor says that it’s a different hand.",
    answers: [
      [
        "Send in the other hand",
        { shine: 9, mood: 8 },
        "You posted them a photograph of the left one, waving. They did a second programme.",
      ],
      [
        "Wear gloves",
        { shine: -4, mood: -3 },
        "You wear them all the time now. You’ve started to wonder about the hand yourself.",
      ],
    ],
  },
  napkin: {
    title: "The little book",
    when: (c) => c.r.way === "fixer",
    text: "You’ve kept a small black book. It isn’t what people owe you. It’s what people would rather that you didn’t say. You left it in a taxi. The taxi’s just rung.",
    answers: [
      [
        "Buy it back, and buy the taxi",
        { cash: -65000, dirt: -4 },
        "“I haven’t looked,” said the driver. He’d a new coat on by the Friday. He calls you by your first name.",
      ],
      [
        "Tell him to burn it",
        { pull: -16, dirt: -22, mood: 8 },
        "He sent you a film of it. It took ages to catch. You felt lighter all day, and by evening, when you reached for the phone, you couldn’t think who’d pick up.",
      ],
      [
        "Say that it isn’t yours",
        { dirt: 18, then: [["inquiry", 3]] },
        "He handed it in. There’s a lost property office with a reading room now.",
      ],
    ],
  },
  favours: {
    title: "A small thing, for a friend",
    when: (c) => c.r.way === "fixer" && c.r.pull >= 20,
    text: "An old man has waited three hours to see you. He’s brought a cake. His granddaughter’s being sent out of the country on Thursday, over a form. He’s been told that you’re the person to ask. He keeps turning the cake round, so that the good side’s to you.",
    answers: [
      [
        "Make the call. Ask for nothing",
        { pull: -10, mood: 11, deed: "cake" },
        "It took four minutes. You’d had a bridge moved with less. She’s a vet now, and there’s a cake every August.",
      ],
      [
        "Make the call. Ask for something",
        { pull: 8, dirt: 12, mood: -4 },
        "He owned a small bit of land by the water. He’d never thought that it was worth anything. He signed, and thanked you, and forgot his hat.",
      ],
      [
        "Tell him that you don’t do that sort of thing",
        { mood: -7 },
        "He said that he understood. He left you the cake. It had her name on it.",
      ],
    ],
  },

  // What the rest of your life makes of it.
  oldhands: {
    title: "Somebody who knew you before",
    when: (c) => c.r.source === "crime" || c.r.source === "con",
    text: "He’s in the good chair when you come in. He’s got older, and he’s got a cough. You used to know him by another name. He’s been telling Hildegard Rooke, or whoever would listen, what a card you were. “I’m not asking for anything,” he says. “I’m just saying what a lovely home.”",
    answers: [
      [
        "Give him an allowance",
        { cash: -36000, dirt: -4, mood: -3 },
        "He sends a card on the first of the month, with a picture of a house on it. They’re all different houses. They’re all yours.",
      ],
      [
        "Give him a job on the gate",
        { mood: 7, dirt: 6 },
        "Nobody’s been robbed since. He knows what they look like. He’s got a cap, and he’s asked for a dog.",
      ],
      [
        "Tell him to say it, then",
        { mood: 5, dirt: 13, shine: 6 },
        "He said it, to a Sunday paper. Half the people that you dine with rang up. They wanted to know if you’d still do it.",
      ],
    ],
  },
  mothers: {
    title: "The bloodline",
    when: (c) => c.r.source === "family" && !!c.s.birthright,
    text: "There’s a portrait on the stairs of whoever started it. You’ve been looking into how. It wasn’t wool, as everybody always said. You’ve found the ledger. The first page has a list of ships on it, and then it has a list of people, and next to every person is a price.",
    answers: [
      [
        "Publish the ledger",
        { shine: 12, dirt: -12, mood: 5, energy: -10, deed: "ledger" },
        "Your relatives stopped speaking to you. Some other people wrote. They’d been looking for the names for a long time. One of them had your nose.",
      ],
      [
        "Pay, to people that you’ll have to find",
        { cash: -400000, mood: 7, dirt: -10, deed: "ledger" },
        "It’s taken three historians. There’s no right amount. You’d got a number in your head, and one of the great-granddaughters looked at it, and laughed, and took it.",
      ],
      [
        "Put it back",
        { mood: -11, dirt: 10 },
        "You put it back where it was. You’ve turned the portrait round. Everybody asks.",
      ],
    ],
  },
  tenants: {
    title: "Damp",
    when: (c) => c.r.source === "property" || c.r.source === "land",
    text: "A woman stops you in the street. She rents from somebody, who rents from somebody, who turns out to be you. She’s got a photograph of her ceiling. She’s been carrying it about for two years, in case.",
    answers: [
      [
        "Fix that, and then all the others",
        { cash: -110000, dirt: -14, mood: 5 },
        "There were sixty ceilings. She’s your eyes now. She sends you photographs. You’ve asked her if you can have a day off.",
      ],
      [
        "Fix that one",
        { cash: -4000, mood: 1 },
        "It was dry by the weekend. Her neighbour stopped you on the Monday.",
      ],
      [
        "Tell her who to write to",
        { dirt: 12, mood: -3 },
        "She said that she had. She had the replies in the same folder. They’d all been signed by you.",
      ],
    ],
  },
  badge: {
    title: "The people who made it",
    when: (c) => c.r.source === "firm",
    text: "One of your first crew is retiring. It’s thirty years on the late shift. They’ve asked you to hand over the clock. You work out, on the way up to the front, what you’ve made for every hour that she’s worked. It’s quite a short walk, and you have to do it in thousands.",
    answers: [
      [
        "Give her the number, as well as the clock",
        { cash: -180000, mood: 9, shine: 5, dirt: -8 },
        "You’d written it on the back of your speech. She read it. She sat down on the stage. Then the rest of the late shift stood up, and you saw how many of them there were.",
      ],
      [
        "Give her the clock",
        { mood: -5 },
        "She said that it was a lovely clock. She’d packed them. She knew what they cost.",
      ],
    ],
  },
  stranger: {
    title: "The seat next to yours",
    when: (c) => c.r.source === "luck" || c.r.source === "market",
    text: "There was somebody next to you, on the night that it happened. He’d been going to pick the same as you. He’s found out where you live. He isn’t angry. He just wants to know what it’s like.",
    answers: [
      [
        "Show him round",
        { mood: 6, energy: -5 },
        "He looked at everything. He tried a tap. “No,” he said at last. “I’d have been terrible at this.” He sends you a card on the date.",
      ],
      [
        "Give him some",
        { cash: -100000, mood: 4 },
        "He put it on a horse. He lost all of it. He rang you up, and he was so happy.",
      ],
      [
        "Say that you’d earned it",
        { mood: -5, dirt: 3 },
        "“How?” he said. It wasn’t rude. He’d got a pencil out.",
      ],
    ],
  },
  visiting: {
    title: "The car outside",
    fell: "either",
    when: (c) =>
      !!c.s.crime?.out &&
      c.s.age - c.s.crime.out <= 3 &&
      !!c.r.posts.casimir &&
      c.r.posts.casimir.trust >= 40,
    text: "You’d told nobody what day they were letting you out. Casimir was at the gate. He’d been there since the Tuesday, in case he’d got it wrong. He had your coat on the back seat, and he’d kept it warm with a hot-water bottle.",
    answers: [
      [
        "Sit in the front",
        { casimir: 20, mood: 10 },
        "Neither of you said anything until the bridge. “You’ve got thin,” said Casimir. Then you both had to stop for a bit.",
      ],
      [
        "Ask to go round the lake first",
        { mood: 8, casimir: 8 },
        "He went round it three times, at walking pace. You had the window down. He’d put in some bread, for the ducks.",
      ],
    ],
  },
  chiefs: {
    title: "A conflict of interest",
    when: (c) => serving(c.s),
    text: "You’re about to vote on a thing that you own. Somebody’s asked, politely, if you’d declared it. You’d meant to. There’s a form, and it asks you to list your interests, and it gives you two lines.",
    answers: [
      [
        "Staple on another forty pages",
        { dirt: -12, shine: 5, mood: 3 },
        "It’s the longest one that they’ve ever had. It’s on the shelf in the library. Somebody’s reviewed it.",
      ],
      [
        "Put “reading, walking”",
        { dirt: 16, pull: 5 },
        "It went through. A clerk held it up to the light. She photocopied it before she filed it.",
      ],
      [
        "Don’t vote",
        { pull: -6, dirt: -4 },
        "It was lost by one. You had to work out whether you were pleased.",
      ],
    ],
  },

  // Coming down.
  fell1: {
    title: "The card machine",
    due: true,
    fell: true,
    text: "The waiter’s very good about it. He says that it’s the machine. He tries it again, and then he says it’s the other machine. You both look at the card. Everybody at your table has started to look at the ceiling.",
    answers: [
      [
        "Say it. The money’s gone",
        { shine: -10, mood: 6, friend: 10, deed: "said it" },
        (c) =>
          `You’d thought that somebody would gasp. There was a pause, and three people remembered a babysitter. ${c.friend} paid, in coins, and looked happier than you’d seen in years.`,
      ],
      [
        "Go to the car for your other wallet",
        { mood: -8, shine: 2 },
        "You sat in the car. You’ve no other wallet. After a while the valet asked if you’d be wanting the space.",
      ],
      [
        "Offer him your watch",
        { mood: 3, cash: 400 },
        "He knew somebody. He gave you change. It was the nicest anybody had been to you since the spring.",
      ],
    ],
  },
  openday: {
    title: "Viewing by appointment",
    due: true,
    fell: true,
    text: (c) =>
      `${c.did("forced:house") ? "Quillon Park is for sale again." : "Somebody else has your old address now, and it’s on the market."} You’ve booked a viewing under another name. The young man shows you round. He tells you all about the previous owner. You’re apparently a cautionary tale. He gets your middle name wrong.`,
    answers: [
      [
        "Ask what became of them",
        { mood: 7 },
        "“Oh, dead, I think,” he said. You asked him if there’d been a big turn-out. He said that he’d heard not.",
      ],
      [
        "Show him where the light switch is",
        { mood: 5 },
        "He’d been feeling for it all along the wall. He looked at your hand, and he looked at you. He held the door for you all the way back to the road.",
      ],
      [
        "Take back a doorknob",
        { mood: 9 },
        "It’s on your door now. It’s far too good for the door. You feel like somebody every time that you go to the toilet.",
      ],
    ],
  },
  scones: {
    title: "The people who still ring",
    fell: true,
    text: (c) =>
      `You used to get two hundred cards at Christmas. This year you got five. One was from the bank. You’ve stood them along the shelf. There’s ${c.friend}, there’s Ferdinand, with an invoice, and there’s one with no name in it that just says, “Well?” You know the writing. It’s Hespera Strake.`,
    answers: [
      [
        "Write back to all five",
        { mood: 8, friend: 8, grudge: -10 },
        "You told the bank about your knee. Somebody there wrote back.",
      ],
      [
        "Write back to Strake. “Well what?”",
        { mood: 7, grudge: -14 },
        "She sent a hamper. It had one tin in it, and it was your brand, from before. She must have had somebody find out.",
      ],
      [
        "Turn them to face the wall",
        { mood: -6 },
        "You turned them back on the sixth of January, when it was time to put them away.",
      ],
    ],
  },
  rescue: {
    title: "An envelope with no name on it",
    due: true,
    fell: "either",
    text: (c) =>
      `It’s got sixty thousand dollars in it, and a note, typed. “You’re not to look for me.” ${c.did("rescuer:rooke") ? "It’s been folded into three, exactly, with the edges pressed. You’ve seen ten thousand napkins folded like that." : c.did("rescuer:casimir") ? "It smells very slightly of car." : c.did("rescuer:tollemache") ? "There’s a schedule attached. It shows what was owed to you, with interest, from the year that he’d started." : "There’s a tiny felt hat in the corner of the envelope."}`,
    answers: [
      [
        "Do as you’re told",
        { cash: 60000, mood: 12, deed: "rescued" },
        "You never looked. You wrote “thank you” on a postcard, and put it in the window, facing out. It was a week before somebody took a long time over parking.",
      ],
      [
        "Go and find them",
        { cash: 60000, mood: 9, energy: -10, deed: "rescued" },
        "You knew the door. You’d paid for the door. Neither of you said a word about it. You were given a sandwich, and there was a cushion on the good chair, and it had been put there for you.",
      ],
      [
        "Send it back",
        { mood: -3, deed: "rescued" },
        "It came back again the next day, with fifty cents added, for the stamp.",
      ],
    ],
  },
  cutoff: {
    title: "They’ll pass on a message",
    due: true,
    fell: true,
    text: "You rang somebody you’d paid for years. You’d paid for the house that they answered it in. “I’m afraid they’re in a meeting,” said the voice. It was their voice. They’d put on a slightly deeper one.",
    answers: [
      [
        "Leave a message. “It’s nothing”",
        { mood: -8 },
        "“I’ll make sure they get it,” the voice said. Neither of you hung up for a bit.",
      ],
      [
        "Say, “I know it’s you”",
        { mood: -2 },
        "There was a long breath. “You never once asked me to sit down,” they said. “Eleven years.” You’d honestly never noticed.",
      ],
      [
        "Ask them if they’re keeping well",
        { mood: 5, dirt: -4 },
        "It took them by surprise. They were, as it happened. They talked for forty minutes. At the end they remembered the meeting.",
      ],
    ],
  },
  back: {
    title: "The same table",
    due: true,
    text: "You’ve got it back. You weren’t expecting to. The bank has asked you to lunch, and it’s the same man, and the same fish. He laughs before you’ve finished. He says that he’d never doubted it. Last year he crossed the road.",
    answers: [
      [
        "Ask him what was so interesting over there",
        { mood: 10, pull: 3 },
        "“A window,” he said. It was a dentist’s. You sent him to it, for his birthday, for a year.",
      ],
      [
        "Tip the waiter more than the lunch",
        { cash: -2000, mood: 8, shine: 3 },
        "It was the one who’d said it was the machine. He said that it had been the machine.",
      ],
    ],
  },

  // Years after you stopped.
  gave3: {
    title: "What’s left",
    due: true,
    fell: "either",
    text: "You’ve lived for three years on what you kept. You know what an onion costs. You’ve a favourite bench. A man in a good suit sits down next to you and asks, very quietly, how you did it. He’s got the car waiting, and he looks as if he hasn’t slept since he was thirty.",
    answers: [
      [
        "Tell him that it was easy once you’d started",
        { mood: 10 },
        "He asked if he’d miss it. You said, “Every time it rains, for about a minute.” He sat there until it got dark. The car went home without him.",
      ],
      [
        "Tell him to keep some back for a decent mattress",
        { mood: 9 },
        "He wrote it down. He thanked you. You heard about him on the news in the spring. He’d kept back the mattress.",
      ],
    ],
  },
  gave20: {
    title: "A woman with a clipboard",
    due: true,
    fell: "either",
    text: "She’s writing a book about people who gave it all away. There’ve been nine. Six of them went mad, she says, and two of them want it back. She clicks her pen. She’s been looking forward to you.",
    answers: [
      [
        "Say that you’re just the one who was happy",
        { mood: 14 },
        "She waited for the rest. There wasn’t any. You made her an omelette. You’re half a page. It’s the only bit of the book that people read out to each other.",
      ],
      [
        "Tell her what you’d do differently",
        { mood: 6 },
        "“Sooner,” you said. She looked up. You said that you’d also have kept the good knife.",
      ],
    ],
  },
  museum3: {
    title: "Exhibit",
    due: true,
    fell: "either",
    text: "From the gatehouse you can see the coaches come in. They’ve roped off your chair. There’s a sign on it, with your dates, and they’ve left the second one blank. A guide tells forty people that you never sat in it. You always sat in it.",
    answers: [
      [
        "Go up there and sit in it",
        { mood: 11 },
        "An alarm went off. You were asked to leave by a boy with a badge. You told him who you were, and he looked at the sign, and he looked at you. “You’re meant to be taller,” he said.",
      ],
      [
        "Buy a ticket and take the tour",
        { cash: -14, mood: 9 },
        "You learned a great deal. You’d no idea that you’d been so interested in clocks.",
      ],
    ],
  },
  museum20: {
    title: "Free on Thursdays",
    due: true,
    fell: "either",
    text: "It’s been twenty years. The lake’s got a school swimming in it. There’s a wedding in the ballroom, two old men are asleep in your library, and somebody’s let a dog in. You were in that house for years, and you never heard it make this noise.",
    answers: [
      [
        "Swim",
        { mood: 16 },
        "It was freezing. You’d owned that lake, and you’d never once been in. A child with goggles asked you if you were allowed. You said that it was Thursday.",
      ],
      [
        "Sit with the old men",
        { mood: 12 },
        "One woke up. “You’re new,” he said, and moved his newspaper.",
      ],
    ],
  },
  heir3: {
    title: "Changes",
    due: true,
    fell: "either",
    text: (c) =>
      `${did(c.r, "heir")?.name ?? "Your child"} has had it for three years. You were told not to come in on Fridays, and then not to come in. ${c.did("decent") || !c.did("ruined") ? "The staff smile now, when they think that nobody’s looking. The one thing they’ve kept of yours is the coat hook." : "There’s a slide in the hall. It goes into a bar. Half the pictures have gone, and nobody will say where."}`,
    answers: [
      [
        "Say that it looks well",
        { mood: 7, kid: 12 },
        (c) =>
          `${did(c.r, "heir")?.name ?? "Your child"} had been waiting to hear it. You could tell by the breath that came out. You went home, and you wrote down everything that was wrong, and put it on the fire.`,
      ],
      [
        "Straighten a picture",
        { mood: -4, kid: -12 },
        "It was only a little crooked. You saw the shoulders go up. You’ve known those shoulders since they were four inches wide.",
      ],
    ],
  },
  heir20: {
    title: "The third one",
    due: true,
    fell: "either",
    text: (c) =>
      `${did(c.r, "heir")?.name ?? "Your child"} wants to know how you knew. “When to give it to me. How did you know I was ready?” There’s somebody young in the next room, who can’t wait, and who isn’t.`,
    answers: [
      [
        "Tell the truth. You weren’t ready",
        { mood: 11, kid: 14 },
        "There was a silence, and then a sort of shout, and then you were both laughing too much to breathe. The young one put a head round the door to see what was wrong.",
      ],
      [
        "Say that you just knew",
        { mood: 4, kid: 3 },
        "It’s what your own parent would have said. It’s been handed down.",
      ],
    ],
  },
  sealed3: {
    title: "The Thursday boat",
    due: true,
    fell: "either",
    text: "You go out to Skerry Nought for longer and longer. Ninian does the talking for both of you, which is about nine words a day. The Thursday boat has brought a letter. It’s been to four other places first. It’s from somebody who wants to know what you want done about your name. People have been using it.",
    answers: [
      [
        "Tell them that they can have it",
        { mood: 8 },
        "It’s on a perfume, and a horse. Ninian’s started calling you “you”. It’s plenty.",
      ],
      [
        "Go home for a week and be seen",
        { energy: -10, mood: 5, friend: 10 },
        (c) =>
          `You walked down your old street. Nobody stopped. Then ${c.friend} did. ${c.friend} walked round you once, as if you’d been delivered. “You’ve got a beard,” said ${c.friend}. You hadn’t. It was salt.`,
      ],
    ],
  },
  sealed20: {
    title: "A light on the rock",
    due: true,
    fell: "either",
    text: "There’s a story that they tell on the mainland. They tell it to children. There’s somebody very old and very rich out on the rock, and if you row round it three times in the dark, they’ll come out and tell you what you’re worth. Tonight there’s a small boat, and a torch, and some whispering. They’re on their second time round.",
    answers: [
      [
        "Come out and tell them",
        { mood: 15 },
        "You stood on the jetty in a blanket. “A great deal,” you said. There was a scream, and then a lot of rowing. Halfway across, one of them shouted back, “Thank you!”",
      ],
      [
        "Put out the lamp",
        { mood: 6 },
        "They’ve got a much better story now.",
      ],
    ],
  },
  sold3: {
    title: "Ordinary",
    due: true,
    fell: "either",
    text: "You’ve been ordinary for three years. You’re getting quite good at it. You’ve got a bus pass and a bad back. In the queue today, somebody said that you looked just like that person, you know, the one with the island. “I get that a lot,” you said. You’d never had it before.",
    answers: [
      [
        "Ask what they’d heard",
        { mood: 7 },
        "Most of it was wrong. The bits that were right were worse. “Anyway,” they said, “poor thing,” and let you go in front.",
      ],
      [
        "Say that you’re much better-looking",
        { mood: 8 },
        "They agreed with you. They agreed rather quickly.",
      ],
    ],
  },
  sold20: {
    title: "Found in a coat",
    due: true,
    fell: "either",
    text: "It’s in the lining of an old coat. It’s a key, and it’s got a label on it, in very good handwriting. “Boat house (second).” You sit on the bed. You remember the first boat house. You’ve no memory at all of there being two.",
    answers: [
      [
        "Hang it up by the door",
        { mood: 9 },
        "People ask what it’s for. “The second boat house,” you say, and you put the kettle on, and it’s the best joke that you own.",
      ],
      [
        "Post it back",
        { mood: 7 },
        "You got a letter. They’d been climbing in through the window for twenty years.",
      ],
    ],
  },
};
// What a scene can see.
export function context(s: Life): C {
  const r = s.rich!;
  const kids = brood(s).filter((c) => isOwn(c) && c.age >= 0);
  return {
    s,
    r,
    friend: s.people.friend.name,
    peer: s.people.peer.name,
    kid: grownKids(s)[0],
    young: kids.find((c) => c.age >= 4 && c.age < 18),
    gave: (key) => r.seen.filter((d) => d.key === key).at(-1)?.answer,
    did: (key) => !!did(r, key),
  };
}
export const say = (line: Line, c: C) =>
  typeof line === "string" ? line : line(c);
