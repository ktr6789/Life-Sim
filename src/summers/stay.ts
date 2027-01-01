import type { Scene } from "./scenes";
import {
  beeAge,
  did,
  first,
  heir,
  host,
  latest,
  old,
  places,
  type Summers,
} from "./state";

const met = (q: Summers) => !!did(q, "next");
const since = (age: number, q: Summers) => age - did(q, "next")!.age;
const up = (t: string) => t[0].toUpperCase() + t.slice(1);

// The place itself, and the people you only know for two weeks a year.
export const stay: Record<string, Scene> = {
  last: {
    post: true,
    soon: true,
    when: (_, q) => q.edge === 0,
    scene: (s, q) => {
      const h = host(s, q);
      const end = {
        bay: {
          text: `${h.name} has rung. The sea took the path on Sunday, and the council’s been round with some tape. Chalet five’s got one corner over nothing. They’ll let you all in for one more night, if the wind stays where it is.`,
          line: "Everybody came. You sat in a row with your feet over the edge and watched it get dark. In the morning you took the number off your door. At ten past eleven the chalet went, quite slowly, like somebody sitting down.",
        },
        lake: {
          text: `${h.name} has rung. The water company’s opened a valve. The lake’s coming up by a hand’s width a day, over the tap and the shop and the swings. Pitch nineteen’s got until about Thursday.`,
          line: "Everybody came. You stood in it up to your knees with the lanterns lit, and sang something that nobody knew the words to. By the weekend only the top of the swings was showing, and then you couldn’t have said where it was.",
        },
        hotel: {
          text: `${h.name} has rung. The roof’s come down as far as the second floor. There was nobody under it. They’re shutting the Miramonte on Friday, and there’s one more dinner, because the food’s paid for.`,
          line: `Everybody came. You had four courses in your coats, with the stars out over the stairs. At midnight ${h.name} turned the sign round on the front door, and then none of you knew how to leave.`,
        },
      }[q.place];
      const finish = () => {
        q.gone = { age: s.age, how: "lost" };
        delete q.every;
      };
      return {
        title: "The last night",
        text: end.text,
        answers: [
          {
            label: "Go for the last night",
            line: end.line,
            energy: 15,
            mood: 6,
            yours: 20,
            do: finish,
          },
          {
            label: "Stay at home, and remember it how it was",
            line: "You looked at the clock a lot. Somebody sent you a photograph. You’ve never opened it.",
            mood: -8,
            do: finish,
          },
        ],
      };
    },
  },
  layby: {
    post: true,
    late: true,
    after: { key: "last", years: 5 },
    scene: (s, q) => ({
      title: "Bring a chair",
      text: `It’s the same two weeks. A postcard’s come from ${met(q) ? "Bee" : host(s, q).name}, with nothing on the front. “Doesn’t matter where,” it says. “We’re doing the lay-by on the top road. Bring a chair.”`,
      answers: [
        {
          label: "Bring a chair",
          line: "There were nineteen of you in a lay-by, facing a hedge. Somebody had brought the kettle. A lorry driver stopped to ask what you were all looking at, and stayed until it got dark.",
          energy: 10,
          mood: 16,
        },
        {
          label: "Write back that it was the place",
          line: "Nobody argued. There was another postcard the next year, and the next. You’ve kept them all.",
          mood: 4,
        },
      ],
    }),
  },
  flats: {
    post: true,
    late: true,
    after: { key: "keys", years: 5, answers: [2] },
    scene: (_, q) => ({
      title: "A brochure",
      text: `There’s a brochure for ${places[q.place].name}. It’s flats now. It’s got a gym. In the picture, exactly where ${places[q.place].yours} was, there’s a couple laughing at a salad.`,
      answers: [
        {
          label: "Go and stay in one",
          line: "You had a fob, and a code, and a welcome pack. You lay awake. At five in the morning you went down and moved somebody’s towel two metres to the left.",
          cash: -900,
          mood: 10,
        },
        {
          label: `Send it to ${places[q.place].host}`,
          line: "It came back corrected, in red, with the couple crossed out and the cat drawn in.",
          mood: 10,
        },
      ],
    }),
  },
  next: {
    soon: true,
    scene: (_, q) => ({
      title: "Next door",
      text: `There’s a family next to you in ${places[q.place].next}. Marjorie Pinter’s reading about poisons. Bertie Pinter’s putting up ${places[q.place].shade}, and has been since Tuesday. Bee’s six. She’s standing on your side of the line. “Are you staying?” says Bee.`,
      answers: [
        {
          label: "“Two weeks”",
          line: "“Us too,” said Bee, and moved in. By the Friday the Pinters had your bottle opener and you had their folding chair. Nobody’s ever said whose is whose.",
          mood: 8,
          yours: 5,
        },
        {
          label: "“Only looking”",
          line: "You nodded at the Pinters every morning for two weeks. By the end it had got quite warm, for a nod.",
          mood: 3,
        },
      ],
    }),
  },
  jump: {
    after: { key: "next", years: 4 },
    when: (s, q) => beeAge(s, q) <= 13,
    scene: (s, q) => ({
      title: "You go first",
      text: `Bee’s ${beeAge(s, q)}. She’s going to jump ${places[q.place].jump}. She’s told everybody, and now she’s up there and she isn’t jumping. Bertie’s pretending not to look. “You go first,” she says to you.`,
      answers: [
        {
          label: "Jump",
          line: "You went in like a wardrobe. When you came up Bee was already in, laughing so much that Bertie had to fish her out.",
          energy: 10,
          fit: 3,
          mood: 10,
        },
        {
          label: "Tell her that nobody has to",
          line: "She climbed down backwards and held your hand for the last bit. That evening she went back by herself, when she thought that nobody could see, and jumped.",
          mood: 7,
        },
      ],
    }),
  },
  station: {
    after: { key: "next", years: 9 },
    when: (s, q) => beeAge(s, q) <= 17,
    scene: (s, q) => ({
      title: "Five in the morning",
      text: `Bee’s at your door with a rucksack on. She’s ${beeAge(s, q)}. There’s somebody she’s got to meet, in the city. He’s older. There’s a train at six, and she’d like a lift to it. “You can’t tell them,” says Bee.`,
      answers: [
        {
          label: "Drive her to the train",
          line: "She didn’t say a word in the car. You gave her your sandwich. You had breakfast with Marjorie and Bertie at nine, and passed the jam, and by ten they’d rung the police.",
          mood: -10,
        },
        {
          label: "Wake Marjorie",
          line: "Marjorie came out in one shoe. There was shouting, and then there wasn’t, which was worse. Bee looked at you through the car window all the way up the lane.",
          mood: -6,
        },
        {
          label: "Put the kettle on, and wait with her",
          line: "You made tea. You didn’t say anything clever. At ten to six she said, “I don’t think I like him very much,” and went back to bed.",
          mood: 8,
          yours: 4,
        },
      ],
    }),
  },
  platform: {
    after: { key: "station", years: 8, answers: [0] },
    scene: (s, q) => ({
      title: "Half a sandwich",
      text: `Bee’s ${beeAge(s, q)}, and she’s brought you a sandwich. “He never came,” she says. “I sat on that platform until the police did. I had your sandwich. I thought, well, somebody knows where I am.” She’s never told Marjorie who drove.`,
      answers: [
        {
          label: "Tell her that you should have woken Marjorie",
          line: "“Yes,” said Bee. “You should’ve.” She thought about it. “I’d never have spoken to you again, though.” She’s told Marjorie now. So have you.",
          mood: 6,
          yours: 5,
        },
        {
          label: "Eat half of it",
          line: "You had half each, on the step. She’s as bad at sandwiches as you are. You’ve thought about that platform most years, and you told her so.",
          mood: 8,
        },
      ],
    }),
  },
  bag: {
    after: { key: "station", years: 8, answers: [1] },
    scene: (s, q) => ({
      title: "Five cents",
      text: `Bee’s ${beeAge(s, q)}. She’s got a summer job in the shop. She’s charged you for a carrier bag, and she’s charged you for the receipt. It’s the first thing that she’s said to you in ${s.age - did(q, "station")!.age} years.`,
      answers: [
        {
          label: "Say that you’d do it again",
          line: "“I know,” said Bee. “He’s in prison.” She gave you your receipt. “It’s still five cents.”",
          mood: 8,
          yours: 5,
        },
        {
          label: "Pay for the bag",
          line: "You bought a bag every day for two weeks. On the last morning there was one on your step, full of bags.",
          cash: -5,
          owe: true,
          mood: 9,
        },
      ],
    }),
  },
  tuesday: {
    after: { key: "next", years: 14 },
    scene: (s, q) => ({
      title: "Since Tuesday",
      text: `Marjorie’s next door on her own. Bertie died in March. She’d have let you know, she says, but it turned out that in ${since(s.age, q)} years nobody had got your address. She’s putting up ${places[q.place].shade}. She’s been putting it up since Tuesday.`,
      answers: [
        {
          label: "Take the other end",
          line: "It took you both until dark, and it was crooked. Marjorie looked at it for a long time. “That’s exactly how he did it,” she said.",
          energy: 10,
          mood: 6,
          yours: 6,
        },
        {
          label: "Ask what he was like in the winter",
          line: "You’d only ever known him in shorts. It turns out that he wore a tie every day for thirty years, and taught the deaf, and was frightened of geese. Marjorie talked until the stars came out.",
          mood: 8,
          yours: 4,
        },
      ],
    }),
  },
  jar: {
    post: true,
    after: { key: "tuesday", years: 5 },
    scene: (_, q) => ({
      title: "Your address",
      text: "There’s a letter from Marjorie Pinter. She’s got your address now, and she’s put it on the envelope in capitals. She’s moved in with Bee, and her knees have had enough of holidays. She’d like you to bring her some of it back. She doesn’t say some of what.",
      answers: [
        {
          label: `Send her ${places[q.place].jar}`,
          line: "It’s on her windowsill. Bee says that Marjorie’s told the doctor it’s medical.",
          mood: 7,
        },
        {
          label: "Fetch her, and take her for the day",
          line: "You had one afternoon. She sat in your folding chair, or hers. She didn’t say much. On the way home she said that it was smaller than it used to be, and could you go again.",
          cash: -300,
          energy: 15,
          mood: 12,
          yours: 5,
        },
      ],
    }),
  },
  staying: {
    after: { key: "next", years: 24 },
    scene: (s, q) => ({
      title: "Are you staying?",
      text: `There’s somebody of five on your side of the line. Bee’s behind her with ${places[q.place].shade} under one arm. Bee’s ${beeAge(s, q)}, which you’ve asked her not to be. “Are you staying?” says the small one.`,
      answers: [
        {
          label: "“Always”",
          line: "“Good,” said the small one, and moved in. She’s called Bertie. She’s already got your bottle opener.",
          mood: 14,
          yours: 8,
        },
        {
          label: "“Two weeks”",
          line: "“Mum said that you’d say that,” she said. “She says that you’ve been saying it since before I was born.” She’s called Bertie. She’s stronger than she looks.",
          mood: 14,
          yours: 5,
        },
      ],
    }),
  },
  keys: {
    after: { key: "offer", years: 10 },
    when: (_, q) => old(q),
    scene: (s, q) => {
      const p = places[q.place];
      const h = host(s, q);
      const who = heir(s, q);
      const bee = who === "Bee";
      const lump = q.own === undefined ? 0 : p.price * 2;
      return {
        title: "Forty keys",
        text: `${h.name}’s hands shake now when ${h.they} pours the tea. There are forty keys on the table, and only some of them are for anything. “I’m not doing another winter,” says ${h.name}. “Tell me who gets it, and I’ll stop worrying.”`,
        answers: [
          {
            label: `Buy it, and have ${bee ? "Bee" : "the family"} run it`,
            line: `You own ${p.name}. You own eleven kettles, and a goat that nobody had mentioned. ${who} runs it, and sends you a bill when you stay.`,
            cash: -p.price * 4,
            edge: 20,
            yours: 20,
            mood: 15,
            do: () => {
              q.own ??= s.age;
            },
          },
          {
            label: bee ? "“Bee”" : "“Your niece”",
            line: bee
              ? `${h.name} had never thought of it, and then couldn’t think why not. Bee cried so much that she had to do the forms twice.`
              : q.place === "lake"
                ? `“I’ve only got a nephew,” said ${h.name}. “He’s hopeless.” He thought about it. “He’ll be perfect.”`
                : `“She’s hopeless,” said ${h.name}, and thought about it. “She’ll be perfect.”`,
            edge: 12,
            yours: 8,
            mood: 10,
          },
          {
            label: "“Sell it, and go somewhere warm”",
            line: `${h.name} got a good price, from some people with a drone. ${lump ? `${up(p.yours)} went with it, and they paid you for that. ` : ""}There was a card at Christmas, with a palm tree. It said, “Too hot.”`,
            ...(lump ? { cash: lump } : {}),
            mood: -6,
            do: () => {
              q.gone = { age: s.age, how: "sold" };
              delete q.every;
              delete q.own;
            },
          },
        ],
      };
    },
  },
  newcomer: {
    after: { key: "keys", years: 8, answers: [0, 1] },
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "Exactly your face",
        text: `There’s somebody new in ${places[q.place].spare}. They’ve come on their own, with one bag. They’re standing where you stood, looking at it all with exactly your face. ${h.name} has seen it too. “Shall I tell them,” says ${h.name}, “or will you?”`,
        answers: [
          {
            label: "Tell them that it’s only two weeks",
            line: `“Only two weeks,” you said. “Yes,” they said. “Only two weeks.” ${h.name} had already put them down for next year, in pen.`,
            mood: 14,
          },
          {
            label: "Say nothing, and lend them your bottle opener",
            line: "You won’t be getting it back. You worked out years ago how that goes.",
            mood: 14,
            yours: 5,
          },
        ],
      };
    },
  },
  young: {
    soon: true,
    when: (s, q) => s.age - first(q) > 32 && old(q),
    scene: (s, q) => {
      const { host: n } = places[q.place];
      const man = q.place === "lake";
      return {
        title: "Young " + n,
        text: `${n} died in the spring. There’s somebody at the gate with ${n}’s keys and ${n}’s chin. “I’m Young ${n},” ${man ? "he" : "she"} says, and ${man ? "he’s" : "she’s"} fifty-four. “I’ve got a list of how it all works. It just says, ‘Ask ${places[q.place].yours}.’”`,
        answers: [
          {
            label: "Show where everything is",
            line: `You pointed out the stopcock, and the other stopcock, and the step that isn’t there. You hadn’t known how much you knew. Young ${n} wrote it all down and then asked where the pen was kept.`,
            energy: 10,
            yours: 12,
            mood: 6,
          },
          {
            label: `Do your impression of ${n}`,
            line: `You did the walk, and the voice. Young ${n} laughed, and looked out at the weather for a bit, and then asked you to do the voice again.`,
            yours: 6,
            mood: 8,
          },
        ],
      };
    },
  },
  offer: {
    when: (_, q) => old(q) && q.went.length >= 6 && q.yours >= 32,
    soon: true,
    scene: (s, q) => {
      const p = places[q.place];
      const h = host(s, q);
      return {
        title: "On the back of a bill",
        text: `${h.name} has written a number on the back of a bill and pushed it across to you. It’s for ${p.yours}. “You might as well have it,” says ${h.name}. “Nobody else knows where the damp is.” ${p.catch}`,
        answers: [
          {
            label: `Buy ${p.yours}`,
            line: "You signed for it on the bonnet of a van. You walked all the way round the edge of it, twice. It isn’t any bigger. It’s yours.",
            cash: -p.price,
            mood: 14,
            yours: 15,
            do: () => {
              q.own = s.age;
            },
          },
          {
            label: "Say that you like being a guest",
            line: `“Nobody likes being a guest,” said ${h.name}, and folded up the bill. “It’s the soap.”`,
            mood: 2,
            yours: 3,
          },
        ],
      };
    },
  },
  kept: {
    post: true,
    when: (s, q) => q.went.length >= 3 && s.age - latest(q).age >= 4,
    scene: (s, q) => {
      const h = host(s, q);
      const p = places[q.place];
      return {
        title: "Not that I mind",
        text: `There’s a letter from ${h.name}. “It’s been empty since you stopped coming,” it says. “Not that I mind. I’ve told two couples that it’s damp.” There’s a photograph with it, of ${p.yours} with nobody in it.`,
        answers: [
          {
            label: "Send something towards it",
            line: `${h.name} sent back a receipt and a leaf.`,
            cash: -400,
            yours: 12,
            edge: 3,
            mood: 4,
          },
          {
            label: "Say that somebody else should have it",
            line: `${h.name} wrote back one word, and it was “Right.” There’ll be somebody else’s coat on the hook.`,
            yours: -25,
            mood: -6,
          },
        ],
      };
    },
  },
  piece: {
    post: true,
    after: { key: "rain", years: 9 },
    scene: (s, q) => ({
      title: "The piece",
      text: `You’ve found the missing piece. It was in the lining of your suitcase. You’ve carried it about for ${s.age - did(q, "rain")!.age} years, and told people the story at parties as if it was somebody else’s fault.`,
      answers: [
        {
          label: "Post it back, and own up",
          line: `${host(s, q).name} wrote to say that it fits. The whole thing’s on the wall now, with your letter next to it, where everybody can read it.`,
          yours: 8,
          mood: 8,
        },
        {
          label: "Keep it, and say nothing",
          line: "It’s on your key ring. Whenever somebody tells you that there’s a piece missing, you say, “How annoying.”",
          mood: 9,
        },
      ],
    }),
  },
  rain: {
    odds: 0.7,
    when: (_, q) => q.went.length >= 2,
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "Two thousand pieces",
        text: `It’s rained for eleven days. There’s one jigsaw. It’s got two thousand pieces, and it’s a picture of rain. You’ve done it. There’s a hole in the middle, and no piece. “There was one last week,” says ${h.name}, and looks at everybody in turn.`,
        answers: [
          {
            label: "Look for it",
            line: `You had the cushions off and the floor up. You found eleven coins, a tooth and a ring. ${h.name} knew whose ring it was, and had to sit down.`,
            energy: 5,
            yours: 8,
            mood: 6,
          },
          {
            label: "Make one out of a cereal box",
            line: "You cut it out and painted it. It’s a bit blue. You can see it from the door.",
            yours: 4,
            mood: 7,
          },
        ],
      };
    },
  },
  dawn: {
    after: { key: "towel", years: 7 },
    scene: (s) => ({
      title: "Three in the morning",
      text: `You and Barnaby Thripp have both come down at three. It’s dark. You’re each holding a towel. You’re ${s.age} and he’s older than that, and there’s room here for forty people.`,
      answers: [
        {
          label: "Put yours down next to his",
          line: "You lay there side by side, not speaking, until the sun came up on both of you. “It’s better from that side,” said Barnaby Thripp at last. “I’ve never liked to say.”",
          mood: 12,
          yours: 5,
        },
        {
          label: "Race him for it",
          line: "You beat him by the length of a towel. He lay where he’d fallen. “Next year,” he said, into the ground.",
          odds: 65,
          fit: 2,
          mood: 10,
          lose: {
            line: "He went past you like a much younger man. You found out at breakfast that he’d been in training since April.",
            mood: 5,
          },
        },
      ],
    }),
  },
  thripp: {
    post: true,
    after: { key: "dawn", years: 6 },
    scene: () => ({
      title: "He’s ironed it",
      text: "There’s a flat parcel from Barnaby Thripp, with a stiff card in it. He’s had his hip done and he can’t manage the journey any more. It’s his towel. “You will find,” says the card, “that seven o’clock is perfectly adequate.”",
      answers: [
        {
          label: "Put it out next to yours, every time",
          line: "You put out both. People ask if anybody’s using that one. You say yes.",
          mood: 10,
          yours: 4,
        },
        {
          label: "Send him yours",
          line: "He wrote back by return. He says that it’s thin, and that he’s having it framed.",
          mood: 11,
        },
      ],
    }),
  },
  towel: {
    odds: 0.65,
    when: (_, q) => q.went.length >= 2,
    scene: () => ({
      title: "Somebody’s towel",
      text: "There’s a towel on your spot. It’s there at nine. It’s there at seven. You set an alarm, and it’s there at five, with a book on it, squared up to the edge. There’s a name in the book. It’s Barnaby Thripp.",
      answers: [
        {
          label: "Get up at four",
          line: "You lay down in the dark, in a jumper, in triumph. At ten past four somebody stood over you, breathing through his nose. “I see,” said Barnaby Thripp.",
          energy: 10,
          mood: 8,
        },
        {
          label: "Move it two metres to the left",
          line: "The next morning it was back, and it was your towel that was two metres to the left.",
          mood: 7,
        },
      ],
    }),
  },
  plaque: {
    after: { key: "bench", years: 5 },
    scene: () => ({
      title: "Did you know them?",
      text: "You’re on your bench. A stranger’s sat down next to you, read the brass plate, and taken off their hat. “Did you know them?” says the stranger, very quietly.",
      answers: [
        {
          label: "“Quite well”",
          line: "You told a few stories, nearly all of them good. The stranger shook your hand and said that you must miss them. You said that you had your moments.",
          mood: 14,
        },
        {
          label: "“It’s me”",
          line: "The stranger moved along a bit. Then they asked for a photograph, and then they asked if you’d mind looking down.",
          mood: 13,
        },
      ],
    }),
  },
  bench: {
    when: (_, q) => q.went.length >= 12 && q.yours >= 60,
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "A bench",
        text: `They’ve put up a bench for you. It’s a good one, in the best spot. There’s a brass plate on it with your name, and under that it says, “Who loved this place.” Loved. ${h.name} is very pleased with it.`,
        answers: [
          {
            label: "Ask about the “loved”",
            line: `“It’ll save doing it again,” said ${h.name}.`,
            mood: 9,
            yours: 4,
          },
          {
            label: "Sit on it, and say nothing",
            line: "It’s very comfortable. People lower their voices when they go past.",
            mood: 11,
          },
        ],
      };
    },
  },
  steps: {
    when: (s, q) => s.age >= 72 && q.went.length >= 8,
    scene: (_, q) => ({
      title: "Forty-one steps",
      text: `There are forty-one steps ${places[q.place].steps}. You’ve counted them every time. This year there are a good many more. You’ve stopped halfway to look at the view, and you’ve never looked at a view for so long.`,
      answers: [
        {
          label: "Let somebody take your bag",
          line: "A girl of nine took it, and then your arm, and told you about a beetle the whole way. You didn’t have to say a word, which was as well.",
          mood: 7,
        },
        {
          label: "Count them out loud",
          line: "You got to sixty-three. There was clapping from somewhere.",
          energy: 10,
          fit: 2,
          mood: 11,
        },
      ],
    }),
  },
};
