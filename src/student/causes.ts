import { a, bet, type Story } from "./events";

// What the things you went after turned into.
export const causeStories: Record<string, Story> = {
  hearing: {
    forced: true,
    when: ({ st }) => !!st.on,
    scene: ({ h, t, r, st, bond, subject, s }) => ({
      title: "Room 101B",
      text: `There are three of them behind a table, with a jug of water and your file. The file’s thick. ${t} is at one end, not looking at you. “Academic misconduct,” says the one in the middle, and then reads some of your ${subject} essays aloud, and then reads the same words out of somebody else’s book. ${r} is on the panel, for the students.`,
      answers: {
        own: a(
          "Own up to all of it",
          {
            mark: -20,
            trouble: -60,
            cheer: -4,
            tutor: 6,
            deed: "confessed",
          },
          `It took an hour and ten minutes. Even they were surprised by the sock. You’ve been given nought for the year and a warning with a stamp on it. ${t} held the door for you, and said, “Now you might learn something.”`,
        ),
        deny: bet(
          "Say it’s a coincidence",
          66 - st.trouble / 2,
          {},
          [
            { trouble: -45, name: 6, deed: "got off" },
            "You said that there are only so many words. They withdrew. They came back. “Not proven,” said the one in the middle, as if there was something caught in a tooth. You’ve used that voice yourself since, on waiters.",
          ],
          [
            { expel: true, cheer: -16 },
            "They played it on a screen, side by side. Even the spelling mistakes matched. You were out by five o’clock. They let you keep the lanyard, and then somebody ran after you for the lanyard.",
          ],
        ),
        blame: bet(
          `Say that ${h} wrote it`,
          58 - bond("mate") / 5,
          {},
          [
            {
              mate: -80,
              trouble: -50,
              cheer: -10,
              deed: "blamed",
              who: h,
              due: ["blamed", 24],
            },
            `They sent for ${h}. ${h} came in smiling, thinking that it was about the rat. You looked at the jug. ${h} was gone by the weekend. There’s a lizard, or there was, and you’ve been feeding it.`,
          ],
          [
            {
              expel: true,
              mate: -80,
              cheer: -18,
              deed: "blamed badly",
              who: h,
            },
            `They sent for ${h}. ${h} said, “Yes, that was me,” straight away, to help you, and got the title wrong. That was how they knew. You were out by five, and ${h} carried your boxes.`,
          ],
        ),
        lawyer: bet(
          "Bring somebody who does this for a living",
          82 - st.trouble / 2,
          { cost: 1500 },
          [
            { trouble: -60, deed: "got off" },
            "She asked them which edition of the rules they were using. They looked. It was the wrong edition. It had been the wrong edition since 1988, and they’ve had to write to a bishop.",
          ],
          [
            { expel: true, cheer: -14 },
            `She was brilliant. She had them on procedure for two hours. Then ${s.age >= 30 ? "somebody asked you a direct question" : "you were sick in the jug"}, and it was all over by five.`,
          ],
        ),
      },
    }),
  },
  president: {
    forced: true,
    scene: ({ r, h, known }) => ({
      title: "Your excellency",
      text: `You’re president of the students’ union. You’ve got an office, a flag, and a budget larger than Tuvalu’s, somebody says, of which nine tenths is beer. You’ve been in for a month. The vice-chancellor wants to shut the counselling service and has invited you to lunch first. It’s a very good lunch.`,
      answers: {
        fight: bet(
          "Leave the lunch and call everybody out",
          known(56),
          { tire: 15 },
          [
            {
              name: 18,
              trouble: 6,
              cheer: 9,
              deed: "saved service",
              due: ["service", 18],
            },
            "Six thousand people stood on the lawn, in the rain, and didn’t shout. It was the not shouting that did it. The service has two rooms now. One of the counsellors has a mug with your face on it, facing the wall.",
          ],
          [
            { name: -8, cheer: -7 },
            `Nineteen people came, and a dog. The service shut on the Friday. ${h} had had a Monday appointment.`,
          ],
        ),
        eat: a(
          "Eat the lunch, and get something else for it",
          {
            cash: 1200,
            name: -9,
            skill: 4,
            trouble: -10,
            deed: "lunch",
            due: ["service", 18],
          },
          "You got a microwave for every floor, a rise in your allowance and a pudding with gold on it. You announced the microwaves. People asked about the other thing, and you talked about the microwaves.",
        ),
        rule: a(
          `Appoint ${r} to deal with it, and lose the paperwork`,
          { rival: -15, name: 5, trouble: 3 },
          `${r} hasn’t slept since. Nobody can close a service if nobody can find the form. It’s in the flag. You sewed it in.`,
        ),
      },
    }),
  },
  occupation: {
    forced: true,
    scene: ({ h, t, known }) => ({
      title: "Day nine",
      text: `You’ve held the administration building for nine days. There are forty of you, one working toilet and a vote on everything. ${h} has been asleep in the bursar’s chair since Tuesday. Outside there are police, and also parents. The university will talk, to one person. They’ve asked for “whoever’s in charge”, and forty people have turned round and looked at you.`,
      answers: {
        deal: bet(
          "Go out and do the deal",
          known(60),
          {},
          [
            {
              name: 13,
              debt: -600,
              cheer: 11,
              deed: "won sit-in",
              due: ["thirty", 30],
            },
            `They dropped the fees by $600. You read it out from the balcony, and your voice went. ${t} was in the crowd, in the bobble hat. You went home and slept for two days, and you smelled so bad that the cat left.`,
          ],
          [
            {
              name: -9,
              cheer: -9,
              trouble: 10,
              deed: "sold sit-in",
              due: ["thirty", 30],
            },
            "You came back with a working party and a voucher. Nobody spoke. Somebody took your sleeping bag and moved it, quite gently, nearer the toilet.",
          ],
        ),
        hold: a(
          "Hold on until they carry you out",
          {
            trouble: 26,
            name: 12,
            shape: -7,
            mark: -9,
            deed: "carried out",
            due: ["thirty", 30],
          },
          "They came at five in the morning and carried you out one at a time, like furniture. You went limp. The constable said, “Mind your head, love.” There’s a photograph of it. You’re horizontal, and you look very like a saint, and also like a rug.",
        ),
        files: bet(
          "Read the filing cabinets first",
          50,
          {},
          [
            { name: 15, trouble: 15, deed: "files", due: ["thirty", 30] },
            "They’d been selling the students’ addresses to a mattress company. It was all there, with a thank-you card. You put it in every pigeonhole in the city. The bursar’s in the Cook Islands, and he has a good mattress.",
          ],
          [
            { trouble: 20, cheer: -3 },
            "You read for eleven hours. It was all about guttering. While you were reading they came in through the kitchen.",
          ],
        ),
      },
    }),
  },
  customer: {
    odds: 0.9,
    yearly: 0.6,
    when: ({ st }) => st.aim?.kind === "racket" && st.aim.steps > 0,
    scene: ({ clever }) => ({
      title: "The minister’s son",
      text: "You’ve a new customer. He wants twelve thousand words on ethics. He’s come in a car with a driver. His father’s in the government. The boy’s very polite, and says he’d do it himself but he’s “more of a people person”. He’s put $1,500 on the table and asked if you do sincerity.",
      answers: {
        write: a(
          "Write it, sincerely",
          {
            cash: 1500,
            tire: 15,
            trouble: 9,
            deed: "minister",
            due: ["minister", 25],
          },
          "It’s the best thing you’ve ever written. You cried at the end of it. He got a first, a scholarship and a girlfriend out of it. He’s asked you for the names of the philosophers, in case they come up.",
        ),
        odd: bet(
          "Write it, and put a message down the first letters of each line",
          clever(62),
          { tire: 15 },
          [
            {
              cash: 1500,
              trouble: 5,
              cheer: 10,
              deed: "acrostic",
              due: ["minister", 25],
            },
            "It says “I PAID SOMEONE FOR THIS AND SO DID DAD”. It’s in the university library, bound in blue. Nobody’s noticed. You go and look at it when you’re low.",
          ],
          [
            { trouble: 24 },
            "He read it. You hadn’t thought of that. He read down the side of it, moving his lips, and took back his $1,500 and rang his father.",
          ],
        ),
        no: a(
          "Tell him to write his own",
          { cheer: 5, trouble: -3 },
          "He looked at you as if you’d suggested he do his own dentistry. In June you saw him in the library. He’d a pencil. He’d got as far as “Ethics is”.",
        ),
      },
    }),
  },
  rent: {
    digs: ["halls"],
    odds: 0.65,
    scene: ({ h, g, known }) => ({
      title: "Nobody’s paying",
      text: `There’s hot water in halls between four and half past, for the first eleven people. ${h} has worked out that if all two hundred of you stop paying on the same day they can’t throw you all out. ${g} has pointed out that they could start alphabetically.`,
      answers: {
        lead: bet(
          "Go door to door and get all two hundred",
          known(50),
          { tire: 15 },
          [
            { cash: 1200, name: 12, trouble: 7, mate: 8, deed: "rent strike" },
            "All of them. Even the boy who only talks to his plant. They gave in after five weeks. You got $1,200 back, and there was a morning when two hundred people had showers at the same time, singing. It could be heard from the road.",
          ],
          [
            { cash: -300, trouble: 13, name: -3 },
            "A hundred and ninety-nine said yes, and nine did it. You were fined $300 each. The boy with the plant was one of the nine. He’s never mentioned it. The plant’s thriving.",
          ],
        ),
        pay: a(
          "Pay, and get up at ten to four",
          { cheer: -4, mark: 3 },
          "You were always in the first eleven. You got to know the other ten. You know their towels. You’d know those towels anywhere.",
        ),
      },
    }),
  },
};
