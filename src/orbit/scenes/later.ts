import type { Ctx, Scene } from "../context";
import { flights, flown } from "../state";

const family = (c: Ctx) => c.grown ?? c.near ?? c.friend;
// What comes back, after most people have forgotten that you ever went.
export const later: Record<string, Scene> = {
  "out:hid": {
    title: "The second time she listened",
    text: (c) =>
      `Dr Arai’s been tidying. She’s sent you a page. It’s your chart, from ${c.span("hid")} ago. Next to “any history?” there’s your “no”. Under it, in pencil, very small, she’s written “Yes there is.” She’d known. She’d stamped it anyway.${flown(c.o) ? " You’d gone up on it." : ""} There’s a cracker crumb stuck in the fold.`,
    answers: [
      [
        "Go and see her",
        { mood: 10, body: 3 },
        "She’s got a stick now, and the same crackers. “You wanted it so much,” she said. “I thought, if it stops, it’ll stop up there, and there are worse places.” Then she listened to your chest. She moved it, and listened again.",
      ],
      [
        "Send her a box of crackers",
        { mood: 6 },
        "She wrote back on the lid. “Get it seen to.” You did. You’ve got a small machine in there now, and you’re told it’s very well made.",
      ],
    ],
  },
  "out:valve": {
    title: "Somebody has read the log",
    text: (c) =>
      `You closed a valve once, and went back to bed. It’s been ${c.span(c.has("blamed") ? "blamed" : "valve")}. Now there’s a student. She’s doing a thesis on air. She’s read every line of every log, because nobody had, and she’s got a graph. For nine hours it goes down, and at four in the morning, it stops. ${c.has("blamed") ? "The log says it was somebody else’s. The key card says it was yours. " : ""}She’s very polite. She’d just like to know what happened.`,
    answers: [
      [
        "Tell her. All of it, with the clicking",
        { mood: 12, fame: -4, crew: 6, deed: "told valve" },
        (c) =>
          `It came out, in a journal and then in the Dispatch. People were kinder than you’d have been. ${c.has("blamed") ? "The one you’d blamed rang you up. There was a long breath. “I’ve checked every tap in every house I’ve ever lived in,” they said." : "Rask rang. “I heard you get up,” she said. “I thought I’d let you tell me.”"}`,
      ],
      [
        "Say that you don’t remember",
        { mood: -10 },
        "“That’s all right,” she said. “It’s a long time ago.” She’s put it down as “unexplained”. She sent you a copy. She’s thanked you, by name, for being one of the ones who woke up.",
      ],
    ],
  },
  "out:sabotage": {
    title: "Something about a glove",
    when: (c) => c.has("sabotage"),
    text: (c) =>
      `Baxter Lorimer’s written to ask you to lunch. He’s got a stick with a rocket on the end. He talks about the weather, all through the soup. Then he puts something on the tablecloth. It’s a pin. You haven’t seen it for ${c.span("sabotage")}. “It was in the thumb,” he says. “I found it that night. I’ve been waiting to see if you’d say.”`,
    answers: [
      [
        "“It was me.”",
        { baxter: 20, mood: 6, deed: "confessed" },
        "“I know,” he said. “I had one in my pocket for yours.” He passed you the bread. You’ve had lunch every month since. It’s the only honest friendship either of you’s got.",
      ],
      [
        "“What’s that?”",
        { baxter: -30, mood: -12 },
        "He put it back in his wallet. He paid. At the door he shook your hand, very firmly, and looked at your thumb.",
      ],
      [
        "Leave, and tell Bridie Strood before he does",
        { favour: -20, mood: 3, fame: -8 },
        "“Oh, that,” she said. “There’s a camera in the suit room.” She went on with her soup. “You were better than him. Slightly.”",
      ],
    ],
  },
  "out:sold": {
    title: "Yolande Crisp clears her desk",
    text: (c) =>
      `She’s written her memoirs, and she’s been scrupulous. She’s put in who told her. SPACE GIRL CAN’T SWIM was ${c.span("sold")} ago, and there’s your name, and there’s what you were paid. ${c.has("lost:tibby") ? "Tibby’s father has read it. He’s sent you the page. He hasn’t written anything on it." : "Tibby Rowntree’s read it. She’s sent you the page. She’s written “341” on it, and nothing else."}`,
    answers: [
      [
        "Go and face it",
        { mood: 4, energy: -8, tibby: 10 },
        (c) =>
          c.has("lost:tibby")
            ? "You stood on Mr Rowntree’s step in the rain until he opened it. “She guessed, you know,” he said. “She said that you’d been short of money, and she hoped it had helped.”"
            : "She made you stand in the shallow end, in your clothes, and say it. Then she got you a towel. It was a very small towel.",
      ],
      [
        "Give the money away, with what it’d be worth now",
        { cash: -6000, mood: 5 },
        "It’s gone to a swimming pool. There’s a plaque. You asked them not to put your name on it, and they’ve put “A Friend”, and that’s worse.",
      ],
      [
        "Say that everybody was at it",
        { mood: -8, crew: -14 },
        "They weren’t. They’ve all said so, one after another, in the letters page, for a month.",
      ],
    ],
  },
  "out:shut": {
    title: "Page nineteen",
    when: (c) => c.has("shut"),
    text: (c) =>
      `They’ve got the wreckage back, ${c.span("shut")} on, and they’ve run it again, on a better computer. It takes four seconds now. It says that there was time. It’s not much: about as long as it takes to say it. They thought that you should hear it from them. They’ve sent a young man, and he’s got a folder, and he’s been crying in the car.`,
    answers: [
      [
        "“I know. I counted.”",
        { mood: -6, crew: 8 },
        "You’d never told anybody. You’d counted it that night, and every night. He sat down. You made him some tea, and it was a relief to have somebody to look after.",
      ],
      [
        "Ask them to change page nineteen",
        { mood: 8, energy: -8, fame: 4 },
        "It says to look first, now. It’s an extra line. It’s got her initials, very small, at the bottom. It’s saved four people, that they know of.",
      ],
      [
        "“It’s wrong.”",
        { mood: -14 },
        "“It might be,” he said, at once, and shut the folder. He was so kind about it that you’d have preferred the computer.",
      ],
    ],
  },
  "out:crystal": {
    title: "The professor’s footnote",
    text: (c) =>
      `The crystals have won the prize, the big one, ${c.span("crystal")} on. They’ve written to you about flights. The professor in Leeds has died. Her daughter’s sent you a notebook. There’s a drawing of the shape in it, and it’s dated nine years before you ever saw it. “She wasn’t cross,” says the letter. “She said you’d had the window.”`,
    answers: [
      [
        "Make them put her name on it",
        { mood: 14, fame: 6 },
        "It’s hers. The daughter went up for it, in her mother’s coat. You were in the fourth row. They pointed the camera at you by mistake, and you were clapping like a seal.",
      ],
      [
        "Collect it, and mention her",
        { cash: 40000, fame: 10, mood: -12 },
        "You did mention her. It was a good paragraph. It’s on your shelf, and it’s heavier than it looks, and you’ve turned it a little so it doesn’t face the chair.",
      ],
    ],
  },
  "out:slices": {
    title: "A very smooth graph",
    text: (c) =>
      `They’ve built a sea wall on it. It turns out that they’d used your numbers, the ones you’d made up in a hut ${c.span("slices")} ago, because they were so smooth. It’s a good wall. It’s forty centimetres short. Nobody’s noticed. There’s a storm forecast for the weekend, and it’s only forecast.`,
    answers: [
      [
        "Ring them up, now",
        { mood: 8, fame: -8, crew: 5 },
        "They laughed, and then they didn’t. There were eleven hundred people on that wall by the evening, passing sandbags. You were one. It came to the top of the third row. You’ve been taken out of the journals, and there’s a town.",
      ],
      [
        "Wait and see what the storm does",
        { mood: -8 },
        "It missed. It went north. You were awake for all of it. They’ve asked if you’d like to cut a ribbon.",
        [
          45,
          { mood: -26, deed: "flood", fame: -14 },
          "It came over at ten past two. They got everybody out but one, a Mr Lyle, who’d gone back for his glasses. They found out about the numbers in the summer. You’d thought that you’d feel something when they did.",
        ],
      ],
    ],
  },
  "out:tape": {
    title: "“So very big”",
    text: "There’s been a clear-out at the Dispatch, and there’s a receipt. It’s got your signature on it, for four thousand dollars, for a tape of a frightened person at half past three in the morning. Bridie Strood’s got it in front of her. She hasn’t asked you to sit down.",
    answers: [
      [
        "Hand in the headset",
        { out: true, mood: -8, deed: "handed" },
        "She took it. “They only ever ask one thing,” she said. “They ask if we’re there.”",
        null,
        (c) => c.o.post === "control",
      ],
      [
        "Write to the person on the tape",
        { mood: 2, baxter: 8 },
        "You had one line back. “It is, though.”",
      ],
      [
        "Say it paid for the boiler",
        { mood: -8, favour: -30 },
        "It had. It was a good boiler. She wrote “boiler” down, and looked at it, and filed it.",
      ],
    ],
  },
  "out:brochure": {
    title: "A trustworthy sort of face",
    text: "There’s a court case. Somebody’s been burned, not badly, on what the brochure calls “a gentle rise”. They’ve blown up the back page, and it’s on an easel. There’s your face. It’s two metres high, and it’s still trustworthy. A man in a wig’s asking you to read out what’s under it.",
    answers: [
      [
        "Read it out, and then say what was true",
        { mood: 8, favour: -30, crew: 10 },
        "Rex Halcyon stopped smiling, all at once, like a fridge. They’ve got the money. The one who was burned shook your hand with the good one.",
      ],
      [
        "Read it out",
        { mood: -12, cash: 5000 },
        "“No further questions,” said the man in the wig. He’d thought that there’d be further questions. He looked at you for a bit, as if you might like to try again.",
      ],
    ],
  },
  "out:bolts": {
    title: "Nine cents",
    when: (c) => c.has("fitted"),
    text: "It wasn’t the twelfth flight, or the thirtieth. It’s one that’s been sitting in a museum. A man was dusting it, and a wing came off. It’s put him in hospital. They’ve had the bolts out, all four hundred, on a sheet, in rows. They’re asking everybody whose signature it is.",
    answers: [
      [
        "“It’s mine.”",
        { mood: 6, cash: -8000, crew: 8 },
        "There was a fine. The man with the duster’s been very good about it. He’s asked you to come and see where it hangs now. It’s on forty-dollar bolts, and he’s let you do the last one.",
      ],
      [
        "“It’s forged.”",
        { mood: -9, favour: 4 },
        "It was forged, the first time. That was the trouble. You’d been so nearly telling the truth.",
      ],
    ],
  },
  "out:boast": {
    title: "They’d like you to open the fête",
    when: (c) => c.has("boast") && !c.has("straight") && !flown(c.o),
    text: (c) =>
      `It’s the posters. “Meet Our Very Own Astronaut”, and it’s you, at two o’clock, by the tombola. You’d only ever said “nearly”. You’re almost sure that you’d said “nearly”. There’s a queue of children, in foil. ${c.friend} is standing at the back with an ice cream, waiting to see what you’ll do.`,
    answers: [
      [
        "Tell them you’re not one, and show them the rejection letter",
        { mood: 9, friend: 10, deed: "straight" },
        "They thought it was much better. They all wanted to hold it. Nineteen of them have written to the Southern Space Office since, to complain.",
      ],
      [
        "Do it. It’s for the roof",
        { fame: 8, mood: -5, friend: -8, then: [["out:statue", 12]] },
        (c) =>
          `You told them that it’s very quiet up there. Somebody asked how you go to the toilet, and you had to think. ${c.friend}’s ice cream had gone all down their arm.`,
      ],
    ],
  },
  "out:statue": {
    title: "The blue plaque",
    when: (c) => !flown(c.o) && !c.has("straight"),
    text: "The council’s putting up a plaque. It’ll say that an astronaut lived here. There’s to be a small do, with sausage rolls. A boy from the local paper’s rung the Office for a photograph of you in the suit, and he’s rung you back. He sounds about twelve. “They say they haven’t got one,” he says.",
    answers: [
      [
        "“No. They wouldn’t have.”",
        { mood: 10, fame: -12, deed: "straight" },
        "He ran it. “NEARLY.” It’s up in the library. The plaque’s been changed, and it’s the only one of its kind in the country: “… lived here, and would have been very good at it.”",
      ],
      [
        "“It was secret.”",
        { fame: 6, mood: -10 },
        "It’s up. You go in by the back. You’ve had to tell people that there are things you still can’t talk about, and there are.",
      ],
    ],
  },
  "letter:found": {
    title: "The other form",
    when: (c) => c.has("letter"),
    text: (c) =>
      `They’re clearing out Bridie Strood’s safe. You’d meant to burn it, and you hadn’t. ${family(c)} has been sent it by mistake. It’s ${c.span("letter")} old. It’s everything you’d have wanted said, if you’d been killed that morning, and you hadn’t been. You’ve been here the whole time, not saying it. ${family(c)} is at the door, holding it, and hasn’t taken their coat off.`,
    answers: [
      [
        "“I meant all of it.”",
        { mood: 14, peer: 12, kids: 14, friend: 6 },
        (c) =>
          `${family(c)} read you a line. You’d forgotten that you’d noticed that. It was a small thing, about a cardigan. You stood there in the hall, the two of you, being alive.`,
      ],
      [
        "Ask for it back",
        { mood: -5 },
        (c) =>
          `${family(c)} gave it to you. They’d made a copy. It’s the first thing they’ve ever kept from you, and you only know because it’s on their fridge.`,
      ],
    ],
  },
  "after:hung": {
    title: "Perch comes down",
    text: (c) =>
      `They’re bringing the station down tonight. It’s too old, and it’ll burn up over the sea. They’ve asked everybody who ever lived in it to come to a beach. There are eleven of you, in folding chairs. ${c.has("lost:tibby") ? "Mr Rowntree’s here. Somebody’s given him the good blanket. " : c.tibby ? "Tibby’s brought soup. " : ""}At nine minutes past ten it comes over, and it isn’t one light. It’s about forty.`,
    answers: [
      [
        "Tell them which one’s the toilet",
        { mood: 14, crew: 10 },
        "It was the green one. It went on longer than any of the rest. You all stood up for it.",
      ],
      [
        "Don’t say anything",
        { mood: 8 },
        "Nobody did. Then it was dark, and there was just the sea, and somebody started humming.",
      ],
    ],
  },
  "after:chair": {
    title: "They’d like you to judge",
    text: "The Office has moved out of the warehouse. It’s got glass, and a fountain. They’ve kept your chair, and there’s a rope across it. There’s a girl in the lobby with a numbered bib on, who’s been sick, and thinks that nobody’s seen. She asks if you’re here for the tour.",
    answers: [
      [
        "Show her where the good toilet is",
        { mood: 12 },
        "They’d built it in the same place. You’d insisted on that. She went back in with her face washed. On the way she poured somebody some water.",
      ],
      [
        "Unhook the rope and sit down",
        { mood: 8 },
        "A guard came, and looked at the photograph, and looked at you, and brought you a tea.",
      ],
    ],
  },
  "after:voice": {
    title: "Is that you?",
    text: "You were in the queue at the post office. You’d only asked for six stamps. A man turned round, an old man, with a walking frame, and his whole face went. “It’s you,” he said. “You read me the football.” You’d never seen him before. You’d talked him down from four hundred kilometres, with one engine, in the dark.",
    answers: [
      [
        "Do the voice",
        { mood: 14 },
        "“Copy,” you said. “We’re here.” The post office had gone quiet. He held on to your hand, and you did him the scores.",
      ],
      [
        "Ask him to lunch",
        { mood: 11 },
        "He’d had a whole life since. He told you about it, in order. There’s a grandson with your name. He’d never known how it was spelled, and he’d guessed.",
      ],
    ],
  },
  "after:grounded": {
    title: "A ticket, one way round",
    when: (c) => c.s.age < 85,
    text: "It’s from Upward. They do them for older people now. It’s eleven minutes, and there’s a blanket. Somebody’s paid for it, and they won’t say who. The form wants to know about your heart. There’s nobody to stop you. There’s a box to tick.",
    answers: [
      [
        "Tell them about your heart, and go if they’ll have you",
        { mood: 20, fame: 5 },
        "They had a doctor ride with you, and she held your wrist. It was thin, and blue, and curved. “How’s that?” she said. You told her that it was slightly smaller than you’d thought, and that you’d like to go round again.",
        [
          40,
          { mood: 2 },
          "They wouldn’t. They were very nice about it. They sent you the blanket.",
        ],
      ],
      [
        "Give it to somebody young",
        { mood: 12 },
        "It went to a girl from the baths. She rang you from the car park, and she couldn’t get a word out. You stayed on the line. You’re good at that.",
      ],
    ],
  },
  "after:shame": {
    title: "The empty hook",
    text: (c) =>
      `They’ve made a museum of the old warehouse. ${c.friend} went, and wasn’t going to tell you. There’s a row of hooks with everybody’s suits on, and names. There’s one hook with nothing on it. There’s a name under that one as well. It’s only a name. It doesn’t say why.`,
    answers: [
      [
        "Go and see it",
        { mood: 8, energy: -5 },
        "A little boy was standing there. “Where’s that one?” he said. His mother looked at the card, and looked at you, and said, “Still up there, I expect.” You’ve no idea if she knew.",
      ],
      [
        "Send them the glove. You’d kept one",
        { mood: 5 },
        "They’ve hung it up. It’s the left. It looks as if somebody’s just let go of something.",
      ],
    ],
  },
  "after:ice": {
    title: "A parcel, slightly damp",
    text: "The ice moves, at Halfway. It’s about ten metres a year, and it takes everything with it. Something’s come out at the edge, where it meets the sea. Somebody new has found it, and seen the name, and posted it. It’s a mug. It’s got a chip in it.",
    answers: [
      [
        "Ring Nan Crisp",
        { mood: 14 },
        "She’s ninety-one. “That’s mine,” she said, before you’d finished. It’s gone back and forth in the post ever since. It’s your turn next, from March.",
      ],
      [
        "Have a cup of tea in it",
        { mood: 10 },
        "It tasted of diesel. You had another one.",
      ],
    ],
  },
  "after:shares": {
    title: "Upward",
    text: "They’ve named a crater after Rex Halcyon. He’d asked. He’d paid. The company’s been sold to a hotel. A young woman’s writing its history, and there’s a lot about the vision. She’s got one question for you. “It says here there was somebody who kept stopping the line. Do you know who that was?”",
    answers: [
      [
        "“It was all of us, in the end.”",
        { mood: 10 },
        "She’s put that at the front. She’s left a page for the names, and you gave her as many as you could, and it’s most of a page.",
      ],
      [
        "Show her the napkin",
        { mood: 7, cash: 1500 },
        "It’s in a frame, in the hotel. There’s still soup on it. They sent you a cheque, and a voucher for a spa.",
        null,
        (c) => c.has("napkin"),
      ],
      ["“No.”", { mood: -2 }, "“Pity,” she said. “I’d have liked them.”"],
    ],
  },
  "after:nearly": {
    title: "What you’d have been doing",
    text: "You stopped telling people years ago. There’s a very old man in the café. He’s Baxter Lorimer. He doesn’t know you. He’s explaining to the waiter that he’s been to space, and the waiter’s being kind. “Of course you have,” says the waiter. Baxter’s teeth are still very good.",
    answers: [
      [
        "“He has. I was there when he was picked.”",
        { mood: 13 },
        "He looked up. He hadn’t a clue who you were. “Were you?” he said. “What happened to you?” “I had lunch,” you said, and you sat down and had it with him.",
      ],
      [
        "Pay for his coffee, and go",
        { mood: 6 },
        "“Somebody’s bought you that,” said the waiter. “Yes,” said Baxter. “They would have.”",
      ],
    ],
    when: (c) => c.baxter && c.has("met"),
  },
  "after:quit": {
    title: "The rope",
    text: (c) =>
      `${family(c)} was looking for a stepladder, and has found a box. There’s a rope in it, and a phrase book, and a manual for something with ninety-four pieces. You’d put it away yourself, very quietly, a long time ago. “What’s all this?” says ${family(c)}. It’s still in the knot you’d left it in.`,
    answers: [
      [
        "Tell the story",
        { mood: 10, friend: 4, kids: 6 },
        `It took until it was dark. You’d thought that it was a sad story. Told out loud, it was mostly about underlay.`,
      ],
      [
        "“It’s for the shed.”",
        { mood: -1 },
        "It’s holding up the shed. It’s a very good knot.",
      ],
    ],
  },
  // While you’re old, whoever you were.
  wheelchair: {
    title: "A question from the front row",
    when: (c) => flights(c.o).length > 0 || flights(c.o, "ice").length > 0,
    text: (c) =>
      `They wheel you out for the schools. You do twenty minutes, and there are always questions, and it’s always the toilet. But there’s a small one at the front, today, with her hand up very straight. “Did you miss anything?” she says. ${c.grown ? `${c.grown} drove you here, and is standing at the back.` : `${c.friend} has asked you that as well, and you’d changed the subject.`}`,
    answers: [
      [
        "“Yes.” And say what",
        { mood: 8, kids: 14, friend: 4 },
        (c) =>
          `You told them. It was two birthdays, a leaking roof and a joke about a ladder. The hall was very quiet. ${c.grown ? `${c.grown} drove you home the long way.` : "The small one wrote it down."}`,
      ],
      [
        "“Tuesdays, mostly.”",
        { mood: 5 },
        "It got a laugh. The small one didn’t laugh. She put her hand up again.",
      ],
      [
        "Tell her about the toilet",
        { mood: 4 },
        "It’s a very good story. It’s got a biscuit in it. You’ve told it four hundred times, and today, halfway through, you heard it.",
      ],
    ],
  },
  coldfeet: {
    title: "The old crew",
    when: (c) => flown(c.o),
    text: (c) =>
      `There’s a lunch every year. It used to need two tables. Today it’s you, Ged Vell${c.baxter ? ", Baxter" : ""}${c.tibby ? ", Tibby" : ""} and a chair for Solveig Rask, who died in the spring, in bed, with a pen. Someone’s cut out her last crossword. It’s finished, all but one. Seven letters: “Without end.”`,
    answers: [
      [
        "Fill it in",
        { mood: 10, crew: 8 },
        "You’ve all got shaky hands. It took all of you to do it, one letter at a time, and it doesn’t go in the boxes.",
      ],
      [
        "Leave it. She’d have left it on purpose",
        { mood: 8, crew: 5 },
        "She would. You turned it over. On the back there was a list of everybody she’d ever been up with, and a tick by each of you, for getting home.",
      ],
    ],
  },
};
