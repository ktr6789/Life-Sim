import type { Ctx, Scene } from "../context";
import { landingRisk } from "../odds";
import { flown, has } from "../state";

const mate = (c: Ctx) =>
  c.with("tibby") ? "Tibby" : c.with("baxter") ? "Baxter" : "Ged Vell";
const risky = (n: number) => (c: Ctx) =>
  Math.max(4, Math.round(n - c.o.ready / 5));
const murmur = (c: Ctx) => c.has("hid") && !c.has("honest");

export const up: Record<string, Scene> = {
  eve: {
    again: true,
    title: "The night before",
    text: (c) =>
      `${flown(c.o) ? "It’s the same room. It’s the same glass, and somebody’s cleaned it. They’ve left you the same jigsaw, with the same piece gone." : "You’ve been behind glass for two weeks, so as not to catch anything."} ${c.near ? `${c.near} is on the other side of it${c.kids ? `, with ${c.kids}` : ""}. You both put a hand up, and it’s like prison, but with better food.` : c.kids ? `${c.kids} ${c.many ? "are" : "is"} on the other side of it, with ${c.friend}. You put a hand up, and it’s like prison, but with better food.` : `${c.friend} has come to stand on the other side of it, and has brought crisps, and eats them at you.`} ${flown(c.o) ? "The envelope’s on the desk already. You both know what it’s for." : "There’s an envelope on the desk. Everybody writes one. It’s for if you don’t come back. Nobody says so. It’s called “the other form”."}`,
    answers: [
      [
        "Write it, and mean it",
        { mood: -2, deed: "letter", then: [["letter:found", 19]] },
        (c) =>
          c.has("letter")
            ? "There’s one in the safe already. You read it, and changed two words, and put it back."
            : "It took four goes. It’s in Bridie Strood’s safe, with your name on it. You’re allowed to burn it afterwards. Everybody says they will.",
      ],
      [
        "Write “back Tuesday”",
        { mood: 4 },
        "You won’t be back on a Tuesday. It was in the safe before you’d thought about that.",
      ],
      [
        "Leave it blank, and sleep",
        { ready: 3, body: 2 },
        "You slept for eight hours. Rask looked in at four, to see if you were awake, and seemed relieved, and a bit annoyed.",
      ],
      [
        (c) => `Give your seat to ${c.tibby ? "Tibby" : "the backup"}`,
        { seat: 0, crew: 14, tibby: 12, mood: -8, favour: -10, deed: "gave" },
        (c) =>
          `${c.tibby ? "Tibby" : "The backup"} went. You waved. You were very good at it. You’ve told people that you’d had a cold.`,
      ],
    ],
  },
  launch: {
    again: true,
    title: "Four hundred tonnes of argument",
    text: (c) =>
      `${flown(c.o) ? "You’re on your back again, with your knees up, on top of another one. Rask’s got a new crossword. Ged Vell’s got a new tune, and it’s worse." : "You’re on your back, on top of it, with your knees up. Rask’s doing a crossword. Ged Vell’s humming, and he’ll hum for six months."} ${c.with("tibby") ? "Tibby’s got hold of your sleeve and thinks you haven’t noticed. " : ""}${c.with("baxter") ? "Baxter’s practising the face. " : ""}Somebody on the radio starts counting, and it’s the wrong way round, and it’s for you.${flown(c.o) ? " It doesn’t get any more normal." : ""}`,
    answers: [
      [
        "Go",
        { mood: 14, energy: -25 },
        (c) =>
          flown(c.o)
            ? "Nine minutes. You’d forgotten how rude it was. Then it let go of you, and your arms came up by themselves, like somebody else’s, and you were so pleased to see them."
            : "It kicked you in the back for nine minutes. Then it stopped, and a pencil floated past, and Rask reached out and got it. “Without end,” she said. “Seven letters.”",
        [
          1,
          { fatal: true },
          "It kicked you in the back for seventy-one seconds. You had time to look at the others. People who knew you say that you’d have been pleased with that, as a last thing to do.",
        ],
      ],
      [
        "Say that something doesn’t feel right",
        { seat: 1, favour: -6, mood: -4 },
        "They took you all off and looked. It was a door. It was only a door. “Good,” said Rask, on the bus. “Do that every time.” Now there’s another year of it.",
      ],
    ],
  },
  toiletup: {
    title: "The other toilet",
    on: "orbit",
    text: "There are two toilets on Perch, for five people. One’s broken. That’s fine. That’s what the other one’s for. It’s half past two in the morning, by nobody’s clock in particular, and Ged’s hanging outside your bunk. He’s stopped humming.",
    answers: [
      [
        "Get your tools",
        { energy: -10, wear: -10, crew: 12 },
        "It was a fan the size of a biscuit. You were in there for six hours. They’d hung a sign up when you came out. It said SURGEON.",
      ],
      [
        "Tape it, and make a rota",
        { wear: 6, crew: -3 },
        "The rota’s lasted. People have stopped having soup.",
      ],
      [
        "Ask the ground to look at it",
        { wear: 3, work: 2, way: "book" },
        "The ground’s sent a page. It says to check that the fan’s on. It’s signed by eleven people.",
      ],
    ],
  },
  leak: {
    title: "Something is getting out",
    on: "orbit",
    text: "The pressure’s going down. It’s slow, like a bath with a bad plug. There’s a hole somewhere, and it’s smaller than a pea, and behind it there isn’t anything. Rask’s opened a bag of tea leaves and let them go. You’re all watching to see which way they’ll drift.",
    answers: [
      [
        "Follow the tea, however long it takes",
        { energy: -12, wear: -8, crew: 6 },
        "Nineteen hours. It was behind a photograph of somebody’s dog. You’ve put your thumb over space. It was cold, and it pulled a bit.",
      ],
      [
        "Shut the lab off, and lose the worms",
        { work: -14, wear: 2, way: "book" },
        "It stopped. The worms were on the other side. Nobody had really spoken to them. You all did, a little, through the door.",
      ],
      [
        "Go in there and find it by ear",
        { wear: -14, work: 6, fame: 4 },
        "It whistled. It was in C. You patched it with a teaspoon and some glue, and the teaspoon’s still there.",
        [
          risky(24),
          { body: -14, wear: 8, mood: -6, mark: "rough" },
          "It whistled, and then your ears did. They pulled you out by the ankles. You’ve got one good ear until further notice.",
        ],
      ],
    ],
  },
  toast: {
    title: "Can anybody smell toast?",
    on: "orbit",
    text: (c) =>
      `There’s no toaster. ${mate(c)} said it first, and then everybody could. Up here smoke doesn’t go up. It just stands about, and gets bigger. The alarm hasn’t gone off. The last three times it went off, there wasn’t anything there.`,
    answers: [
      [
        "Masks on, everything off, by the list",
        { work: -6, wear: -4, ready: 4, way: "book" },
        "It was a pump. It had been thinking about it for days. You sat in the dark in masks for five hours. Somebody started a quiz.",
      ],
      [
        "Pull the panels off until you find it",
        { wear: -10, crew: 6 },
        "The fourth panel was warm. You put your whole sleeve on it. You’ve kept the sleeve.",
        [
          risky(22),
          { body: -10, wear: 14, mark: "rough" },
          "The third panel was the one. It came out to meet you. You’ve got no eyebrows. In all the photographs from now on you look surprised.",
        ],
      ],
      [
        "Reset the alarm. It’s always nothing",
        { wear: 12, work: 4 },
        "It was nothing for nine days. Then a bank of lights went, with a pop. Rask found the panel behind it. She held it up, black, and didn’t say your name.",
      ],
    ],
  },
  walk: {
    title: "Outside",
    on: "orbit",
    text: (c) =>
      `There’s a bolt to turn. It’s on the outside. You go hand over hand, with ${mate(c)} on the other end of the wire, and below your boots it’s first the sea, then somewhere brown, then night. You get to the bolt. It won’t turn. You’ve got forty minutes of air you’re supposed to use, and some you aren’t.`,
    answers: [
      [
        "Leave it, and go in. It’s only a bolt",
        { wear: 6, crew: 4, way: "book" },
        "You went in. You were out there for four hours, and you’ll be out there for the rest of your life. Somebody else will get the bolt.",
      ],
      [
        "Use the rest of the air",
        { wear: -16, fame: 8, mood: 8, energy: -15 },
        "It gave. You felt it through your whole arm. You had six minutes left at the door. Nobody was talking on the loop. When you got the helmet off, everybody did.",
        [
          2,
          { fatal: true },
          "It gave, all at once, and so did the clip. They talked to you for as long as the radio would reach. You told them what you could see. You were quite clear, and you didn’t sound frightened. They’ve let your family have the tape.",
        ],
      ],
      [
        "Hit it",
        { wear: -10, mood: 6 },
        "There’s no sound out there. You felt it in your teeth. It turned. The ground asked what tool you’d used, and Rask told them that you’d lost signal.",
        [
          30,
          { wear: 10, favour: -5, deed: "spanner" },
          "The bolt turned. The spanner went. It’s the third-brightest thing in the sky on a clear night. It goes over every ninety minutes, and schools write in about it.",
        ],
      ],
    ],
  },
  valve: {
    title: "You left it open",
    on: "orbit",
    when: (c) => !c.has("valve") && !c.has("owned"),
    text: (c) =>
      `It’s four in the morning, and you’ve just thought of a valve. You get to it in eleven seconds. It’s open. You’d been the last one there, nine hours ago. Another hour, and none of you would have woken up. You close it. It clicks. Nobody’s stirred. ${mate(c)} is asleep with both arms floating, like somebody being robbed.`,
    answers: [
      [
        "Wake them up and tell them",
        { crew: 6, favour: -10, mood: -4, deed: "owned", way: "crew" },
        "Rask listened to all of it. “Right,” she said. “Now it’s a checklist.” It’s got your name on, very small. It’s on every station there’s ever been since.",
      ],
      [
        "Go back to bed",
        { mood: -8, deed: "valve", then: [["out:valve", 21]] },
        "You lay there and listened to four people breathing. You’ve never told anybody. There’s a log, though. It writes down every valve. Nobody reads it.",
      ],
      [
        (c) => `Write in the log that ${mate(c)} left it`,
        {
          crew: -4,
          mood: -10,
          deed: "blamed",
          then: [["out:valve", 17]],
        },
        (c) =>
          `The ground had a word with ${mate(c)}. ${mate(c)} couldn’t remember, and said sorry, and has checked every valve twice since. You hear it, at night. Click. Click.`,
      ],
    ],
  },
  callpeer: {
    title: "Four seconds behind",
    on: "orbit",
    when: (c) => !!c.peer,
    text: (c) =>
      `You get twenty minutes a week, and there’s a delay. ${c.peer} looks well. ${c.peer} looks as if they’ve been sleeping in the middle. The boiler’s gone, and they’ve fixed it. The neighbours have split up. There’s a whole joke about a ladder that you’d have needed to be there for. Then you both talk at once, and stop, and wait, and do it again.`,
    answers: [
      [
        "Ask about the ladder",
        { peer: 10, mood: 5 },
        (c) =>
          `It took all nineteen minutes, and it wasn’t that good. ${c.peer} was laughing too much to finish it. You’ve got it recorded.`,
      ],
      [
        "Show them the window",
        { peer: -4, mood: 3 },
        (c) =>
          `It was over the whole of Africa, with a storm on it. “It’s lovely,” said ${c.peer}, four seconds later. “The bins have changed to Wednesday.”`,
      ],
      [
        "Say that you’re busy, and work through it",
        { peer: -14, work: 12 },
        "You got the crystals finished. They’re a new shape. You looked at them for quite a while, and thought about who you’d tell.",
      ],
    ],
  },
  callkid: {
    title: "A birthday, from four hundred kilometres up",
    on: "orbit",
    when: (c) => !!c.kid(4, 15),
    text: (c) =>
      `It’s ${c.kid(4, 15)}’s birthday. You can see the house, or you can see where the house is, for about nine seconds. They’re all in the garden with torches. You’ve been told that they’re waving. ${c.kid(4, 15)} has been told that you’re the bright one, moving left to right.`,
    answers: [
      [
        "Flash the big light, which is only for docking",
        { kids: 14, favour: -4, mood: 8 },
        (c) =>
          `Three flashes. ${c.kid(4, 15)} says that they saw it. There were fourteen witnesses, and one was a vicar. The ground’s asked you to explain the power use. You’ve put “birthday”.`,
      ],
      [
        "Sing, on the radio, with everybody",
        { kids: 8, crew: 6, mood: 5 },
        "Five voices, five keys. Ged did the low part. It went out by mistake to nine ships and an airport.",
      ],
      [
        "It’s in the middle of the docking. You’ll do it tomorrow",
        { kids: -14, wear: -4, mood: -6 },
        (c) =>
          `You did it tomorrow. ${c.kid(4, 15)} said it was fine. They were eating cereal. They told you what the cake had been, and it was past.`,
      ],
    ],
  },
  callparent: {
    title: "A smaller voice",
    on: "orbit",
    when: (c) => !!c.parentId && c.s.people[c.parentId].lostAt - c.s.age <= 2,
    text: (c) =>
      `${c.parent} isn’t well. You could tell from the pauses, even allowing for the ones that are space. “It’s nothing,” says ${c.parent}. “They’ve got me in for a look.” There’s a capsule bolted to the wall, and it could have you on the ground in four hours. It’d take two of the others with it, and it would be the end of the flight.`,
    answers: [
      [
        "Ask to be brought home",
        { mum: 16, favour: -18, mood: -2, work: -25, deed: "early" },
        "They said no, and then Rask got on the radio, and they said yes. You packed in an hour. It’ll be at the end of the week. Nobody’s mad at you, and they’ve all told you so.",
      ],
      [
        (c) => `Ring ${c.parent} every single day, on Rask’s minutes`,
        { mum: 12, crew: 4, mood: -3 },
        "Rask gave you hers. She said she’d nobody to ring. That isn’t true. You heard her tell them why.",
      ],
      [
        (c) => `Believe ${c.parent}`,
        { work: 8, mood: -4, then: [["toolate", 2]] },
        "“Exactly,” you said. “It’s nothing.” You both sounded very sure. There was a pause after it, and you’ve decided which kind.",
      ],
    ],
  },
  callfriend: {
    title: "Is that you?",
    on: "orbit",
    when: (c) => !c.peer,
    text: (c) =>
      `You’ve got twenty minutes of phone a week. You rang ${c.friend}. They were in a supermarket. “Where are you?” they said, out of habit, and then they had to go and stand by the frozen peas.`,
    answers: [
      [
        "Do the shopping with them",
        { friend: 12, mood: 7 },
        (c) =>
          `You went all the way round. You helped to choose a melon. ${c.friend} told the girl on the till who it was, and she said that they weren’t allowed phones either.`,
      ],
      [
        "Dial a wrong number, on purpose, and talk to whoever it is",
        { mood: 8, fame: 3 },
        "It was a Mr Dalgliesh. He didn’t believe you. He told you about his hip for twenty minutes, and you’ve rung him every week since.",
      ],
      [
        "Give your minutes to Ged. He’s got four children",
        { crew: 12, mood: -3 },
        "He hummed all the next day, but a different one.",
      ],
    ],
  },
  tibbypanic: {
    title: "Tibby, in the sleeping bag",
    on: "orbit",
    when: (c) => c.with("tibby"),
    text: "Tibby’s zipped herself in, right up to the top. She says that she’s fine. She’s been fine for two days. There’s a docking this afternoon, and she’s the one with the controls. “It’s all just deep end,” says the bag.",
    answers: [
      [
        "Get in the next bag and talk about nothing",
        { tibby: 16, crew: 5, work: -4 },
        "You did buses. You did the best ones, and the worst ones, and the 341. At noon a hand came out, and it wanted a biscuit. She docked it like somebody shutting a drawer.",
      ],
      [
        "Do the docking for her, and say that she did",
        { tibby: 6, wear: -2, mood: 2 },
        "You did it with her gloves on. She’s had a letter from the minister. She keeps it in the bag, down at the bottom.",
        [
          risky(18),
          { wear: 18, tibby: -4, mark: "rough" },
          "You bent it. It’s only a bit bent. It’s down as hers. You’ve both thought about who’s going to say something.",
        ],
      ],
      [
        "Tell Rask",
        { tibby: -12, wear: -4, way: "book" },
        "Rask did the docking. Then she got in the next bag. You could hear them in there, doing a crossword.",
      ],
    ],
  },
  hatch: {
    title: "The wrong side of the door",
    on: "orbit",
    when: (c) =>
      c.with("tibby") && c.o.aboard!.step >= 2 && has(c.s, "hatch", 0.55),
    text: "Something’s hit the far module. It was about the size of a grape. The door’s closing by itself, which is what it’s for. Tibby’s on the other side of it, with one arm through. The air’s going past you so fast that it’s taken your socks. You’ve got the handle. It’ll hold for a few seconds. If it stays open, it’s all of you.",
    answers: [
      [
        "Pull her through",
        { tibby: 30, crew: 14, mood: 6, fame: 8, energy: -10, deed: "saved" },
        "She came through like a cork, with one shoe. The door shut itself on the other one. She still has your hand. She’s had it for an hour. Rask’s let you both off the washing-up.",
        [
          (c) => Math.max(12, 34 - Math.round(c.o.ready / 5)),
          {
            lose: "tibby",
            mood: -30,
            crew: -4,
            wear: 20,
            mark: "bad",
            then: [["tibbydad", 1]],
          },
          "You had her sleeve. You’ve still got part of the sleeve. The door did what it was made to do, and then there were four of you, and it was very quiet, and the alarm went on telling you about it.",
        ],
      ],
      [
        "Brace the door, and shout for Rask",
        { crew: 8, wear: 12, tibby: 14, body: -8, way: "crew" },
        "You stood in it. It broke your collarbone. Rask went past you like a dog after a ball, and came back with Tibby under one arm. You’ve got a plate in there now. It’s space-grade.",
        [
          16,
          {
            lose: "tibby",
            mood: -26,
            wear: 14,
            body: -8,
            mark: "bad",
            then: [["tibbydad", 1]],
          },
          "You held it for eleven seconds. It needed twelve. Everybody’s told you that nobody could have held it. They’ve all told you separately.",
        ],
      ],
      [
        "Let the door do its job",
        {
          lose: "tibby",
          mood: -34,
          crew: -10,
          wear: 6,
          mark: "bad",
          deed: "shut",
          then: [
            ["tibbydad", 1],
            ["out:shut", 18],
          ],
        },
        "It closed. It’s page nineteen of the manual, and it was the right thing to do. The rest of you lived. You’ve read page nineteen a good many times since. It’s quite short.",
      ],
    ],
  },
  moustache: {
    title: "Baxter’s special project",
    on: "orbit",
    when: (c) => c.with("baxter"),
    text: "You’ve got the only repair kit open, and you’re up to the elbow. Baxter’s been filming it. He’s going to say that he did it. You know, because he’s wearing your gloves, and he’s been practising “phew”.",
    answers: [
      [
        "Let him. It’s mended, isn’t it?",
        { baxter: 14, crew: 6, fame: -2, mood: -2, then: [["claims", 4]] },
        "Eleven million people have seen it. Your elbow’s in it. Your elbow’s got a following.",
      ],
      [
        "Ask Rask to walk through, in her pants, at the right moment",
        { crew: 10, baxter: -6, mood: 8 },
        "She did it twice. He’s had to cut around her. It’s now a film about a man listening to something off camera.",
      ],
      [
        "Have it out with him, in a tin can, for a week",
        { baxter: -14, crew: -10, mood: -4 },
        "You’ve divided the station with tape. He’s got the window. You’ve got the toilet. By Thursday you were the one with the power.",
      ],
    ],
  },
  baxternight: {
    title: "Baxter with the lights off",
    on: "orbit",
    when: (c) => c.with("baxter") && c.o.baxter >= 18,
    text: "You found him in the dark, at the window. He hasn’t got the face on. He says that his father never came to anything. He came to one thing. He left at half-time. “He’s got a telescope now,” says Baxter. “He says it’s been cloudy.”",
    answers: [
      [
        "Stay there until it goes past his father’s house",
        { baxter: 22, mood: 3 },
        "It took two orbits. There was a light on. It could have been anybody’s. Neither of you ever mentioned it again. He’s stopped calling you “chief”.",
      ],
      [
        "Say that your lot are no better",
        { baxter: 10, mood: 1 },
        "You swapped the worst ones. You won. He was delighted for you.",
      ],
      [
        "Remember it. It might be useful",
        { baxter: 2, mood: -3 },
        "You’ve got it, if you ever want it. You’ve looked at it once or twice. It’s got a nasty handle.",
      ],
    ],
  },
  order: {
    title: "The ground would like you to",
    on: "orbit",
    text: "The ground wants the station turned, now, to miss some junk. You’ve got the junk in the window. It’s going the other way. If you turn, you’ll be turning into it. There’s a man on the radio who’s been awake for thirty hours, and he’s reading it out again, more slowly.",
    answers: [
      [
        "Don’t turn",
        { crew: 8, favour: -4, fame: 6, wear: -4 },
        "It went past like a car in the night. It was somebody’s fuel tank, with a flag on. There was a long silence on the radio. “Copy,” it said. “Good. Don’t.”",
        [
          risky(26),
          { wear: 22, favour: -14, mark: "rough" },
          "You’d got it the wrong way round. It’s easy to do, up there. It took off a solar panel and half the aerials, and it’s been a chilly few weeks, with candles, if you’d been allowed any.",
        ],
      ],
      [
        "Turn. They’ve got the big screen",
        { favour: 5, wear: 10, way: "book" },
        "It scraped you. It made a sound like a zip. The man on the radio cried, on the radio, and Rask talked to him until his shift was over.",
      ],
      [
        "Make him say it back to you, backwards",
        { favour: 3, ready: 5, wear: -2 },
        "He got as far as the second number, and stopped, and said a word that’s been taken off the tape. You stayed as you were. He sends you a card.",
      ],
    ],
  },
  murmurup: {
    title: "The thing you didn’t mention",
    on: "orbit",
    when: murmur,
    text: "You woke up with your heart going like somebody running upstairs. It’s stopped now. It’s in there, being ordinary. There’s a machine for this on the wall. If you put it on, it tells the ground straight away. That’s what it’s for.",
    answers: [
      [
        "Put it on",
        { body: 6, favour: -10, mood: -3, deed: "honest2" },
        "Dr Arai rang you herself. She wasn’t surprised, and that was worse. “Small tablets,” she said. “Twice a day. Then you and I are going to have a cracker.”",
      ],
      [
        "Tell Rask, and nobody else",
        { crew: 5, mood: -1, body: -4 },
        "She put two fingers on your wrist and looked at the clock. “I’ve got one of those,” she said. She’s been up three times with it.",
      ],
      [
        "Hold on to something until it goes",
        { body: -10, mood: -5 },
        "It went. It’s been back twice. You’ve got a face for it now.",
      ],
    ],
  },
  dinner: {
    title: "Christmas, in tubes",
    on: "orbit",
    text: (c) =>
      `It isn’t Christmas for everybody up here, and Ged’s was in January. You’re doing it today. There’s a tin each. Rask’s has been up here since her first flight, and nobody’s allowed to ask what’s in it. Somebody’s made a tree out of a glove. It’s your turn to say something. ${mate(c)}’s looking at you.`,
    answers: [
      [
        "Say who isn’t here",
        { crew: 14, mood: 4 },
        "You went round. Everybody had some. It took a long time, and nothing fell over, because it can’t. Rask opened her tin. It was peaches.",
      ],
      [
        "Do the speech from the launch, in Bridie Strood’s voice",
        { crew: 10, mood: 7, favour: -2 },
        "You were very good. You were so good that nobody noticed the radio was on. “Seven out of ten,” it said. “I don’t do that with my hands.”",
      ],
      [
        "Go and look at the worms",
        { work: 8, crew: -6, way: "science" },
        "Three hundred and ninety. They don’t know what day it is either. You had your pudding with them.",
      ],
    ],
  },
  window: {
    title: "The window",
    on: "orbit",
    text: "You’re not meant to be up. Nobody’s meant to be up. You came to look at the weather, and that was two hours ago. You’ve seen it get dark sixteen times today. All the borders you learned at school aren’t there. There’s a fire, a big one, the shape of a comma, and it’s about where you grew up.",
    answers: [
      [
        "Wake the ground, and give them the shape of it",
        { mood: 3, crew: 3, fame: 4 },
        "They’d thought that it was two fires. It got a town out, down one road, in the right direction. You’ve had a letter from a horse.",
      ],
      [
        "Take the photograph",
        { fame: 10, mood: 2, way: "glory" },
        "It’s the one that everybody’s seen. It’s been on a stamp, an album and a jumper. In the bottom corner there’s your thumb.",
      ],
      [
        "Just look",
        { mood: 10, work: -3 },
        "You didn’t think anything clever. You’ve been asked since what went through your head, and it was mostly your old street.",
      ],
    ],
  },
  rask: {
    title: "Rask’s left hand",
    on: "orbit",
    when: (c) => c.o.aboard!.step >= 2,
    text: "Solveig Rask’s been doing the crossword with her right hand. She’s left-handed. She’s dropped two things today, and nothing drops up here, so she’s let go of them. She’s seen that you’ve seen. “It’ll be a small one,” she says. “It’s come and gone. I’d like to finish the week.”",
    answers: [
      [
        "Take over, and tell the ground tonight",
        { favour: 10, crew: -4, ready: 6, wear: -4 },
        "She gave you the key herself, and she showed you where it sticks. She was cross for a day. She’s alive, says Dr Arai, because of the day.",
      ],
      [
        "Give her the week, and stand next to her for all of it",
        { crew: 14, energy: -10 },
        "You were her left hand for six days. She did the handover standing up. “You’re heavy on the switches,” she said. It’s the nicest thing that’s ever been said to you.",
        [
          20,
          { wear: 14, crew: 2, favour: -12, mood: -8, mark: "rough" },
          "She had another on the Thursday, at the controls. You got to them in time, just. She’ll never do a crossword again. She’s asked you not to feel bad, a word at a time.",
        ],
      ],
    ],
  },
  crystals: {
    title: "Somebody else’s experiment",
    on: "orbit",
    text: "The crystals have grown in a shape that nobody’s seen. It could be a paper. It could be a prize. They belong to a professor in Leeds, who’s given it thirty years. She’s asleep, and she hasn’t looked yet. You’re the first person who’s ever seen it, and you’ve got the camera.",
    answers: [
      [
        "Ring Leeds and wake her up",
        { work: 16, mood: 9, way: "science" },
        "You held it up to the camera. She didn’t say anything for so long that you thought it was the delay. Then she asked you to turn it round. Then she asked you to do it again.",
      ],
      [
        "Post it as yours",
        {
          fame: 12,
          work: 6,
          favour: -6,
          deed: "crystal",
          then: [["out:crystal", 15]],
        },
        "It’s got your name on it. The professor’s written, politely, to say how pleased she is that it worked.",
      ],
      [
        "Write it up, and go to bed",
        { work: 10, way: "book" },
        "She found it at breakfast. You’re thanked in a footnote. It’s a good footnote. It’s got your middle name in it.",
        null,
      ],
    ],
  },
  down: {
    again: true,
    title: "Coming down",
    text: (c) =>
      `It’s time. ${c.o.aboard!.wear >= 55 ? "Half the lights on the panel are the wrong colour. You’ve been living with that for weeks, and now you’ve got to sit in it. " : ""}You’re strapped into something the size of a wardrobe. In a minute it’ll be as hot outside as the edge of the sun, and there’s a window. ${c.with("tibby") && c.tibby ? "Tibby’s got hold of your sleeve, and this time she’s told you. " : ""}The computer would like to do it. The computer’s been wrong twice.`,
    answers: [
      [
        "Let the computer do it",
        { mood: 6 },
        (c) =>
          `${flown(c.o) ? "It put you down in the same field as last time. There’s a cow that remembers." : "It put you down in a field, eleven metres from the cross."} ${c.o.aboard!.work >= 40 ? "The boxes were fine. You asked about the boxes first. " : ""}Somebody opened the door, and there was a smell, and it was grass.`,
        [
          (c) => landingRisk(c.o.aboard!),
          { body: -16, mood: -4, mark: "rough" },
          "It put you down in a lake, four hundred kilometres off. You were in there for nine hours, upside down, and then a man in a rowing boat knocked. He’d like his lake back.",
        ],
      ],
      [
        "Fly it yourself",
        { mood: 12, fame: 8, ready: 5, way: "glory" },
        [
          "You put it down on the cross. You put it down on the middle of the cross. Rask said, “Show-off,” and closed her crossword.",
          "You put it down so gently that Ged asked when you were going to land. There was a man with a flag, and he had to move.",
          "It was windy, and you’d got one eye on the cross and one on a barn. It was the cross. The barn’s been told how close it was.",
        ],
        [
          (c) => 2 + Math.round(landingRisk(c.o.aboard!) / 6),
          { fatal: true },
          "You’d nearly done it. They’ve run it in the simulator four hundred times, and nobody’s got any closer than you did. There’s a field with a fence round it now, and somebody mows it.",
        ],
      ],
    ],
  },
  hop: {
    again: true,
    title: "Eleven minutes",
    text: "Rex Halcyon’s come to see you off. He owns Upward, and he hugs you like somebody checking for a wallet. There are four paying guests, and you. One made his money in cheese. It’s straight up, eleven minutes, and straight down. You’ve seen the bolts. You’ve ordered the bolts. You know what he paid for the bolts.",
    answers: [
      [
        "Go up",
        { mood: 14, fame: 6, energy: -10 },
        "There were four minutes where nothing weighed anything. The cheese man cried, and it went everywhere. You saw the edge of it: thin, and blue, and curved. Then you were in a car park, holding a medal made of chocolate.",
        [
          2,
          { fatal: true },
          "It was a bolt. You’d written it down, twice, and sent it to three people. They read your memo out at the inquiry, the whole way through, and you’d been quite funny in it.",
        ],
      ],
      [
        "Tell the cheese man about the bolts",
        { favour: -20, crew: 12, mood: 3, deed: "bolts" },
        "He got off. They all got off. They’ve changed the bolts. Rex Halcyon’s asked everybody to call it a “bolt journey”.",
      ],
      [
        "Wave them off",
        { mood: -5 },
        "They came back down. They were fine, and they were unbearable. You signed for the capsule.",
      ],
    ],
  },
};
