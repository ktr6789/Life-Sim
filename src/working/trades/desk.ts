import type { Story } from "../events";
import { part } from "../state";

// Technology, finance, planning and radio. The damage is done from a chair.
export const deskStories: Record<string, Story> = {
  "te-friday": {
    track: "tech",
    odds: 0.85,
    scene: ({ s, has, kid, mate, able }) => {
      const name = has("kid") ? kid : mate;
      return {
        title: "5.52 on a Friday",
        text: `You’ve deleted the customers. Not some of them. You typed one line, pressed a key and sat back, and now the table says zero. ${name} is putting a coat on and says, “Have a good weekend.”`,
        answers: {
          fix: [
            "Say “you too” and try to put them back",
            able(50),
            {
              say: "You had them all back by four on Sunday morning, except a man called Brian. You wrote to Brian. He said he’d been meaning to leave.",
              skill: 5,
              energy: -20,
              did: "te:hid",
              next: ["n:brian", 6],
            },
            {
              say: "By Sunday you’d also deleted the backup. On Monday the phones didn’t ring at all, and that was how people found out.",
              standing: -22,
              mood: -14,
              stress: 3,
              did: "te:wiped",
            },
          ],
          own: [
            "Stand on a chair and tell everyone",
            {
              say: `You stood on a chair. ${name} took the coat off again. Eleven people stayed until two in the morning and had pizza delivered under a customer number that no longer existed.`,
              standing: -4,
              mate: 8,
              spark: 5,
              energy: -10,
              did: "te:owned",
            },
          ],
          blame: [
            `Notice that ${name} is still logged in`,
            60,
            {
              say: `The log said ${name}. ${name} said it couldn’t have been, and then said it might have been, and by Tuesday was apologising to you. They don’t work in computers now.`,
              spark: -14,
              mood: -10,
              did: ["te:framed", name],
              next: ["framed", 9],
              then: () => part(s, has("kid") ? "kid" : "mate", "sacked"),
            },
            {
              say: `The log said ${name}. The camera over the plant said you. ${name} watched it twice, and so did everybody else.`,
              out: "sacked",
              shunned: 3,
              mood: -16,
              did: ["te:framed", name],
            },
          ],
        },
      };
    },
  },
  "te-cancel": {
    track: "tech",
    odds: 0.7,
    scene: ({ boss, liked }) => ({
      title: "The cancel button",
      text: `People keep cancelling. ${boss} has had an idea about the button. It could be smaller. It could move. It could ask nine questions and play a video of a sad dog. “Be creative,” ${boss} says.`,
      answers: {
        build: [
          "Build the dog",
          {
            say: "You built it. The dog is called Waffles. Cancellations fell by sixty per cent. Your aunt rang to ask if you knew how to get rid of a dog.",
            cash: 3000,
            standing: 10,
            spark: -10,
            did: "te:dog",
            next: ["n:dog", 4],
          },
        ],
        refuse: [
          "Say no, and say why",
          liked(45),
          {
            say: `You said no. ${boss} said “interesting” and went away. A month later somebody senior claimed honesty had been their idea. The button is still large and red.`,
            standing: 6,
            spark: 8,
          },
          {
            say: `You said no. Somebody else built the dog in an afternoon. You were moved to a team that looks after a printer.`,
            standing: -10,
            boss: -8,
            spark: 4,
          },
        ],
        both: [
          "Build it, with a way out if you type “please”",
          {
            say: "It took the internet nine days to find “please”. You’ve never said it was you. Somebody has it on a T-shirt.",
            mood: 9,
            standing: 3,
            did: "te:please",
          },
        ],
      },
    }),
  },
  "te-nils": {
    track: "tech",
    rank: 1,
    odds: 0.65,
    scene: ({ boss, liked }) => ({
      title: "Only Nils knows",
      text: `The system that pays everybody was written by Nils, who sleeps under his desk and hasn’t spoken since a meeting in August. Nobody else understands it. ${boss} wants him gone by Friday, because of the smell.`,
      answers: {
        learn: [
          "Sit next to him until he explains it",
          {
            say: "On the fourth day Nils passed you a biscuit. On the ninth he drew you a diagram. It was mostly weather. You’re now one of two people on earth who understands how anybody gets paid.",
            skill: 8,
            standing: 6,
            spark: 5,
            did: ["te:nils", "Nils"],
          },
        ],
        defend: [
          "Tell them what happens if he goes",
          liked(55),
          {
            say: "They gave Nils his own room, with a window and a shower. He moved the desk in front of the window. The smell improved.",
            standing: 5,
            mood: 5,
            did: ["te:nils", "Nils"],
          },
          {
            say: "They sacked Nils on the Friday. On the Monday everybody was paid in Norwegian. He came back at nine times the price and asked for you to be his assistant.",
            standing: 2,
            mood: 4,
          },
        ],
        shrug: [
          "Hold the door for him",
          {
            say: "He took his mug and his sleeping bag. Nobody was paid for seven weeks. You think about his face when you held the door.",
            cash: -3500,
            mood: -8,
          },
        ],
      },
    }),
  },
  "te-four": {
    track: "tech",
    odds: 0.65,
    scene: ({ boss, liked }) => ({
      title: "Four dollars a week",
      text: `You’ve found a rounding mistake. It’s been underpaying the delivery drivers by four dollars a week for six years. It comes to $2.1 million. Nobody has noticed. ${boss} says, “And who else knows?”`,
      answers: {
        drivers: [
          "Tell the drivers",
          {
            say: "You printed one page and left it in the drivers’ kettle room. There was a very short strike. They got it all back. Somebody left a frozen turkey on your chair, and it was the nicest thing that ever happened to you at work.",
            standing: -8,
            boss: -14,
            spark: 14,
            mood: 10,
            did: "te:drivers",
          },
        ],
        quiet: [
          "Fix it from today and push for back pay",
          liked(50),
          {
            say: "It took five months and a lawyer called Pam. They paid back all of it and called it a loyalty bonus. The drivers said the loyalty bonus was about time.",
            standing: 6,
            spark: 6,
          },
          {
            say: "You fixed it. The back pay went to a committee. The committee has met twice, once to choose a name.",
            mood: -6,
            spark: -4,
          },
        ],
        shut: [
          "“Nobody”",
          {
            say: `${boss} shut the door and doubled your bonus. It’s still four dollars a week.`,
            cash: 6000,
            boss: 12,
            spark: -16,
            did: "te:four",
          },
        ],
      },
    }),
  },
  "te-curtain": {
    track: "tech",
    odds: 0.6,
    scene: ({ mate, able }) => ({
      title: "It’s nearly intelligent",
      text: `The investors are coming at two to see a machine that can answer any question. It can’t. So ${mate} is behind a curtain with a keyboard and a dictionary, and you’re doing the talking. One of them has just asked it about love.`,
      answers: {
        show: [
          "Keep talking and trust the curtain",
          able(55),
          {
            say: `The machine thought for a moment and typed, “It’s mostly staying.” One of the investors had to leave the room. They put in nine million. ${mate} has never explained it.`,
            cash: 2500,
            standing: 10,
            mate: 6,
            did: "te:curtain",
          },
          {
            say: `The machine typed, “hang on”. Then it sneezed. ${mate} came out with both hands up.`,
            standing: -8,
            mood: 6,
            did: "te:curtain",
          },
        ],
        pull: [
          "Pull back the curtain",
          {
            say: `You pulled it back. ${mate} waved. The investors laughed for some time and then asked ${mate} for a job application form. The company lasted another four months.`,
            standing: -6,
            spark: 7,
            mood: 5,
          },
        ],
      },
    }),
  },
  "te-accounts": {
    track: "tech",
    rank: 1,
    odds: 0.65,
    scene: ({ boss }) => ({
      title: "Third floor, lights off",
      text: `You’ve finished the program that does what Accounts does. It’s good. It takes nine seconds. There are fourteen people in Accounts, and Pauline has just come down to thank you for making their lives easier.`,
      answers: {
        ship: [
          "Say “you’re welcome” and switch it on",
          {
            say: "You switched it on. The fourteen had a leaving lunch and invited you. You went. Pauline had made a speech and thanked you in it.",
            cash: 4000,
            standing: 12,
            mood: -14,
            spark: -10,
            did: "te:accounts",
          },
        ],
        slow: [
          "Make it slower. A lot slower",
          60,
          {
            say: "You added some code that waits. It took nine days instead of nine seconds, and Accounts was kept on to help it. Pauline retired at sixty-five with a clock. You never told her what time it really was.",
            spark: 8,
            mood: 6,
            did: "te:slowed",
          },
          {
            say: `${boss} found the line that said “wait for Pauline to retire”. You’d left a comment next to it, explaining why.`,
            standing: -16,
            boss: -12,
            spark: 6,
            did: "te:slowed",
          },
        ],
        warn: [
          "Tell Pauline what it’s for",
          {
            say: "You told her on the stairs. She went quite still, and then asked how it worked. By the time it was switched on six of them had other jobs. Pauline runs the thing now.",
            spark: 6,
            standing: -3,
            did: ["te:pauline", "Pauline"],
          },
        ],
      },
    }),
  },

  "fi-zero": {
    track: "finance",
    odds: 0.8,
    scene: ({ boss, mate }) => ({
      title: "One nought too many",
      text: "You paid a florist $400,000 for a $40,000 wedding. You’ve just seen it. The florist has just seen it too, judging by the photo of an airport that’s gone up on her page.",
      answers: {
        chase: [
          "Drive to the airport",
          45,
          {
            say: "You found her at the gate, sitting down. She gave it back before you’d finished the sentence. “I’d got as far as buying a hat,” she said. You let her keep the hat.",
            mood: 14,
            standing: 4,
            did: "fi:florist",
          },
          {
            say: "You were four minutes late. She sends the office a postcard every year. The flowers on them are beautiful.",
            standing: -16,
            mood: -6,
            did: "fi:florist gone",
          },
        ],
        tell: [
          `Tell ${boss} before anybody else does`,
          {
            say: `${boss} went white, then red, then rang a person you’d never heard of. The bank clawed most of it back. You have to get two signatures now to buy a stapler.`,
            standing: -8,
            boss: 3,
          },
        ],
        hide: [
          "Spread it over nine months of stationery",
          55,
          {
            say: "Nobody has ever asked. According to the accounts, your office got through sixty thousand rubber bands in a year.",
            stress: 2,
            spark: -6,
            did: "fi:bands",
          },
          {
            say: `${mate} asked why there were no rubber bands. It went on from there.`,
            out: "sacked",
            shunned: 3,
            mood: -14,
            did: "fi:bands",
          },
        ],
      },
    }),
  },
  "fi-widow": {
    track: "finance",
    odds: 0.75,
    scene: ({ boss, liked }) => ({
      title: "Suitable for widows",
      text: `The new product is called Evergreen. It loses money slowly and pays you well. There’s a list of people to ring. It’s sorted by date of funeral. ${boss} has put a bell on your desk to ding when you sell one.`,
      answers: {
        ring: [
          "Ring the list",
          {
            say: "You dinged the bell twenty-six times. One of them was a Mrs Castle, who asked about the weather where you were and said you had a kind voice.",
            cash: 6500,
            standing: 12,
            spark: -16,
            mood: -6,
            did: ["fi:sold", "Mrs Castle"],
            next: ["fi-castle", 4],
          },
        ],
        warn: [
          "Ring the list and tell them not to buy it",
          60,
          {
            say: "You rang all of them. You didn’t ding once. Mrs Castle sent a jar of chutney addressed to “the man or woman who said no”.",
            spark: 12,
            mood: 8,
            standing: -8,
            did: ["fi:warned", "Mrs Castle"],
          },
          {
            say: `You rang eleven of them before ${boss} picked up the other phone.`,
            out: "sacked",
            spark: 10,
            mood: 4,
            did: ["fi:warned", "Mrs Castle"],
          },
        ],
        unwell: [
          "Lose the list",
          liked(50),
          {
            say: `You lost the list. ${boss} looked under your desk, in your bag and in your eyes. There’s been a shortage of widows ever since.`,
            standing: -3,
            spark: 4,
          },
          {
            say: `${boss} had a copy. The bell went to the next desk, and it dinged until Christmas.`,
            standing: -8,
            mood: -6,
          },
        ],
      },
    }),
  },
  "fi-castle": {
    forced: true,
    track: "finance",
    scene: () => ({
      title: "Mrs Castle is in reception",
      text: "Mrs Castle has come in on two buses with a folder. Evergreen is worth about a ninth of what it was. She isn’t angry. She thinks she’s filled something in wrong, and she’d like you to show her where.",
      answers: {
        pay: [
          "Pay her back yourself",
          {
            say: "You told her there’d been a mistake on the form. You put $9,000 of your own in an envelope with the firm’s name on it. She counted it and gave you two dollars for the bus.",
            cash: -9000,
            spark: 16,
            mood: 6,
            did: ["fi:repaid", "Mrs Castle"],
          },
        ],
        help: [
          "Help her write the complaint, against you",
          {
            say: "You spelled your own name for her. All twenty-six of them got their money, eventually. You got a formal warning and a card with a robin on it.",
            standing: -16,
            spark: 14,
            did: ["fi:complaint", "Mrs Castle"],
          },
        ],
        form: [
          "Show her a box she didn’t tick",
          {
            say: "You showed her a box. “I knew it’d be me,” she said. She thanked you for your time. You watched her cross the road to the bus stop, and wait there, and wait there.",
            spark: -18,
            mood: -18,
            standing: 3,
            did: ["fi:box", "Mrs Castle"],
          },
        ],
      },
    }),
  },
  "fi-forty": {
    track: "finance",
    rank: 1,
    odds: 0.7,
    scene: ({ mate, boss, liked }) => ({
      title: "Forty names",
      text: `${boss} needs forty people gone by the end of the quarter and wants you to do the list, because you’re “good with columns”. You sort by cost. ${mate} is number thirty-one.`,
      answers: {
        list: [
          "Send the list as it is",
          {
            say: `You sent it. ${mate} asked you at lunch if you’d heard anything. You said no. You had the soup.`,
            standing: 10,
            mood: -14,
            spark: -12,
            did: ["cut", "MATE"],
            next: ["cut-lunch", 1],
          },
        ],
        swap: [
          `Move ${mate} down to forty-one`,
          {
            say: `Everyone moved up one. Number forty was a man called Glenn, who’d started a week before his mortgage. ${mate} doesn’t know. Neither does Glenn.`,
            mood: -8,
            spark: -8,
            mate: 8,
            did: ["fi:glenn", "Glenn"],
            next: ["n:glenn", 4],
          },
        ],
        coffee: [
          "Find the money somewhere else",
          liked(40),
          {
            say: `You found it. It was in directors’ taxis. Forty people never knew they’d been a column. Eight directors now know where the bus stops.`,
            standing: 6,
            boss: -8,
            spark: 12,
            mood: 10,
            did: "fi:taxis",
          },
          {
            say: `You found it in directors’ taxis. ${boss} thanked you, arrived at the airport in one, and rang to say the list was now forty-one.`,
            out: "laidoff",
            cash: 8000,
            spark: 5,
          },
        ],
      },
    }),
  },
  "fi-wedding": {
    track: "finance",
    odds: 0.65,
    scene: () => ({
      title: "The Tamsins are broke",
      text: "You’ve been through the books of Tamsin & Daughter, Pianos, three times. They ran out of money in February. Arthur Tamsin doesn’t know. It’s Saturday, his daughter is getting married, and he’s just invited you to dance.",
      answers: {
        now: [
          "Tell him now",
          {
            say: "He nodded and went back in, and danced with her all the way through. He rang you on Monday at nine. “You let me have the knowing of it,” he said. “I looked at everything twice.”",
            spark: 6,
            mood: -6,
            did: ["fi:tamsin", "Arthur Tamsin"],
          },
        ],
        monday: [
          "Dance, and tell him on Monday",
          {
            say: "You danced. On Monday he said the band had been paid with a cheque, and so had the flowers, the hall and the horse. It would have been good to know.",
            mood: -8,
            cash: -400,
            did: ["fi:tamsin", "Arthur Tamsin"],
          },
        ],
        save: [
          "Say nothing and work on it all weekend",
          35,
          {
            say: "It turned out that the ugliest piano in the shop had belonged to somebody famous and dead. It paid off everything. Arthur asked what you’d been doing in there since Saturday. You said you liked pianos.",
            mood: 16,
            standing: 8,
            spark: 10,
            energy: -20,
            did: ["fi:piano", "Arthur Tamsin"],
          },
          {
            say: "You worked until Monday and found eleven dollars down the back of a pianola.",
            energy: -20,
            mood: -6,
          },
        ],
      },
    }),
  },
  "fi-dead": {
    track: "finance",
    odds: 0.65,
    scene: ({ firm }) => ({
      title: "Employee 114",
      text: `Leonard Fisk has worked at ${firm} for thirty-four years and hasn’t missed a day. He’s also been dead for eleven of them. The pay goes to a flat on Cotton Row. A woman answers the phone, and says he’s in the bath.`,
      answers: {
        stop: [
          "Stop the payments",
          {
            say: "You stopped the payments. She rang to say Leonard was very upset. Then there was a long pause, and she said, “You’ve been very good to him.”",
            mood: -10,
            standing: 5,
            did: ["fi:fisk", "Leonard Fisk"],
          },
        ],
        retire: [
          "Retire him, with a pension",
          70,
          {
            say: "You gave Leonard a retirement, a clock and a small pension that stops when Mrs Fisk does. There was a cake. You gave the speech. People who’d never met him cried.",
            spark: 10,
            mood: 12,
            did: ["fi:fisk", "Leonard Fisk"],
          },
          {
            say: "The auditors wanted to shake his hand.",
            standing: -16,
            mood: 4,
            did: ["fi:fisk", "Leonard Fisk"],
          },
        ],
      },
    }),
  },
  "fi-drought": {
    track: "finance",
    rank: 1,
    odds: 0.6,
    scene: () => ({
      title: "It hasn’t rained",
      text: "In the spring you put the firm’s money on it not raining. It hasn’t. It’s the best call anybody here has ever made. Your bonus is $14,000, and there’s a farmer on the news standing in a river with dry shoes.",
      answers: {
        take: [
          "Take the bonus",
          {
            say: "You took it. You bought a very good umbrella, as a joke, and haven’t been able to use it.",
            cash: 14000,
            standing: 10,
            spark: -8,
            did: "fi:drought",
          },
        ],
        half: [
          "Send half to the man in the river",
          {
            say: "You sent him $7,000 with no name on it. It was on the news. He said he’d like to thank whoever it was, and he hoped they had water.",
            cash: 7000,
            spark: 8,
            mood: 6,
            did: "fi:river",
          },
        ],
        again: [
          "Leave it all in for another year",
          40,
          {
            say: "It didn’t rain again. They named a meeting room after you. It’s the one without a window.",
            cash: 26000,
            standing: 12,
            spark: -12,
            did: "fi:drought",
          },
          {
            say: "It rained on the first of March and didn’t stop until August. You stood in it for a bit.",
            standing: -14,
            mood: -4,
          },
        ],
      },
    }),
  },

  "pl-bridge": {
    track: "planning",
    odds: 0.85,
    scene: ({ boss, liked }) => ({
      title: "The number on page forty",
      text: `You signed off the Marl Street footbridge in March. Four thousand people cross it every day. Last night you woke up at three with a number in your head, and it’s on page forty, and it’s wrong. It’s probably still all right.`,
      answers: {
        close: [
          "Close the bridge",
          50,
          {
            say: "You closed it. The engineers were cross for a day and then went very quiet. One of them put his thumb in the crack. It’s got a plaque now for the man who built it.",
            standing: 10,
            spark: 10,
            mood: 6,
            did: "pl:closed",
          },
          {
            say: "You closed it for nine weeks. There was nothing wrong with it. Four thousand people a day walked round by the abattoir, and most of them know your name.",
            standing: -14,
            mood: -6,
            did: "pl:closed",
          },
        ],
        boss: [
          `Take page forty to ${boss}`,
          liked(45),
          {
            say: `${boss} read it, put on a coat and walked you both down there. You looked at it from underneath. They put in two more bolts the size of your leg, at night, and nobody ever knew.`,
            boss: 8,
            standing: 5,
            did: "pl:bolts",
          },
          {
            say: `${boss} said that bridges were like marriages, and it was best not to keep looking underneath. It’s in an email. You’ve kept the email.`,
            stress: 2,
            next: ["pl-storm", 3],
            did: "pl:email",
          },
        ],
        sleep: [
          "Go back to sleep",
          {
            say: "You didn’t go back to sleep. You walk to work over it now, to be fair to everybody.",
            stress: 2,
            mood: -6,
            did: "pl:slept",
            next: ["pl-storm", 3],
          },
        ],
      },
    }),
  },
  "pl-storm": {
    forced: true,
    track: "planning",
    scene: ({ did, boss }) => ({
      title: "Marl Street, in the wind",
      text: "It’s the worst wind in forty years. You’re standing under the footbridge in a dressing gown and boots. It’s making a noise like a cello. There’s a girl halfway across, wheeling a bike.",
      answers: {
        run: [
          "Run up there and get her",
          80,
          {
            say: "You got her down, and the bike. The middle went into the river eleven minutes later. She said her mum was going to kill her for being late.",
            mood: 8,
            standing: 6,
            body: -4,
            spark: 8,
            did: "pl:girl",
            next: ["pl-inquiry", 1],
          },
          {
            say: "You got her down. The handrail got you. Three ribs and a wrist. The middle went into the river while you were lying there looking at it.",
            body: -15,
            mood: 2,
            spark: 8,
            did: "pl:girl",
            next: ["pl-inquiry", 1],
          },
        ],
        shout: [
          "Shout",
          {
            say: "She couldn’t hear you. She stopped to look at the view. Then she got on the bike and rode down the far side, and the middle went into the river behind her. She never knew. You sat down in the road.",
            mood: -12,
            stress: 3,
            did: "pl:shouted",
            next: ["pl-inquiry", 1],
          },
        ],
        ...(did("pl:email") && {
          ring: [
            `Ring ${boss} and hold the phone up to it`,
            {
              say: `${boss} listened to it for a whole minute. The police closed the road and the girl was the last one off. You’ve still got the email.`,
              boss: -10,
              standing: 4,
              did: "pl:girl",
              next: ["pl-inquiry", 1],
            },
          ],
        }),
      },
    }),
  },
  "pl-inquiry": {
    forced: true,
    track: "planning",
    scene: ({ did, boss }) => ({
      title: "Whose signature is this?",
      text: "The inquiry is in a leisure centre, because nowhere else had chairs. There’s a photo of the river and a photo of page forty. A woman with a very sharp pencil turns the page round to face you. “Whose signature is this?”",
      answers: {
        mine: [
          "“Mine”",
          45,
          {
            say: "You said it was yours, and that you’d known. There was a noise from the seats. They let you keep working, on drains, for a year. People were kinder than you could stand.",
            standing: -18,
            spark: 10,
            mood: -4,
            did: "pl:own",
          },
          {
            say: "You said it was yours, and that you’d known. You were struck off by lunchtime. The girl’s mother was waiting outside, and shook your hand. You’d been ready for anything but that.",
            out: "sacked",
            shunned: 5,
            spark: 8,
            did: "pl:own",
          },
        ],
        email: [
          did("pl:email") ? `“Mine. This is ${boss}’s email”` : null,
          {
            say: `You read out the bit about marriages. ${boss} left through the swimming pool. You were cautioned and kept on. Every bridge in the city now gets looked at from underneath.`,
            standing: 4,
            spark: 5,
            did: ["pl:email out", boss],
          },
        ],
        blur: [
          "“It’s hard to say”",
          60,
          {
            say: "It was hard to say. They found that mistakes had been made. You read that sentence several times, looking for yourself in it.",
            spark: -18,
            mood: -14,
            did: "pl:lied",
          },
          {
            say: "It was hard to say. The woman with the pencil had your Christmas cards.",
            out: "sacked",
            shunned: 5,
            mood: -18,
            did: "pl:lied",
          },
        ],
      },
    }),
  },
  "pl-oak": {
    track: "planning",
    odds: 0.65,
    scene: () => ({
      title: "Four hundred years old",
      text: "The new children’s hospital needs an entrance. There’s an oak where the entrance goes. It was there before the city. A woman called Bracken has chained herself to it, and a girl in a wheelchair has asked her, quite politely, to move.",
      answers: {
        oak: [
          "Save the tree. Move the door",
          {
            say: "You moved the door. It added seven months, a slope and a million dollars. The ambulances go round the oak. Every child who’s ever been in there can draw it.",
            standing: -4,
            spark: 8,
            did: "pl:oak",
          },
        ],
        fell: [
          "Fell it",
          {
            say: "It took two days to come down. Bracken counted the rings out loud. The hospital opened on time. You had a bench made. Nobody sits on it.",
            standing: 6,
            mood: -8,
            did: "pl:felled",
          },
        ],
        bracken: [
          "Ask Bracken and the girl to sort it out",
          50,
          {
            say: "They had it done in an hour, on the back of a parking ticket. The entrance goes through the car park. It was obvious. The girl is going to be an architect, and says so.",
            mood: 12,
            spark: 8,
            standing: 6,
            did: "pl:oak",
          },
          {
            say: "They both chained themselves to it.",
            standing: -6,
            mood: 5,
          },
        ],
      },
    }),
  },
  "pl-tuba": {
    track: "planning",
    odds: 0.65,
    scene: ({ able }) => ({
      title: "The last house on Fenner Road",
      text: "The bypass is finished on both sides of Mr Lockyer’s kitchen. He won’t sell. He’s been offered double, then triple. Every morning at six, when the diggers start, he comes out on the step and plays the tuba.",
      answers: {
        order: [
          "Sign the order to pull it down",
          {
            say: "He played the whole time they were doing it. It’s a good road. It saves four minutes. If you go through with the window open you can still hear, or you think you can.",
            standing: 8,
            mood: -12,
            spark: -8,
            did: ["pl:lockyer", "Mr Lockyer"],
          },
        ],
        tea: [
          "Knock, and ask what he’d want",
          able(50),
          {
            say: "He wanted the kitchen. That was all. They moved it on a lorry, with the kettle still in it, to a field by the river. You were asked to play the triangle.",
            mood: 12,
            standing: 6,
            spark: 8,
            did: ["pl:kitchen", "Mr Lockyer"],
          },
          {
            say: "He wanted his wife back. You had two cups of tea. The road bends there now. People ask why, and you say it’s the soil.",
            mood: -4,
            spark: 8,
            standing: -6,
            did: ["pl:bend", "Mr Lockyer"],
          },
        ],
      },
    }),
  },
  "pl-mayor": {
    track: "planning",
    rank: 1,
    odds: 0.6,
    scene: ({ liked, boss }) => ({
      title: "A small extension",
      text: `The mayor’s brother would like a small extension. It has eleven bedrooms and blocks the sun from a nursery school. The mayor has popped in to say there’s absolutely no pressure. ${boss} is standing behind him doing a face.`,
      answers: {
        refuse: [
          "Refuse it",
          liked(55),
          {
            say: "You refused it. The nursery sent you forty drawings of the sun. The mayor lost his seat in May by thirty-nine votes.",
            standing: 8,
            spark: 9,
            mood: 6,
            did: "pl:sun",
          },
          {
            say: "You refused it. It turned out you’d been needed in Drainage all along.",
            standing: -14,
            boss: -6,
            spark: 5,
            did: "pl:sun",
          },
        ],
        pass: [
          "Approve it, with a strongly worded condition about gutters",
          {
            say: "It went up in eight months. The gutters are magnificent. The nursery has its lights on at noon.",
            standing: 10,
            boss: 8,
            spark: -12,
            did: "pl:shade",
          },
        ],
        lose: [
          "Lose the form. Lose it again when he sends another",
          {
            say: "You lost it nine times in three years. By then his brother wasn’t the mayor. You’ve never been so proud of a filing cabinet.",
            standing: -2,
            mood: 8,
          },
        ],
      },
    }),
  },
  "pl-name": {
    track: "planning",
    odds: 0.6,
    scene: ({ boss }) => ({
      title: "The public has voted",
      text: `You let the public name the new square. ${boss} said it would bring people together. It has. With 31,000 votes, the winner is “Barry”. Not Barry Square. Just Barry.`,
      answers: {
        barry: [
          "Put up the sign",
          {
            say: "You put up a sign that says “Barry”. People have been married in Barry. There’s a petition to make it bigger.",
            mood: 12,
            standing: 3,
            did: "pl:barry",
          },
        ],
        second: [
          "Go with second place and call it Unity Plaza",
          {
            say: "It’s Unity Plaza on the maps. Everybody calls it Barry. Nobody has ever been united in it, but they’ve been sick in it.",
            standing: 2,
            spark: -3,
          },
        ],
      },
    }),
  },

  "ra-mic": {
    track: "radio",
    odds: 0.8,
    scene: ({ boss }) => ({
      title: "The red light’s still on",
      text: `Aurelia Finch is the voice of the breakfast show and has just finished reading a birthday message to a class of six-year-olds. She leans back and says what she thinks of six-year-olds. The red light is still on. You’re the only one who can see it.`,
      answers: {
        cut: [
          "Hit the button",
          60,
          {
            say: "You hit it between the second word and the third. The third would have been famous. Aurelia bought you lunch and has been frightened of you ever since.",
            standing: 9,
            skill: 3,
            did: ["ra:saved", "Aurelia Finch"],
          },
          {
            say: "You hit the wrong button. It came out again on the city-centre speakers, with music under it.",
            standing: -12,
            mood: 4,
            did: ["ra:mic", "Aurelia Finch"],
          },
        ],
        leave: [
          "Look at the light. Look at Aurelia. Eat your sandwich",
          {
            say: `It lasted forty seconds. Four of the six-year-olds have asked what one of the words means. Aurelia was gone by nine, and ${boss} asked who could do breakfast.`,
            standing: 6,
            spark: -6,
            nod: true,
            did: ["ra:mic", "Aurelia Finch"],
          },
        ],
      },
    }),
  },
  "ra-confess": {
    track: "radio",
    odds: 0.7,
    scene: ({ boss, liked }) => ({
      title: "Line three wants to say something",
      text: `A man on line three says that eleven years ago he hit somebody on the coast road and drove home. He’s never told anyone. He’s crying. ${boss} is drawing a finger round and round in the air. Keep him talking.`,
      answers: {
        air: [
          "Put him on air",
          {
            say: "Two hundred thousand people heard it. One of them was her sister. The police traced it by the news. You won an award for it, and it’s in a drawer, face down.",
            cash: 2000,
            standing: 14,
            spark: -10,
            mood: -8,
            did: "ra:line",
          },
        ],
        off: [
          "Take him off air and talk to him yourself",
          liked(60),
          {
            say: "You played nine songs in a row and talked to him through all of them. He walked into a police station with you still on the phone. He held it up so you could hear the door.",
            spark: 14,
            mood: 4,
            did: "ra:door",
          },
          {
            say: "You played nine songs in a row. In the seventh he hung up. You’ve never heard that voice again, and you listen for it.",
            mood: -12,
            standing: -6,
            spark: 3,
          },
        ],
      },
    }),
  },
  "ra-dead": {
    track: "radio",
    odds: 0.65,
    scene: ({ able }) => ({
      title: "The late Roland Fairweather",
      text: "You’ve just told the nation that the actor Roland Fairweather has died. You played the sad music. You said he was irreplaceable. Roland Fairweather is on line one, and he’d like to know which film you thought was his best.",
      answers: {
        on: [
          "Put him on",
          able(60),
          {
            say: "He was on for an hour. He corrected his own obituary and asked people to ring in and say what they’d have said. He really died in the spring. They played your tape at the funeral, and he got a laugh.",
            mood: 14,
            standing: 10,
            did: ["ra:roland", "Roland Fairweather"],
          },
          {
            say: "You put him on. He was magnificent, and very angry, and he knew a great many words. His lawyer was on line two.",
            standing: -10,
            cash: -1500,
            did: ["ra:roland", "Roland Fairweather"],
          },
        ],
        double: [
          "Say sorry quietly after the shipping forecast",
          {
            say: "You said sorry at ten to one in the morning. Roland Fairweather’s next play sold out. He says it’s the best thing anyone has ever done for his career.",
            standing: -5,
            mood: 3,
          },
        ],
      },
    }),
  },
  "ra-flood": {
    track: "radio",
    odds: 0.7,
    scene: ({ mate }) => ({
      title: "The only thing still on",
      text: `The power’s out from here to the coast. The phones are gone, the sea is in the high street and yours is the only station left on the air. There’s fuel for thirty hours. ${mate} has found a torch, a map and half a cake. Somebody has to talk.`,
      answers: {
        talk: [
          "Talk for thirty hours",
          {
            say: `You read out names, street by street, and who was looking for them. ${mate} drew the water on the map. When your voice went you tapped the microphone so people knew you were there. Strangers still come up and tap you on the arm. Two taps.`,
            energy: -40,
            spark: 18,
            standing: 16,
            mood: 10,
            mate: 10,
            did: "ra:flood",
          },
        ],
        turns: [
          `Take turns with ${mate} and sleep under the desk`,
          {
            say: `You did two hours each, all night and all day. In hour nineteen ${mate} ran out of news and described the cake. People cried when it was finished.`,
            energy: -20,
            spark: 10,
            standing: 10,
            mate: 14,
            did: "ra:flood",
          },
        ],
        home: [
          "Put on a tape and go and find your people",
          {
            say: "You put on a tape and went. Everyone you love was fine. They were in the kitchen, listening to a tape.",
            standing: -14,
            partner: 8,
            mood: -4,
          },
        ],
      },
    }),
  },
  "ra-nephew": {
    track: "radio",
    odds: 0.6,
    scene: ({ boss, liked }) => ({
      title: "Nine times a day",
      text: `${boss}’s nephew has recorded a song. It’s called “Lady Computer”. You’re to play it nine times a day until it’s a hit. It’s six minutes long, and there’s a flute.`,
      answers: {
        play: [
          "Play it",
          {
            say: "You played it nine times a day for four months. Two people proposed to it. It’s number one in Latvia. You wake up with the flute going.",
            boss: 10,
            standing: 6,
            mood: -8,
            did: "ra:flute",
          },
        ],
        speed: [
          "Play it a little bit faster each day",
          65,
          {
            say: "By June it was forty seconds long and sounded like a wasp in a tin. That’s the version that sold. The nephew says it was always meant to be like that.",
            mood: 14,
            standing: 4,
            did: "ra:wasp",
          },
          {
            say: `By June it was forty seconds long. ${boss} came down with a stopwatch.`,
            boss: -14,
            standing: -8,
            mood: 8,
          },
        ],
        refuse: [
          "Refuse, on air",
          liked(35),
          {
            say: "You broke the record over your knee, live. It’s the only thing you’ve ever done that people do impressions of.",
            standing: 10,
            mood: 12,
            boss: -16,
            did: "ra:knee",
          },
          {
            say: "You broke the record over your knee, live. Your pass stopped working during the weather.",
            out: "sacked",
            mood: 8,
            did: "ra:knee",
          },
        ],
      },
    }),
  },
  "ra-monty": {
    track: "radio",
    rank: 1,
    odds: 0.65,
    scene: ({ boss }) => ({
      title: "Monty said Tuesday again",
      text: `Monty has done the afternoon show since before you were born. This week he’s told the listeners it’s Tuesday four times, and it’s only been Tuesday once. ${boss} wants him off by Friday, and wants you to do it. He’s brought you a mint.`,
      answers: {
        tell: [
          "Tell him yourself, tonight",
          {
            say: "He was quiet, and then said he’d wondered. He asked if he could do one more and say goodbye properly. He said it beautifully. He said it again on the Monday, from his kitchen, into a spoon.",
            mood: -8,
            spark: 6,
            standing: 4,
            did: ["ra:monty", "Monty"],
          },
        ],
        chair: [
          "Sit beside him every day and point at the date",
          75,
          {
            say: "You sat beside him for two years with a card that said WEDNESDAY. Nobody noticed. On the last day he turned the card over and wrote “thank you” on it, and then asked you what it was.",
            spark: 12,
            mood: 6,
            energy: -15,
            did: ["ra:card", "Monty"],
          },
          {
            say: `You sat beside him until ${boss} came in and stood on the other side. Between you there wasn’t much room for Monty.`,
            boss: -12,
            standing: -6,
            did: ["ra:monty", "Monty"],
          },
        ],
        email: [
          `Say ${boss} will be in touch`,
          {
            say: `${boss} did it by email. Monty couldn’t find his emails. He came in on the Monday, sat down and started, and somebody had to switch him off from upstairs.`,
            mood: -16,
            spark: -10,
            did: ["ra:monty", "Monty"],
          },
        ],
      },
    }),
  },
};
