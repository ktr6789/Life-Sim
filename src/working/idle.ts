import type { Story } from "./events";
import { first, given, mixed, move, type Colleague } from "./state";

const lastBoss = (people: Colleague[]) =>
  people.filter((p) => p.role === "boss" && p.now !== "dead").at(-1);

// Out of work. It has a shape of its own, and doors in odd places.
export const idleStories: Record<string, Story> = {
  letters: {
    at: "idle",
    odds: 0.9,
    yearly: 0.45,
    scene: ({ friend, partner }) => ({
      title: "A hundred and fourteen",
      text: `You’ve sent a hundred and fourteen applications. You’ve had nine replies. Eight were automatic and one was from a man called Keith who’d written “good luck mate”. ${partner ?? friend} has stopped asking how it’s going, very kindly, in a way you can hear.`,
      answers: {
        keith: [
          "Write back to Keith",
          45,
          {
            say: "Keith turned out to know everybody. “There’s a woman who owes me for a wardrobe,” he wrote. You’ve got a name, a number and no idea what Keith looks like.",
            mood: 14,
            did: ["idle:keith", "Keith"],
            vouch: true,
          },
          {
            say: "Keith was out of work as well. He was replying to applications because nobody had replied to his. You write on Fridays.",
            mood: 10,
            did: ["idle:keith", "Keith"],
          },
        ],
        more: [
          "Send number a hundred and fifteen",
          {
            say: "You’d put the wrong company’s name at the top. You’d put it at the top of about sixty of them.",
            mood: -6,
            spark: -4,
          },
        ],
        honest: [
          "Send one that just says what you’re like",
          {
            say: "“I’m good until about three. I’m kind. I once fixed a till with a spoon.” You got a phone call. They hadn’t got a job. They’d just wanted to say.",
            mood: 14,
            spark: 14,
          },
        ],
      },
    }),
  },
  pretending: {
    at: "idle",
    odds: 0.75,
    yearly: 0.4,
    when: ({ s }) => !!s.dating && s.people.peer.closeness > 20,
    scene: ({ partner, w }) => ({
      title: "Have a good day at work",
      text: `You haven’t told ${partner}. You meant to, on the first day, and then ${partner} had made you sandwiches. So you put on the clothes and went and sat in the park, and it’s been five weeks. You know the ducks. ${partner} has just asked if there’ll be ${w.out?.how === "sacked" ? "a Christmas party" : "a bonus"} this year.`,
      answers: {
        tell: [
          "Tell them. Bring the sandwiches",
          {
            say: `You told ${partner} on the bench. “I know,” said ${partner}. “I rang on the second day. I’ve been waiting for you to be ready.” ${partner} had been cutting the crusts off because of the ducks.`,
            partner: 16,
            mood: 12,
            did: "idle:told",
          },
        ],
        bonus: [
          "“A small one,” you say",
          {
            say: `You paid yourself a bonus out of your savings. ${partner} bought a lamp with it. It’s a nice lamp. You can’t have it on when you’re in the room.`,
            cash: -600,
            partner: -4,
            mood: -14,
            did: "idle:lied",
            next: ["ducks", 1],
          },
        ],
      },
    }),
  },
  ducks: {
    forced: true,
    at: "idle",
    scene: ({ s, partner }) => ({
      title: "The ducks",
      text: `${partner ? `${partner} is standing by the pond with your old lanyard in one hand. “They rang,” says ${partner}. “They wanted it back. They wanted it back from last year.”` : "A woman from your old job has walked past the bench, stopped, and come back. “Have they moved the office?” she says."} A duck has come out of the water and is sitting on your foot.`,
      answers: {
        all: [
          "Tell the whole thing, including the lamp",
          {
            say: partner
              ? `${partner} didn’t shout. ${partner} said, “A year,” and then “In the rain?” It took a long time, and you’re not through it, but there’s a flask now, and it’s got two cups.`
              : "She sat down. She’d been let go in the spring. She’d been using the library.",
            partner: -8,
            mood: 8,
            spark: 8,
            did: "idle:told",
          },
        ],
        duck: [
          "Say you’re a duck inspector now",
          {
            say: partner
              ? `There was a very long pause. “Is there a pension?” said ${partner}, and then neither of you could stand up. You’ve been in worse arguments about towels.`
              : "“Lovely,” she said. “Is there a form?”",
            partner: -3,
            mood: 14,
            did: "idle:told",
            then: () => move(s, 0, 6),
          },
        ],
      },
    }),
  },
  grown: {
    at: "idle",
    odds: 0.75,
    yearly: 0.3,
    when: ({ s, w }) => s.age >= 36 && w.people.some((p) => p.role === "kid"),
    scene: ({ s, w, did }) => {
      const kid = w.people.filter((p) => p.role === "kid").at(-1)!;
      const name = first(kid.name);
      const warm = kid.bond >= 50 && !did("held on to");
      return {
        title: "They’ll see you now",
        text: `You’re on the low chair, with your certificates in a plastic wallet. The door opens and the person who’s interviewing you is ${name}. You taught ${name} how to use the kettle. ${name} looks at the wallet, and at you, and shuts the door behind them very gently.`,
        answers: {
          ask: [
            "“Well,” you say. “Where shall we start?”",
            warm ? 85 : 25,
            {
              say: `“You start on Monday,” said ${name}. “I’ve kept WORK 2. I look things up in it.” You had to pretend to look for something in the wallet.`,
              mood: 20,
              spark: 18,
              did: ["idle:grown", name],
              rehire: true,
            },
            {
              say: `${name} went through the questions in order. “Tell me about a time you helped somebody junior,” said ${name}, and looked up, and waited.`,
              mood: -16,
              spark: -8,
              did: ["idle:grown no", name],
            },
          ],
          go: [
            "Say you’ve got the wrong floor",
            {
              say: `You said you’d got the wrong floor. ${name} let you. There was a message that night. “It’s still here if you want it,” it said, and you turned the phone over.`,
              mood: -10,
              did: ["idle:grown no", name],
              vouch: true,
            },
          ],
        },
      };
    },
  },
  gap: {
    at: "idle",
    odds: 0.7,
    yearly: 0.35,
    scene: ({ w, able }) => ({
      title: "Could you talk us through the gap?",
      text: `There are three of them behind a table, and a jug. It was going well. “We noticed a gap,” says the one in the middle, and turns the page round so that you can see it. It’s circled. ${w.out?.how === "sacked" ? "It’s a good circle. They know." : "It’s just a white space, about the size of a stamp."}`,
      answers: {
        prison: [
          "“I was in the mountains”",
          able(48),
          {
            say: "They asked which ones. You said the big ones. It turned out that they’d all always wanted to go to the mountains. You’re to come back on Thursday, with photos.",
            mood: 12,
            did: "idle:mountains",
            vouch: true,
          },
          {
            say: "The one on the left had grown up in the mountains. She had some questions about the bus.",
            mood: -12,
            did: "idle:mountains",
          },
        ],
        truth: [
          "Tell them what it was like",
          40,
          {
            say: "You told them. The jug got passed round. “I had one of those,” said the one on the right, who hadn’t spoken. “Two years. I built a shed.” There’s a job. It isn’t the one you’d gone for.",
            mood: 16,
            spark: 16,
            vouch: true,
          },
          {
            say: "They thanked you for your honesty. That’s never been followed by anything good.",
            mood: -10,
            spark: 4,
          },
        ],
        draw: [
          "Draw a small house in it",
          {
            say: "You drew a house in the circle, with a chimney. There was some smoke. You didn’t get the job. One of them has got it up on her fridge.",
            mood: 14,
            spark: 10,
          },
        ],
      },
    }),
  },
  handshake: {
    at: "idle",
    odds: 0.6,
    yearly: 0.4,
    scene: () => ({
      title: "The handshake course",
      text: "To keep your payments you’ve got to go on a course called Your Handshake And You. It’s two days. There are fourteen of you, including a judge. The man teaching it is called Lionel, and he’s got a cold and very damp hands. It’s your turn.",
      answers: {
        shake: [
          "Shake it",
          {
            say: "You passed. There’s a certificate, with a drawing of two hands on it, and one of them has six fingers. You and the judge go for a walk on Tuesdays.",
            mood: 8,
            friend: 2,
            cash: 200,
            did: "idle:handshake",
          },
        ],
        teach: [
          "Offer Lionel a tissue and take over",
          50,
          {
            say: "You did the second day. It was mostly about looking at people. Lionel took notes and cried a bit, though that might have been the cold. They’ve asked you to do the one in the next town.",
            cash: 900,
            mood: 18,
            spark: 18,
            standing: 6,
            did: "idle:lionel",
          },
          {
            say: "It turned out that you’ve been doing it wrong your whole life. Fourteen people had been too polite to say.",
            mood: -8,
          },
        ],
      },
    }),
  },
  chicken: {
    at: "idle",
    odds: 0.7,
    yearly: 0.35,
    scene: ({ w, friend }) => {
      const old = w.people
        .filter((p) => p.role === "rival" && p.now !== "dead")
        .at(-1);
      const name = old ? first(old.name) : "your old neighbour";
      return {
        title: "The chicken",
        text: `It’s $900 for a week outside a chicken shop, dressed as the chicken. It’s a full head. Nobody can see that it’s you. On the Thursday ${name} comes past in a very good coat, stops, and tells the chicken everything. ${name} hates it there. ${name} thinks about you a lot, actually.`,
        answers: {
          nod: [
            "Nod. Put a wing round them",
            {
              say: `${name} stayed for forty minutes and left a $20 tip. You kept the feather that came off on the coat. You’ve told ${friend}, and nobody else ever.`,
              cash: 920,
              mood: 16,
              spark: 10,
              did: ["idle:chicken", name],
            },
          ],
          head: [
            "Take off the head",
            {
              say: `There was a scream. Then ${name} laughed so much that a queue formed. “There’s something going,” said ${name}, wiping their eyes. “It’s awful. You’d love it. I’ll have a word.”`,
              cash: 600,
              mood: 14,
              did: ["idle:chicken", name],
              vouch: true,
            },
          ],
          refuse: [
            "You’re not doing the chicken",
            {
              say: `You didn’t do the chicken. ${friend} did the chicken. ${friend} says it was the best week of their life.`,
              mood: -4,
              did: "idle:no chicken",
            },
          ],
        },
      };
    },
  },
  oldboss: {
    at: "idle",
    odds: 0.65,
    yearly: 0.3,
    when: ({ w }) => !!lastBoss(w.people),
    scene: ({ s, w }) => {
      const old = lastBoss(w.people)!;
      const name = first(old.name);
      const sacked = w.out?.how === "sacked" || w.out?.how === "laidoff";
      return {
        title: `${name} has rung`,
        text: sacked
          ? `It’s ${name}. It’s been a while. Nobody knows where anything is. The thing you used to do, that nobody could say what it was, turns out to have been holding up the ceiling. “I’m not saying we were wrong,” says ${name}.`
          : `It’s ${name}, sounding like somebody who’s been up all night. The person who got your job has gone home and won’t answer the door. “You wouldn’t,” says ${name}. “Would you?”`,
        answers: {
          back: [
            "Go back",
            {
              say: `You went back. Your chair had been set for somebody much shorter. ${name} had bought biscuits, the good ones, and stood there watching you look at them.`,
              standing: 16,
              mood: 8,
              did: ["idle:back", name],
              rehire: true,
            },
          ],
          say: [
            "“Say you were wrong”",
            60,
            {
              say: `There was a very long silence. “We were wrong,” said ${name}. You put it on speaker and asked them to say it again. Then you went back, on $4,000 more than nothing.`,
              cash: 4000,
              standing: 10,
              mood: 22,
              spark: 10,
              did: ["idle:wrong", name],
              rehire: true,
            },
            {
              say: `${name} said it was a bad line. It wasn’t a bad line.`,
              mood: -4,
              did: ["idle:no", name],
            },
          ],
          help: [
            "Tell them where the key is, and wish them luck",
            {
              say: `You told ${name} about the key, the switch and the man called Pete. You could hear it all start up again down the phone. “Anybody who wants to know about you,” said ${name}, “can ring me.”`,
              spark: 12,
              mood: 6,
              did: ["idle:key", name],
              vouch: true,
            },
          ],
        },
      };
    },
  },
  "found-out": {
    forced: true,
    scene: ({ s, boss, liked }) => ({
      title: "Your middle name",
      text: `Everyone here calls you by your middle name. It’s on the door. Today a man from your last place has come in to fix the coffee machine, looked straight at you, and shouted your real one across the whole floor. ${boss} has come out to see who that is.`,
      answers: {
        twin: [
          "Say that’s your twin",
          liked(45),
          {
            say: `“I didn’t know you had a twin,” said ${boss}. You said that you don’t talk about it. People bring you things on your birthday now, and leave a second, smaller one next to it.`,
            mood: 16,
            did: "idle:twin",
          },
          {
            say: `${boss} asked what the twin was called. You said your own name again, more slowly.`,
            out: "sacked",
            shunned: 1,
            mood: -12,
            did: "idle:twin",
          },
        ],
        own: [
          "Put your hand up",
          {
            say: `You put your hand up. ${boss} thought about it, and about how the last three years had gone, and said, “Which do you prefer?” They’ve changed the door.`,
            mood: 12,
            spark: 16,
            standing: -6,
            did: "idle:own name",
            then: () => {
              delete s.working!.black;
            },
          },
        ],
      },
    }),
  },
};

// After it’s over. Someone has to remember that you were ever there.
export const afterStories: Record<string, Story> = {
  leaving: {
    forced: true,
    at: "after",
    scene: ({ s, w, boss, mate, kid, has, rival, firm }) => {
      const loved = w.standing >= 60 || (has("mate") && w.standing >= 45);
      return {
        title: "The clock",
        text: loved
          ? `They’ve hired a room. There’s a banner. ${boss} is telling the story about the door, and getting it wrong, and everyone from ${firm} is looking at you and waiting for the bit you always say. ${has("kid") ? `${kid} is filming it and can’t hold the phone still.` : `${mate} keeps blowing their nose.`} There’s a clock.`
          : `It’s ten past four in the small meeting room. There’s a cake from the garage. ${boss} has spelled your name right, after checking. ${rival} has come, which is nice, and has asked how long this’ll be. You worked for ${w.served} years. There’s a clock.`,
        answers: {
          speech: [
            "Make a speech",
            loved ? 82 : 45,
            {
              say: `You’d written four pages, and you said two sentences. You thanked the person who showed you where the toilets were. ${mate} had to go and stand in the corridor.`,
              mood: 18,
              did: "party:speech",
            },
            {
              say: "You did all four pages. Somebody’s alarm went off on page two. The cleaner clapped, and she’d only come for the chairs.",
              mood: -4,
              did: "party:speech",
            },
          ],
          clock: [
            "Take the batteries out of the clock and leave it on the desk",
            {
              say: "You left it at ten past four. It’s still there. It’s right twice a day, and people say you’re about to come in.",
              mood: 14,
              did: "party:clock",
            },
          ],
          back: [
            "Slip out of the back while they’re looking for a knife",
            {
              say: `You went down the back stairs, as you had on your first day, by mistake. ${mate} was already at the bottom, holding your coat. You went to the pub instead and hardly mentioned it.`,
              mood: 16,
              did: ["party:back", "MATE"],
            },
          ],
        },
      };
    },
  },
  forgotten: {
    at: "after",
    odds: 0.7,
    yearly: 0.2,
    when: ({ s }) => s.age >= 67,
    scene: ({ s, w, firm, kid, has, was }) => ({
      title: "Can I help you?",
      text: `You were passing, so you went in. You gave ${firm} ${given(s, firm)}. The boy on the desk has asked if you’ve got an appointment, and how you spell that. You can see your old chair from here. Somebody’s hung a bag on it.`,
      answers: {
        chair: [
          "Ask if you could just see the chair",
          has("kid") ? 85 : 45,
          {
            say: has("kid")
              ? `${kid} came down the stairs two at a time. “Do you know who this is?” ${kid} said to the boy, and then told him, for quite a long time. You had to look at the fire notice.`
              : "The woman with the bag said you could sit in it. “Were you the one with the system?” she said. They still use it. Nobody knows why it works.",
            mood: 18,
            did: "after:chair",
          },
          {
            say: "He rang upstairs. He listened, and said “no” and “no” and “I don’t know, old”. He was very nice about it. He validated your parking, and you’d walked.",
            mood: -14,
            did: "after:nobody",
          },
        ],
        post: [
          "Say you’re delivering something",
          {
            say: `You left your sandwich, in an envelope, addressed to yourself. Three weeks later it came back. “Not known here,” it said.${was ? "" : " It’s on your fridge."}`,
            mood: 4,
            did: "after:nobody",
          },
        ],
        leave: [
          "Say sorry, wrong building",
          {
            say: "You sat on the wall outside for a while. At one minute past five they all came out, talking, and you nearly got up and went with them.",
            mood: -8,
            did: "after:wall",
          },
        ],
      },
    }),
  },
  room: {
    at: "after",
    odds: 0.8,
    yearly: 0.18,
    when: ({ did, w }) =>
      did("taught") &&
      w.people.some((p) => p.role === "kid" || p.was === "kid"),
    scene: ({ w, whom, did }) => {
      const name = whom("taught", first(w.people.at(-1)!.name));
      return {
        title: `${name} is on the doorstep`,
        text: `${name} has gone grey. You taught ${name} everything once, out of a notebook, and it seems that it all worked. They’re opening a new building, and somebody’s got to choose what to call the big room. ${name} has a small brass sign in a carrier bag and hasn’t shown you which way up it goes.`,
        answers: {
          turn: [
            "Turn it round",
            {
              say: did("great:won")
                ? `It’s got your name on it. Underneath, smaller, it says what you made. ${name} had fought them for the second line.`
                : `It’s got your name on it. Underneath, it says “Ask”. That was what you always used to say. You’d thought nobody was listening.`,
              mood: 26,
              did: ["after:room", name],
            },
          ],
          other: [
            "Ask them to name it after whoever taught you",
            {
              say: `You had to spell the name. ${name} wrote it down, as ${name} always had. It’s a good room. Nobody who uses it has the slightest idea who that is, and you go in and tell them.`,
              mood: 20,
              did: ["after:passed on", name],
            },
          ],
        },
      };
    },
  },
  bossgone: {
    at: "after",
    odds: 0.65,
    yearly: 0.14,
    when: ({ w }) => !!lastBoss(w.people),
    scene: ({ w }) => {
      const old = lastBoss(w.people)!;
      const name = first(old.name);
      const cold = old.bond < 40;
      const gone = () => {
        old.now = "dead";
      };
      return {
        title: `${name}’s funeral`,
        text: cold
          ? `${name} has died. You’ve come to make sure. So have eleven other people from work, and you’re all in the same row, and nobody can think of anything. ${name}’s daughter has come down the aisle. “Did you work together?” she says. “We never heard what that was like.”`
          : `${name} has died. The church is full of people you half know, all older, as if somebody’s done it as a joke. ${name}’s daughter says that there was a list of people to be told. You were second.`,
        answers: {
          kind: [
            cold ? "Find something" : "Tell her about the chairs",
            {
              say: cold
                ? `“They always knew when it was your birthday,” you said. It was true. You’d forgotten it was true. All along the row people started to remember things.`
                : `You told her how ${name} used to go round on the first day and set everyone’s chair to the right height. She went over to the front pew and looked at it, and moved it slightly.`,
              mood: 10,
              did: ["after:kind", name],
              then: gone,
            },
          ],
          true: [
            "Tell the truth",
            {
              say: cold
                ? "“They threw a stapler at me,” you said. There was an awful pause. “They threw one at me,” said the daughter. It turned into a very good afternoon."
                : `“I never said thank you,” you said. “No,” said the daughter. “It’s here, though.” There was a list of those as well.`,
              mood: cold ? 14 : -4,
              did: ["after:true", name],
              then: gone,
            },
          ],
        },
      };
    },
  },
  lunch: {
    at: "after",
    odds: 0.65,
    yearly: 0.16,
    when: ({ w }) =>
      w.people.some((p) => p.role === "rival" && p.now !== "dead"),
    scene: ({ w, did }) => {
      const old = w.people
        .filter((p) => p.role === "rival" && p.now !== "dead")
        .at(-1)!;
      const name = first(old.name);
      return {
        title: `Lunch with ${name}`,
        text: `${name} has rung and asked if you eat lunch. You fought ${name} for years. ${name} has got a table by the window, a stick, and a folder. ${did("feud:won") ? `“You won,” says ${name}. “I’ve been wondering what you won.”` : `“I thought we could settle it,” says ${name}. “Who was better.”`}`,
        answers: {
          fight: [
            "Get out your own folder",
            {
              say: `You’d brought one, too. It took three hours and two desserts. It came out exactly even, apart from one Tuesday years ago, and you’re meeting again next week to talk about the Tuesday.`,
              mood: 22,
              cash: -60,
              did: ["after:lunch", name],
              then: () => {
                old.bond = Math.max(old.bond, 80);
              },
            },
          ],
          concede: [
            `“You were,” you say`,
            {
              say: `${name} sat there with the folder open. “Oh,” said ${name}. You’d never seen ${name} without anything to push against. “I wasn’t, though,” said ${name} eventually, very quietly, and passed you the bread.`,
              mood: 14,
              cash: -40,
              did: ["after:lunch", name],
            },
          ],
        },
      };
    },
  },
  rubble: {
    at: "after",
    odds: 0.6,
    yearly: 0.12,
    when: ({ s }) => s.age >= 72,
    scene: ({ s, w, firm, mate, did }) => ({
      title: "They’re knocking it down",
      text: `They’ve taken the front off. You can see into every floor of ${firm} at once, like a doll’s house. There’s the kitchen, and the bad carpet. Your wall’s still up. The calendar’s on it. A man in a hat says that you can stand here, but you’re not to cross the tape.`,
      answers: {
        tape: [
          "Cross the tape",
          60,
          {
            say: `You got as far as the stairs. You’ve got the calendar, the sign from the toilets and a brick. ${did("mate:died") || did("mate:missed") ? `You found ${mate}’s mug, on its hook, not even dusty.` : "The man in the hat carried the brick."}`,
            mood: 18,
            did: "after:brick",
          },
          {
            say: "You were brought back by two men, one on each arm, quite gently. They asked if there was anybody they could ring.",
            mood: -4,
            body: -2,
            did: "after:tape",
          },
        ],
        watch: [
          "Stay and watch",
          {
            say: `It went at half past two. You’d been in there for ${mixed(s) && given(s, firm).startsWith("the") ? "years" : `a good part of ${w.served} years`}, and it took about nine seconds. There was a lot more sky than you’d expected.`,
            mood: 4,
            did: "after:sky",
          },
        ],
      },
    }),
  },
};

// The people you used to work with turn up in every other sort of life.
export const outsideStories: Record<string, Story> = {
  backseat: {
    at: "uniform",
    odds: 0.7,
    yearly: 0.12,
    when: ({ w }) => !!lastBoss(w.people),
    scene: ({ w }) => {
      const old = lastBoss(w.people)!;
      const name = first(old.name);
      return {
        title: `“You used to do my filing”`,
        text: `It’s two in the morning and there’s somebody sitting in the road in their socks, refusing to be helped. It’s ${name}, who was your boss before you had a uniform. ${name} squints up at you. “You were always late,” says ${name}.`,
        answers: {
          sit: [
            "Sit down in the road as well",
            {
              say: `You sat there with ${name} until the blanket came. ${name} asked if you’d been happy there. You said not very. “No,” said ${name}. “Nor was I.”`,
              mood: 6,
              spark: 4,
              did: ["met boss", name],
              then: () => {
                old.bond = Math.min(100, old.bond + 25);
              },
            },
          ],
          form: [
            "Ask them to fill in a form",
            {
              say: `You asked for it in block capitals. You said that it’d need doing again, in black. ${name} looked at you with something like respect.`,
              mood: 14,
              did: ["met boss", name],
            },
          ],
        },
      };
    },
  },
  petition: {
    at: "seat",
    odds: 0.7,
    yearly: 0.14,
    when: ({ w }) => !!lastBoss(w.people),
    scene: ({ w }) => {
      const old = lastBoss(w.people)!;
      const name = first(old.name);
      return {
        title: `${name} is a constituent`,
        text: `It’s your Saturday surgery, in a library, by the large print. Next in the queue is ${name}, who was your boss for years and once told you that you’d “never be a people person”. ${name} has a problem with a hedge. ${name} hasn’t looked up yet.`,
        answers: {
          hedge: [
            "Sort out the hedge",
            {
              say: `It took four letters and a man with a tape measure. ${name} sent you a card. “You always were good with people,” it said. You’ve kept it as evidence.`,
              energy: -10,
              mood: 10,
              did: ["the hedge", name],
            },
          ],
          wait: [
            "“I’ll have to come back to you”",
            {
              say: `It was what ${name} had always said to you. You saw ${name} recognise it. The hedge is eleven feet high now, and it’s got its own bird.`,
              mood: 10,
              spark: -4,
              did: ["the hedge", name],
            },
          ],
        },
      };
    },
  },
  thekey: {
    at: "house",
    odds: 0.7,
    yearly: 0.2,
    when: ({ w }) =>
      w.people.some((p) => p.role === "mate" && p.now !== "dead"),
    scene: ({ w }) => {
      const old = w.people
        .filter((p) => p.role === "mate" && p.now !== "dead")
        .at(-1)!;
      const name = first(old.name);
      return {
        title: `${name} needs the password`,
        text: `It’s ${name}, from work, whispering, from what sounds like a cupboard. The whole place has stopped. You’re the only one who ever knew the password. You’ve got a wet towel over one shoulder and something’s burning. “What’s it like?” whispers ${name}. “Being out?”`,
        answers: {
          tell: [
            "Tell them the password, and what it’s like",
            {
              say: `You told ${name} both. The password was your own birthday. ${name} stayed in the cupboard for another half an hour, and you put the phone on the side and cooked, and it was like having somebody at the next desk.`,
              mood: 14,
              spark: 6,
              did: ["the cupboard", name],
            },
          ],
          sell: [
            "Tell them that you’ve got a rate now",
            {
              say: `$700, for eleven letters and a capital. ${name} says that they’ve put you in the system as a consultant. You wore the towel for the meeting.`,
              cash: 700,
              mood: 12,
              did: ["the cupboard", name],
            },
          ],
        },
      };
    },
  },
  "boss-cv": {
    at: "firm",
    odds: 0.85,
    yearly: 0.2,
    when: ({ w }) => !!lastBoss(w.people),
    scene: ({ w, did }) => {
      const old = lastBoss(w.people)!;
      const name = first(old.name);
      return {
        title: "Applicant number six",
        text: `It’s your company, and your name’s on the door, and applicant number six for a job on the front desk is ${name}. ${name} used to sign your holiday forms. ${did("walkout:full") ? "The last time you saw each other you hit them with a microphone. " : ""}${name} hasn’t worked out whose company it is. ${name} has just seen the photo on the wall.`,
        answers: {
          hire: [
            "Hire them",
            {
              say: `${name} is on the front desk. Nobody gets past ${name}. You’ve got to fill in a form to see yourself.`,
              mood: 12,
              did: ["hired boss", name],
              then: () => {
                old.bond = Math.min(100, old.bond + 30);
              },
            },
          ],
          chair: [
            "Ask them to wait. Then ask them to wait a bit more",
            {
              say: `${name} waited until ten to five, with their coat on their knees. You’d meant to enjoy it. When you finally came out ${name} had tidied the magazines.`,
              mood: -4,
              did: ["made wait", name],
            },
          ],
          lunch: [
            "Tell them it’s the wrong job, and give them a better one",
            {
              say: `You gave ${name} the job you’d always thought they’d have been good at, if there’d been anyone to tell them. It cost you $3,000 to move the desks. ${name} is good at it. They bring you your holiday form every June, already signed.`,
              cash: -3000,
              mood: 18,
              did: ["hired boss", name],
              then: () => {
                old.bond = Math.min(100, old.bond + 45);
              },
            },
          ],
        },
      };
    },
  },
};
