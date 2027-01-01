import type { Life } from "../life";
import { brood, isOwn, shift } from "../raising/state";
import { roll } from "../storyMix";
import { join, move, partner, playing, stop, type Pitch } from "./state";

// What an answer changes. Money, energy and odds are written on the button by events.ts.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  knee?: number;
  name?: number;
  room?: number;
  fit?: number;
  // How close you are to your partner, if you have one.
  love?: number;
  squad?: number;
  board?: number;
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
  after?: { key: string; years: number; answers?: number[]; won?: boolean };
  when?: (s: Life, q: Pitch) => boolean;
  scene: (
    s: Life,
    q: Pitch,
  ) => { title: string; text: string; answers: Answer[] };
};
const seasons = (s: Life) => s.football?.seasons ?? 0;
const answer = (q: Pitch, key: string) =>
  q.deeds.find((d) => d.key === key)?.answer;
const mascot = (s: Life) =>
  brood(s).find(
    (c) => isOwn(c) && c.age >= 5 && c.age <= 11 && !c.kid.place && !c.kid.gone,
  );
// Whether the league ever finds out is settled by the life’s seed.
const found = (s: Life) => roll(s.seed, "pitch:found") < 0.4;

const player: Record<string, Scene> = {
  agent: {
    odds: 0.9,
    when: (s) => playing(s) && seasons(s) >= 2,
    scene: () => ({
      title: "A man with three phones",
      text: "Solly Calder represents footballers. He has three phones and always answers the wrong one first. He says he can get you 30% more from your club. He keeps 15% of the lot.",
      answers: [
        {
          label: "Sign with Solly",
          line: "You signed with Solly Calder on the bonnet of his car. One of the phones rang to congratulate you.",
        },
        {
          label: "Speak for yourself",
          line: "You did your own talking. You asked for a parking space and got most of one.",
          room: 3,
        },
      ],
    }),
  },
  solly: {
    after: { key: "agent", years: 7, answers: [0] },
    when: (_, q) => q.agent === "solly",
    scene: () => ({
      title: "Something in the photocopier",
      text: "Osman, who does the kit, found a page in the photocopier. Your club has been paying Solly $1,500 a year that he never mentioned. Solly says it pays the rent of a winger from 1981 whose hips have gone. You ring the winger. It’s true.",
      answers: [
        {
          label: "Take Solly to court",
          line: "You won back the money. The winger moved in with his sister. Solly shook your hand outside and got into a taxi with all three phones ringing.",
          odds: 60,
          cash: 10500,
          mood: -3,
          lose: {
            line: "The judge said you’d signed it. Page nine. You had, in fact, signed page nine twice.",
            cash: -3000,
            mood: -8,
          },
        },
        {
          label: "Let him go, and say nothing",
          line: "You and Solly parted friends, or at least quietly. He still sends a calendar.",
          mood: -2,
        },
        {
          label: "Keep him, and see the books every year",
          line: "Solly brings the books every January in a carrier bag. You both pay the winger’s rent now. It’s in the accounts under ‘wing’.",
          mood: 5,
          room: 6,
        },
      ],
    }),
  },
  phone: {
    after: { key: "solly", years: 10, answers: [2] },
    scene: () => ({
      title: "The third phone",
      text: "Solly Calder has died. He left you the third phone. It was only for players who’d stopped playing. There are eleven numbers in it, and a note that says ‘Sundays’.",
      answers: [
        {
          label: "Ring all eleven on Sunday",
          line: "You rang all eleven. Nobody asked who you were. The winger talked for an hour about a cross he’d hit in 1979. You’ve done it every Sunday since.",
          energy: 10,
          mood: 8,
          room: 10,
        },
        {
          label: "Give it to the players’ union",
          line: "The union put the phone in a glass case. It rang for a while.",
          mood: -4,
        },
      ],
    }),
  },
  letter: {
    odds: 0.85,
    when: (s) => playing(s) && seasons(s) >= 2,
    scene: () => ({
      title: "Dear Number Nine",
      text: "Benny Gale is nine and has written to you every week since August. Most of it is about gloves. This week he asks what you do when you’re scared.",
      answers: [
        {
          label: "Write back by hand",
          line: "You told Benny Gale you count the floodlights. He wrote back that there were eleven and one was broken.",
          energy: 5,
          mood: 3,
        },
        {
          label: "Let the club send a signed photo",
          line: "The club sent Benny Gale a signed photo. It was signed by a machine that dots its i’s better than you do.",
        },
      ],
    }),
  },
  wedding: {
    after: { key: "letter", years: 16, answers: [0] },
    scene: () => ({
      title: "Eleven floodlights",
      text: "Benny Gale is a children’s nurse. He tells them to count the ceiling lights before the needle. He’s getting married in June and has kept a chair for whoever wrote him that letter.",
      answers: [
        {
          label: "Go to the wedding",
          line: "You sat between an aunt and a goalkeeper. Benny read your letter out. You’d spelled ‘floodlights’ wrong and nobody had ever told you.",
          cash: -300,
          mood: 14,
        },
        {
          label: "Send another letter instead",
          line: "You wrote four pages to Benny Gale. He read it on the bus and missed his stop, then wrote to tell you where he’d ended up.",
          mood: 7,
        },
      ],
    }),
  },
  column: {
    after: { key: "letter", years: 16, answers: [1] },
    scene: () => ({
      title: "To whom it may concern",
      text: "Benny Gale writes about football now, and he’s good. His first big column is about the player he wrote to every week. It’s called ‘To Whom It May Concern’, which is what it said on the photo.",
      answers: [
        {
          label: "Ring him up and say sorry",
          line: "Benny Gale let you finish. Then he asked what you do when you’re scared. It took you a while. He printed all of it.",
          mood: 4,
          name: 6,
        },
        {
          label: "Say you get a lot of post",
          line: "You told Benny Gale you got a lot of post. He printed that as well, on its own, in the middle of the page.",
          name: -10,
          mood: -5,
        },
      ],
    }),
  },
  needle: {
    odds: 0.85,
    when: (s) => playing(s) && s.age >= 22 && seasons(s) >= 3,
    scene: () => ({
      title: "A small sharp favour",
      text: "Your knee is the size of a grapefruit and it’s Friday. The club doctor has an injection. Gethin Odell, your manager, says it’s entirely up to you. He says it to the wall.",
      answers: [
        {
          label: "Take the injection · hard on your knee",
          line: "You played on Saturday and felt nothing at all, including the other team’s boots. On Sunday you came downstairs sitting down.",
          cash: 2000,
          knee: 25,
          name: 6,
          room: 4,
        },
        {
          label: "Sit it out",
          line: "You watched in a coat. Gethin didn’t speak to you until Wednesday, and then only about cones.",
          room: -6,
          knee: -5,
        },
      ],
    }),
  },
  claim: {
    after: { key: "needle", years: 18, answers: [0] },
    scene: () => ({
      title: "Thirty-one knees",
      text: "Thirty-one players are suing the club over the injections. They’d like you to be the thirty-second. Gethin is past eighty and named on every page. He’s written to say he still can’t look at that wall.",
      answers: [
        {
          label: "Join the case",
          line: "The club settled. The money bought a stairlift for your future. You have not told your present about it.",
          odds: 60,
          cash: 22000,
          lose: {
            line: "The notes had been lost in a flood, on a hill. The judge was very sorry.",
            cash: -2000,
            mood: -8,
          },
        },
        {
          label: "Go and see Gethin instead",
          line: "Gethin made tea and carried it in very carefully. He’d taken the injection too, in 1964. He showed you the knee. You compared them like fish.",
          mood: 8,
          room: 5,
        },
      ],
    }),
  },
  young: {
    odds: 0.9,
    when: (s) => playing(s) && s.age >= 27 && seasons(s) >= 4,
    scene: () => ({
      title: "Seventeen",
      text: "Bex Lorne has joined the first team. She’s seventeen, left-footed and quicker than you ever were. She plays where you play. She’s stayed behind to ask how you lose a marker.",
      answers: [
        {
          label: "Show her everything you know",
          line: "You showed Bex Lorne the lot. It took forty minutes. You’d thought there was more of it.",
          room: 9,
          mood: 2,
        },
        {
          label: "Tell her it can’t be taught",
          line: "You told Bex Lorne it can’t be taught. She thanked you. You heard her out there until the lights went off.",
          room: -6,
        },
      ],
    }),
  },
  bench: {
    after: { key: "young", years: 22, answers: [0] },
    when: (_, q) => q.role !== "player" && !q.left && !q.bannedTo,
    scene: () => ({
      title: "A chair beside hers",
      text: "Bex Lorne has been put in charge of the national side. She can have anyone she wants next to her for the tournament. She’s rung you. “I still use the thing with the shoulder,” she says.",
      answers: [
        {
          label: "Sit beside her for the summer",
          line: "You sat next to Bex Lorne for five matches. In the last she turned to ask you something, saw your face and did it anyway. They came third.",
          energy: 15,
          cash: 18000,
          name: 10,
          mood: 12,
        },
        {
          label: "Tell her she doesn’t need you",
          line: "Bex Lorne said she knew that. She’d wanted you to see it, that was all. You watched it at home, doing the thing with your shoulder.",
          mood: 2,
        },
      ],
    }),
  },
  radio: {
    after: { key: "young", years: 12, answers: [1] },
    scene: () => ({
      title: "Nobody",
      text: "Bex Lorne has scored a hundred goals for the national side. On the radio they ask who taught her to lose a marker. “Nobody,” she says. “I asked somebody once.” They’ve played it all morning.",
      answers: [
        {
          label: "Write and tell her you’re sorry",
          line: "You wrote that you’d been frightened of her. Bex Lorne sent back one word, and it was “Finally.” Under it she’d put her number.",
          mood: 6,
          room: 5,
        },
        {
          label: "Turn the radio off",
          line: "You turned the radio off. It was on in the shop. It was on in the taxi.",
          mood: -6,
        },
      ],
    }),
  },
  prosper: {
    odds: 0.7,
    when: (s) => playing(s) && seasons(s) >= 3 && s.age >= 21,
    scene: () => ({
      title: "A nice quiet draw",
      text: "A man called Prosper has bought you a coffee you didn’t ask for. He’d like the derby to finish level. Your team-mate Wes has already said yes. Wes has a baby in hospital, and Prosper knows the ward.",
      answers: [
        {
          label: "Take the money · 40% chance it ever comes out",
          line: "The derby finished one–all. You had a chance in the last minute and made it look very difficult. Wes wouldn’t get changed with the rest of you.",
          cash: 15000,
          mood: -8,
        },
        {
          label: "Say no, and keep it to yourself",
          line: "You left the coffee. You didn’t tell anybody, and for a while you looked at Wes when he wasn’t looking.",
          mood: -3,
        },
        {
          label: "Report it · Wes will be banned",
          line: "You told the league. They arrested Prosper in a garden centre. Wes was banned for life by lunchtime and cleared his peg while you were all out training.",
          room: -8,
          mood: -4,
        },
      ],
    }),
  },
  inquiry: {
    after: { key: "prosper", years: 5, answers: [0] },
    when: (s) => found(s),
    scene: () => ({
      title: "A gap shaped like a derby",
      text: "Two people from the league have spread your bank statements across your kitchen table. They’re polite. One of them moved your fruit bowl. Wes has already told them his half.",
      answers: [
        {
          label: "Tell them all of it · two-year ban",
          line: "You told them all of it. You paid the money back and were banned for two years. Your name went in a drawer with Wes’s. You slept for eleven hours.",
          cash: -15000,
          room: -20,
          name: 5,
          mood: 3,
          owe: true,
        },
        {
          label: "Deny it · banned for life if they don’t believe you",
          line: "They didn’t believe you, but they couldn’t prove it. Wes went down for the pair of you. At the door one of them put the fruit bowl back.",
          odds: 40,
          mood: -14,
          room: -10,
          lose: {
            line: "Prosper kept receipts. You were banned from football for life. They read it out on the news between a flood and the weather.",
            mood: -22,
            room: -40,
            name: 8,
          },
        },
      ],
    }),
  },
  card: {
    after: { key: "prosper", years: 8, answers: [0] },
    when: (s) => !found(s),
    scene: () => ({
      title: "Season’s greetings",
      text: "Prosper sends a Christmas card every year. It has a robin on it. This year there’s a list of fixtures inside, with one of them underlined, and ‘For old times’.",
      answers: [
        {
          label: "Take the card to the league, and own up",
          line: "You took them the card and told them why he’d sent it to you. They kept the money and took Prosper. The robin was Exhibit B.",
          cash: -15000,
          room: -10,
          mood: 9,
          owe: true,
        },
        {
          label: "Burn it",
          line: "You burned the card in the sink. The next year’s came with your new address on it.",
          mood: -7,
        },
      ],
    }),
  },
  asked: {
    after: { key: "prosper", years: 9, answers: [1] },
    scene: () => ({
      title: "Did you know?",
      text: "Wes was caught in the end, on his own. His wife has come to your door with a girl of nine who is very well and wants to see your medals. She waits until the girl’s in the other room. “Did you know?”",
      answers: [
        {
          label: "Tell her you knew",
          line: "You said you’d known the whole time. She nodded as if it was a bill she’d been expecting. The girl left wearing one of your medals, and you let her.",
          mood: 3,
          room: -5,
        },
        {
          label: "Tell her you didn’t",
          line: "You said you’d had no idea. She said that was good. You’ve thought about how she said ‘good’.",
          mood: -9,
        },
      ],
    }),
  },
  parcel: {
    after: { key: "prosper", years: 9, answers: [2] },
    scene: () => ({
      title: "Sign here",
      text: "The man at your door has a parcel, a van and a bad back. It’s Wes. Neither of you says so. He holds out the little screen for you to sign.",
      answers: [
        {
          label: "Ask him in",
          line: "Wes stayed for two cups. The baby’s nine and keeps goal. “I’d have told on me,” he said, and had to go, because he had forty more to do before dark.",
          mood: 8,
          room: 4,
        },
        {
          label: "Sign for it",
          line: "You signed. Wes looked at the signature for a second longer than he needed to. You’d both been taught to do them big, for children.",
          mood: -6,
        },
      ],
    }),
  },
  armband: {
    odds: 0.95,
    when: (s, q) => playing(s) && seasons(s) >= 4 && q.room >= 40,
    scene: () => ({
      title: "The armband",
      text: "Orla Stokes has captained the side for fourteen years. She has headed away everything that came near her, including a drone. She’s stopping in May. She’s holding out the armband and not quite letting go of it.",
      answers: [
        {
          label: "Take it",
          line: "Orla Stokes put the armband on you herself. “It’s mostly parking,” she said. Then she went out and headed one off the line, for luck.",
          energy: 10,
          room: 14,
          name: 6,
        },
        {
          label: "Say you only want to score goals",
          line: "Orla Stokes said that was fair, and the best excuse she’d heard. The goalkeeper got it. He wore it round his glove.",
          room: -3,
        },
      ],
    }),
  },
  twice: {
    after: { key: "armband", years: 16 },
    scene: () => ({
      title: "The one about the derby",
      text: "Orla Stokes has rung to tell you about the derby where the lights went out and she headed one in by ear. She tells it very well. She told it very well yesterday, at about the same time.",
      answers: [
        {
          label: "Drive her to see somebody",
          line: "You drove Orla Stokes to the clinic. They asked her to draw a clock. She drew a pitch, and put you on it.",
          energy: 10,
          mood: -4,
          room: 4,
        },
        {
          label: "Let her tell it",
          line: "You let her tell it, and laughed where you’d laughed yesterday. She rang again on Friday.",
          mood: -3,
        },
      ],
    }),
  },
  thursdays: {
    after: { key: "twice", years: 5 },
    scene: () => ({
      title: "Thursdays",
      text: "Orla Stokes has dementia. The doctor thinks it was the heading, about forty thousand of them. She lives in a home with a garden. She doesn’t know her daughter on Mondays. She thinks you’re the physio.",
      answers: [
        {
          label: "Be the physio, every Thursday",
          line: "Every Thursday you ask Orla Stokes where it hurts, and she tells you, and you rub her shoulder. Once she looked at you and said, “You took the armband,” and then asked for the sponge.",
          energy: 15,
          mood: 5,
          room: 6,
        },
        {
          label: "Send flowers, and your love",
          line: "You sent flowers to Orla Stokes. Her daughter wrote to say thank you, and that Thursdays were quiet, if you ever had one.",
          mood: -6,
        },
      ],
    }),
  },
  eulogy: {
    after: { key: "thursdays", years: 5 },
    scene: () => ({
      title: "A church full of centre-halves",
      text: "Orla Stokes has died. Her daughter Skye has asked you to speak. The league has sent a wreath in the shape of a ball, and a man to ask you, kindly, not to mention heading.",
      answers: [
        {
          label: "Say what killed her · the league will drop you",
          line: "You said forty thousand. You said it twice, because it was a big church. The man from the league looked at the wreath. Nobody in football rang you for a year, and then the letters started coming, from wives.",
          room: -20,
          name: 10,
          mood: 4,
        },
        {
          label: "Tell the one about the derby",
          line: "You told the one about the derby and the lights. You told it nearly as well as she did. Everyone laughed in the right place except Skye, who’d wanted something else.",
          mood: 2,
          room: 5,
        },
      ],
    }),
  },
  rule: {
    after: { key: "eulogy", years: 7, answers: [0] },
    scene: () => ({
      title: "The Stokes rule",
      text: "Children under twelve aren’t allowed to head the ball any more. It’s called the Stokes rule. Your speech was read out in the room where they voted. The first match is on Saturday, and Skye has two folding chairs.",
      answers: [
        {
          label: "Sit with Skye",
          line: "A long ball came over and fourteen children ducked. Skye held on to your sleeve. It finished nine–eight. Nobody will ever know which of them you saved.",
          mood: 18,
          room: 15,
        },
        {
          label: "Watch from the car",
          line: "You watched through the windscreen. A ball came over and they all ducked at once, like grass. You stayed until somebody took the nets down.",
          mood: 12,
          room: 10,
        },
      ],
    }),
  },
  petition: {
    after: { key: "eulogy", years: 7, answers: [1] },
    scene: () => ({
      title: "Nine thousand names",
      text: "Skye Stokes has spent seven years asking the league to stop children heading the ball. She has nine thousand names and a trolley to pull them in. She’s left a space at the top of page one.",
      answers: [
        {
          label: "Sign it, and say you’re sorry",
          line: "You signed at the top. Skye said her mum would have told you to use a proper pen. Then she lent you hers. It passed by two votes.",
          mood: 8,
          room: -4,
          name: 4,
        },
        {
          label: "Say it’s a different game now",
          line: "You said it was a different game now, with lighter balls. Skye thanked you and turned the trolley round. It had one bad wheel. You could hear it to the corner.",
          mood: -12,
        },
      ],
    }),
  },
  call: {
    odds: 1,
    soon: true,
    when: (s, q) =>
      playing(s) &&
      (s.football?.nationalSeasons ?? 0) >= 1 &&
      (s.football?.goals ?? 0) >= 5 &&
      q.name >= 18,
    scene: (s) => {
      const p = partner(s);
      return {
        title: "An envelope with a crest",
        text:
          "You’ve been picked for the national side. There’s a tournament in the summer. You’ve been practising the anthem in the bath and only ever knew the first verse." +
          (p ? ` It’s the same fortnight as ${p.name}’s birthday.` : ""),
        answers: [
          {
            label: "Go",
            line: "You put on the shirt and it was exactly the same as the ones in the shop. You hummed the second verse. The whole row was humming.",
            energy: 15,
            name: 15,
            mood: 14,
            love: -5,
          },
          {
            label: "Stay at home",
            line: p
              ? `You stayed for ${p.name}’s birthday. There was a cake shaped like a football, which might have been a joke. You had the good end of the sofa for the final.`
              : "You stayed at home and told them it was your knee. You watched the anthem standing up.",
            love: 12,
            name: -4,
            mood: -2,
          },
        ],
      };
    },
  },
  penalty: {
    after: { key: "call", years: 1, answers: [0] },
    when: (s) => playing(s),
    scene: () => ({
      title: "The last penalty",
      text: "Semi-final. Shoot-out. It’s come down to one. Eleven million people have stopped cooking. The keeper has dived to her left for the last three. Somebody has to walk up there.",
      answers: [
        {
          label: "Shoot to her right",
          line: "She went left. It went right. For about a second there was no sound anywhere in the country, and then you were at the bottom of a heap with somebody’s boot in your ear.",
          odds: 65,
          cash: 12000,
          name: 30,
          mood: 22,
          lose: {
            line: "It hit the post. It’s a small sound. You’ll be able to pick it out of any other sound for the rest of your life.",
            name: 25,
            mood: -26,
          },
        },
        {
          label: "Chip it down the middle",
          line: "You chipped it down the middle, so slowly that a man in the crowd had time to cover his eyes and uncover them. It went in. Your mouth was open the whole time.",
          odds: 50,
          cash: 12000,
          name: 40,
          mood: 26,
          lose: {
            line: "She’d stood still. She caught it in one hand, like a set of keys. It’s the most watched thing you’ve ever done.",
            name: 32,
            mood: -30,
          },
        },
        {
          label: "Look at your boots until someone else goes",
          line: "The left-back went. She was twenty. She missed. On the bus nobody asked why it hadn’t been you, and they all took turns not asking.",
          mood: -12,
          room: -8,
        },
      ],
    }),
  },
  potato: {
    after: { key: "penalty", years: 2, won: false },
    when: (_, q) => !q.left,
    scene: () => ({
      title: "Salt and vinegar",
      text: "A crisp company would like you to miss it again, for an advert, dressed as a potato. They’ve rebuilt the goal. They’ve found the actual post.",
      answers: [
        {
          label: "Be the potato",
          line: "You missed it nineteen times dressed as a potato. On the twentieth it went in by accident, and the whole crew cheered, and you had to go and stand behind a van.",
          cash: 16000,
          name: 8,
        },
        {
          label: "Tell them no",
          line: "You said no. They used an actor. He’s very good. He’s been in things since.",
          mood: 2,
        },
      ],
    }),
  },
  keeper: {
    after: { key: "penalty", years: 14, won: false },
    scene: () => ({
      title: "A postcard from the other end",
      text: "It’s from the keeper who saw your penalty off. She sells boats now. ‘It’s all anybody ever asks me about too,’ she’s written. ‘I had three children and I once pulled a man out of a canal. Lunch?’",
      answers: [
        {
          label: "Have lunch",
          line: "You had lunch, and then it was dark. She said she’d guessed. You said you had too. A waiter asked for a photo of the pair of you, and you both dived.",
          cash: -120,
          mood: 14,
        },
        {
          label: "Put the postcard on the fridge",
          line: "You put the postcard on the fridge. It’s been there through two fridges.",
          mood: 5,
        },
      ],
    }),
  },
  statue: {
    after: { key: "penalty", years: 9, won: true },
    scene: () => ({
      title: "A likeness",
      text: "They’ve made a statue of you outside the ground, taking the penalty. It’s under a sheet. You’ve been shown it early. It looks like somebody’s uncle returning a ham.",
      answers: [
        {
          label: "Unveil it, and keep a straight face",
          line: "The sheet came off. There was a silence, then a very small voice said, “Who’s that?” People leave hams there now. You’ve taken some home.",
          name: 6,
          mood: 8,
        },
        {
          label: "Ask whether it could be melted",
          line: "They melted it and made a bench. It’s a good bench. Nobody knows it was you, and you sit on yourself most Tuesdays.",
          name: -4,
          mood: 6,
        },
      ],
    }),
  },
  hedge: {
    odds: 0.85,
    when: (_, q) => q.name >= 45 && !q.left,
    scene: (s) => {
      const p = partner(s);
      return {
        title: "The man in the hedge",
        text:
          "There’s a photographer in your hedge. He’s been there since Tuesday." +
          (p
            ? ` ${p.name} took him a cup of tea before working out what he was for.`
            : " You’d been waving at him. You thought he was from the council."),
        answers: [
          {
            label: "Sell him one good picture",
            line: "You sold him a picture of breakfast. It ran across two pages, with an arrow pointing at the cheap butter.",
            cash: 4000,
            name: 6,
            love: -8,
          },
          {
            label: "Take him to court",
            line: "The judge gave you the hedge and ten metres either side. He waves from ten metres and a bit.",
            cash: -2500,
            love: 8,
            mood: 3,
          },
          {
            label: "Get used to it",
            line: p
              ? `You got used to it. You and ${p.name} draw the curtains at four now, and speak a bit more quietly than you used to.`
              : "You got used to it. You draw the curtains at four now, and sing a bit more quietly than you used to.",
            love: -5,
            mood: -5,
          },
        ],
      };
    },
  },
  boots: {
    odds: 0.75,
    when: (s, q) => playing(s) && q.name >= 28,
    scene: () => ({
      title: "Half a size small",
      text: "A boot company wants its name on your feet for a year. The boots are orange. They come in every size except the ones people are.",
      answers: [
        {
          label: "Wear them · hard on your knee",
          line: "You wore the orange boots for a year and walked like a heron. A shop sold nine thousand pairs, all of them returned.",
          cash: 9000,
          knee: 12,
          name: 5,
        },
        {
          label: "Keep the old ones",
          line: "You kept your old boots. Osman has glued them so often that they’re mostly Osman.",
          room: 4,
        },
      ],
    }),
  },
  socks: {
    odds: 0.8,
    when: (s) => playing(s) && seasons(s) >= 4,
    scene: () => ({
      title: "The kit room",
      text: "Fergal, the goalkeeper, is sitting on the floor of the kit room in the dark. He hasn’t slept since he let that one through his legs. He says he’s fine. He says it to a sock.",
      answers: [
        {
          label: "Sit down next to him",
          line: "You sat on the floor with Fergal until the building was locked. He talked at about nine o’clock. In the morning you went with him to see the doctor.",
          energy: 10,
          mood: 2,
          room: 6,
        },
        {
          label: "Tell the club doctor, quietly",
          line: "The doctor went and found Fergal. He was off for the rest of the season. He knew it was you, and nodded at you across the car park.",
          room: 2,
        },
        {
          label: "Say you only came in for socks",
          line: "You said you’d only come for socks. You took some. They weren’t even yours.",
          mood: -7,
        },
      ],
    }),
  },
  cafe: {
    after: { key: "socks", years: 8, answers: [0, 1] },
    scene: () => ({
      title: "Fergal’s",
      text: "Fergal has a café with a crossbar for a counter. On Mondays, after closing, it’s for anybody who’s fine and has been saying so to a sock. Forty people come. He’d like you to go first tonight.",
      answers: [
        {
          label: "Go first",
          line: "You said a thing out loud in Fergal’s café that you’d never said in a kitchen. Someone passed the biscuits. The next person started, “Same as that, really.”",
          energy: 5,
          mood: 12,
        },
        {
          label: "Do the washing-up instead",
          line: "You washed forty mugs and heard all of it through the hatch. Fergal dried. He didn’t say anything either. It’s a very good café.",
          mood: 7,
        },
      ],
    }),
  },
  gritter: {
    after: { key: "socks", years: 4, answers: [2] },
    scene: () => ({
      title: "The gritter",
      text: "It’s five in the morning and the gritter has stopped outside your house. Fergal’s driving. He left football without telling anyone why. He’s seen your light on. He holds up a sock.",
      answers: [
        {
          label: "Go out to him in your slippers",
          line: "You rode round the ring road with Fergal until it was light. You said you should have sat down. “You should,” he said, and let you work the salt.",
          mood: 8,
        },
        {
          label: "Wave from the window",
          line: "You waved. Fergal waved back and did your road twice. Nobody on it has slipped since.",
          mood: -3,
        },
      ],
    }),
  },
  tunnel: {
    odds: 0.9,
    when: (s) => playing(s) && !!mascot(s),
    scene: (s) => {
      const c = mascot(s)!;
      return {
        title: "Today’s mascot",
        text: `${c.name} is today’s mascot. The kit comes down to the ankles. In the tunnel, in front of everyone, ${c.name} takes your hand and asks if you’re going to be any good.`,
        answers: [
          {
            label: "Say you’ll try",
            line: `You said you’d try. ${c.name} said that was what Fridays were for. You ran further that day than you had in a year.`,
            mood: 10,
            do: () => shift(s, c, { warm: 8, trust: 4 }),
          },
          {
            label: "Say probably not",
            line: `You said probably not. “That’s all right,” said ${c.name}, and squeezed. You scored off your face.`,
            mood: 12,
            do: () => shift(s, c, { warm: 6, trust: 8 }),
          },
        ],
      };
    },
  },
  hook: {
    odds: 1,
    when: (s) => playing(s) && s.age >= 31 && seasons(s) >= 5,
    scene: (s, q) => ({
      title: "An empty hook",
      text:
        "Your shirt isn’t on its hook. " +
        (answer(q, "young") === undefined
          ? "It’s on somebody who had your poster."
          : "Bex Lorne is wearing it. It fits her.") +
        " Gethin says it’s only for Saturday. You’ve heard him say that to other people.",
      answers: [
        {
          label: "Fight to get it back",
          line: "You were first in and last out for three months. In March the shirt was back on the hook. Nobody mentioned it. Osman had ironed it.",
          energy: 20,
          odds: 45,
          name: 8,
          mood: 12,
          lose: {
            line: "You were first in and last out for three months. In March they moved your hook nearer the door.",
            knee: 12,
            mood: -10,
          },
        },
        {
          label: "Sit on the bench and help from there",
          line: "You sat on the bench and shouted useful things. By spring they were looking over at you before they looked at Gethin.",
          room: 12,
          name: -5,
        },
        {
          label: "Stop now, while it’s your idea",
          line: "You told Gethin you were stopping. He looked at you, for once, instead of the wall. You left your boots under the hook.",
          mood: -4,
          do: () => stop(s, "choice"),
        },
      ],
    }),
  },
  surgeon: {
    odds: 1,
    soon: true,
    when: (s, q) => playing(s) && q.knee >= 55,
    scene: (s) => ({
      title: "Bone on bone",
      text: "The surgeon puts your knee up on the screen and doesn’t say anything for a bit. Then she asks what you do for a living, and whether you could do something else.",
      answers: [
        {
          label: "Stop playing today",
          line: "You stopped that day. You’d already played your last match and hadn’t known. You tried to remember it. It had rained.",
          mood: -10,
          do: () => stop(s, "knee"),
        },
        {
          label: "Play on · if it goes, it goes for good",
          line: "It held. You strapped it, iced it and talked to it on stairs. The surgeon sent a card that just said ‘Well.’",
          odds: 55,
          knee: -8,
          name: 5,
          mood: 6,
          lose: {
            line: "It went in the fourth minute, with nobody near you. The whole ground heard it. Both sets of supporters clapped you off, and that’s how you knew.",
            knee: 100,
            fit: -25,
            mood: -20,
            do: () => stop(s, "knee"),
          },
        },
      ],
    }),
  },
};

// Where football runs into the other things you do with your life.
const crossings: Record<string, Scene> = {
  scarf: {
    odds: 0.9,
    when: (s) =>
      playing(s) &&
      (s.terrace?.seasons ?? 0) >= 3 &&
      s.terrace?.gone === undefined &&
      s.terrace?.folded === undefined,
    scene: () => ({
      title: "The wrong scarf",
      text: "There’s a photo of you on the terrace at Marrow Town, in the scarf, crying at a corner. Your own supporters have seen it. They’ve made it into a flag.",
      answers: [
        {
          label: "Say everybody comes from somewhere",
          line: "You said everybody comes from somewhere. Your supporters thought about it and kept the flag. Marrow Town got one too.",
          name: 7,
          mood: 5,
        },
        {
          label: "Say it’s your cousin",
          line: "You said it was your cousin. Next Saturday there were four hundred people in the crowd with a sign for your cousin.",
          name: 4,
          mood: 3,
        },
      ],
    }),
  },
  chant: {
    odds: 0.9,
    when: (s) => playing(s) && !!s.band && s.band.split === undefined,
    scene: () => ({
      title: "New words",
      text: "The crowd have started singing one of your band’s songs at you. They’ve changed the words. The new ones are about your first touch, and they scan better.",
      answers: [
        {
          label: "Play their version on stage",
          line: "You played their version on stage. It’s the first time the back of the room has known the second verse.",
          name: 8,
          mood: 8,
        },
        {
          label: "Ask them politely to stop",
          line: "You asked them politely to stop. There’s now a third verse, about you asking politely.",
          mood: -3,
          name: 4,
        },
      ],
    }),
  },
  dancer: {
    odds: 0.9,
    when: (s) => playing(s) && !!s.acting && s.acting.left === undefined,
    scene: () => ({
      title: "Not quite right for it",
      text: "They’re making a film about a footballer and you read for the part. The director loved it. They’ve gone with a dancer, who looks more like someone who plays football.",
      answers: [
        {
          label: "Teach the dancer to fall over",
          line: "You taught the dancer to fall over. He won an award for it. He thanked “the person who pushed me”.",
          cash: 3500,
          energy: 10,
          mood: 3,
        },
        {
          label: "Wish them well",
          line: "You wished them well. In the film the footballer scores with his hand and nobody mentions it.",
          mood: 2,
        },
      ],
    }),
  },
  source: {
    odds: 0.9,
    when: (s, q) =>
      playing(s) &&
      q.name >= 20 &&
      !!s.gossip &&
      !s.gossip.named &&
      !s.gossip.outed &&
      !s.gossip.ended,
    scene: (s) => ({
      title: "A tip about you",
      text: "Somebody has sent your anonymous account a tip. It’s about you. It’s a photo of you losing an argument with a parking meter, and it’s the best thing the account’s had in months.",
      answers: [
        {
          label: "Post it",
          line: "You posted yourself. Everyone agreed that whoever ran the account must really hate you. You replied that you had it coming.",
          name: 8,
          mood: 6,
          do: () => {
            s.gossip!.readers = Math.min(60000, s.gossip!.readers + 800);
          },
        },
        {
          label: "Lose it",
          line: "You lost the photo. It’s the only time the account has ever shown any mercy.",
          mood: 1,
        },
      ],
    }),
  },
};

const afterwards: Record<string, Scene> = {
  gate: {
    odds: 1,
    soon: true,
    when: (s, q) =>
      !!q.stopped &&
      q.stopped.how !== "ban" &&
      seasons(s) >= 5 &&
      s.age > q.stopped.age &&
      s.age <= q.stopped.age + 4,
    scene: (_, q) => {
      const crowd = 400 + q.name * 150;
      return {
        title: "Your testimonial",
        text: `They’ve given you a match of your own, to say thank you. ${crowd.toLocaleString("en-AU")} people have come. Everybody’s letting you score. Afterwards Osman brings you the gate money in a kit bag.`,
        answers: [
          {
            label: "Keep the gate money",
            line: "You kept it. You’d earned it, and said so, and nobody had said you hadn’t. You scored four. One keeper had moved the goal for you.",
            cash: crowd,
            mood: 6,
          },
          {
            label: "Give it to the children’s ward",
            line: "You gave it to the children’s ward. They bought a machine with a small brass plate on it. You go past it sometimes, and it hums.",
            mood: 10,
            room: 12,
            name: 5,
          },
        ],
      };
    },
  },
  saturday: {
    odds: 0.95,
    when: (_, q) => q.role === "free" && !!q.stopped,
    scene: (s) => {
      const p = partner(s);
      return {
        title: "Ten to three",
        text:
          "It’s ten to three on a Saturday and you’re in the kitchen in full kit. You don’t remember deciding to." +
          (p
            ? ` ${p.name} has seen, and has very kindly gone to look for something upstairs.`
            : " The kettle’s boiled twice."),
        answers: [
          {
            label: "Walk to the park and ask for a game",
            line: "Some people in the park were one short. Nobody knew you. You passed it about for an hour, and an accountant called Lachie told you that you weren’t bad.",
            mood: 12,
            fit: 4,
          },
          {
            label: "Get changed before anyone says anything",
            line: "You got changed and folded it. You had toast. At three exactly you stopped chewing.",
            mood: -8,
          },
        ],
      };
    },
  },
  release: {
    odds: 1,
    when: (_, q) => q.role === "youth" && q.years.youth >= 3,
    scene: () => ({
      title: "Tomasz",
      text: "The club is letting Tomasz go. He’s fifteen. He’s never missed a session and he’s never quite been good enough, and everybody has known for a year except him. The club usually sends a letter.",
      answers: [
        {
          label: "Tell him yourself",
          line: "You told Tomasz on the touchline. He asked if he could still finish the session. You ran it for another hour. Nobody else could see.",
          energy: 10,
          mood: -5,
          room: 5,
        },
        {
          label: "Let them send the letter",
          line: "The letter went on Friday. Tomasz turned up on Saturday with his boots, because he hadn’t opened the post.",
          mood: -10,
        },
      ],
    }),
  },
  cones: {
    after: { key: "release", years: 9, answers: [0] },
    scene: () => ({
      title: "Tomasz’s team",
      text: "Tomasz coaches the under-nines at the rec. They’re hopeless and there’s a waiting list to join. He’s never let one of them go. He’d like you to come and give out the medals. There’s a medal for turning up in goal.",
      answers: [
        {
          label: "Give out the medals",
          line: "You gave out twenty-two medals. Tomasz had one left over. He put it on you, and said it was for finishing the session.",
          mood: 16,
        },
        {
          label: "Send a bag of balls",
          line: "You sent forty footballs. Tomasz sent back a photo of twenty-two children, each trying to hold two.",
          cash: -400,
          mood: 7,
        },
      ],
    }),
  },
  garage: {
    after: { key: "release", years: 9, answers: [1] },
    scene: () => ({
      title: "Tyres",
      text: "The man at the garage has fixed your tyre and won’t take any money, and won’t look at you either. The name on his overalls is Tomasz.",
      answers: [
        {
          label: "Say you should have told him yourself",
          line: "“Yes,” said Tomasz. He went on wiping his hands. Then he asked if he’d been close. You told him the truth. He said it was better than wondering.",
          mood: 4,
        },
        {
          label: "Leave the money on the counter",
          line: "You left the money. It came in the post on Friday, in an envelope with the club’s old address crossed out.",
          mood: -9,
        },
      ],
    }),
  },
  nephew: {
    odds: 0.9,
    when: (_, q) => q.role === "boss",
    scene: () => ({
      title: "The owner’s nephew",
      text: "Dutch Corrigan owns the club, two car washes and a boat. He has a nephew called Ozzie who’s always wanted to be a striker. Ozzie is thirty-four. Dutch asks if you’ve got a minute.",
      answers: [
        {
          label: "Pick Ozzie · weaker squad, happier owner",
          line: "You picked Ozzie. He waved to his uncle for the first ten minutes. In the eleventh the ball hit him and went in, and you’ll never hear the end of it.",
          squad: -10,
          board: 18,
          room: -4,
        },
        {
          label: "Say no · the owner won’t like it",
          line: "You said no. Dutch said he respected that. The heating in your office went off the next day.",
          board: -18,
          squad: 3,
          room: 6,
        },
      ],
    }),
  },
  bath: {
    odds: 0.8,
    when: (_, q) => q.role === "boss" && q.club!.seasons >= 1,
    scene: () => ({
      title: "The team bath",
      text: "It’s the morning of the derby. Your best player is asleep in the team bath with a traffic cone, and it isn’t one of yours. Kick-off’s in five hours.",
      answers: [
        {
          label: "Leave your best player out",
          line: "You left your best player out and lost two–nil. The rest of them were in bed by nine for a month.",
          squad: 5,
          board: -8,
        },
        {
          label: "Coffee, a cold shower, and hope",
          line: "Your best player scored twice and remembers neither. The cone’s in the trophy cabinet.",
          odds: 60,
          squad: 4,
          board: 10,
          mood: 6,
          lose: {
            line: "Your best player took a corner facing the wrong way. It was on the news. The cone was interviewed.",
            board: -20,
            mood: -6,
          },
        },
      ],
    }),
  },
  gas: {
    odds: 0.85,
    when: (_, q) => q.role === "boss" && q.club!.seasons >= 3,
    scene: () => ({
      title: "The man about the gas",
      text: "The club can’t pay the wages. A man’s come to cut off the gas and has stayed for training because he supports you. The owner’s boat is for sale. It’s been for sale since March.",
      answers: [
        {
          label: "Pay the wages yourself",
          line: "You paid the wages. You told nobody. The gas man told everybody. On Saturday they sang your name, and then the name of the gas man.",
          cash: -20000,
          room: 25,
          board: 40,
          squad: 6,
          mood: 8,
        },
        {
          label: "Sell your three best players",
          line: "You sold three of them on the Tuesday. They went round and shook hands with everyone, including the gas man. The lights stayed on.",
          squad: -18,
          board: 15,
        },
        {
          label: "Tell the players, and ask them to wait",
          line: "They waited eleven weeks. Somebody’s mum did the dinners. You’ve managed better teams and never liked one more.",
          odds: 50,
          squad: 10,
          room: 12,
          mood: 8,
          lose: {
            line: "Half of them had rent. They were very decent about it. You put the goalkeeper up front and lost seven–one.",
            squad: -25,
            board: -10,
          },
        },
      ],
    }),
  },
  bigger: {
    odds: 1,
    when: (_, q) => q.role === "boss" && q.won >= 1 && q.club!.id !== "glass",
    scene: (s) => ({
      title: "A better chair",
      text: "Glass Bay want you. It’s a bigger club with a stronger squad, a shorter temper and a chair that goes up and down. Your players have found out. They’ve gone very quiet, and tidied up.",
      answers: [
        {
          label: "Go to Glass Bay",
          line: "You went to Glass Bay. The chair goes up and down. On the first night you tried it for an hour, and rang Osman to tell him.",
          name: 10,
          room: -8,
          do: () => join(s, "glass"),
        },
        {
          label: "Stay where you are",
          line: "You told them you were staying. Nobody cheered. Someone put the kettle on, and it turned out they’d bought you a chair.",
          board: 25,
          room: 14,
          mood: 8,
        },
      ],
    }),
  },
  four: {
    odds: 0.95,
    when: (_, q) => q.role === "voice" && q.years.voice >= 2,
    scene: () => ({
      title: "Four minutes",
      text: "A nineteen-year-old has scored two own goals in one half. The producer’s in your ear. “Have some fun with it,” she says. “You’ve got four minutes.”",
      answers: [
        {
          label: "Have some fun with it",
          line: "You had some fun with it. You drew on the screen. It’s been watched six million times, twice by you.",
          name: 12,
          cash: 3000,
          room: -10,
        },
        {
          label: "Talk about something else",
          line: "You talked about the grass for four minutes. It turns out that you know a great deal about grass. The producer took out her earpiece.",
          name: -5,
          room: 8,
        },
      ],
    }),
  },
  worst: {
    after: { key: "four", years: 5, answers: [0] },
    scene: () => ({
      title: "My worst day",
      text: "He’s twenty-four and drives a digger. He’s asked for ten minutes and you’ve met him in a café. “You got four minutes out of my worst day,” he says. “I’d like to know if you remember my name.”",
      answers: [
        {
          label: "Tell him you don’t",
          line: "You said you didn’t. He told you it. It was Hugo. He said that was all he’d wanted, and finished your chips, and you let him.",
          mood: -4,
          room: 4,
        },
        {
          label: "Guess",
          line: "You guessed Callum. He stood up very slowly. He’d written the right one on a napkin and left it under the saucer.",
          mood: -12,
        },
      ],
    }),
  },
  nine: {
    odds: 1,
    when: (s, q) => s.age >= 64 && !!q.stopped && seasons(s) >= 4,
    scene: () => ({
      title: "Nine of you",
      text: "Osman has got the old team together. There are nine of you left. He’s ninety, and has brought all eleven shirts, washed, and laid two of them over chairs.",
      answers: [
        {
          label: "Play for ten minutes",
          line: "You played for ten minutes at the speed of furniture. You scored. Nine old people ran towards you, and it took them a while, and it was the best part.",
          energy: 10,
          odds: 75,
          mood: 18,
          lose: {
            line: "You played for four minutes and your knee said goodbye to the rest of you. They carried you off singing. You wouldn’t have missed it.",
            mood: 10,
            fit: -10,
            knee: 10,
          },
        },
        {
          label: "Be the referee",
          line: "You were the referee. You booked Osman for time-wasting. He said he was ninety, and you said that was no excuse.",
          mood: 14,
        },
      ],
    }),
  },
  good: {
    odds: 1,
    when: (s, q) => s.age >= 71 && !!q.stopped,
    scene: (s, q) => {
      const { goals, appearances } = s.football!;
      return {
        title: "Were you any good?",
        text: "A girl on the bus has been looking at you. She’s got a ball on her lap, in a net. “My mum says you used to play football,” she says. “Were you any good?”",
        answers: [
          {
            label: "Tell her the truth",
            line: `You told her: ${appearances} matches, ${goals} ${goals === 1 ? "goal" : "goals"} and ${q.knee >= 40 ? "one good knee" : "two decent knees"}. She counted it up. “That’s loads,” she said. You looked out of the window for a bit.`,
            mood: 10,
          },
          {
            label: "Ask her if she is",
            line: "She thought about it honestly. “Not yet,” she said. You told her that was the right answer. She got off two stops early to practise.",
            mood: 12,
          },
        ],
      };
    },
  },
};
export const scenes: Record<string, Scene> = {
  ...player,
  ...crossings,
  ...afterwards,
};
// Changes to the career itself that depend on which answer it was, and whether it came off.
export function settle(s: Life, key: string, n: number, won?: boolean) {
  const q = s.pitch!;
  if (key === "agent" && !n) q.agent = "solly";
  if ((key === "solly" && n < 2) || key === "phone") delete q.agent;
  if (key === "call" && !n) q.caps += 6;
  if (key === "eulogy" && !n && q.role === "voice") move(s, "free");
  if (key === "inquiry" && !n) {
    q.bannedTo = s.age + 2;
    if (!["player", "free"].includes(q.role)) move(s, "free");
  }
  if (key === "inquiry" && n === 1 && !won) {
    q.stopped = { age: s.age, how: "ban" };
    q.left = s.age;
    move(s, "free");
  }
}
