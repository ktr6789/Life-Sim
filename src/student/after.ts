import { serving } from "../politics/state";
import { a, bet, type Story } from "./events";

// Years later. It’s never quite over, and some of it writes to you.
export const afterStories: Record<string, Story> = {
  blamed: {
    forced: true,
    when: (c) => c.did("blamed"),
    scene: ({ name }) => {
      const h = name("blamed");
      return {
        title: "You know that voice",
        text: `There’s a new person at the bank, or the clinic, or the council. It’s whoever decides. You went in with your form and it was ${h}. You told a panel once that ${h} had written your essay, and ${h} was thrown out for it. ${h} has read your form to the end, and put it down very straight on the desk. “I always wondered,” says ${h}, “what you did with my lizard.”`,
        answers: {
          sorry: a(
            "Say it, all these years late",
            { cheer: 5, deed: "said sorry", who: h },
            `You said it. It wasn’t long. ${h} looked out of the window. “I’d have been a terrible one of those anyway,” said ${h}, and stamped the form. Then ${h} went and stood in the corridor for a while. You could see one shoulder.`,
          ),
          money: a(
            "Write a cheque for what it cost",
            { cost: 5000, cheer: 3, deed: "paid back", who: h },
            `You wrote it for $5,000. ${h} tore it in half, and then taped it together again, and cashed it. “I’ve got kids,” said ${h}.`,
          ),
          deny: a(
            "Say that you don’t think you’ve met",
            { cheer: -11, deed: "denied twice", who: h },
            `“No,” said ${h}. “I don’t think that we have.” It was turned down. There was a reason on it, and it was a perfectly good reason. You’ve got it at home.`,
          ),
        },
      };
    },
  },
  door: {
    forced: true,
    scene: ({ did, name }) => {
      const sat = did("sat outside");
      const h = name(sat ? "sat outside" : "rang home");
      return {
        title: "Riboflavin",
        text: `There’s a parcel. It’s a cereal packet, flattened, in a very good frame. There’s a card. ${h} is a doctor now, on the kind of ward where people don’t come out of their rooms. “${sat ? "I sit on the floor. I read them the back of whatever’s there" : "I hated you for ringing home. I ring people’s homes, now"},” it says. “It mostly works. I thought you’d like to know what it was for.”`,
        answers: {
          visit: a(
            "Go and see",
            { tire: 10, cheer: 13, deed: "riboflavin", who: h },
            `You went. ${h} was on the floor of a corridor, in a suit, with a box of cornflakes. There was a door open about an inch. You sat down on the other side. You did the voices.`,
          ),
          hang: a(
            "Hang it in the hall",
            { cheer: 9, deed: "riboflavin", who: h },
            "It’s in the hall. People ask if it’s art. You say yes.",
          ),
        },
      };
    },
  },
  norbert: {
    forced: true,
    scene: () => ({
      title: "The man from the airing cupboard",
      text: "Norbert has died. He was ninety. He’d no family. He’s left you his house. It’s a whole house. It’s got nine bedrooms, and all of the beds are made. He seems to have slept in the airing cupboard.",
      answers: {
        sell: a(
          "Sell it",
          { cash: 24000, cheer: 3, deed: "norbert house" },
          "It wasn’t in good order. After the solicitor, the tax and a man about the damp you got $24,000. You kept a blanket. It’s very neatly folded, and you haven’t been able to undo it.",
        ),
        let: a(
          "Let students have it, for next to nothing",
          { cash: 6000, cheer: 12, deed: "norbert let" },
          "You sold the garden for $6,000 to pay for a roof. There are nine of them in there now. There’s a rule. If they find anyone in the cupboard, he can stay.",
        ),
      },
    }),
  },
  drains: {
    forced: true,
    scene: () => ({
      title: "Is there anyone here who knows about monks?",
      text: "There’s a hole in the high street with a bus in it. It’s on the news. The engineers can’t make sense of what’s down there. It’s a tunnel, and it’s got little arches. You stood up in your own front room and said, “That’s a reredorter.” You did seven weeks of Medieval Drainage once, by mistake, and then stayed for the rest.",
      answers: {
        go: a(
          "Go down there and tell them",
          { cash: 800, cheer: 13, skill: 3, deed: "monks" },
          "They’d a helmet for you. You told them which arch to leave alone. They paid you $800 and there’s a plaque, very low down, that only plumbers will ever see. Everything you’ve ever learned on purpose has been less use.",
        ),
        ring: a(
          "Ring in, and be put on hold",
          { cheer: 4 },
          "You were on hold for three hours. They pulled the wrong arch. You watched it go. You said “oh” at the same time as four engineers and a bus.",
        ),
      },
    }),
  },
  novel: {
    forced: true,
    scene: ({ did, name }) => {
      const kept = did("horse novel");
      const t = name(kept ? "horse novel" : "horse cut");
      return {
        title: kept
          ? "It’s got a horse on the cover"
          : "It hasn’t got a horse on the cover",
        text: kept
          ? `${t}’s novel is out. It’s been printed by a man in a garage. It’s nine hundred pages long, and it says, on the first of them, that you couldn’t put it down. It gives your full name. There’s a reading on Thursday. There’ll be neighing.`
          : `${t}’s novel is out. It’s the one with the horse taken out. It’s won something. It’s in the window of every shop. It’s about somebody who’s talking to a gap, and it’s dedicated to you, “who saw what it was about”.`,
        answers: {
          go: a(
            "Go to the reading",
            { cheer: 8, tire: 10, deed: "novel" },
            kept
              ? `There were six of you. ${t} did all the voices, on all fours for some of it, eyes shining. You stood up at the end. It’s possible to mean a thing the second time you say it.`
              : `There was a queue round the block. ${t} saw you, and put down the pen and said into the microphone, “That’s the one who shot the horse.”`,
          ),
          read: a(
            "Read it, finally",
            { cheer: 2, skill: 2 },
            kept
              ? "You got to page forty. You’ve said since that you couldn’t put it down. You’d dropped it in the bath."
              : "You read it in a night. There’s a line on page ninety that you said, in that room, at about nine o’clock, without thinking. It’s the one that they put on the back.",
          ),
        },
      };
    },
  },
  ashes: {
    forced: true,
    when: (c) => c.did("copied") || c.did("bought off"),
    scene: ({ s, did, name }) => {
      const told = did("copied");
      const rival = name(told ? "copied" : "bought off");
      return {
        title: "The Whole Truth, by a liar",
        text: `${rival} has written a memoir. There’s a chapter about you. ${told ? "It says that you stole an essay, and that they were sent away for it, and that it made them who they are" : "It says that you once sold them an essay for $900, and that it’s the only good thing they ever put their name to"}. Who they are is very rich. A newspaper’s on the phone. They’d like your side, by six.`,
        answers: {
          tell: bet(
            "Send them the first draft, with the coffee ring on it",
            62,
            {},
            [
              { cash: 1500, cheer: 11, deed: "vindicated", who: rival },
              `You’d kept it. You’d kept it for all that time, in a box marked “tax”. They ran the two pages side by side, and paid you $1,500. ${rival} rang that night, and for a long time there was only breathing. “I thought it was mine,” said ${rival}. “I’d honestly come to think that it was mine.”`,
            ],
            [
              { cheer: -8 },
              `The mice had been at it. All that’s left is a semicolon. You held it up to the camera. ${rival} was very gracious about you, on breakfast television, in cashmere.`,
            ],
          ),
          no: a(
            "Say that you’ve never heard of them",
            { cheer: 8, name: 4 },
            `“Who?” you said. They printed it. It was one word, in quotation marks, on page nine. You’re told that ${rival} had to be helped to a chair.`,
          ),
        },
      };
    },
  },
  loomis: {
    forced: true,
    scene: ({ did, friend }) => ({
      title: "Dr Loomis",
      text: did("loomis")
        ? "They’re naming a scholarship after you. It’s for the twelve who came forward, and yours is the first name on it. A girl of nineteen has written to say she’d never have stayed if not for that. She doesn’t say what “that” was. You know what “that” was."
        : "A lawyer has rung. There are forty of them. It goes back to before you were born. She’s got a list, and she’s got a photograph of a wall in a third-floor toilet. She wonders if you’d ever kept anything. You’re already going up to the attic.",
      answers: {
        yes: a(
          did("loomis")
            ? "Go, and stand up when they say your name"
            : "Give her all of it, and say it in court",
          { cheer: 11, tire: 15, deed: "loomis stood" },
          did("loomis")
            ? `There were eleven others. You’d never met. You’d all brought a cardigan, for some reason. ${friend} drove you home, and for once didn’t put the radio on.`
            : "Dr Loomis was eighty-one, and deaf, or being deaf. You said it louder. It’s the best thing you’ve ever said, and it was mostly dates.",
        ),
        no: a(
          "Say that it was a long time ago",
          { cheer: -6 },
          "She said she understood. She did, too. That was what kept you up. She rang the next one on the list.",
        ),
      },
    }),
  },
  ball: {
    forced: true,
    scene: ({ partner }) => ({
      title: "Level Four",
      text: "They’re doing the Midnight Ball again. It’s on Level Four of the same car park. Somebody found a ticket in a coat. Three hundred people have said they’re coming, and they’ve asked for you by name, and they’d like to know who’s doing the oyster.",
      answers: {
        go: a(
          "Go, and bring the oyster",
          { cost: 200, cheer: 15, tire: 10, deed: "ball again" },
          `You carried it in on a cushion. They made a sort of aisle. ${partner ? `${partner} asked you who all of these people were, and you said, “I’ve no idea,” and you were crying a bit.` : "Some of them had been married since, and divorced since, and it had all started by that pillar."}`,
        ),
        stay: a(
          "Send the oyster, with your apologies",
          { cost: 30, cheer: 4 },
          "It went in a taxi, by itself. You’re told that it got a standing ovation.",
        ),
        no: a(
          "Say you’re washing your hair",
          { cheer: -3 },
          "You could hear it from the house, if you opened the window, and leaned.",
        ),
      },
    }),
  },
  tree: {
    forced: true,
    scene: ({ s }) => ({
      title: "Your tree",
      text: `You’ve been to see your tree. They planted it when they thought that you were dead. It’s enormous. It’s got a bench round it, and a plaque with your dates. The second date’s the year you overslept. A student was sitting there, eating crisps. “Did you know them?” said the student.`,
      answers: {
        yes: a(
          "Say yes, a bit",
          { cheer: 8, deed: "own tree" },
          "“What were they like?” You thought about it. “Quiet,” you said. The student nodded, and offered you a crisp.",
        ),
        truth: a(
          "Say that it’s you",
          { cheer: 5, name: 5, deed: "own tree" },
          "The student looked at the plaque, and looked at you, and very slowly put the crisps down. They tell people that the bench is haunted. They’re not wrong.",
        ),
        cut: a(
          "Ask them to change the date",
          { cheer: 2 },
          `They’ve offered to put a sticker on it. It says “(approx.)”. It’s a good word for it, ${s.name}, on the whole.`,
        ),
      },
    }),
  },
  service: {
    forced: true,
    scene: ({ did, s }) => ({
      title: "Two rooms on the third floor",
      text: did("saved service")
        ? "You had a bad year, and somebody you love had a worse one. They were a student, and they’d stopped going out, and they were seen the same afternoon. It was in two rooms on the third floor. There was a mug on the shelf with a face on it. “Is that you?” they said."
        : "They’ve put up a new building where the counselling service used to be. There’s a wall in it with names on. They’re the wrong sort of names to have on a wall. A woman’s written to all the old presidents of the union. She only wants to know what was said at the lunch.",
      answers: {
        a: a(
          did("saved service") ? "Say that it was a long time ago" : "Tell her",
          {
            cheer: did("saved service") ? 14 : -2,
            deed: did("saved service") ? "mug" : "told her",
          },
          did("saved service")
            ? "You said you’d stood on a lawn once. They turned the mug round, so it faced the room."
            : "You told her about the lunch. You told her about the pudding, with the gold on. She wrote it down. She said, “Thank you, that’s what I thought,” and she’d the kindest voice you’ve ever heard.",
        ),
        b: a(
          did("saved service")
            ? "Go and see them, with a cheque"
            : "Say that you don’t recall",
          did("saved service") ? { cost: 500, cheer: 11 } : { cheer: -10 },
          did("saved service")
            ? "You gave them $500, for biscuits. The counsellor who’d had the mug was still there. She looked at you, and at it. “They got the nose wrong,” she said."
            : `You recalled the microwaves. You put that, in the letter, ${s.name}. You put, “I do recall that we secured microwaves.”`,
        ),
      },
    }),
  },
  thirty: {
    forced: true,
    scene: ({ did, h, partner }) => ({
      title: "Thirty years since the balcony",
      text: `They’re putting up a plaque to the occupation. It’s where the bursar’s office was. The university’s very proud of it now. It’s in the brochure. ${did("sold sit-in") ? "You came out with a voucher, that time, and nobody’s forgotten the voucher" : "You’re in the brochure too, thirty years younger, and shouting"}. There’ll be warm white wine. ${h} has written to say that the bursar’s chair is still there, and to ask who’s occupying it.`,
      answers: {
        speak: a(
          "Go, and make a speech",
          { cheer: 9, tire: 10, deed: "plaque" },
          did("sold sit-in")
            ? "You got up. You said that you’d been twenty, and frightened, and that you’d liked the voucher. There was a long silence, and then somebody at the back, very grey, started to clap. It was the one who’d moved your sleeping bag."
            : `You looked along the row. There was a judge, two landlords and a man who sells mattresses. ${partner ? partner + " held your coat. " : ""}You said, “Shall we?” Eleven of them got up. You held the building until teatime.`,
        ),
        again: bet(
          "Join the students who are outside it, protesting about the fees",
          55,
          { tire: 15 },
          [
            { cheer: 15, name: 9, deed: "second sit-in" },
            "They’d a megaphone, and couldn’t work it. You showed them. They call you “the veteran”. You were carried out at five in the morning, by a constable who said, “Mind your head, love,” and turned out to be the son of the other one.",
          ],
          [
            { cheer: -4 },
            "“Are you somebody’s parent?” one of them asked, very politely. You held a sign for a while. It was the wrong way round. Nobody liked to say.",
          ],
        ),
        no: a(
          "Send the brochure back, with corrections",
          { cheer: 5 },
          "You’d put nine hundred words in the margin. They’ve printed those as well. They’re very proud of them.",
        ),
      },
    }),
  },
  minister: {
    forced: true,
    scene: ({ did, s }) => ({
      title: "More of a people person",
      text: `The minister’s son is a minister. He’s the Minister for Education. He’s bringing in a law about cheats. He gave a speech on ethics last night, and you knew all of it. ${did("acrostic") ? "You know what it says down the side, as well" : "You’d cried when you wrote the end of it. So did he"}.`,
      answers: {
        tell: bet(
          did("acrostic")
            ? "Tell a newspaper to read down the side"
            : "Tell a newspaper who wrote it",
          did("acrostic") ? 78 : 48,
          {},
          [
            { cash: 4000, cheer: 12, deed: "minister fell" },
            `He resigned on the Wednesday. They paid you $4,000. He was asked if he’d anything to say, and he looked in his pocket, and there wasn’t anything in it. You’ve been asked if you’re proud. ${serving(s) ? "Your own party’s been asked, too." : "You are, a bit. It was a very good essay."}`,
          ],
          [
            { cheer: -7, cash: -800 },
            "Nobody would print it. You’d a letter from his solicitors, and it cost you $800 to answer. The letter was beautifully written. You wondered who’d done it.",
          ],
        ),
        invoice: a(
          "Send him an invoice",
          { cash: 2500, trouble: 4, deed: "invoice" },
          "It said “For ethics, further use of”. He paid within the hour, $2,500. There was a note. “Do you still do sincerity?” it said. “I’ve got a funeral.”",
        ),
        watch: a(
          "Watch it again, and mouth along",
          { cheer: 4 },
          "You were better than he was. You did the pause.",
        ),
      },
    }),
  },
  thirtyone: {
    forced: true,
    scene: () => ({
      title: "Number thirty-one",
      text: "You’ve had a book in the post. It’s by somebody you’ve never heard of. There’s a line at the front. “For whoever rang.” It’s the thirty-first in a pile of a hundred and forty. There’s a mark pencilled inside the cover. It says “61?”",
      answers: {
        mark: a(
          "Read it, and send it back with a mark",
          { cheer: 12, deed: "rang" },
          "You gave it seventy-four. You were quite strict about chapter six. The reply came by return. It said, “I KNEW it was a 61.”",
        ),
        ring: a(
          "Ring the number. It’s in the last line",
          { cheer: 12, deed: "rang" },
          "It rang for a long time. “I’ve read it,” you said. “Was it any good?” said the voice. It wasn’t so young now. You were on for three hours.",
        ),
      },
    }),
  },
  reunion: {
    forced: true,
    scene: ({ name }) => {
      const h = name("swore");
      return {
        title: "You did swear",
        text: `You all swore on a roll of carpet that you’d meet every year, outside that house. ${h} has been. ${h} has been every year. There’s a photograph each time, and it’s ${h}, on a wall, with a flask. This year there’s a second cup in it.`,
        answers: {
          go: a(
            "Go",
            { tire: 10, cheer: 13, deed: "wall", who: h },
            `You were nine minutes late, on top of twenty years. ${h} moved up. The house is a dentist’s. “You’ve still got my egg,” said ${h}.`,
          ),
          card: a(
            "Send a card, and mean to",
            { cheer: -5 },
            `You sent a card. ${h} sent one back. It’s the wall, and the flask, and two cups, and nobody in it at all. ${h} must have got down, and walked back, to take it.`,
          ),
        },
      };
    },
  },
  phone: {
    at: "after",
    odds: 0.7,
    scene: ({ st, subject }) => ({
      title: "Hi, is that the alumnus?",
      text: `It’s a student called Josh, ringing on behalf of the university. He’s got a script. He wonders how your ${subject} has been. He wonders if you’d think of giving them $50 a month. ${st.past.at(-1)!.how === "expelled" ? "They threw you out. It isn’t on his screen" : st.past.at(-1)!.how === "dropped" ? "You walked out halfway through. It isn’t on his screen" : "He’s got the name of your old tutor there, to make you go soft"}. In the background you can hear about forty other Joshes.`,
      answers: {
        give: a(
          "Give them $600, and ask Josh how he is",
          { cost: 600, cheer: 7, deed: "josh" },
          "He wasn’t very well. He’d an essay due. You did the plan with him, over the phone, while the supervisor thought that he was closing. They’ve put your name on a brick.",
        ),
        script: a(
          "Read him back your own script",
          { cheer: 6 },
          "You wondered if he’d ever thought about you. You wondered if he’d think of $50 a month. There was a pause. “Is this still recorded?” said Josh, and he laughed so much that he was taken off the phones.",
        ),
        hang: a(
          "Say that the alumnus is dead",
          { cheer: 3 },
          "“Oh no,” said Josh. “When?” You said it’d been gradual. They sent flowers. They send them every year. You’ve started looking forward to it.",
        ),
      },
    }),
  },
  dream: {
    at: "after",
    odds: 0.7,
    scene: ({ s, t, subject }) => ({
      title: "You haven’t revised",
      text: `You’re in the exam hall. You’re ${s.age}. You haven’t been to a lecture all year, and it’s ${subject}, and you’re not wearing anything below the waist. ${t} is coming along the rows. Every other time, you’ve woken up here.`,
      answers: {
        write: a(
          "Turn over the paper",
          { cheer: 6, skill: 2 },
          "There was one question. It said, “Are you happy?” It was worth forty marks. You asked for more paper. You woke up with your hand moving.",
        ),
        stand: a(
          "Stand up, and let them all look",
          { cheer: 9 },
          "You stood up. Nobody looked. They hadn’t anything on either. You’ve not had the dream since, and it’s left a sort of gap on Thursdays.",
        ),
      },
    }),
  },
  freshers: {
    at: "after",
    odds: 0.95,
    yearly: 0.9,
    when: ({ grown }) => !!grown,
    scene: ({ s, st, grown }) => ({
      title: "Your name on the wall",
      text: `You’ve driven ${grown} to university. It’s the same one. You’ve carried the boxes up the same stairs. There’s a plaque in the bar with the names of everybody who was ever banned from it, and ${grown} has stopped, and is reading it. ${st.name >= 45 ? "You’re on it twice" : "You’re on it. You’d thought that you’d been quieter than that"}.`,
      answers: {
        tell: a(
          "Tell the story",
          {
            cheer: 9,
            deed: "bar wall",
            who: grown,
          },
          `You told it. You told it well. By the end there were nine of them listening, and ${grown} was looking at you as if you’d been introduced. Then you were asked, quite kindly, when you were leaving.`,
        ),
        deny: a(
          "Say it’s a common name",
          { cheer: 3 },
          `“${s.name}?” said ${grown}. “With that spelling?” You said that you’d left the engine running. There was a text by the time you got home. It was a photograph of ${grown}, pointing at the wall, with a thumb up.`,
        ),
        cry: a(
          "Go and sit in the car",
          { cheer: -2, old: 2 },
          `You sat in the car park for an hour. There were eleven other cars, and there was somebody sitting in each of them. After a while you all put your lights on, one after the other, and went home.`,
        ),
      },
    }),
  },
  honorary: {
    at: "after",
    odds: 0.85,
    yearly: 0.4,
    ages: [42, 90],
    when: ({ s, st }) =>
      ["dropped", "expelled"].includes(st.past.at(-1)!.how) &&
      (s.cash > 150000 ||
        s.rank >= 3 ||
        serving(s) ||
        !!s.empire?.firm ||
        (s.music?.fans ?? 0) > 1000),
    scene: ({ st, subject }) => ({
      title: "They’d like to give you a degree",
      text: `The university would like to make you a Doctor of Letters. You’re exactly the sort of person it’s proud to have produced. ${st.past.at(-1)!.how === "expelled" ? `It threw you out of ${subject} with a lanyard round your neck, and then came after you for the lanyard` : `You’d walked out of ${subject} halfway through and it’s never asked why`}. There’s a hat. They’ve asked for your head size.`,
      answers: {
        take: a(
          "Accept, and wear the hat to the shops",
          { cheer: 12, deed: "honorary" },
          "You wore it for a week. You wore it on the bus. The man in the chemist’s said, “Doctor?” and you said, “Yes?” and it turned out that he’d wanted one.",
        ),
        speech: a(
          "Accept, and tell nine hundred graduates to leave",
          { cheer: 13, name: 12, deed: "honorary speech" },
          "You told them that you’d learned nothing here, and that it had stayed with you. You told them to go out of the door on the left. About forty did. The vice-chancellor clapped with one finger.",
        ),
        refuse: a(
          "Ask for your lanyard back",
          { cheer: 8, deed: "lanyard" },
          "It came in a padded envelope. They’d kept it. It had been in a file for all that time, with a photograph of you on it. You looked so sure. You look at it quite often.",
        ),
      },
    }),
  },
  software: {
    at: "after",
    odds: 0.9,
    yearly: 0.35,
    ages: [35, 90],
    when: ({ st, did }) =>
      ((st.kinds.cheat ?? 0) >= 2 || did("got off")) && !did("software"),
    scene: ({ s, st, subject, t }) => ({
      title: "They’ve run everybody through it",
      text: `The university’s bought some new software. It’s run every essay since 1970 through it, for something to do. You’ve had an email. It’s got a percentage in it. It’s ninety-four. ${st.doctor ? "They’ve copied in everybody who’s ever called you Doctor. " : ""}They’d like to “invite you to reflect”.`,
      answers: {
        reflect: a(
          "Reflect, in public",
          { cheer: 4, name: 5, deed: "software", who: subject },
          "You put it in the paper yourself. You put which ones, and which books. People were quite moved. One man wrote to say that he’d been copying off you.",
        ),
        fight: bet(
          "Ask who wrote the software",
          50,
          {},
          [
            { cheer: 10, deed: "software", who: subject },
            "It turned out that it had been copied. It scored ninety-seven. There’s been a silence from the university, and it’s been a very long one.",
          ],
          [
            {
              cheer: -12,
              name: -10,
              deed: "stripped",
              who: subject,
              do: () => {
                if (s.politics)
                  s.politics.standing = Math.max(0, s.politics.standing - 10);
              },
            },
            `They’ve taken it back. They sent a man for the certificate. There’s a pale square on the wall now. ${t} was asked for a comment, and said, “I always thought that the semicolons were too good.”`,
          ],
        ),
        ignore: a(
          "Put it in the junk",
          { cheer: -5 },
          "It’s in the junk, with the princes. Every so often another one comes. It’s up to ninety-six.",
        ),
      },
    }),
  },
};
