import type { Story } from "../events";
import { part } from "../state";

// Nursing, teaching, law and cafés. The work is other people.
export const careStories: Record<string, Story> = {
  "nu-bell": {
    track: "nursing",
    odds: 0.8,
    scene: ({ mate }) => ({
      title: "Bed nine",
      text: "It’s ten past three. Mr Alder in bed nine has an hour left, maybe less, and nobody is coming. He’s holding your sleeve. Four other bells are going.",
      answers: {
        stay: [
          "Sit down and stay",
          70,
          {
            say: "You sat with Mr Alder until ten to five. He told you where he’d hidden his brother’s bicycle in 1951. You opened the window afterwards, because you always do.",
            mood: -4,
            spark: 8,
            did: ["alder", "Mr Alder"],
          },
          {
            say: "You sat with Mr Alder until the end. The woman in bed two had fallen trying to reach the bathroom, and lay there for twenty minutes. She said not to worry. You worried.",
            mood: -12,
            standing: -8,
            stress: 2,
            did: ["alder", "Mr Alder"],
          },
        ],
        bells: [
          "Answer the bells",
          {
            say: "You answered the bells. One was about a pillow. When you got back to bed nine his hand was still where your sleeve had been.",
            mood: -12,
            spark: -6,
            standing: 3,
            did: "nu:bells",
          },
        ],
        mate: [
          `Get ${mate} to cover the bells`,
          {
            say: `${mate} took all four bells and the fifth, and never mentioned it. You sat with Mr Alder and held a hand that had once been a plumber’s.`,
            mood: -2,
            mate: 6,
            spark: 5,
            did: ["alder", "Mr Alder"],
          },
        ],
      },
    }),
  },
  "nu-dose": {
    track: "nursing",
    odds: 0.7,
    scene: () => ({
      title: "A decimal point",
      text: "Halfway home you remember the syringe, and then the chart, and then the decimal point. You ring the ward. Mrs Finlay is sitting up eating custard. Nobody has noticed that she had ten times the dose.",
      answers: {
        tell: [
          "Go back and report yourself",
          65,
          {
            say: "You went back and wrote it all down. They changed the labels on the whole cupboard. Mrs Finlay asked if she could have it again on Thursday.",
            standing: 5,
            spark: 5,
            stress: 1,
            did: "nu:told",
          },
          {
            say: "You reported yourself. There were three meetings, a letter and a year of somebody checking your sums. The labels stayed as they were.",
            standing: -14,
            mood: -10,
            did: "nu:told",
          },
        ],
        watch: [
          "Ring the ward every hour and say nothing",
          {
            say: "You rang eleven times and gave a different reason each time. Mrs Finlay was fine. You didn’t sleep until Sunday.",
            mood: -8,
            stress: 2,
            did: "nu:hid",
            next: ["nu-again", 3],
          },
        ],
      },
    }),
  },
  "nu-again": {
    forced: true,
    track: "nursing",
    scene: ({ kid, has, mate }) => {
      const name = has("kid") ? kid : mate;
      return {
        title: "The same cupboard",
        text: `${name} is on the floor of the medicine room. Same bottle, same label, same decimal point. The patient wasn’t eating custard this time. ${name} keeps asking how anybody could miss a thing like that.`,
        answers: {
          tell: [
            "Say you did it too, three years ago, and hid it",
            {
              say: `You told ${name}, and then you told the inquiry. You were suspended for two months. ${name} kept the job. The labels were changed by the Friday.`,
              standing: -20,
              cash: -4000,
              mood: -4,
              spark: 10,
              did: ["nu:owned", name],
            },
          ],
          silent: [
            "Hold their hand and say nothing",
            {
              say: `You held ${name}’s hand and said these things happen. ${name} left nursing in the spring. You check every label twice and then once more.`,
              mood: -16,
              stress: 3,
              spark: -12,
              did: ["nu:silent", name],
            },
          ],
        },
      };
    },
  },
  "nu-hands": {
    track: "nursing",
    rank: 1,
    odds: 0.65,
    scene: ({ liked }) => ({
      title: "Mr Lascelles has a tremor",
      text: "Mr Lascelles is the best surgeon in the building, and his hands have started to shake. He keeps them in his pockets. You’ve seen him try to pour tea. He’s operating at two.",
      answers: {
        report: [
          "Report it before two",
          liked(55),
          {
            say: "They moved the two o’clock to somebody else and gave Mr Lascelles a scan. He never spoke to you again. The two o’clock went home in a week and has no idea.",
            standing: 8,
            mood: 2,
            did: ["nu:surgeon", "Mr Lascelles"],
          },
          {
            say: "They asked how long you’d been a surgeon. Mr Lascelles operated at two, and it went perfectly. You were moved to Outpatients, to rest.",
            standing: -14,
            spark: -5,
          },
        ],
        him: [
          "Take him a cup of tea and wait",
          {
            say: "You put the tea down and stood there. He looked at the cup for a long time. Then he rang the two o’clock himself and said he had a cold. He teaches now. He’s good at it.",
            spark: 7,
            mood: 4,
            did: ["nu:surgeon", "Mr Lascelles"],
          },
        ],
        nothing: [
          "He knows what he’s doing",
          {
            say: "You said nothing. The two o’clock went well. So did the next eleven.",
            mood: -5,
            stress: 1,
            next: ["n:surgeon", 2],
          },
        ],
      },
    }),
  },
  "nu-switch": {
    track: "nursing",
    odds: 0.7,
    scene: () => ({
      title: "Not until Thursday",
      text: "The Okafor family has agreed to turn the machine off. Two of the three children are here. The third is on a boat and can’t get back until Thursday. The bed is needed on Tuesday. There’s a man from Beds outside with a tablet.",
      answers: {
        lie: [
          "Tell Beds the paperwork isn’t back",
          75,
          {
            say: "The paperwork took until Thursday. You’d put it in your own bag. The third one came straight from the port in wet boots, and everybody was there.",
            spark: 10,
            mood: 6,
            did: "nu:thursday",
          },
          {
            say: "The paperwork took until Thursday, and all three of them were there. The man from Beds worked out why. You’ve got a warning on file. It says “obstructive”.",
            standing: -10,
            spark: 8,
            did: "nu:thursday",
          },
        ],
        rules: [
          "Give them Tuesday",
          {
            say: "It was Tuesday. You held the phone so the third one could hear the room. There was a lot of wind at the other end.",
            mood: -12,
            standing: 4,
            spark: -5,
          },
        ],
      },
    }),
  },
  "nu-baby": {
    track: "nursing",
    odds: 0.5,
    when: ({ s }) => s.age <= 45,
    scene: () => ({
      title: "The baby in the laundry",
      text: "Somebody has left a baby in the linen cupboard, in a very clean towel, with a note that says “sorry”. He’s about a day old and furious. The form needs a name.",
      answers: {
        name: [
          "Name him after the ward",
          {
            say: "You wrote “Ward Seven”, then thought about school and changed it to Warren. He was with a family by Friday. You had the towel in your locker for years.",
            mood: 6,
            spark: 5,
            did: ["nu:warren", "Warren"],
            next: ["n:warren", 19],
          },
        ],
        mother: [
          "Leave the form and go looking for his mother",
          45,
          {
            say: "You found her at the bus stop. She was sixteen and had let four buses go. You sat with her for five more, and then the two of you walked back.",
            mood: 10,
            spark: 8,
            did: "nu:mother",
          },
          {
            say: "You walked round the hospital until it was light. There was nobody at the bus stop, only a towel to match.",
            mood: -8,
          },
        ],
      },
    }),
  },
  "nu-winter": {
    track: "nursing",
    odds: 0.7,
    rank: 1,
    scene: ({ boss, able }) => ({
      title: "Thirty-one beds",
      text: `It’s the worst night of the winter. There are thirty-one patients, three nurses and a corridor. ${boss} rings to say another ambulance is four minutes away. “You always manage,” ${boss} says.`,
      answers: {
        manage: [
          "Manage",
          able(55),
          {
            say: "You managed. At one point you were holding a drip, a door and somebody’s teeth. Nobody died. There was a tin of biscuits on the desk in the morning, for all three of you.",
            standing: 8,
            energy: -30,
            stress: 2,
          },
          {
            say: "You managed until about five. A man in the corridor had stopped asking for water, and it took you a while to hear that he’d stopped.",
            energy: -30,
            mood: -16,
            stress: 3,
            spark: -8,
            did: "nu:corridor",
          },
        ],
        refuse: [
          "Refuse to take the ambulance",
          {
            say: `You closed the ward doors and wrote the time on your hand. The ambulance went nine miles further. ${boss} called it unprofessional. Two nurses arrived the next night, as if they’d always been there.`,
            boss: -14,
            mate: 8,
            standing: -5,
            spark: 6,
            did: "nu:doors",
          },
        ],
      },
    }),
  },

  "ed-kasper": {
    track: "education",
    odds: 0.85,
    scene: ({ boss, able }) => ({
      title: "Kasper Dunn",
      text: `Kasper Dunn is seventeen and has been asked to leave three colleges. His file has its own shelf. Today he set fire to a timetable. ${boss} would like your signature by lunchtime. Kasper would like you to know that he doesn’t care.`,
      answers: {
        keep: [
          "Keep him, on your own word",
          able(45),
          {
            say: "You kept Kasper. He came every day for a year to prove he didn’t care. In June he handed in forty pages about pigeons. It was the best thing anyone had ever written in that building.",
            spark: 12,
            mood: 10,
            standing: 6,
            did: ["ed:kept", "Kasper Dunn"],
            next: ["n:kasper", 11],
          },
          {
            say: "You kept Kasper. He lasted until March, when he drove the minibus through the bicycle shed. He’d stopped to put his seat belt on.",
            standing: -12,
            mood: -8,
            boss: -8,
            did: ["ed:lost", "Kasper Dunn"],
            next: ["n:kasper", 11],
          },
        ],
        sign: [
          "Sign",
          {
            say: "You signed. Kasper shook your hand, which nobody was expecting, least of all Kasper. The shelf is empty now.",
            mood: -10,
            spark: -8,
            boss: 6,
            did: ["ed:signed", "Kasper Dunn"],
            next: ["n:kasper", 11],
          },
        ],
      },
    }),
  },
  "ed-wing": {
    track: "education",
    rank: 1,
    odds: 0.65,
    scene: ({ boss }) => ({
      title: "The Prewett Wing",
      text: `Rory Prewett has failed. He spelled his own name wrong. His father is paying for the new library, and ${boss} wonders if you’ve marked it “generously enough”. The foundations are already in.`,
      answers: {
        pass: [
          "Find him nine more marks",
          {
            say: "You found nine marks. Two were for neatness. The Prewett Wing opened in May, with a plaque and an indoor tree.",
            standing: 8,
            boss: 8,
            spark: -10,
            did: ["ed:passed", "Rory Prewett"],
            next: ["n:rory", 8],
          },
        ],
        fail: [
          "Let it stand",
          {
            say: "It stood. So did the foundations, on their own, for six years. They’re very good for skateboarding.",
            standing: -9,
            boss: -12,
            spark: 8,
            did: ["ed:failed", "Rory Prewett"],
          },
        ],
        rory: [
          "Ask Rory",
          {
            say: "Rory said he’d like to fail, please. He wanted to be a gardener and nobody had asked. His father didn’t build the library. Rory did the flower beds.",
            mood: 8,
            spark: 6,
            boss: -6,
            did: ["ed:asked", "Rory Prewett"],
          },
        ],
      },
    }),
  },
  "ed-reader": {
    track: "education",
    odds: 0.7,
    scene: () => ({
      title: "He’s left his glasses",
      text: "Mr Bright has come to complain about his son’s report. He holds it out. “Read me the worst bit,” he says. “I’ve left my glasses.” They’re on his head. The report is upside down.",
      answers: {
        kind: [
          "Read it to him, and mention the Tuesday class",
          60,
          {
            say: "He came on the Tuesday and sat by the door with his coat on. By the summer he’d taken the coat off. He read his son’s next report himself and then he really did complain.",
            mood: 10,
            spark: 9,
            did: ["ed:reader", "Mr Bright"],
          },
          {
            say: "He said Tuesdays were no good. You see him at the bus stop sometimes, asking people which one this is.",
            mood: -4,
          },
        ],
        straight: [
          "Turn it the right way up for him",
          {
            say: "He looked at your hand, and at the page, and left without the report. His son stopped coming in October.",
            mood: -10,
            spark: -4,
          },
        ],
      },
    }),
  },
  "ed-inspector": {
    track: "education",
    odds: 0.6,
    scene: ({ mate, able }) => ({
      title: "The inspector has chosen your class",
      text: `There are nineteen lessons on this morning, and the inspector has walked into yours. Someone at the back is asleep. Someone near the front has a ferret. ${mate} is making a sign through the window that could mean “run”.`,
      answers: {
        ferret: [
          "Teach the ferret",
          able(55),
          {
            say: "You did forty minutes on the ferret. Weight, diet, a short poem. The inspector wrote “outstanding” and asked if she could hold it.",
            standing: 12,
            mood: 10,
            did: "ed:ferret",
          },
          {
            say: "You did forty minutes on the ferret. It got into the inspector’s bag at minute nine. The report says “lively” and then, further down, “bitten”.",
            standing: -8,
            mood: 3,
            did: "ed:ferret",
          },
        ],
        plan: [
          "Follow the lesson plan, word for word",
          {
            say: "You read out the lesson plan. The inspector wrote “satisfactory”. The person at the back slept through the whole of it and was praised for being settled.",
            standing: 2,
            spark: -4,
          },
        ],
      },
    }),
  },
  "ed-chair": {
    track: "education",
    odds: 0.45,
    scene: () => ({
      title: "The chair by the radiator",
      text: "Nico sat by the radiator and never took his headphones off. He was killed on his bike on Saturday. It’s Monday, it’s nine o’clock, and twenty-two people are looking at the chair and then at you.",
      answers: {
        talk: [
          "Put the register down and ask what he was listening to",
          {
            say: "It turned out he’d been listening to your lessons. He recorded them. Somebody played one, and there you were, explaining commas. The chair stayed by the radiator all year.",
            mood: -8,
            spark: 8,
            did: ["ed:nico", "Nico"],
          },
        ],
        teach: [
          "Teach the lesson. They need something ordinary",
          {
            say: "You taught them percentages. Nobody wrote anything down. At the end every one of them said thank you, which they’d never done.",
            mood: -8,
            spark: 2,
            did: ["ed:nico", "Nico"],
          },
        ],
        out: [
          "Send them home and sit in it yourself",
          {
            say: "You sent them home and sat in the chair by the radiator until the cleaner came. It was the warmest seat in the room. He’d known that.",
            mood: -12,
            stress: 1,
            did: ["ed:nico", "Nico"],
          },
        ],
      },
    }),
  },
  "ed-violet": {
    track: "education",
    odds: 0.6,
    scene: () => ({
      title: "Violet Amory is eighty-four",
      text: "Violet Amory left school at eleven and wants a certificate before she dies. She has the grades. She’s missed the deadline by a day, because she was in hospital. The system says to come back in twelve months. Violet says that’s optimistic.",
      answers: {
        date: [
          "Change the date on the form",
          80,
          {
            say: "You changed a three to a two. Violet wore a hat to the ceremony and went up the steps on her own. She died in February. They put the certificate in with her.",
            spark: 10,
            mood: 8,
            did: ["ed:violet", "Violet Amory"],
          },
          {
            say: "You changed a three to a two. Violet got her certificate and her photo in the paper. The exam board read the paper. You’ve been asked never to touch the form again.",
            spark: 8,
            mood: 4,
            standing: -10,
            did: ["ed:violet", "Violet Amory"],
          },
        ],
        rules: [
          "Rules are rules. Put her down for next year",
          {
            say: "You put her down for next year. Her name’s still on the list. You’ve been asked twice if it can come off.",
            mood: -12,
            spark: -8,
          },
        ],
      },
    }),
  },

  "la-guilty": {
    track: "law",
    odds: 0.85,
    scene: ({ able, boss }) => ({
      title: "He told you in the lift",
      text: `Denholm Rusk says he didn’t rob the old couple on Mill Lane. He said it in your office, twice. Then in the lift he said, “Between us, they had it in a shoebox.” The trial’s on Monday, and you’re very good.`,
      answers: {
        win: [
          "Defend him properly. That’s the job",
          able(65),
          {
            say: "You won. Rusk hugged you on the steps. The old couple were standing by the pillar with their coats on. She asked you what time the buses stopped.",
            standing: 12,
            mood: -14,
            spark: -8,
            cash: 3000,
            did: ["la:freed", "Denholm Rusk"],
            next: ["la-rusk", 3],
          },
          {
            say: "You did everything right and lost. Rusk said you’d been great. You went home and slept like a child.",
            mood: 4,
            did: ["la:jailed", "Denholm Rusk"],
          },
        ],
        drop: [
          "Say you can’t act for him any more",
          {
            say: `You told the court you had to withdraw, and couldn’t say why. ${boss} asked if you knew what a client was. Rusk found somebody worse, and got four years.`,
            standing: -8,
            boss: -8,
            spark: 6,
          },
        ],
        throw: [
          "Lose on purpose",
          60,
          {
            say: "You forgot to ask one question. You could feel it sitting there. Rusk got five years, and nobody ever knew. You did.",
            spark: -6,
            mood: -6,
            did: ["la:threw", "Denholm Rusk"],
          },
          {
            say: "You forgot to ask one question. The judge noticed. There was a hearing, about you this time, and you had a lawyer who was very good.",
            out: "sacked",
            shunned: 3,
            mood: -14,
            did: ["la:threw", "Denholm Rusk"],
          },
        ],
      },
    }),
  },
  "la-rusk": {
    forced: true,
    track: "law",
    scene: ({ whom, able }) => ({
      title: "He asked for you by name",
      text: `${whom("la:freed")} is in the cells again. Another old couple, another shoebox. This time the man tried to stop him and is in hospital. Rusk is pleased to see you. “My lucky charm,” he says.`,
      answers: {
        again: [
          "Take the case · it pays well",
          able(45),
          {
            say: "You won again. He sent you a hamper. You left it on the train, then rang the station to make sure nobody had brought it back.",
            cash: 6000,
            standing: 10,
            spark: -20,
            mood: -16,
            did: "la:twice",
          },
          {
            say: "You lost, and he got nine years. He still sends a card at Christmas. It says “next time”.",
            cash: 2000,
            mood: -2,
            spark: -6,
          },
        ],
        visit: [
          "Leave him there and go to the hospital",
          {
            say: "You sat next to the man’s bed and told him who you were. He was quiet for a bit. Then he asked if you were any good, because he’d like to sue somebody.",
            spark: 14,
            mood: 4,
            standing: -4,
            did: "la:hospital",
          },
        ],
      },
    }),
  },
  "la-deal": {
    track: "law",
    rank: 1,
    odds: 0.7,
    scene: ({ able }) => ({
      title: "Two years or twelve",
      text: "Imogen Vale didn’t do it. You’re as sure as you’ve ever been. The deal is two years if she says she did. If the trial goes wrong it’s twelve. She has a little boy. “Just tell me what to do,” she says.",
      answers: {
        trial: [
          "Tell her to fight it",
          able(55),
          {
            say: "The jury was out for six hours. You both heard “not” and neither of you heard “guilty”. The boy asked if they could get chips.",
            mood: 18,
            spark: 14,
            standing: 12,
            did: ["la:imogen", "Imogen Vale"],
          },
          {
            say: "The jury was out for six hours. She got twelve years. She said, “You believed me, though.” You’ve got her file at home. You read it most weeks.",
            mood: -22,
            stress: 3,
            spark: -14,
            did: ["la:imogen lost", "Imogen Vale"],
            next: ["n:imogen", 7],
          },
        ],
        deal: [
          "Tell her to take the two years",
          {
            say: "She said she’d done it. She said it so badly that the judge asked her twice. She was out in fourteen months. The boy had learned to ride a bike.",
            mood: -8,
            spark: -4,
            did: ["la:imogen deal", "Imogen Vale"],
          },
        ],
      },
    }),
  },
  "la-email": {
    track: "law",
    odds: 0.6,
    scene: ({ rival }) => ({
      title: "Please disregard",
      text: "The other side has sent you their whole strategy by mistake. Eleven pages, with the weak points in red. The next email says “please disregard the previous email”. It’s already on your screen.",
      answers: {
        read: [
          "Read it and bin it",
          55,
          {
            say: "You read it once, quickly, like a person looking at the sun. You settled the case by Thursday, and everyone said how well you’d prepared.",
            standing: 9,
            cash: 2000,
            spark: -5,
            did: "la:read",
          },
          {
            say: `You read it. ${rival} saw you reading it. The apology you wrote to the court was also eleven pages.`,
            standing: -15,
            rival: -8,
            mood: -8,
          },
        ],
        back: [
          "Ring them and tell them",
          {
            say: "You rang them. There was a very long silence and then somebody said “thank you” as though it had been pulled out with pliers. They’ve sent you nine clients since.",
            standing: 6,
            spark: 5,
          },
        ],
      },
    }),
  },
  "la-evict": {
    track: "law",
    odds: 0.65,
    scene: ({ boss }) => ({
      title: "Number four, Tern Street",
      text: `Your client owns Tern Street and wants it empty. Mrs Baptiste at number four has been there for fifty-one years. The lease is on your side. She’s made you a cake. ${boss} says to eat the cake.`,
      answers: {
        win: [
          "Win",
          {
            say: "You won in eleven minutes. Mrs Baptiste took her front door with her. It’s a car park now, and there’s still a doorstep in it.",
            standing: 9,
            cash: 2500,
            mood: -12,
            spark: -9,
            did: ["la:evicted", "Mrs Baptiste"],
          },
        ],
        slip: [
          "Leave a mistake in the notice",
          65,
          {
            say: "There was a mistake in the notice. The judge said she’d never seen a date like it. Mrs Baptiste stayed, and there’s been a cake at reception every Friday since. Nobody has said why.",
            spark: 9,
            mood: 8,
            standing: -3,
            did: ["la:slip", "Mrs Baptiste"],
          },
          {
            say: "The client’s own cousin was a solicitor and read the notice. You were asked if you were stupid or kind. You said stupid.",
            standing: -14,
            boss: -10,
            spark: 5,
            did: ["la:slip", "Mrs Baptiste"],
          },
        ],
      },
    }),
  },
  "la-parrot": {
    track: "law",
    odds: 0.6,
    scene: () => ({
      title: "It all goes to the parrot",
      text: "Sir Humphrey Tall is dying, rich and in excellent spirits. He wants to leave everything to a parrot called Ambassador. His four children are in the corridor and have asked if he’s “quite himself”. The parrot has just asked the same thing.",
      answers: {
        write: [
          "Write it so that nothing can break it",
          {
            say: "It was the best will you ever wrote. The children fought it for nine years. You’re paid $1,800 a year to have lunch with a parrot. It’s the only client who asks how you are.",
            cash: 1800,
            mood: 10,
            standing: 5,
            did: ["la:parrot", "Ambassador"],
          },
        ],
        children: [
          "Go into the corridor and suggest they visit more",
          50,
          {
            say: "They visited. It was awful, and then it was less awful. He changed the will in the last week. The parrot got the piano.",
            mood: 8,
            spark: 6,
          },
          {
            say: "They told him what you’d said. He sacked you, and the parrot repeated it all the way to the lift.",
            standing: -6,
            mood: 3,
          },
        ],
      },
    }),
  },

  "fo-night": {
    track: "food",
    odds: 0.85,
    scene: ({ mate, able, boss }) => ({
      title: "Mother’s Day",
      text: `There are a hundred and forty booked. The dishwasher has died, the cook has walked out over a remark about eggs, and ${boss} isn’t picking up. ${mate} is looking at you with a tea towel over one shoulder. The first mother is here. She’s early.`,
      answers: {
        cook: [
          "Get behind the stove",
          able(50),
          {
            say: `You did a hundred and forty covers on four pans. ${mate} washed every plate by hand and sang. At midnight you both sat on the floor and ate a whole cheesecake with one fork.`,
            standing: 12,
            energy: -25,
            mood: 14,
            mate: 10,
            did: "fo:mothers",
          },
          {
            say: `You got as far as table nineteen. There was a small fire, then a large one. A hundred mothers stood on the pavement with corsages. One of them said it was the best Mother’s Day she’d had.`,
            standing: -10,
            energy: -25,
            mood: -6,
            mate: 6,
            did: "fo:fire",
          },
        ],
        shut: [
          "Lock the door and turn the sign round",
          {
            say: "You turned the sign round. A hundred and forty people read it out loud to each other through the glass. You ate a scone in the dark.",
            standing: -12,
            boss: -12,
            mood: -4,
          },
        ],
        toast: [
          "Do toast. Only toast. Very good toast",
          {
            say: "You wrote TOAST on the board and charged half. There was a queue. It’s been toast every Mother’s Day since, and people book in January.",
            standing: 6,
            mood: 8,
            did: "fo:toast",
          },
        ],
      },
    }),
  },
  "fo-nuts": {
    track: "food",
    odds: 0.65,
    scene: ({ s, has, kid, mate }) => {
      const name = has("kid") ? kid : mate;
      return {
        title: "No nuts",
        text: `${name} told a customer there were no nuts in it. There were nuts in it. The ambulance was quick and she’s going to be all right. Now there’s a woman with a form who’d like to know who said what. ${name} has gone the colour of milk.`,
        answers: {
          mine: [
            "Say it was you",
            {
              say: `You said it was you. You got a final warning and a course with a workbook. ${name} has never once got an order wrong since, and can’t look at a cashew.`,
              standing: -12,
              spark: 8,
              kid: 20,
              did: ["fo:covered", name],
              next: ["n:covered", 9],
            },
          ],
          truth: [
            `Say it was ${name}`,
            {
              say: `You said it was ${name}, because it was. ${name} was gone by four, with the apron still on. The woman wrote “resolved”.`,
              mood: -8,
              standing: 2,
              kid: -30,
              did: ["fo:told", name],
              then: () => part(s, has("kid") ? "kid" : "mate", "sacked"),
            },
          ],
          menu: [
            "Say the menu was wrong, and it was all of you",
            {
              say: "You showed her the menu. It didn’t mention nuts, or fish, or much. They reprinted it with little pictures. Nobody was sacked, and everybody had to go on the course.",
              standing: 3,
              boss: -6,
              spark: 4,
            },
          ],
        },
      };
    },
  },
  "fo-quill": {
    track: "food",
    odds: 0.7,
    scene: () => ({
      title: "Eight o’clock, window seat",
      text: "Mr Quill comes in at eight, has a flat white and one biscuit, and complains about the biscuit. He’s done it every day for six years. He hasn’t been in since Monday. It’s Thursday.",
      answers: {
        go: [
          "Go round with a biscuit",
          65,
          {
            say: "He was on the kitchen floor with a broken hip and had been singing to keep awake. He looked at the bag in your hand. “Not that one,” he said.",
            mood: 14,
            spark: 10,
            did: ["fo:quill", "Mr Quill"],
          },
          {
            say: "His neighbour answered. It had been Tuesday, in his sleep. He’d left an envelope at home marked “café”. It had $6.40 in it, and he was right, he did owe you that.",
            mood: -10,
            spark: 6,
            did: ["fo:quill lost", "Mr Quill"],
          },
        ],
        wait: [
          "He’ll be on holiday",
          {
            say: "You gave it another week and then gave the window seat to a man with a laptop. You still look up at eight.",
            mood: -8,
          },
        ],
      },
    }),
  },
  "fo-rat": {
    track: "food",
    rank: 1,
    odds: 0.65,
    scene: ({ able }) => ({
      title: "A visitor",
      text: "The health inspector is at table six with a cappuccino. A rat is on the shelf above her, next to the good teapots, washing its face. Only you can see it. It can see you.",
      answers: {
        lid: [
          "Catch it in a teapot",
          able(50),
          {
            say: "You got it on the first go and carried it past her with a cosy on. She said what a lovely old teapot. You agreed that it had character. Five stars.",
            mood: 14,
            standing: 6,
            did: "fo:rat",
          },
          {
            say: "It went down the teapot, up your sleeve and into the cappuccino. You were closed for three weeks. The inspector still dreams about it. She told you so, in writing.",
            standing: -14,
            mood: -6,
            did: "fo:rat",
          },
        ],
        own: [
          "Point at it and say “we need to talk”",
          {
            say: "She turned round very slowly. She wrote for a long time and then said that in twenty years nobody had ever told her first. Three stars and a phone number for a man called Derek.",
            standing: 2,
            spark: 4,
          },
        ],
      },
    }),
  },
  "fo-tips": {
    track: "food",
    odds: 0.65,
    scene: ({ boss, mate, liked }) => ({
      title: "The tip jar has a lid now",
      text: `The tips used to go in a jar. Now they go in an envelope, and the envelope goes in ${boss}’s car. ${boss} says it’s for “breakages”. Nothing has broken since the spring. ${mate} has done the sum on a napkin, and it’s $11,000.`,
      answers: {
        ask: [
          "Ask for it back, in front of the customers",
          liked(55),
          {
            say: `You asked at the busiest table. A man put down his soup and said he’d like to hear the answer too. Everybody was paid by Friday, in very small notes.`,
            cash: 1400,
            boss: -20,
            mate: 10,
            mood: 10,
            did: ["fo:tips", boss],
          },
          {
            say: `You asked in front of everybody. ${boss} laughed and gave you the evening off, then the rest of them.`,
            out: "sacked",
            mood: -6,
            did: ["fo:tips", boss],
          },
        ],
        jar: [
          "Bring in a second jar and tell customers which is which",
          {
            say: `You labelled them “Us” and “${boss}’s car”. The second one did surprisingly well. ${boss} took it down after a week and the first one stayed.`,
            cash: 700,
            boss: -8,
            mate: 5,
            mood: 6,
          },
        ],
        leave: [
          "You need the shifts. Leave it",
          {
            say: `You left it. ${boss} got a new car. It smells of coins.`,
            mood: -6,
            spark: -6,
            mate: -5,
          },
        ],
      },
    }),
  },
  "fo-ring": {
    track: "food",
    odds: 0.6,
    scene: () => ({
      title: "The ring is in the cake",
      text: "A nervous man gave you a ring to put in his girlfriend’s slice. You put it in a slice. Table four has just finished hers, all of it, and is dabbing up the crumbs. Table four is a retired judge.",
      answers: {
        judge: [
          "Tell the judge",
          {
            say: "She took it very well. She said she’d been proposed to four times and this was the first she’d swallowed. The wedding was delayed by two days. She was invited.",
            mood: 12,
            did: "fo:judge",
          },
        ],
        stall: [
          "Send table nine a different cake and hope",
          40,
          {
            say: "It turned up in the dishwasher filter. You sent it out inside a profiterole with a straight face. She said yes. He said, “It was meant to be the lemon.”",
            mood: 8,
            standing: 3,
          },
          {
            say: "His girlfriend ate three cakes, one after another, while he watched her. She asked if he was all right. He said there’d been something he wanted to ask, but not any more.",
            mood: 2,
            cash: -900,
            standing: -5,
          },
        ],
      },
    }),
  },
};
