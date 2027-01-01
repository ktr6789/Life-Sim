import type { Life } from "../life";
import { companion } from "../pets";
import { brood, isOwn, shift } from "../raising/state";
import { clamp } from "../relationships/shared";
import { roll } from "../storyMix";
import { active, move, partner, stop, type Muse } from "./state";

// What an answer changes. Money, energy and odds are written on the button by events.ts.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  ears?: number;
  name?: number;
  word?: number;
  fit?: number;
  // How close you are to your partner, if you have one, and your friend’s trust.
  love?: number;
  friend?: number;
  do?: () => void;
};
export type Answer = Fx & {
  label: string;
  line: string;
  // The chance it works, and what happens when it doesn’t.
  odds?: number;
  // You can agree to pay it even if that leaves you in debt.
  owe?: true;
  lose?: Fx & { line: string };
};
export type Scene = {
  // The share of lives that could ever see it. Follow-ups always arrive.
  odds?: number;
  // Can’t wait for a free year.
  soon?: true;
  // Makes no sense once your hearing has gone.
  hears?: true;
  // Still happens after you’ve left music for good.
  late?: true;
  after?: { key: string; years: number; answers?: number[]; won?: boolean };
  when?: (s: Life, q: Muse) => boolean;
  scene: (
    s: Life,
    q: Muse,
  ) => { title: string; text: string; answers: Answer[] };
};
const songs = (s: Life) => s.music!.catalogue;
const first = (s: Life) => `“${songs(s)[0].title}”`;
const deed = (q: Muse, key: string) => q.deeds.find((d) => d.key === key);
// The single a story was about, however many you’ve made since.
function songAt(s: Life, age: number) {
  const song =
    songs(s)
      .filter((r) => r.age <= age)
      .at(-1) ?? songs(s)[0];
  return `“${song.title}”`;
}
const then = (s: Life, q: Muse, key: string) =>
  songAt(s, deed(q, key)?.age ?? s.age);
// The night with the snow, if it went wrong.
const hurt = (q: Muse) => deed(q, "ice")?.won === false;
const masters = (s: Life) => songs(s).filter((r) => r.label);
const child = (s: Life) =>
  brood(s).find(
    (c) =>
      isOwn(c) && c.age >= 10 && c.age <= 16 && !c.kid.place && !c.kid.gone,
  );

const artist: Record<string, Scene> = {
  tape: {
    odds: 0.95,
    when: (s) => active(s) && songs(s).length >= 2,
    scene: () => ({
      title: "One good ear",
      text: "Jessamy Hargreave records everything to tape in an old fishmonger’s. She’s deaf in one ear and losing the other. Before it goes she’d like to make one honest record, and she thinks it might be yours. It would take a year, and nobody would buy it.",
      answers: [
        {
          label: "Make it with her",
          line: "You made the record with Jessamy Hargreave. She had you sing one line forty times and kept the first. It sold four hundred copies, nine of them to her. It smells very slightly of haddock.",
          cash: -3000,
          energy: 15,
          word: 12,
          mood: 6,
        },
        {
          label: "Tell her you need something that sells",
          line: "Jessamy Hargreave said she understood, and turned her good ear away.",
          name: 4,
          word: -4,
        },
      ],
    }),
  },
  hands: {
    after: { key: "tape", years: 8, answers: [0] },
    scene: () => ({
      title: "The other ear",
      text: "Jessamy Hargreave’s other ear has gone. She’s asked you round. She’s got your record on, very loud, and both palms flat on the speaker. “Tell me if it’s the middle one,” she says. “I like the middle one.”",
      answers: [
        {
          label: "Play it for her, with her hands on the piano",
          line: "You played it with Jessamy’s hands on the lid of the piano. She smiled a fraction before every chorus. At the end she told you the third note was flat, and it was.",
          energy: 5,
          mood: 10,
          word: 5,
        },
        {
          label: "Write down what it sounds like",
          line: "You wrote it down for her: rain on a caravan, then somebody coming home. Jessamy Hargreave read it twice. “You’ve left out the haddock,” she said.",
          mood: 8,
        },
      ],
    }),
  },
  skip: {
    hears: true,
    after: { key: "tape", years: 25, answers: [0] },
    // Most good records stay in the skip.
    when: (s) => roll(s.seed, "muse:found") < 0.4,
    scene: (s) => ({
      title: "Four hundred copies",
      text: `Somebody of nineteen has found the record you made with Jessamy Hargreave. It was in a skip. It’s in every café now. People are crying to it on trains. At ${s.age}, you’ve been discovered.`,
      answers: [
        {
          label: "Play it once, all the way through",
          line: "You played it through once, in the old fishmonger’s, to four hundred people. You left a chair at the front with nobody on it, by the speaker.",
          energy: 15,
          cash: 20000,
          name: 35,
          mood: 20,
        },
        {
          label: "Let it get on without you",
          line: "You didn’t answer the phone. You sat in a café where nobody knew you and it came on, and a man at the next table stopped stirring his tea.",
          cash: 9000,
          name: 12,
          mood: 16,
        },
      ],
    }),
  },
  thanks: {
    hears: true,
    after: { key: "tape", years: 12, answers: [1] },
    scene: () => ({
      title: "For being busy",
      text: "Jessamy Hargreave made her honest record with somebody else. It’s on every list of the best ones. She’s sent you a copy. On the back, under the strings and the sandwiches, it thanks you “for being busy”.",
      answers: [
        {
          label: "Write and say it’s beautiful",
          line: "You wrote that it was beautiful and that you’d been a fool. Her assistant wrote back. Jessamy couldn’t hear it any more, but she’d liked your letter, and had it read to her hands.",
          mood: 2,
          word: 5,
        },
        {
          label: "Play it once and put it away",
          line: "You played it once. You knew where you’d have breathed.",
          mood: -7,
        },
      ],
    }),
  },
  roux: {
    odds: 0.85,
    when: (s, q) => active(s) && masters(s).length >= 1 && q.name >= 15,
    scene: () => ({
      title: "Like a family",
      text: "Lucan Roux runs Pocket Sky and has said the word ‘family’ eleven times. He’ll pay you to be looked after. He’ll pick your clothes, your haircut and who you’re seen having lunch with. He’s already ordered for you.",
      answers: [
        {
          label: "Be looked after",
          line: "You signed. By Friday you had a new haircut, three new friends and a fringe with its own insurance. Your mother’s neighbour asked if you were the one from the yoghurt.",
          cash: 18000,
          name: 16,
          word: -6,
        },
        {
          label: "Order your own lunch",
          line: "You ordered your own lunch. Lucan Roux said he respected that, and asked for the bill to be split.",
          word: 7,
        },
      ],
    }),
  },
  cardboard: {
    after: { key: "roux", years: 5, answers: [0] },
    when: active,
    scene: (s) => {
      const p = partner(s);
      return {
        title: "Your own face",
        text:
          "There’s a cardboard you in the window of a shop. It looks well. You haven’t chosen a jumper in five years." +
          (p
            ? ` ${p.name} said good morning to you today and then checked.`
            : " Two of your three friends are on a salary."),
        answers: [
          {
            label: "Walk out of the contract",
            line: "You bought yourself out. Lucan Roux kept the haircut, legally. You stole the cardboard one on the way home, and it’s in the shed, looking well.",
            cash: -9000,
            owe: true,
            mood: 14,
            word: 9,
            name: -8,
            love: 12,
          },
          {
            label: "Stay as you are",
            line: "You stayed. They’ve done another cardboard one. It’s got better posture.",
            cash: 14000,
            name: 8,
            mood: -12,
            love: -12,
          },
        ],
      };
    },
  },
  masters: {
    hears: true,
    odds: 1,
    when: (s, q) =>
      masters(s).length >= 2 &&
      s.age - songs(s)[0].age >= 7 &&
      q.left === undefined,
    scene: (s) => {
      const list = masters(s);
      return {
        title: "The car park people",
        text: `Lucan Roux has sold Pocket Sky to a firm that runs car parks. Your recordings went with it. There are ${list.length} of them, in a box, between some cones and a barrier. You can have them back, for a price.`,
        answers: [
          {
            label: "Buy them back",
            line: "You bought them back. They came in the actual box. You put it on the kitchen table and nobody was allowed to eat there for a week.",
            cash: -15000,
            mood: 15,
            word: 6,
            do: () => {
              for (const r of list) {
                r.label = false;
                r.balance = 0;
              }
            },
          },
          {
            label: "Record every one again, note for note",
            line: "You recorded every one again, down to the cough. People bought the new ones to spite the car park. It’s the most popular thing you’ve ever done twice.",
            energy: 25,
            odds: 55,
            cash: 12000,
            name: 10,
            mood: 12,
            lose: {
              line: "You recorded every one again. They were perfect, and they sounded like somebody doing an impression of you. The cough was the only bit that had got better.",
              mood: -10,
              name: -3,
            },
          },
          {
            label: "Let them go",
            line: "You let them go. The firm sent you a parking permit.",
            mood: -5,
          },
        ],
      };
    },
  },
  lift: {
    hears: true,
    after: { key: "masters", years: 9, answers: [2] },
    scene: (s) => ({
      title: "Level three",
      text: `You’re in the lift of a car park and ${first(s)} is playing, on pan pipes. A man with a pushchair is humming it. He doesn’t know that he’s humming. He gets out at level two.`,
      answers: [
        {
          label: "Go back down and up again",
          line: "You went up and down until it came round again. You sang the words this time. The doors opened on a family of five, and you finished the verse.",
          mood: 9,
        },
        {
          label: "Take the stairs",
          line: "You took the stairs. They’ve got speakers on the stairs.",
          mood: -3,
        },
      ],
    }),
  },
  support: {
    odds: 0.95,
    when: (s) => active(s) && s.music!.shows >= 4,
    scene: () => ({
      title: "The support act",
      text: "Effie Hollis is nineteen and would like to open for you. She’s sent a recording of herself in a stairwell. You play it once. You play it again to find out what’s wrong with it. Nothing is. She’s better than you.",
      answers: [
        {
          label: "Take her on tour",
          line: "Effie Hollis opened for you for eleven nights. By the sixth you were going on to people putting their coats on. You stood in the wings every night anyway.",
          word: 12,
          mood: -2,
        },
        {
          label: "Tell her the bill’s full",
          line: "You told Effie Hollis the bill was full. You opened the show yourself, with a slide projector.",
          word: -6,
          name: 2,
        },
      ],
    }),
  },
  stadium: {
    after: { key: "support", years: 12, answers: [0] },
    when: (_, q) => q.stopped?.how !== "ears",
    scene: (s, q) => ({
      title: "Forty thousand coats",
      text: `Effie Hollis fills stadiums. Tonight she stopped in the middle, told forty thousand people about eleven nights and a pair of wings, and asked if you’d come out and do ${then(s, q, "support")}. You’d only come for the sandwiches.`,
      answers: [
        {
          label: "Go out there",
          line: "You went out there. You did it in the wrong key and forty thousand people moved over to it. When you looked round, Effie Hollis was standing in the wings.",
          energy: 10,
          name: 20,
          mood: 20,
          ears: 4,
        },
        {
          label: "Wave from the side",
          line: "You waved from the side. She did it herself, and did your bad note on purpose, looking straight at you.",
          mood: 11,
        },
      ],
    }),
  },
  framed: {
    after: { key: "support", years: 12, answers: [1] },
    scene: () => ({
      title: "The bill is full",
      text: "Effie Hollis fills stadiums. A magazine’s been round her house. There’s a photo of her downstairs toilet, and in it, in a gold frame, is your message telling her the bill was full.",
      answers: [
        {
          label: "Ask if you can open for her",
          line: "You asked if you could open for her. Effie Hollis wrote back that the bill was full, then that it wasn’t. You played to thirty thousand people looking for their seats. It was the best you’ve ever been.",
          energy: 15,
          cash: 6000,
          word: 9,
          mood: 12,
        },
        {
          label: "Say you don’t remember it",
          line: "You said you didn’t remember. They printed it under the photo of the toilet.",
          name: -6,
          word: -6,
          mood: -7,
        },
      ],
    }),
  },
  ice: {
    odds: 0.85,
    when: (s) => active(s) && s.music!.shows >= 6,
    scene: () => ({
      title: "Three hundred miles",
      text: "It’s two in the morning and it’s snowing. Hob has driven your van since noon, and there are three hundred miles to go. He says he’s fine. That’s the fourth time he’s said it, and nobody asked.",
      answers: [
        {
          label: "Keep going · somebody could get badly hurt",
          line: "You got there with an hour to spare. Hob slept through the whole show on a pile of coats, still holding the keys.",
          odds: 75,
          cash: 4000,
          name: 3,
          lose: {
            line: "The van left the road by a wood. Hob had steered so that it was his side that hit the tree. You had one bruise, the shape of a guitar. Hob won’t walk again.",
            fit: -10,
            mood: -30,
            word: -5,
          },
        },
        {
          label: "Stop at a motel and miss the show",
          line: "Hob slept for fourteen hours with his boots on. In the morning the road you’d have taken was on the news, with a helicopter over it.",
          cash: -1500,
          owe: true,
          mood: 3,
          word: 3,
        },
      ],
    }),
  },
  ramp: {
    after: { key: "ice", years: 3, answers: [0], won: false },
    scene: () => ({
      title: "Hob’s map",
      text: "Hob has asked you over. There’s a ramp up to his door. He’s drawn a route on the back of a menu, eleven towns, no wood. He wants to drive again. A van with hand controls costs more than the last three vans.",
      answers: [
        {
          label: "Buy the van",
          line: "You bought the van. Hob drove it round the block nine times, then out to the wood. He stopped and looked at the tree for a while. “It’s smaller than I told people,” he said.",
          cash: -8000,
          mood: 16,
          word: 14,
        },
        {
          label: "Ask him to forgive you first",
          line: "Hob said there was nothing to forgive, he’d said he was fine. “You should’ve known I wasn’t,” he said, after a bit. “But I said it.” He got a job on the buses, where someone else paid for the controls.",
          mood: -4,
        },
      ],
    }),
  },
  nine: {
    after: { key: "ice", years: 2, answers: [0], won: true },
    when: (_, q) => !q.stopped,
    scene: () => ({
      title: "Nine miles",
      text: "Hob’s had two beers, which is two more than usual. He wants to tell you about the night with the snow. He was asleep, he says. Not at the end. In the middle. For about nine miles. He’s only just worked out which nine.",
      answers: [
        {
          label: "Hire a second driver",
          line: "You hired a second driver. Hob cried, then complained about her gear changes for eleven years.",
          cash: -2000,
          owe: true,
          word: 8,
          mood: 2,
        },
        {
          label: "Say it turned out all right",
          line: "You said it had turned out all right. Hob nodded for a long time. You’ve never slept in a van since.",
          mood: -9,
        },
      ],
    }),
  },
  key: {
    after: { key: "ice", years: 12, answers: [1] },
    scene: () => ({
      title: "Room eleven",
      text: "Hob is retiring. He’s asked you to say something at the party. In his pocket he’s got the key to that motel, room eleven, which he never gave back. He’s been carrying it for twelve years and wants you to have it.",
      answers: [
        {
          label: "Say something",
          line: "You said that the best show you ever gave was the one you didn’t get to. Hob’s three daughters had been about to go for more crisps, and didn’t.",
          energy: 5,
          mood: 14,
          word: 5,
        },
        {
          label: "Just drive him home",
          line: "You drove Hob home. He told you which lane to be in the whole way. Outside his house neither of you got out for a bit.",
          mood: 12,
        },
      ],
    }),
  },
  busker: {
    odds: 0.9,
    when: (s) => active(s) && songs(s).length >= 2,
    scene: (s) => ({
      title: "Under the railway bridge",
      text: `Emrys Toll plays the accordion under the railway bridge. He’s playing ${songAt(s, s.age)}. You’re flattered until he tells you it’s called ‘Margaret’ and he’s played it there for eleven years. You’ve walked under that bridge every Tuesday.`,
      answers: [
        {
          label: "Put his name on it and give him half",
          line: "You put his name first. Emrys Toll looked at the cheque and asked if it was a joke, then played ‘Margaret’ again, and you heard how it was meant to go.",
          cash: -2500,
          owe: true,
          word: 12,
          mood: 5,
        },
        {
          label: "Say tunes are like buses",
          line: "You said that tunes were like buses. Emrys Toll said that he knew about buses, and that somebody always drives them.",
          mood: -6,
        },
      ],
    }),
  },
  timetables: {
    after: { key: "busker", years: 10, answers: [0] },
    scene: () => ({
      title: "Forty-one tunes",
      text: "Emrys Toll has died. He’d moved into a flat with a balcony, and played on it. He’s left you forty-one tunes, written on the backs of bus timetables. They’re all called after people. One’s called after you.",
      answers: [
        {
          label: "Record them all, under his name",
          line: "You recorded all forty-one and put his name on the front and yours nowhere. A woman rang from four hundred miles away. She was Margaret.",
          energy: 20,
          cash: 5000,
          word: 16,
          mood: 16,
        },
        {
          label: "Take them to his daughter",
          line: "You took the timetables to his daughter. She kept forty. She said you’d better have your own, and that it was quite a short one.",
          mood: 9,
        },
      ],
    }),
  },
  margaret: {
    after: { key: "busker", years: 7, answers: [1] },
    scene: (s, q) => ({
      title: "Exhibit A is an accordion",
      text: `Emrys Toll’s daughter has found a tape of him playing ‘Margaret’, with a train on it that stopped running before you wrote ${then(s, q, "busker")}. She’d like his name on it. He’s waiting outside. He’s brought the accordion.`,
      answers: [
        {
          label: "Admit it, and pay what you owe",
          line: "You said it in the corridor before anybody had sat down. Emrys Toll shook your hand with both of his. “You did the middle bit better,” he said. “I’ve been meaning to tell you.”",
          cash: -20000,
          owe: true,
          mood: 6,
          word: -3,
        },
        {
          label: "Fight it",
          line: "You won. The judge couldn’t be certain. Emrys Toll had played it for the court, and everybody had seen the judge’s foot.",
          odds: 35,
          mood: -12,
          word: -10,
          lose: {
            line: "You lost. They played the tape, and the train went by, and that was that. The song’s called ‘Margaret’ now. Your name’s on it in brackets.",
            cash: -35000,
            name: -12,
            word: -25,
            mood: -18,
          },
        },
      ],
    }),
  },
  jingle: {
    odds: 0.85,
    when: active,
    scene: () => ({
      title: "Four notes",
      text: "A cat food company needs four notes to go with the words ‘Mister Whiskers’. They’ve asked some proper composers, who sent in movements. They’d like something a cat would hum.",
      answers: [
        {
          label: "Write the four notes",
          line: "You wrote it in the lift on the way up. You spent the rest of the meeting pretending to think.",
          cash: 7000,
          word: -3,
        },
        {
          label: "Say you’re not that sort of artist",
          line: "You said you weren’t that sort of artist. You’ve had the four notes in your head ever since, and nowhere to put them.",
          word: 4,
        },
      ],
    }),
  },
  whiskers: {
    after: { key: "jingle", years: 14, answers: [0] },
    scene: (s) => ({
      title: "Mister Whiskers",
      text: `You’ve written ${songs(s).length === 1 ? "a song" : `${songs(s).length} songs`} about love, death and the sea. A choir of two hundred children has asked you to conduct the one everybody knows. It’s the one about the cat food.`,
      answers: [
        {
          label: "Conduct it, very slowly",
          line: "You took it at a quarter of the speed. Two hundred children sang ‘Mister Whiskers’ like something lost at sea. Grown men held on to each other. The cat food people have asked for the rights.",
          energy: 5,
          name: 9,
          mood: 16,
        },
        {
          label: "Ask them to do one of the others",
          line: "They did one of the others, politely. As you left, somebody small started it at the back. By the car park it was all of them, in parts.",
          mood: 4,
        },
      ],
    }),
  },
  door: {
    odds: 0.85,
    when: (s) => active(s) && s.music!.shows >= 3,
    scene: () => ({
      title: "The fire door",
      text: "There are nine hundred people out there and you’re behind a fire door with your hands shaking. You’ve done this lots of times. Your legs haven’t heard about that. The guitarist has some tablets that she says make it all go quiet.",
      answers: [
        {
          label: "Go out and tell them",
          line: "You told nine hundred people that you couldn’t do it. Somebody at the back said, “Do a short one.” You did a short one. You did nineteen.",
          odds: 65,
          mood: 14,
          word: 7,
          name: 4,
          lose: {
            line: "You told them, and then nothing else would come out. After a while they sang it for you, all of it, with the harmonies. You sat on the edge of the stage and listened to what you’d made.",
            mood: 3,
            word: 4,
          },
        },
        {
          label: "Go home and give them their money back",
          line: "You went home in a taxi and watched a programme about canals. One woman sent her refund back with a note that said ‘Next time’.",
          cash: -1200,
          owe: true,
          mood: -4,
        },
        {
          label: "Take two of the tablets",
          line: "It all went quiet. They said it was your best one. You couldn’t have told them either way.",
          mood: 2,
          name: 4,
        },
      ],
    }),
  },
  quiet: {
    after: { key: "door", years: 3, answers: [2] },
    scene: (s) => {
      const p = partner(s);
      return {
        title: "All the quiet ones",
        text: `You can’t remember last Thursday. There’s a photo of you on a stage, so you must have been good. You need four now to go to the shops. ${p ? p.name : s.people.friend.name} has counted what’s left in the bottle, and is sitting on the stairs with it.`,
        answers: [
          {
            label: "Cancel everything and get help",
            line: "You cancelled the year. It was eleven weeks before your hands stopped. They had a piano there with two dead keys, and you wrote something that didn’t need them.",
            cash: -4000,
            owe: true,
            mood: 12,
            word: 5,
            name: -5,
            love: 8,
          },
          {
            label: "Say you’re only tired",
            line: "You said that you were only tired. It was another two years. You’ve been told that some of it was very good.",
            fit: -18,
            mood: -15,
            love: -15,
            friend: -8,
          },
        ],
      };
    },
  },
  note: {
    odds: 1,
    soon: true,
    when: (s, q) => active(s) && q.ears >= 40,
    scene: () => ({
      title: "A note nobody’s playing",
      text: "There’s a high note in your left ear. You’ve looked for it behind the fridge. It was there when you went to bed, and it’s there now. Hob, who’s driven you all over the place, has had one since a festival in the rain. He calls it Susan.",
      answers: [
        {
          label: "Turn it all down and wear the plugs",
          line: "You had plugs made that look like two sad sweets. Everything sounds as if it’s next door. You can hear the kettle again, though, and birds.",
          ears: -12,
          name: -4,
        },
        {
          label: "Turn up, so you can’t hear it · hard on your hearing",
          line: "You turned up. It’s a good strong note. You’ve started tuning to it.",
          ears: 20,
          name: 6,
        },
      ],
    }),
  },
  booth: {
    odds: 1,
    soon: true,
    when: (s, q) => active(s) && q.ears >= 75,
    scene: (s) => ({
      title: "Press when you hear it",
      text: "You’re in a booth with a button. You’re supposed to press it when you hear the beep. You’ve been sitting there for some time. Through the glass the doctor has stopped writing. Another year on stages, she says, and there’ll be nothing to protect.",
      answers: [
        {
          label: "Stop playing live",
          line: "You stopped. At the last one you took the plugs out for the final chord, and let it go all the way down to nothing before you put them back.",
          mood: -8,
          word: 5,
          do: () => stop(s, "ears"),
        },
        {
          label: "One more tour · you could lose all of it",
          line: "You got away with it. You’ve no idea how. You keep checking: a tap, a clock, your own name.",
          odds: 45,
          cash: 12000,
          name: 8,
          ears: -10,
          lose: {
            line: "It went in the second song, between one line and the next. You finished the set by watching the drummer’s hands. They told you afterwards that you’d been in tune.",
            ears: 100,
            cash: 6000,
            mood: -25,
            do: () => stop(s, "ears"),
          },
        },
      ],
    }),
  },
  floor: {
    odds: 1,
    soon: true,
    when: (s, q) => q.ears >= 100 && s.age > q.moved,
    scene: (_, q) => ({
      title: "Shoes off",
      text: `It’s very quiet, and everybody’s being careful with you. Hob has ${hurt(q) ? "brought you on the bus" : "driven you"} to a hall with a wooden floor. There’s a band setting up that you’ve never met. He’s written on his hand, and holds it up: SHOES OFF.`,
      answers: [
        {
          label: "Take your shoes off",
          line: `It came up through your feet: the drums first, then the bass, and then something you’d have sworn was a tune. Hob danced next to you${hurt(q) ? " in his chair" : ""}, badly. You could feel how badly.`,
          mood: 20,
          word: 4,
        },
        {
          label: "Ask him to take you home",
          line: "Hob took you home. He tapped on the back of your hand the whole way, and it was a while before you worked out that it was a beat.",
          mood: 8,
        },
      ],
    }),
  },
  lily: {
    odds: 0.9,
    when: (s, q) => active(s) && q.name >= 15 && songs(s).length >= 2,
    scene: (s) => ({
      title: "Row F",
      text: `A Mr Abbott has written, in very careful handwriting. His daughter Lily was twenty-four. She played ${first(s)} until the neighbours knew it. The funeral’s on Thursday at two. On Thursday at two you’re on television.`,
      answers: [
        {
          label: "Go and play it for her",
          line: "You played it for Lily in a room with forty chairs. You’d never noticed what it was about. Mr Abbott knew all the words and didn’t sing them.",
          energy: 5,
          name: -4,
          mood: 2,
          word: 6,
        },
        {
          label: "Do the television, and send flowers",
          line: "You did the television. They had you sit in a giant teacup. You sent lilies, and lay awake wondering about that.",
          name: 12,
          cash: 2500,
          mood: -9,
        },
      ],
    }),
  },
  rowf: {
    hears: true,
    after: { key: "lily", years: 9, answers: [0] },
    scene: () => ({
      title: "Two tickets",
      text: "Mr Abbott has come to see you. He goes to a concert every year on her birthday. Anybody’s. He’s seen a lot of very loud ones. He always buys two tickets in row F, and he wonders if you’d use the other one.",
      answers: [
        {
          label: "Go with him",
          line: "It was four men with a dustbin and some chains. Mr Abbott sat with his coat on his knees and tapped his foot. “She’d have hated this,” he said, delighted. You go every year now.",
          mood: 16,
        },
        {
          label: "Play for him, here, in the kitchen",
          line: "You played in the kitchen. He sat on one chair and put his coat on the other. When you’d finished, he moved the coat a bit nearer to you.",
          mood: 13,
          word: 3,
        },
      ],
    }),
  },
  soundoff: {
    after: { key: "lily", years: 9, answers: [1] },
    scene: () => ({
      title: "With the sound off",
      text: "Mr Abbott has written again. He isn’t cross, he says. He had the television on that Thursday, at two, with the sound off, in the room with the chairs. You were in a teacup. He’s always wondered whether you knew.",
      answers: [
        {
          label: "Write and tell him you knew",
          line: "You wrote that you’d known, and that you thought about it in most kitchens. He sent you her copy of it. She’d written your name on the label, with a small teacup he must have added himself.",
          mood: 3,
        },
        {
          label: "Put the letter in a drawer",
          line: "You put the letter in the drawer with the batteries. You’ve bought a great many batteries since.",
          mood: -12,
        },
      ],
    }),
  },
  fridge: {
    odds: 0.9,
    when: (s) => active(s) && !!partner(s),
    scene: (s) => {
      const p = partner(s)!;
      return {
        title: `The one about ${p.name}`,
        text: `You’ve written the best thing you’ve ever done. It’s about the row you had with ${p.name} in March. It’s all in there, including what ${p.name} said on the landing. You left it on the fridge. ${p.name} has read it, and put it back under the magnet, straight.`,
        answers: [
          {
            label: "Put it out",
            line: `You put it out. Strangers know about the landing. ${p.name} said it was very good, and that it had been a private landing.`,
            cash: 6000,
            name: 14,
            love: -20,
            mood: -3,
          },
          {
            label: "Sing it once in the kitchen, and bin it",
            line: `You sang it once, to ${p.name}, in the kitchen. Then you put it in the bin, and ${p.name} took it out again, and it’s in a drawer somewhere, and that’s the only copy.`,
            love: 20,
            mood: 9,
          },
        ],
      };
    },
  },
  landing: {
    hears: true,
    after: { key: "fridge", years: 8, answers: [0] },
    scene: () => ({
      title: "First dance",
      text: "People have your song about the landing at their weddings. It’s a slow one. Nobody’s listened to the words. A couple have written to ask if you’d sing it at theirs. They’ve asked what the landing means.",
      answers: [
        {
          label: "Sing it, with a kinder last verse",
          line: "You wrote a last verse in which somebody comes back up the stairs and says sorry. You don’t know why you hadn’t thought of it at the time.",
          energy: 5,
          cash: 1500,
          mood: 7,
          love: 10,
        },
        {
          label: "Stop singing it",
          line: "You’ve stopped singing it. They still ask. You say it’s being mended.",
          mood: 1,
          love: 6,
          name: -4,
        },
      ],
    }),
  },
  chair: {
    odds: 0.95,
    when: (s, q) => active(s) && q.name >= 15 && songs(s).some((r) => r.duo),
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "One chair",
        text: `Television would like you to sing the one you made with ${f}. They’ve put out one chair. They’ve looked at the two of you, and at the chair, and somebody with a clipboard has asked ${f} to help with the cables.`,
        answers: [
          {
            label: "Ask for another chair",
            line: `You asked for another chair. They didn’t have one, so you and ${f} shared, half each, and sang it like people on a wall.`,
            friend: 14,
            name: 3,
            mood: 8,
          },
          {
            label: "Sit down",
            line: `You sat down. You could see ${f} behind the camera, holding a cable and doing the harmony without any sound.`,
            friend: -20,
            name: 15,
            mood: -6,
          },
        ],
      };
    },
  },
  harmony: {
    hears: true,
    after: { key: "chair", years: 9, answers: [1] },
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "The other half",
        text: `You were in a queue, humming the one from the television. Behind you somebody put the harmony in. It was ${f}, holding a mop head and some lightbulbs. You both got to the end of the verse. Nobody in the queue looked round.`,
        answers: [
          {
            label: "Ask to sing it again, properly",
            line: `You sang it again in ${f}’s garage, on two chairs. You’d forgotten which of you had written the good bit. ${f} hadn’t.`,
            energy: 5,
            friend: 18,
            mood: 13,
          },
          {
            label: "Say it was good to hear it",
            line: `“It was always there,” said ${f}. You held the lightbulbs while ${f} looked for change.`,
            friend: 5,
            mood: 1,
          },
        ],
      };
    },
  },
  ghost: {
    odds: 0.9,
    when: (s, q) => active(s) && songs(s).length >= 3 && q.word >= 40,
    scene: () => ({
      title: "Somebody else’s song",
      text: "Coral Denning is sixteen and sells more records than anybody. Her father would like you to write her next one. He answers all the questions you put to her. On your way out she asks you, very quietly, how much a record costs, and who gets it.",
      answers: [
        {
          label: "Write the song and don’t get involved",
          line: "You wrote the song. It was number one for nine weeks. Coral Denning thanked her father from a stage with his hand on her shoulder.",
          cash: 12000,
          mood: -5,
        },
        {
          label: "Tell her, and lose the job",
          line: "You wrote it all down for her on the back of your lyrics: what came in, what went out, whose name to ask for at the bank. Her father had you walked to the gate.",
          word: 8,
          mood: 4,
        },
      ],
    }),
  },
  coral: {
    after: { key: "ghost", years: 8, answers: [0] },
    scene: () => ({
      title: "New words",
      text: "Coral Denning is twenty-four. She’s taken her father to court and there’s nothing left to get back. She’s singing your song again, with new words. In the second verse there’s a songwriter who looks at their shoes.",
      answers: [
        {
          label: "Give her the song",
          line: "You signed it over to her, all of it. Coral Denning took the verse about the shoes out. Then she put it back. She said it was a good verse.",
          cash: -6000,
          owe: true,
          mood: 8,
          word: 8,
        },
        {
          label: "Look at your shoes",
          line: "You looked at your shoes. It’s a very catchy verse. People sing it at you in garages.",
          mood: -10,
          word: -6,
        },
      ],
    }),
  },
  paid: {
    after: { key: "ghost", years: 8, answers: [1] },
    scene: () => ({
      title: "The back of your lyrics",
      text: "Coral Denning is twenty-four and runs her own company, and nobody answers questions for her. She’s still got the piece of paper. She’s worked out what you’d have earned for that song, and eight years’ interest, and she’s brought it round herself.",
      answers: [
        {
          label: "Take it",
          line: "You took it. Coral Denning got a receipt for it. She gets a receipt for everything. She’s had your piece of paper framed, lyrics side to the wall.",
          cash: 15000,
          mood: 10,
        },
        {
          label: "Ask her to spend it on the next one",
          line: "She set up an office with one desk, for anybody under eighteen with a question about a record. It’s got your name on the door, spelled the way you’d spelled ‘royaltys’.",
          mood: 15,
          word: 14,
        },
      ],
    }),
  },
  wellies: {
    odds: 0.9,
    late: true,
    when: (s) => s.age - songs(s)[0].age >= 12,
    scene: (s) => ({
      title: "Double speed",
      text: `Eleven million people have watched a child in wellingtons dance to ${first(s)}. It’s been sped up, so you sound like somebody reporting a fire. You made it when you were ${songs(s)[0].age}. The child’s very good.`,
      answers: [
        {
          label: "Put your own wellingtons on",
          line: "You filmed yourself doing the dance in the garden, in the correct boots. You went over at the second chorus. That’s the bit people like.",
          energy: 5,
          name: 14,
          mood: 12,
          cash: 3000,
        },
        {
          label: "Ask them to take it down",
          line: "They took it down. It was replaced by a video of you asking them to take it down, sped up.",
          name: 4,
          mood: -6,
        },
      ],
    }),
  },
  rally: {
    hears: true,
    odds: 0.7,
    when: (s, q) => q.name >= 25 && q.left === undefined && songs(s).length > 1,
    scene: (s) => ({
      title: "The Minister for Bins",
      text: `The Minister for Bins has started walking on to ${first(s)}. He’s closing every depot north of the river. He does a little point on the beat.`,
      answers: [
        {
          label: "Let him, for a fee",
          line: "He paid you. He’s added a second point. Your bins haven’t been taken since the spring.",
          cash: 6000,
          word: -10,
        },
        {
          label: "Send him a lawyer",
          line: "The lawyer stopped him. He walks on to some bagpipes now, and doesn’t know where to point.",
          cash: -1500,
          word: 8,
        },
        {
          label: "Turn up with the depot workers and play it live",
          line: "You played it at the gates with forty people on bins. It was on every channel. It’s the first time a dustcart’s had a solo.",
          energy: 15,
          name: 9,
          word: 12,
          mood: 12,
          ears: 4,
        },
      ],
    }),
  },
  howl: {
    odds: 0.9,
    when: (s) => active(s) && !!companion(s),
    scene: (s) => {
      const dog = companion(s)!.pet.kind === "dog";
      return {
        title: "Backing vocals",
        text: `The best take you’ve ever done has ${dog ? "the dog" : "the cat"} on it. It comes in on the second chorus, a little under the note, and holds it. You’ve tried doing it again with the door shut. It isn’t as good.`,
        answers: [
          {
            label: `Leave ${dog ? "the dog" : "the cat"} in, and give it a credit`,
            line: `It’s in the credits under ‘additional vocals’. ${dog ? "A man wrote in to ask if she was free in June." : "A man wrote in to ask if the singer was all right."}`,
            mood: 11,
            name: 5,
          },
          {
            label: "Use the other take",
            line: "You used the other take. Nobody’s ever complained. You still hear where it should be.",
            mood: -2,
          },
        ],
      };
    },
  },
  notcool: {
    odds: 0.9,
    when: (s, q) => !!child(s) && q.left === undefined && q.name >= 10,
    scene: (s) => {
      const c = child(s)!;
      return {
        title: "The school concert",
        text: `The school has asked you to play at the concert. ${c.name} has asked you not to. ${c.name} has asked you not to come in the car with the sticker, or wear the coat, or say hello.`,
        answers: [
          {
            label: "Sit at the back and say nothing",
            line: `You sat at the back. ${c.name} was third triangle. You didn’t clap any louder than anybody else, and it nearly killed you. On the way home ${c.name} said, “You can say something now.”`,
            mood: 9,
            do: () => shift(s, c, { warm: 7, trust: 9 }),
          },
          {
            label: "Play the concert",
            line: `You played. All the other children loved it. ${c.name} stood in the corridor with a triangle, and for a week spoke to you through the cat flap. You haven’t got a cat flap.`,
            mood: 2,
            name: 3,
            do: () => shift(s, c, { warm: -6, trust: -9 }),
          },
        ],
      };
    },
  },
};

// Where music runs into the other things you do with your life.
const crossings: Record<string, Scene> = {
  other: {
    odds: 0.9,
    when: (s) => active(s) && !!s.band && s.band.split === undefined,
    scene: (s) => ({
      title: "The good ones",
      text: `Your band have worked out that you keep two notebooks. One’s for them. One’s for the songs you put out by yourself. They’ve read both. They’d like to know why ${songAt(s, s.age)} wasn’t in theirs.`,
      answers: [
        {
          label: "Put the notebooks together",
          line: "There’s one notebook now. Somebody’s drawn a moustache on the best song in it. You’ve never been prouder of anything.",
          word: 7,
          mood: 7,
        },
        {
          label: "Say some of them are only yours",
          line: "You said that some of them were only yours. They nodded. At practice they played everything exactly right, which is how you could tell.",
          mood: -5,
          name: 4,
        },
      ],
    }),
  },
  terraces: {
    hears: true,
    odds: 0.9,
    when: (s) => active(s) && (s.football?.seasons ?? 0) >= 1,
    scene: (s) => ({
      title: "Away end",
      text: `The supporters at your old football club sing ${first(s)}. They’ve swapped the chorus for a list of things you missed from six yards. There are eleven things. It fits.`,
      answers: [
        {
          label: "Record their version",
          line: "You recorded it with four hundred of them on a Sunday. You’re the one crying at the end. They said it was offside.",
          energy: 10,
          cash: 2500,
          name: 8,
          mood: 11,
        },
        {
          label: "Write and correct the list",
          line: "You wrote to say it was nine things, and that two had been saved. They’ve added a verse.",
          mood: 5,
        },
      ],
    }),
  },
  musical: {
    odds: 0.9,
    when: (s) => active(s) && !!s.acting && s.acting.left === undefined,
    scene: () => ({
      title: "You, the musical",
      text: "Somebody’s written a musical about your life. There’s a part for you in it, and you can sing and act, so you’ve auditioned. They liked you. They’d like you to read for the neighbour.",
      answers: [
        {
          label: "Play the neighbour",
          line: "You played the neighbour. You’ve got one line: “Keep it down!” It gets a bigger hand than you do.",
          energy: 15,
          cash: 5000,
          name: 7,
          mood: 9,
        },
        {
          label: "Go and watch it from the front row",
          line: "You sat in the front row. The person playing you kept looking at how you were sitting, and by the interval had changed it.",
          mood: 6,
        },
      ],
    }),
  },
  soundtrack: {
    odds: 0.9,
    when: (s) => active(s) && (s.studio?.streams ?? 0) >= 1,
    scene: () => ({
      title: "Music by",
      text: "You’ve put your own song over your own film. In the quiet scene, where nobody speaks for a minute, one of the two of you has to shut up. The director’s being difficult. So’s the composer.",
      answers: [
        {
          label: "Take the music out",
          line: "You took the music out. You can hear a tap, and then a chair. The composer isn’t speaking to the director. It’s the best minute you’ve ever made.",
          word: 5,
          mood: 5,
        },
        {
          label: "Keep the music in",
          line: "You kept it in, and turned it up. People come out of the film humming, and can’t tell you what happened in it.",
          name: 6,
          mood: 3,
        },
      ],
    }),
  },
};

const afterwards: Record<string, Scene> = {
  farewell: {
    odds: 1,
    soon: true,
    when: (s, q) =>
      q.stopped?.how === "choice" &&
      s.music!.shows >= 5 &&
      s.age > q.stopped.age &&
      s.age <= q.stopped.age + 3,
    scene: (_, q) => ({
      title: "The farewell concert",
      text: "You’ve stopped, so now everybody wants to see you. The hall’s full. There are people outside listening through the wall. Hob, who drove you to all of them, is on the door, and has cried on two of the tickets.",
      answers: [
        {
          label: "Mean it",
          line: "You played until the caretaker put the lights on, and then one more in the light. You left the guitar on its stand. Nobody in the hall went home for an hour.",
          cash: 2000 + q.name * 80,
          mood: 18,
          word: 8,
        },
        {
          label: "Say you’ll do another one next year",
          line: "You announced the second farewell from the stage of the first. There were five. The last one sold badly and was the only one you cried at.",
          cash: 6000 + q.name * 160,
          word: -12,
          mood: 2,
        },
      ],
    }),
  },
  tuned: {
    odds: 1,
    when: (_, q) => q.role === "producer" && q.years.producer >= 2,
    scene: () => ({
      title: "The button",
      text: "You’re making a record with a boy called Ansgar. He’s written nine beautiful songs about his brother and can’t sing any of them. You’ve a button that fixes it. He’s gone out for chips, and he’d never know.",
      answers: [
        {
          label: "Press the button",
          line: "You pressed the button. Ansgar came back with the chips, heard himself, and went very pink. “I didn’t know I could do that,” he said.",
          cash: 6000,
          mood: -3,
        },
        {
          label: "Tell him, and work with what he’s got",
          line: "You told him. He ate all the chips. Then you had him say the songs instead of singing them, close up, as if to somebody asleep.",
          energy: 10,
          word: 9,
          mood: 5,
        },
      ],
    }),
  },
  ansgar: {
    after: { key: "tuned", years: 4, answers: [0] },
    scene: () => ({
      title: "Live",
      text: "Ansgar’s record was a hit, so they put him on a stage with no button. It lasted a minute and a half. Somebody’s filmed it. He’s outside your door, and he isn’t angry, he only wants to hear the real ones.",
      answers: [
        {
          label: "Play him the real ones",
          line: "You still had them. He listened to all nine with his hood up. “That’s how my brother sang,” said Ansgar. You put them out like that. It’s the one people keep.",
          word: 8,
          mood: 9,
        },
        {
          label: "Say you were being kind",
          line: "You said you’d been trying to be kind. Ansgar said that he knew. He works with horses now, and talks to them quite close up.",
          mood: -9,
          word: -5,
        },
      ],
    }),
  },
  ottie: {
    odds: 1,
    when: (_, q) => q.role === "teacher" && q.years.teacher >= 2,
    scene: () => ({
      title: "Four strings",
      text: "Ottie is fifteen and has a guitar with four strings and no interest in the other two. You’ve nothing left to teach her. She’s been asked to go on tour. Her exams are in June. Her mum’s asked you, because Ottie won’t listen to anybody else.",
      answers: [
        {
          label: "Tell her to go",
          line: "You told Ottie to go. Her mum drove her to the bus, and then sat in your car park for some time with the engine on.",
          mood: 3,
          word: 3,
        },
        {
          label: "Tell her to sit the exams",
          line: "You told Ottie to sit the exams. She did them all. In the music one she played with two strings, to show you.",
          mood: 1,
        },
      ],
    }),
  },
  went: {
    after: { key: "ottie", years: 11, answers: [0] },
    scene: () => ({
      title: "Ottie’s driving",
      text: "Ottie toured for six years and then the phone stopped. She teaches people to drive now. She’s your neighbour’s instructor. She’s got four strings in the boot, and she’s just done an emergency stop outside your house on purpose.",
      answers: [
        {
          label: "Ask if you got it wrong",
          line: "“I played a castle,” said Ottie. “I was sick in a prince’s hat. Do you think I’d swap that for geography?” She gave you a free lesson. You failed.",
          mood: 13,
        },
        {
          label: "Ask her to play on Fridays",
          line: "Ottie plays on Fridays, in the room behind the café, after her last lesson. There are nineteen chairs. Her mum has the one by the door.",
          mood: 12,
          word: 4,
        },
      ],
    }),
  },
  stayed: {
    hears: true,
    after: { key: "ottie", years: 11, answers: [1] },
    scene: () => ({
      title: "Ottie, with a mask on",
      text: "You’ve got to have a small operation. The person leaning over you in the mask has very steady hands. “Count back from ten,” she says. She’s humming. It’s in four strings. You’d know it anywhere.",
      answers: [
        {
          label: "Ask if she’s sorry she stayed",
          line: "“Nine,” said Ottie. “On Tuesdays. Eight.” You don’t remember seven. When you woke up there was a plectrum taped to your hand, with a phone number on it.",
          mood: 8,
        },
        {
          label: "Hum the other part",
          line: "You hummed the other part until about six. They told you afterwards that the whole theatre had waited for her to finish the verse.",
          mood: 11,
        },
      ],
    }),
  },
  rent: {
    odds: 1,
    when: (_, q) => q.role === "label" && q.years.label >= 2,
    scene: () => ({
      title: "You’re Lucan Roux now",
      text: "A girl with a harp is sitting in your office. She can’t read the contract, because it’s forty pages and she’s behind on her rent. She asks if it’s all right. You wrote it. You know what’s on page nine.",
      answers: [
        {
          label: "Tear out page nine",
          line: "You tore out page nine and let her keep her own records. Your accountant went for a walk. Word got about, and there’s been somebody with an instrument on the stairs ever since.",
          cash: -5000,
          owe: true,
          word: 16,
          mood: 9,
        },
        {
          label: "Tell her it’s all right",
          line: "You told her it was all right. She signed it with a heart over the i. You’ve said the word ‘family’ twice today. You’ve been counting.",
          cash: 11000,
          word: -14,
          mood: -9,
        },
      ],
    }),
  },
  harp: {
    after: { key: "rent", years: 8, answers: [1] },
    scene: () => ({
      title: "Page nine",
      text: "The girl with the harp is on television, talking about page nine. She’s very calm. She says you seemed nice. Behind her there’s a cardboard cut-out of you, and she’s brought it herself.",
      answers: [
        {
          label: "Give back every record you own",
          line: "You gave them all back, hers and everybody’s. It took a van. She played at the door while you carried the boxes out, which was either forgiveness or the other thing.",
          cash: -12000,
          owe: true,
          word: 20,
          mood: 9,
        },
        {
          label: "Say it’s how it’s done",
          line: "You said that it was how it was done. You heard whose voice it was while you were still saying it.",
          word: -15,
          name: 4,
          mood: -12,
        },
      ],
    }),
  },
  plaque: {
    odds: 1,
    late: true,
    when: (s) => s.age >= 64 && songs(s).length >= 3,
    scene: (s) => ({
      title: "The wall of fame",
      text: `They’ve put you on the wall at the town hall, between a cheese and a man who swam somewhere. Your plaque says that you wrote ${first(s)}. It’s got one letter wrong, and it’s a much ruder song.`,
      answers: [
        {
          label: "Leave it up",
          line: "You left it up. It’s the most photographed plaque in the building. The cheese’s family have complained.",
          mood: 13,
          name: 5,
        },
        {
          label: "Ask them to fix it",
          line: "They fixed it with a sticker. The sticker peels off in hot weather, and every summer there’s a small crowd.",
          mood: 9,
        },
      ],
    }),
  },
  station: {
    hears: true,
    odds: 1,
    late: true,
    when: (s) => s.age >= 71,
    scene: (s) => ({
      title: "The station piano",
      text: `There’s a piano at the station, chained to a pillar. A girl in a school coat is playing ${first(s)}. She’s got the middle wrong. She goes up where you went down. You miss your train, listening to it.`,
      answers: [
        {
          label: "Tell her who wrote it",
          line: "You told her. She looked at you, and at the piano. “Did you mean to go down in the middle?” she said. You said that you’d thought so at the time.",
          mood: 13,
        },
        {
          label: "Ask her to play it again",
          line: "She played it again. It’s better, going up. You were on the platform with your eyes shut, and somebody put a coin in your hat.",
          mood: 15,
        },
      ],
    }),
  },
};
export const scenes: Record<string, Scene> = {
  ...artist,
  ...crossings,
  ...afterwards,
};
// Changes to the career itself that depend on which answer it was, and whether it came off.
export function settle(s: Life, key: string, n: number) {
  const q = s.muse!;
  // Everybody who wanted a page nine has somewhere better to go.
  if (key === "harp" && !n && q.role === "label") {
    move(s, "free");
    q.folded = true;
  }
  // A channel with nothing on it yet has nowhere to put new followers.
  if (key === "wellies" && !n && s.channel?.posts)
    s.channel.followers += 400 + Math.round(clamp(q.name)) * 10;
}
