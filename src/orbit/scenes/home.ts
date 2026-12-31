import type { Scene } from "../context";
import { flown, intake } from "../state";

// The part they don’t train you for.
export const home: Record<string, Scene> = {
  legs: {
    title: "Down has come back",
    text: (c) =>
      `Your legs have forgotten. You’ve let go of a cup, in the kitchen, and waited for it to stay there. ${c.house ? `${c.house} swept it up. That’s three this week.` : "That’s three this week."} Dr Arai says it’s a year of exercises, and they’re all boring, and nobody’ll clap.`,
    answers: [
      [
        "Do them",
        { body: 14, fitness: 6, energy: -20 },
        "You did them every day, holding on to the sink. By the spring you could put your own socks on. Nobody clapped. You’d have liked it if somebody had.",
      ],
      [
        "Do some of them",
        { body: 5, mood: 2 },
        "You’ve got a good leg and a thinking leg.",
      ],
      [
        "Go straight out on the tour. People are waiting",
        { body: -8, fame: 12, cash: 7000 },
        "You waved from a bus in nine towns. You were holding on to the rail with the other hand. In the photographs you look relaxed.",
      ],
    ],
  },
  homepeer: {
    title: "Who moved the forks?",
    when: (c) => !!c.near,
    text: (c) =>
      `${c.near} has moved the forks. It’s only a drawer. But you’ve been away with four people and a list, and here’s a whole house that’s got on without you. There’s a new kettle, and a routine, and a man called Graham who does the gutters. ${c.near} has got very good at everything. “I had to,” says ${c.near}, and hands you a fork.`,
    answers: [
      [
        "Learn the new drawer",
        { peer: 16, mood: 2 },
        (c) =>
          `You asked where things went, for a month, like a lodger. One night ${c.near} moved over in the bed without waking up. That was the end of it, really.`,
      ],
      [
        "Put the forks back",
        { peer: -14, mood: -3 },
        (c) =>
          `They’re back. ${c.near} looked at the drawer, and went for a walk. Graham waved.`,
      ],
      [
        "Tell them what you missed, all of it, in order",
        { peer: 10, energy: -8 },
        (c) =>
          `You’d kept a list. ${c.near} was on it eleven times. ${c.near}’s asked if they can have the list.`,
      ],
    ],
  },
  homeleft: {
    title: "A clean kitchen",
    when: (c) => !!c.peer && c.s.people.peer.trust < 34,
    text: (c) =>
      `${c.peer} met you at the airport, which was kind, and waited until you’d had a cup of tea, which was kinder. “I got used to it,” says ${c.peer}. “I kept waiting to not be used to it.” There’s a bag by the door. ${c.peer} has labelled the leftovers.`,
    answers: [
      [
        "Let them go",
        { split: true, mood: -12 },
        (c) =>
          `You carried the bag to the car. “You’d have loved it up there,” you said, and ${c.peer} said, “That’s the thing. You never once said that until now.”`,
      ],
      [
        "Ask for a year. One whole year, on the ground",
        { peer: 16, mood: -2, favour: -12, energy: -10 },
        (c) =>
          `${c.peer} looked at the bag for a long time. It’s still packed. It’s been moved to the top of the wardrobe, though, and that’s a start.`,
        [
          45,
          { split: true, mood: -14 },
          (c) =>
            `“You’d count them,” said ${c.peer}. You would have. You’d already started.`,
        ],
      ],
    ],
  },
  homekid: {
    title: "The bright one, moving left to right",
    when: (c) => !!c.kid(2, 15),
    text: (c) =>
      `${c.kid(2, 15)} is behind the door. They’ve got a photograph of you, and they’ve been saying goodnight to it, and now here’s this. They look at the photograph, and they look at you. The photograph’s got more hair.`,
    answers: [
      [
        "Sit on the floor and wait",
        { kids: 16, mood: 4 },
        (c) =>
          `It took forty minutes. First there was a foot. Then ${c.kid(2, 15)} showed you a stone. It’s from the garden. You’ve been shown rarer ones. You’ve never been so careful with one.`,
      ],
      [
        "Pick them up and spin them round",
        { kids: -6, body: -3 },
        (c) =>
          `You fell over. You’d forgotten about your legs. ${c.kid(2, 15)} cried, and then you did. It got better after that, but it had to start there.`,
      ],
      [
        "Give them the patch off your sleeve",
        { kids: 9 },
        "It’s been swapped at school for a frog. You’ve been told that it was a very good frog.",
      ],
    ],
  },
  homealone: {
    title: "A lot of room",
    when: (c) => !c.near && !c.kids,
    text: (c) =>
      `You came home, and there was nobody in, and everything stayed where it was put. There’s a plant. ${c.friend} watered it. There are two hundred and six letters, and all but three want money. You lay down. You held on to the edge of the bed, so as not to drift off it.`,
    answers: [
      [
        (c) => `Ring ${c.friend}, and don’t say why`,
        { friend: 12, mood: 6 },
        (c) =>
          `${c.friend} came round with soup and stayed until Thursday. Neither of you has ever said why.`,
      ],
      [
        "Sleep on the floor, in the bag",
        { mood: -2, body: 2 },
        "You did it until March. You’ve told Dr Arai that the bed’s too soft.",
      ],
      [
        "Answer the other three",
        { mood: 5, crew: 3 },
        "One was from a boy of nine, who wanted to know if you’d been frightened. You wrote him four pages. You hadn’t told anybody else.",
      ],
    ],
  },
  parade: {
    title: "The open-topped bus",
    text: "The town’s given you a day. There’s a bus, and it’s raining, and a brass band that only knows two things. They’re renaming the swimming baths. A woman holds a baby up to you, as if you might need to stamp it. The mayor whispers that they had a footballer in mind, but he’d moved.",
    answers: [
      [
        "Wave until your arm goes",
        { fame: 14, mood: 6 },
        "Four thousand people in the rain. You don’t remember any faces, except for one man on a roof, with a kettle, who held it up to you.",
      ],
      [
        "Get everybody who built it up on the bus as well",
        { crew: 14, favour: 6, fame: 4, way: "crew" },
        "It took three buses. There was a man who’d only made one hinge. He’d brought it. He held it up at every corner.",
      ],
      [
        "Send a photograph",
        { fame: -4, mood: 2 },
        "They put it on a chair and drove it round. People waved. You’ve watched it. It was very good at it.",
      ],
    ],
  },
  bored: {
    title: "Aisle nine",
    text: (c) =>
      c.last?.kind === "ice"
        ? "You’re in a supermarket. There are forty kinds of soup. For most of a year there was one, and people cried about it. A man’s shouting at a girl because there isn’t the other kind. Your hands are cold. You’ve been standing here for quite some time."
        : "You’re in a supermarket. You’ve been round the world three thousand times, and there’s an offer on squash. A man’s shouting at a girl because it’s only on the orange. Nothing’s wrong. That’s what it is. Nothing’s wrong, nothing’s about to be, and nobody needs you to find out why.",
    answers: [
      [
        "Tell somebody that you’re not all right",
        { mood: 12, energy: -6 },
        "There’s a woman who sees all of them. She’s got a very quiet clock. “It’s not that it was better,” she said. “You just knew what you were for.” You’ve been going on Wednesdays.",
      ],
      [
        "Volunteer for the next thing, whatever it is",
        { favour: 8, peer: -10, kids: -5, mood: 4 },
        (c) =>
          c.near
            ? `You’d put your name down before you’d put the shopping away. ${c.near} found out from the calendar.`
            : "You’d put your name down before you’d put the shopping away.",
      ],
      [
        "Give the girl a hand with the squash",
        { mood: 7 },
        "You did the whole shelf, by date. It took two hours. The manager offered you a job, and for a moment you really did think about it.",
      ],
    ],
  },
  inquiry: {
    title: "Room four, at ten",
    text: (c) =>
      `There’s an inquiry. There always is. There are five people behind a table, and one of them has a model of the station, and he keeps turning it the wrong way up. ${c.has("lost:tibby") ? "There’s a chair with Tibby’s name on it, which somebody should have thought about. " : ""}They’d like to know who did what, and when. They ask as if it had been a room.`,
    answers: [
      [
        "Tell them all of it, including your part",
        { favour: -4, crew: 14, mood: 2, way: "crew" },
        "It took four hours. At the end nobody wrote anything down for a while. The report says “crew error, for which the crew was not at fault”. You’ve read that sentence a lot. You think that somebody fought for it.",
        [
          25,
          { favour: -24, fame: 5, mood: -10, deed: "blamed for it" },
          "They wrote all of it down. It’s a short report, and you’re most of it. Yolande Crisp from the Dispatch was very fair, which didn’t help.",
        ],
      ],
      [
        "Blame the equipment",
        { favour: -12, crew: 4 },
        "The company that made the door’s sent eleven lawyers. It was the door, partly. You’ve said so in three countries now, in the same suit.",
      ],
      [
        "Blame Ged. He isn’t in the room",
        { favour: 6, crew: -24, mood: -8, deed: "ged", then: [["ged2", 6]] },
        "It went into the report. Ged’s been moved to a desk. He’s stopped humming, they say. It was the only thing about him you’d ever minded.",
      ],
    ],
  },
  ged2: {
    title: "Ged Vell, in the car park",
    text: (c) =>
      `He was waiting by your car. It’s been ${c.span("ged")}. He’s got older, and he’s got a lunch box. “I read it again,” he says. “It’s well written.” He isn’t angry. You’d been ready for angry.`,
    answers: [
      [
        "Say sorry, and put it in writing to Bridie Strood",
        { crew: 14, favour: -14, mood: 8 },
        "They’ve changed the report. It took a year. He sent you a tape. It’s forty minutes long, and it’s just him, humming.",
      ],
      [
        "Say sorry",
        { mood: -2 },
        "“Yes,” he said. “I thought you would.” He gave you half of his sandwich, and you had to eat it there, in front of him.",
      ],
      [
        "Say you don’t know what he means",
        { mood: -8, crew: -6 },
        "He nodded, and went to find his own car. He’d never owned one. He’d walked.",
      ],
    ],
  },
  tibbydad: {
    title: "Mr Rowntree",
    when: (c) => c.has("lost:tibby"),
    text: "Tibby’s father has come. He’s wearing a tie that he doesn’t wear. He’s brought the jumpers back that she’d borrowed from you. He’s washed them. “She rang us the night before,” he says. “She said that you’d taught her to breathe out.” He wants to know if it was quick. It wasn’t very.",
    answers: [
      [
        "“Yes. It was quick.”",
        { mood: -8 },
        "He nodded for a long time. He’s got her certificate in his wallet. He showed you. He asked if you’d swum with her, and you said that you had.",
      ],
      [
        "Tell him the truth, and stay for all of it",
        { mood: -4, energy: -10, crew: 6 },
        "He asked everything. You told him what she’d said, and it was about a biscuit. He laughed, and it was dreadful, and then he asked you to say it again. You ring him on her birthday. He picks up before it’s rung.",
      ],
      [
        "Send somebody else down",
        { mood: -12, crew: -10 },
        "You watched him from the window, crossing the car park. He stopped halfway and looked up. He wasn’t looking for you. He was only looking up.",
      ],
    ],
  },
  martinbox: {
    title: "Martin’s dog",
    text: "There’s a box. It’s Martin’s things from Halfway, and nobody knows where to send them, so they’ve sent them to you. There’s a coat, a letter that you haven’t read, and a photograph of a dog. On the back it’s got a woman’s name, and a street, and it isn’t far.",
    answers: [
      [
        "Take it to her yourself",
        { mood: 3, energy: -8 },
        "She opened the door, and the dog came out past her and sat down on the coat. She said that she’d thought he’d write back. You told her that he’d read it. You didn’t say when.",
      ],
      [
        "Post it, with a note",
        { mood: -2 },
        "You wrote the note nine times. It says “He was well liked.” He was. They’d all liked him. Nobody had mentioned it.",
      ],
      [
        "Read the letter",
        { mood: -9 },
        "It was a nice letter. That’s what you can’t get over. It was only a nice letter about a dog.",
      ],
    ],
  },
  claims: {
    title: "As he tells it",
    when: (c) => c.baxter,
    text: "Baxter’s second book is out. It’s called Further Upwards. In chapter nine, he mends the station by himself, with his bare hands, while “a colleague” holds the torch. It’s being made into a film. They’ve cast somebody very good-looking as the torch.",
    answers: [
      [
        "Turn up at the signing, and ask him to put “to my elbow”",
        { baxter: 10, fame: 5, mood: 8 },
        "He looked at you. Then he laughed, really laughed, for the first time in years, and wrote it. There’s a queue of people who want to know what it means.",
      ],
      [
        "Tell Yolande Crisp",
        { baxter: -24, fame: 10, favour: -4 },
        "“THE HAND THAT WASN’T.” There’s a diagram. He’s been on television, crying, with the good side towards the camera.",
      ],
      [
        "Buy a copy, and correct it, in pen, and post it to him",
        { baxter: 4, ready: 2, mood: 3, way: "book" },
        "It came back a month later. He’d corrected your corrections. He was right about two of them.",
      ],
    ],
  },
  toolate: {
    title: "The one you kept",
    when: (c) =>
      !c.s.lineage &&
      (["mum", "dad"] as const).some(
        (id) =>
          c.s.people[id].lostAt <= c.s.age &&
          c.s.age - c.s.people[id].lostAt <= 3,
      ),
    text: "All the calls are recorded. It’s for the engineers. They’ve sent you a disc of yours, because you’re entitled. There’s the one from the hospital on it. “It’s nothing,” says the voice. “They’ve got me in for a look.” And then there’s you, four hundred kilometres up, saying “Exactly.”",
    answers: [
      [
        "Play it all the way through",
        { mood: 2, energy: -6 },
        "There’s a bit after you’d hung up. You’d never heard it. It’s a nurse, asking who that was. And then the answer, and it’s so proud that you had to turn it off, and then you had to turn it on again.",
      ],
      [
        "Put it in the drawer with the medals",
        { mood: -5 },
        "It’s in there. You know which drawer. You go round by the hall.",
      ],
    ],
  },
  tibbywedding: {
    title: "A card with a dolphin on it",
    when: (c) => !c.has("lost:tibby"),
    text: "Tibby Rowntree’s getting married, to a man called Oswin, who’s a lifeguard. She’d like you to do a reading. She says that it can be anything. She says that it can’t be page nineteen of the manual. She knows what you’re like.",
    answers: [
      [
        "Read the 341 timetable",
        { tibby: 14, mood: 9, energy: -5 },
        "You did it as if it were about love, and by the time you’d got to the depot half the church was gone. Oswin’s asked for a copy. They’ve named a small dog after you.",
      ],
      [
        "Read something suitable",
        { tibby: 6, mood: 4 },
        "It had a sea in it. She mouthed “deep end” at you across a whole church.",
      ],
      [
        "You can’t. You’ve got training",
        { tibby: -12, ready: 4 },
        "She’s sent you a slice of the cake, in a sample bag, labelled, with the time on it.",
      ],
    ],
  },
  // Watching other people go.
  onthetelly: {
    title: "Somebody else’s boots",
    on: "out",
    when: (c) => c.o.tries > 0 && !flown(c.o) && c.has("met"),
    text: (c) =>
      `It’s on in the window of the electrical shop, on nine televisions. ${c.has("lost:tibby") ? "Somebody new’s" : "Baxter Lorimer’s"} walking out to the rocket. There’s the wave. You’ve practised that wave. ${c.has("lost:tibby") ? "" : "Behind him, very small, Tibby Rowntree’s looking at her feet so as not to trip. "}There’s a man next to you, with a sandwich. “Who’d want to?” he says.`,
    answers: [
      [
        "“Me.”",
        { mood: -3, ready: 5 },
        "He looked at you, up and down. “Yeah,” he said, after a bit. “All right.” He gave you the other half.",
      ],
      [
        "Stay until it’s a dot, on all nine",
        { mood: 3 },
        "There was a little crowd by the end. When it went, everybody breathed out, and nobody wanted to be the first to walk away.",
      ],
      [
        "Go home the other way",
        { mood: -2 },
        "They were showing it in the chip shop.",
      ],
    ],
  },
  telescope: {
    title: "Ninety minutes",
    on: "out",
    when: (c) => c.o.tries > 0,
    text: (c) =>
      `You know when it goes over. You’ve never told anybody that you know. It’s 5.14 in the morning, and you’re in the garden, or on what passes for one, in a coat, and there it is: a light, going like it’s got somewhere to be. ${c.near ? `${c.near} has come out in your slippers. They must have known for years.` : "There’s a light on in the next building. Somebody’s at the window, looking up as well."}`,
    answers: [
      [
        "Wave",
        { mood: 7, peer: 6 },
        (c) =>
          c.near
            ? `${c.near} waved too. “What are we waving at?” “Plumbing,” you said.`
            : "So did the window.",
      ],
      [
        "Say out loud that you’d have been good at it",
        { mood: 5, ready: 2 },
        "You would. It’s a strange thing to be sure of, in your slippers, and you were.",
      ],
    ],
  },
  party: {
    title: "The dinner party",
    on: "out",
    when: (c) => c.has("boast"),
    text: (c) =>
      `It’s got better, over the years. You were in the last two. There was a storm. There was a handshake. Tonight you’ve just got to the part with the storm, and there’s a woman across the table who hasn’t touched her prawns. “I was in the last two,” she says. ${c.friend} puts down a fork.`,
    answers: [
      [
        "Laugh, and tell them the real one",
        { mood: 6, friend: 10, fame: -6, deed: "straight" },
        "The real one’s funnier. You’d forgotten. It’s got a letter in it that you licked. She laughed until she had to go and stand in the hall.",
      ],
      [
        "“A different last two”",
        { fame: 4, mood: -4, friend: -6 },
        "There were eleven last twos, it turns out. She named them all. You counted your prawns.",
      ],
      [
        "Be taken ill",
        { mood: -3 },
        "You lay on the coats. Through the wall you could hear her doing it, with the storm, and it was very good, because it was hers.",
      ],
    ],
  },
  swimlesson: {
    title: "Lane four",
    on: "out",
    when: (c) => c.o.ready >= 35 && !c.has("boast"),
    text: "You’ve been swimming in your clothes at the baths on Tuesdays, for practice. There’s a girl of about eleven who’s been watching you. She’s got a notebook. She’d like to know what you’re in training for, and whether they take people with glasses.",
    answers: [
      [
        "Tell her everything you know about section nine",
        { mood: 8, crew: 4, then: [["girl", 14]] },
        "She wrote it all down. She’s got a very straight way of looking at you. She’s asked what’s in section ten.",
      ],
      [
        "“Nothing. I like it.”",
        { mood: -1 },
        "She wrote that down too, and underlined it, and you could tell she didn’t believe you.",
      ],
    ],
  },
  girl: {
    title: "The girl from lane four",
    text: (c) =>
      `There’s a letter from the Southern Space Office, and for a second your stomach goes. It isn’t to say that. It’s from somebody called Dr Winifred Adeyemi. She’s twenty-five, with glasses. She goes up in the spring. “You told me to pour the water,” she writes. ${flown(c.o) ? "“I thought that you’d like to know it’s still the same jug.”" : "“I thought that one of us should.”"}`,
    answers: [
      [
        "Go and see her off",
        { mood: 14, energy: -8 },
        "She waved at you. It was the right way to do it: small, and as if she’d be back. You were hoarse for a week. People asked if you were her family.",
      ],
      [
        "Send her your rope",
        { mood: 10 },
        "She took it up. There’s a photograph. It’s floating behind her, in a knot you showed her, with nothing at all on the end of it.",
      ],
    ],
  },
};
// Mission control, a launch company and the big desk.
export const desks: Record<string, Scene> = {
  voice: {
    title: "Only one of you may speak",
    on: "control",
    text: "There are thirty people in the room, and only one’s allowed to talk to them up there. Tonight it’s you. They’ve got a red light. They’re trying to sound bored, and so are you. Behind you, twenty-nine people are all saying different things into your other ear.",
    answers: [
      [
        "Give them one thing to do at a time",
        { favour: 10, ready: 4 },
        "Seven things. It took two hours. When the light went off, nobody cheered, because nobody does. Somebody put a biscuit next to your hand.",
      ],
      [
        "Tell them what you’d do",
        { favour: 6, crew: 10, way: "crew" },
        "“Would you?” said Rask’s voice, from a long way up. She did it. You’ve never been so frightened of having been listened to.",
        [
          25,
          { favour: -10, mood: -8 },
          "It was the wrong switch. It only cost them the heating. They’ve been up there in all their jumpers for a week, being very nice to you about it.",
        ],
      ],
      [
        "Read them the football while the others think",
        { crew: 12, mood: 5 },
        "It kept their breathing down. It’s in the manual now. It’s called “the scores”.",
      ],
    ],
  },
  cardboard: {
    title: "A sock, a hose and the cover of the manual",
    on: "control",
    text: "Their air’s going bad. They’ve got what they’ve got, up there, and somebody’s emptied the same things out on a table in front of you. You’ve got until six in the morning to make the square one fit the round one. Everybody’s taken their jackets off. Bridie Strood’s taken her shoes off, and no one’s ever seen that.",
    answers: [
      [
        "Try the sock",
        { favour: 14, ready: 6, energy: -14, mood: 9, fame: 6 },
        "It was the sock. You read it up to them, one fold at a time. At ten to six the needle came down. Somebody’s had that sock put behind glass. It isn’t yours. You’ve got the other one.",
      ],
      [
        "Send for a man you once met who mends vacuum cleaners",
        { favour: 10, crew: 6, mood: 6 },
        "He came in his slippers. He looked at it for a minute. “Well, that’s a bag, isn’t it?” he said. He’s got a medal. He keeps it on the counter.",
      ],
      [
        "Make tea, and keep everybody awake",
        { crew: 14, mood: 4 },
        "A hundred and twelve cups. When it was over they thanked a lot of people by name, and a woman at the back shouted “and the tea”, and everybody stood up.",
      ],
    ],
  },
  nightdesk: {
    title: "Half past three",
    on: "control",
    text: (c) =>
      `They’re all asleep up there but one. ${c.baxter ? "It’s Baxter. He’s not using the voice." : "It’s one of the new ones."} “Are you there?” it says. You’re there. It’s what you’re for. “It’s just that it’s very big,” it says. There’s a rule about the line being kept clear.`,
    answers: [
      [
        "Keep them company until it gets light. It’s every forty-five minutes",
        { crew: 10, baxter: 10, mood: 4 },
        "You did three dawns. You told them about the car park. They said they’d give anything for the car park.",
      ],
      [
        "“Copy. Get some sleep.”",
        { favour: 4, way: "book" },
        "There was a click. You looked at the light for the rest of the shift, in case it came back on.",
      ],
      [
        "Record it. That’s worth something",
        {
          cash: 4000,
          baxter: -14,
          mood: -8,
          deed: "tape",
          then: [["out:tape", 12]],
        },
        "It’s four thousand dollars, in an envelope. The headline’s “SO VERY BIG”. They’ve changed all the locks, and you’ve been asked to help to find out who it was.",
      ],
    ],
  },
  invite: {
    title: "Bridie Strood wants the biro back",
    on: "control",
    when: (c) =>
      c.o.favour >= 55 &&
      c.s.age <= 45 &&
      c.o.tries > 0 &&
      !c.has("in") &&
      intake(c.s),
    text: "You’d borrowed it in the spring. She’s come down for it herself. She stands there. “We open the forms next month,” she says. “I can’t tell you to fill one in.” She puts the biro back down on your desk, and goes.",
    answers: [
      [
        "Keep the biro",
        { favour: 6, ready: 8, mood: 8 },
        "You’ve started on the form. You’ve started on section nine. You’ve looked at that biro so much that you’ve begun to write like her.",
      ],
      [
        "Take it back up to her",
        { mood: 3, crew: 5, deed: "content" },
        "“I like it down here,” you said. She looked at you for a while. “So did I,” she said.",
      ],
    ],
  },
  lasttape: {
    title: "Somebody’s first night",
    on: "control",
    when: (c) => c.o.rank > 0,
    text: "There’s a new one in the fourth row. She’s twenty-two, and she’s got her headset on upside down. She’s just told five people in space to press a button, and it was the wrong button. It’s only turned the lights off. She’s looking at you.",
    answers: [
      [
        "“Room, this is me. That was mine.”",
        { crew: 14, favour: -6, mood: 4 },
        "You had to write it up. It’s the only mistake on your file, and you didn’t make it. She’s never mentioned it. She’s never once pressed anything since without saying its name.",
      ],
      [
        "Tell her which button turns them on",
        { crew: 6, ready: 3 },
        "She found it. There was a small cheer, a long way up. “Again,” said Rask’s voice. “We liked it.”",
      ],
      [
        "Report it",
        { favour: 8, crew: -8, mood: -3 },
        "She got a letter. She got through it. She’s very good now, and very quiet, and she eats at her desk.",
      ],
    ],
  },
  sums: {
    title: "The number that’s nearly right",
    on: "control",
    text: "You’ve done the sum four times. Everybody else in the building has got 212, and you’ve got 211.4. It’s where they’ll come down. It’s the difference between a field and somebody’s wedding. It’s ten to six, and the man who did the other sum has got a prize for sums.",
    answers: [
      [
        "Say so, out loud, now",
        { favour: 8, mood: 6, energy: -6 },
        "It went very quiet. He came over with a pencil. He looked at it for the length of a cup of tea, and then he shook your hand, and then he had to go and ring a church hall.",
        [
          30,
          { favour: -8, mood: -5 },
          "It was 212. You’d carried a one that wasn’t yours. They all waited for you, very politely, while you found it. He’s had it printed on a mug.",
        ],
      ],
      [
        "Tell only him, by the lifts",
        { crew: 8, favour: 3 },
        "“Point four,” he said. “Oh, God.” He put it right himself. He leaves a pear on your desk every Thursday. You don’t like pears, and it’s far too late to say.",
      ],
      [
        "It’s only point six",
        { mood: -6 },
        "They came down on a tent. There was nobody in it. They were all outside, looking up, and it’s in every one of the photographs.",
      ],
    ],
  },
  strike: {
    title: "Everybody out",
    on: "control",
    text: "It’s the biscuits. It’s eleven years without a pay rise as well, but it’s mostly the biscuits. Everybody’s walking out at noon. There are five people up there who can’t. Somebody’s got to stay on the headset, and whoever does will have crossed the line.",
    answers: [
      [
        "Stay, and don’t take the day’s pay",
        { crew: -4, favour: 6, mood: 3 },
        "They booed you in, and at one o’clock somebody passed you a sandwich through the window. It was from the picket. It had been voted on.",
      ],
      [
        "Go out, and take the headset with you",
        { crew: 14, favour: -10, mood: 5 },
        "The wire just reached the car park. You ran the station for six hours from a folding chair, next to a brazier. The minister saw it on the news. There are biscuits now.",
      ],
      [
        "Tell the ones up there, and let them decide",
        { crew: 8, fame: 5, favour: -4 },
        "They came out too. They stopped sending back the readings, and put a sign up in the window. It’s the first strike there’s been at that height, and it was over by tea.",
      ],
    ],
  },
  goldfish: {
    title: "The passenger list",
    on: "upward",
    text: "Rex Halcyon’s sold a seat to a man who’s bought it for his mother. She’s eighty-three. She’s got two new hips and a hat. The form asks if she’s fit to fly, and he’s ticked it for her. She’s taken you to one side. “I don’t want to go,” she says. “It was a lot of money. How do I not go?”",
    answers: [
      [
        "Fail her, kindly, on paper",
        { mood: 7, crew: 4, favour: -4 },
        "You put down “ears”. She was marvellous. She cried in front of him, and winked at you round the handkerchief. She’s sent you a hat.",
      ],
      [
        "Tell her son the truth",
        { mood: 2, crew: 3 },
        "“But she’s always wanted to,” he said. “No,” said his mother. “You have.” There was a pause of about forty years. He went. She waved from a deckchair.",
      ],
      [
        "Tell her that it’s only eleven minutes",
        { favour: 8, mood: -6 },
        "She went. She came down very white, holding the hat. “Well,” she said, “that’s done,” in the voice of somebody who’s been to a funeral.",
      ],
    ],
  },
  tour: {
    title: "The investors would like to see it",
    on: "upward",
    text: "There are nine of them, in white hard hats, and they’ve come to see the engine. There isn’t an engine. It’s in a lorry, in a lay-by, in another country, because somebody hasn’t paid the lorry. Rex Halcyon’s hung a sheet over some scaffolding. He’d like you to stand by it and hum.",
    answers: [
      [
        "Hum",
        { favour: 10, mood: -2, fame: 2 },
        "You hummed for twenty minutes. One of them said that you could really feel the power. You’ve been given a badge that says ENGINE.",
      ],
      [
        "Pull off the sheet",
        { favour: -12, crew: 10, mood: 7 },
        "There was a long silence, and a pigeon. Then the smallest one laughed. She paid the lorry herself, there and then, with a card. She’s the only one of them who made any money.",
      ],
      [
        "Go and get the engine",
        { energy: -14, crew: 8, ready: 5, favour: 4 },
        "It took two days, and your own money for the ferry. You drove back with it behind you, under a tarpaulin, very slowly, being overtaken by caravans.",
      ],
    ],
  },
  poach: {
    title: "A lunch with somebody else",
    on: "upward",
    when: (c) => c.o.rank > 0,
    text: "It’s another company. It’s called Beyond Beyond. It’s got a better shed. They’ll give you nine thousand dollars today, only for the drawings of the door. It’s a good door. You drew most of it. Rex Halcyon’s name is in the corner, very large.",
    answers: [
      [
        "“It’s not for sale.” And have the pudding",
        { mood: 5, favour: 4 },
        "It was a very good pudding. They built their own door. It’s in the sea.",
      ],
      [
        "Sell it",
        { cash: 9000, mood: -4, crew: -8, favour: -8 },
        "Rex Halcyon knew by the Friday. He wasn’t cross. “That’s my door,” he told everybody, for years, about somebody else’s rocket.",
      ],
      [
        "Give it to everybody, for nothing",
        { favour: -14, crew: 14, mood: 8, fame: 6 },
        "You put it up where anybody could find it. It’s on every one of them now, everybody’s. There’s a small mark by the hinge that nobody can explain. It’s where you’d put your cup.",
      ],
    ],
  },
  boom: {
    title: "The test stand",
    on: "upward",
    text: "It was only a test. Nobody was in it. It went up about as high as a church, and thought better of it. There’s a hole that you could keep a bus in, and it’s raining bits. Rex Halcyon’s next to you with his arms out. “We learned so much!” he’s shouting. He’s got no eyebrows.",
    answers: [
      [
        "Pick up every piece, and lay it all out on the floor",
        { energy: -14, ready: 9, crew: 8, favour: 4 },
        "It took five weeks. It was a rag. Somebody had left a rag in a pipe. You’ve got it in a jar, and you’ve put the jar where people come in.",
      ],
      [
        "Tell Yolande Crisp what it’s like here",
        { fame: 6, favour: -16, mood: 3 },
        "“THEY LEARNED SO MUCH.” There were inspectors for a month. They’ve made him buy a second fire extinguisher.",
      ],
      [
        "Ask him if he’s all right",
        { favour: 8, mood: 3 },
        "He put his arms down. “My wife’s left,” he said. You sat on the edge of the hole with him, and shared a flask. By morning he was calling it a crater.",
      ],
    ],
  },
  brochure: {
    title: "“Space, but nice”",
    on: "upward",
    text: "Rex Halcyon calls everybody at Upward “family”, and he’s sacked four of them today. He’s got a brochure. It says that there’s never been an accident. There’s been a fire. He’s asked you to sign the bit at the bottom, because you’ve “got a trustworthy sort of face”.",
    answers: [
      [
        "Sign it",
        {
          favour: 10,
          cash: 3000,
          mood: -5,
          deed: "brochure",
          then: [["out:brochure", 9]],
        },
        "It was a small fire. Your face is on the brochure. It does look trustworthy. You’ve gone off it.",
      ],
      [
        "Sign it, and write “apart from the fire”",
        { favour: -6, crew: 10, mood: 5 },
        "They’d printed forty thousand before anybody noticed. They’re worth quite a lot now, to the right sort of person.",
      ],
      [
        "Ask for the fire report to be printed on the back",
        { favour: -14, crew: 8, way: "book" },
        "“You’re killing the dream,” said Rex Halcyon. You’d brought photographs of the dream. It was the left-hand engine.",
      ],
    ],
  },
  bolts: {
    title: "The cheaper bolt",
    on: "upward",
    text: "There’s a box of bolts on your bench that you didn’t order. They’re very like the others. They’re nine cents each. The others are forty dollars. The paperwork says that they’re the others. It’s signed, and it’s a good signature, and it’s yours.",
    answers: [
      [
        "Stop the line",
        { crew: 14, favour: -16, mood: 4, deed: "stopped" },
        "It cost Upward eleven days and a cheese millionaire. Rex Halcyon shouted at you in a room with glass walls, and by the time he’d finished everybody on the floor had put down their tools.",
      ],
      [
        "Swap them back at night, by yourself",
        { energy: -18, ready: 8, mood: -2 },
        "Four hundred and eleven bolts. Nobody knows. It flew on the Friday, and you were the only person who wasn’t watching the flames.",
      ],
      [
        "Fit them",
        { favour: 10, mood: -10, deed: "fitted", then: [["out:bolts", 10]] },
        "They’re in. It’s flown eleven times on them. You count it down with everybody else, and you’re always just a little bit behind.",
      ],
    ],
  },
  shares: {
    title: "Paid in the future",
    on: "upward",
    text: "Upward can’t pay you this month. It can give you some of itself. Rex Halcyon’s drawn it on a napkin: a line going up, off the napkin and on to the table. “In ten years you’ll buy an island,” he says. He’s got soup on it.",
    answers: [
      [
        "Take the napkin",
        { cash: -4000, favour: 8, deed: "napkin", mood: 2 },
        "You’ve got nought point two per cent of something. The napkin’s in a drawer. You’ve ironed it.",
      ],
      [
        "“I’d like the money.”",
        { crew: 6, favour: -4 },
        "You got it in February, in an envelope, in coins. He’d done the soup by then as well.",
      ],
    ],
  },
  chairpick: {
    title: "Six places",
    on: "chair",
    text: "It’s your biro now. There are eleven thousand forms on the floor of a carpet warehouse, and there are six places. The minister’s got a nephew. The nephew’s form’s very good. Somebody very good filled it in.",
    answers: [
      [
        "Read them all, yourself",
        { energy: -20, crew: 12, mood: 6 },
        "It took until June. Number nine thousand and forty had filled in section nine with “I don’t know, but I can’t stop”. You’ve got six people. One’s a plumber.",
      ],
      [
        "Take the nephew, and get the money",
        { favour: 12, crew: -14, cash: 2000, mood: -5 },
        "You’ve got a new building with a roof. The nephew’s a nice boy. He’s asked where the good toilet is. You’ve told him the other one.",
      ],
      [
        "Pour the water yourself, in front of them, and see who looks sorry",
        { crew: 8, mood: 5 },
        "Four did. The fifth got up and helped. The sixth drank it.",
      ],
    ],
  },
  chairroof: {
    title: "A letter in capitals",
    on: "chair",
    text: "There’s a boy of eleven who writes every week. It’s always in capitals. This week it’s “WHY DO YOU ONLY TAKE SIX”. You’ve got a drawer of real answers. There’s the money, and the seats, and the minister. You’ve been sitting here with the biro since four o’clock.",
    answers: [
      [
        "“Because I haven’t fought hard enough for seven.” And go and fight",
        { energy: -12, favour: -6, crew: 12, mood: 6 },
        "It took two years, and you had to be photographed with a goat. There are seven now. The seventh is always the one that everybody argued about.",
      ],
      [
        "Ask him to come and see",
        { mood: 7, fame: 3 },
        "He brought his gran and a list. He sat in your chair and turned round once. “It squeaks,” he said. He’s been to a lot of places since. He always writes.",
      ],
      [
        "Send him the leaflet",
        { mood: -4 },
        "He sent it back with the spelling corrected, in capitals. It was the last one he sent.",
      ],
    ],
  },
  chairgo: {
    title: "Your name at the bottom",
    on: "chair",
    text: "It’s four in the morning. There’s one red number, out of nine hundred green ones. Everybody says it’s the gauge. There are five people sitting on top of it, and they’ve done their waiting. It’s your yes. Nobody in the room’s looking at you, and they’re all being very careful about it.",
    answers: [
      [
        "No. Take them off",
        { favour: -8, crew: 14, mood: 2 },
        "It cost nine million dollars. It was the gauge. The five of them walked past you to the bus, and the last one, who hadn’t said a word all day, touched your sleeve.",
      ],
      [
        "Go",
        { favour: 10, mood: 4 },
        "It was the gauge. You’d counted to seventy-one before you noticed that you were counting. Then you went and sat in the good toilet for an hour.",
        [
          7,
          { favour: -50, crew: -30, mood: -40, end: "shame", deed: "went" },
          "It wasn’t the gauge. There are five more names in the corridor. You hung them yourself, with a level, the night before you handed in the biro. They’re perfectly straight. It doesn’t help.",
        ],
      ],
      [
        "Ask the one person who hasn’t said it’s the gauge",
        { crew: 10, ready: 5, favour: 3 },
        "She was twenty-three. She’d been trying to say something since midnight. It was a valve. She’s got your old desk now.",
      ],
    ],
  },
};
