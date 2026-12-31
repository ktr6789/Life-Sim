import type { Life } from "../life";
import {
  canBookHall,
  callOff,
  establishedCouple,
} from "../relationships/commitment";
import { canPlanFamily, finishFamily } from "../relationships/parenting";
import { married } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import type { Answer, Story } from "./events";
import { natures, trades, wants, type Nature } from "./people";
import {
  begin,
  cast,
  chance,
  content,
  deed,
  did,
  due,
  engage,
  engaged,
  fill,
  inlaw,
  living,
  parentOf,
  part,
  percent,
  so,
  sync,
  them,
  together,
  wealth,
  wed,
  wins,
} from "./state";

const paired = (s: Life) => s.dating;
const hall = 1500;

// What it costs to say yes to each of the big wants.
const costs = { quiet: 3000, shop: 9000, home: 2500, stage: 1500 } as const;
const granted = {
  quiet: (n: string) =>
    `You went to the hut. There was no signal and one book, and the book was about knots. By spring you could hear the difference between ${n} happy and ${n} asleep. You came home with a lot of knots.`,
  shop: (n: string) =>
    `${n} opened the cheese shop. It lost money, then lost less, and now three streets smell faintly of a good idea. ${n} comes home at night like someone who’s been let out.`,
  home: (n: string) =>
    `You spent the year in ${n}’s old town. Everyone there has a story about ${n} on a roof. You know the person now and the roof. When you came back, ${n} was the one carrying your boxes.`,
  stage: (n: string) =>
    `${n} sang four songs in a back room to thirty-one people who’d paid. You didn’t make the face. You had to hold it in with both hands, and it was the good sort.`,
};
function yes(s: Life): Answer {
  const m = them(s);
  const n = m.name;
  const settle = () => {
    sync(s);
    them(s).done = true;
  };
  if (m.want === "wed")
    return [
      "Say you’ll marry them",
      () => {
        engage(s);
        so(
          s,
          { cheer: 12, close: 12, trust: 10, strain: -25, hope: 6 },
          `“Is that a yes, or are you tired?” said ${n}. It was a yes. ${n} had the fish booked. ${n} had booked it in April. You’re engaged.`,
        );
      },
    ];
  if (m.want === "child")
    return [
      canPlanFamily(s) ? "Say yes to a child" : null,
      () => {
        so(
          s,
          { cheer: 8, close: 12, strain: -30 },
          `You picked up the pen and crossed one out. “Not Gary,” you said. ${n} had to sit down.`,
        );
        finishFamily(s, "child:welcome");
      },
    ];
  const want = m.want;
  const cost = costs[want];
  return [
    s.cash >= cost ? `Say yes · ${money(cost)}` : null,
    () => {
      settle();
      so(
        s,
        {
          cash: -cost,
          cheer: 10,
          close: 14,
          trust: 8,
          strain: -30,
          deed: "granted:" + want,
          name: n,
        },
        granted[want](n),
      );
    },
  ];
}

const proposals: Record<Nature, string> = {
  steady:
    "{n} has done the washing-up, dried it and put it away. Then {n} dries the last fork again. “I’d like to ask you something and I’d like you to take your time,” {n} says, and gets down on one knee on the good tea towel.",
  loud: "{n} has stood up on a chair in a packed restaurant. “EXCUSE ME,” says {n}. A chef has come out. You can see the box in {n}’s hand, and so can a man on the pavement outside.",
  charmer:
    "There’s a boat, a violinist and a ring with somebody else’s initials in it. “I got it second-hand,” says {n}, not quite fast enough. The violinist looks at the water.",
  dreamer:
    "{n} has made the ring out of a spoon. It’s got the hallmark on the inside. {n} has also designed the house, the garden and the gravestones, in that order, on a roll of wallpaper.",
  worrier:
    "“I’ve looked at the figures,” says {n}, who’s shaking. “Forty per cent don’t last. I’d rather be in the wrong forty with you than the right sixty with anybody.” There’s a ring. It’s insured.",
  climber:
    "It’s in the calendar. “Marriage: discuss,” from six to six thirty. {n} has brought slides. The last slide is just a photo of you asleep on a train, and {n} can’t speak for a bit.",
  clown:
    "{n} says will you marry me in the voice. You laugh. {n} doesn’t. It’s the first time you’ve ever seen {n}’s face without anything going on in it.",
  loner:
    "You’ve been walking for an hour and neither of you has said a word. “I’d thought,” says {n}, to a gate, “I might like it if you never went home.” That was it. That was the proposal. You nearly missed it.",
  grip: "{n} has asked in front of your whole family, who have started clapping. {n} is smiling and has hold of your wrist. You’ve been together a very short time. {n} has already told the landlord you’re giving notice.",
};

export const coupleStories: Record<string, Story> = {
  parents: {
    each: true,
    odds: 0.7,
    yearly: 0.45,
    when: (s) => paired(s) && together(s) <= 4,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const them2 = inlaw(s);
      const stern = chance(s, "stern") < 0.5;
      const odds = percent(45 + s.people.peer.closeness / 4);
      return {
        title: stern ? `${them2} has a list` : `${them2} is a hugger`,
        text: stern
          ? `${n}’s parent ${them2} has asked you to Sunday lunch and is carving without looking at the knife. “So what is it you do?” says ${them2}, and then, when you’ve told them, “And after that?” ${n} is under the table, looking for a napkin that isn’t lost.`
          : `${n}’s parent ${them2} held you on the step for a full minute and has now got out the albums. ${n} is asking them not to. There’s ${n} in a bath. There’s ${n} in a different bath. There’s ${n} at a wedding, in the front, next to somebody you’ve never heard of.`,
        answers: {
          charm: [
            `Turn it all on · ${odds}%`,
            () => {
              if (wins(s, "parents", odds))
                so(
                  s,
                  {
                    cheer: 8,
                    close: 8,
                    strain: -8,
                    deed: "inlaw:yes",
                    name: them2,
                  },
                  `${them2} walked you to the car and patted the roof of it. “${n}’s brought home worse,” said ${them2}. ${n} says nobody’s ever had the roof before.`,
                );
              else
                so(
                  s,
                  {
                    cheer: -8,
                    close: -3,
                    strain: 6,
                    deed: "inlaw:no",
                    name: them2,
                  },
                  `You told the story about the canoe. There’d been an uncle, and a canoe. ${n} drove you home. “How could you have known?” said ${n}, twice, in a way that asked it.`,
                );
            },
          ],
          honest: [
            "Tell them exactly who you are",
            () =>
              so(
                s,
                {
                  cheer: 3,
                  trust: 8,
                  deed: stern ? "inlaw:no" : "inlaw:yes",
                  name: them2,
                },
                stern
                  ? `${them2} put down the knife. “Well,” said ${them2}, “at least it isn’t a drummer.” ${n} held your hand under the table so hard it clicked.`
                  : `You told ${them2} everything, including the overdraft. ${them2} wrote you a cheque and hugged you again. ${n} took the cheque back out of your pocket at the lights.`,
              ),
          ],
          dishes: [
            "Hide in the kitchen and wash up",
            () =>
              so(
                s,
                { cheer: 2, close: 3 },
                `You washed up things that were already clean. ${them2} came and dried, and for ten minutes neither of you had to say anything. It’s how you’ve done it ever since.`,
              ),
          ],
        },
      };
    },
  },
  yours: {
    odds: 0.55,
    yearly: 0.2,
    when: (s) =>
      paired(s) && together(s) >= 1 && together(s) <= 8 && !!parentOf(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const id = parentOf(s)!;
      const who = s.people[id];
      const grand =
        s.birthright?.kind === "old" || s.birthright?.kind === "royal";
      return {
        title: grand ? "Not entirely suitable" : "It’s only that we worry",
        text: grand
          ? `${who.name} has had ${n} looked into. There’s a folder. ${n} ${trades[them(s).trade][0]}, and the word used is “sweet”. There’s a dinner on Friday with somebody who has a county. You’re both on the seating plan. ${n} isn’t.`
          : `${who.name} waits until ${n} has gone to the toilet. “I like ${n},” says ${who.name}. “Everybody likes ${n}. It’s only that we worry.” You ask about what. ${who.name} looks at the door, then at you. “You laugh differently,” says ${who.name}.`,
        answers: {
          stand: [
            `Tell them ${n} is staying`,
            () => {
              who.closeness = clamp(who.closeness - 10);
              so(
                s,
                {
                  cheer: 4,
                  close: 8,
                  trust: 12,
                  strain: -10,
                  deed: "stood up",
                  name: n,
                },
                `You said it loudly enough for the hall. ${n} was in the hall. ${n} has never mentioned it, but there’s been a biscuit with your tea every day since.`,
              );
            },
          ],
          listen: [
            "Listen, and ask what they mean",
            () =>
              so(
                s,
                { cheer: -3, strain: them(s).nature === "grip" ? 0 : 8 },
                them(s).nature === "grip"
                  ? `“You check your phone before you answer me,” said ${who.name}. “You never used to look at anything before you answered me.” You said it was work. ${who.name} has written down a number and put it in your coat.`
                  : `It turned out to be about a lawnmower. ${n} had borrowed it. It took ${who.name} forty minutes to get to the lawnmower.`,
              ),
          ],
          both: [
            "Make them all go bowling",
            () =>
              so(
                s,
                { cash: -60, cheer: 7, close: 4, strain: -3 },
                `It cost $60. ${n} was terrible and ${who.name} was unbeatable and rather cruel about it. They’ve gone every month since. You’re not always asked.`,
              ),
          ],
        },
      };
    },
  },
  // The palace’s choice of partner, some months in.
  arranged: {
    odds: 1,
    yearly: 0.6,
    when: (s) =>
      paired(s) &&
      together(s) <= 4 &&
      s.birthright?.kind === "royal" &&
      s.birthright.decision === "yes" &&
      s.log.some(
        (e) =>
          e.text.startsWith(`You and ${s.people.peer.name} `) &&
          e.text.endsWith("The wedding could wait."),
      ),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Chosen by committee",
        text: `The palace picked ${n} for you from a list of nine. You’ve been walked round the same garden together eleven times, for the photographs. Today the photographer’s gone to change a lens. “Quick,” says ${n}, without moving their lips. “Do you like me at all? I’ve got a train at six I could be on.”`,
        answers: {
          like: [
            `Say you’d have picked ${n} yourself`,
            () =>
              so(
                s,
                {
                  cheer: 12,
                  close: 14,
                  trust: 10,
                  strain: -14,
                  deed: "picked",
                  name: n,
                },
                `“From nine?” said ${n}. “From everyone,” you said. The next picture is the only one either of you has kept. You’re both looking at the wrong thing.`,
              ),
          ],
          pretend: [
            "Suggest you both pretend, and see",
            () =>
              so(
                s,
                { cheer: 4, close: 4, trust: 8, strain: -4 },
                `You shook on it behind a hedge. ${n} is an excellent liar and a very good friend. Last week ${n} held your hand on the stairs, and there wasn’t a camera for a mile.`,
              ),
          ],
          train: [
            `Drive ${n} to the station`,
            () =>
              part(
                s,
                `You drove ${n} to the station in the ceremonial car. It does nine miles an hour. ${n} waved to the crowds the whole way and kissed your cheek on platform two. The palace has gone back to the list.`,
                "ended",
              ),
          ],
        },
      };
    },
  },
  ultimatum: {
    each: true,
    odds: 0.85,
    yearly: 0.3,
    when: (s) =>
      paired(s) &&
      together(s) >= 3 &&
      s.age < 66 &&
      them(s).nature !== "grip" &&
      !content(s, them(s)) &&
      !(them(s).want === "wed" && engaged(s)),
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const w = wants[m.want];
      return {
        title: w.title,
        text:
          fill(w.ask, n) +
          ` It’s been ${together(s)} years, and it isn’t the first time it’s come up. It’s the first time ${n} has turned the radio off.`,
        answers: {
          yes: yes(s),
          later: [
            "Ask for a year",
            () => {
              due(s, "deadline");
              so(
                s,
                { strain: 8, close: -3 },
                `“A year,” said ${n}, and wrote the date on the calendar in biro. It’s in the kitchen. You’ve both learned to read the month without looking at it.`,
              );
            },
          ],
          no: [
            "Say no, and mean no",
            () => {
              if (wins(s, "ultimatum", 35 + m.strain / 2)) {
                part(
                  s,
                  `“Thank you for telling me,” said ${n}, who meant it. ${n} was packed by the weekend. ${n} left the good knife, because it had been a present.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -20, hope: -15, deed: "refused", name: n },
                  `You said no and it was true and it cost you ${n}. You’ve turned it over since. It’s still true.`,
                );
              } else {
                sync(s);
                them(s).done = true;
                so(
                  s,
                  { trust: 6, close: -6, strain: 10, cheer: -4 },
                  `${n} went for a drive and came back. “All right,” said ${n}. “I’d rather know.” There’s a drawer that ${n} doesn’t open in front of you now.`,
                );
              }
            },
          ],
        },
      };
    },
  },
  deadline: {
    forced: true,
    when: (s) =>
      paired(s) &&
      !content(s, them(s)) &&
      !(them(s).want === "wed" && engaged(s)),
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      return {
        title: "The date on the calendar",
        text: `It’s the day in biro. ${n} has made dinner and hasn’t mentioned it. The calendar has a photo of a lighthouse. You both seem to be having dinner with the lighthouse.`,
        answers: {
          yes: yes(s),
          no: [
            "Say you still can’t",
            () => {
              part(
                s,
                `“I know,” said ${n}. “I knew in March. I wanted my whole year.” ${n} washed both plates. The coat was already by the door.`,
                "leftyou",
              );
              so(
                s,
                { cheer: -22, hope: -16, deed: "refused", name: n },
                "You left the calendar up until the following spring. It’s still the lighthouse.",
              );
            },
          ],
        },
      };
    },
  },
  proposal: {
    each: true,
    odds: 0.65,
    yearly: 0.25,
    style: ["runaway", "true", "digger"],
    when: (s) =>
      establishedCouple(s) &&
      !married(s) &&
      !engaged(s) &&
      together(s) >= (them(s).nature === "grip" ? 1 : 2) &&
      s.people.peer.closeness >= 40,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const grip = m.nature === "grip";
      return {
        title: grip ? "Everybody’s clapping" : `${n} has something to ask`,
        text: fill(proposals[m.nature], n),
        answers: {
          yes: [
            "Say yes",
            () => {
              engage(s);
              so(
                s,
                {
                  cheer: grip ? 2 : 14,
                  close: 10,
                  strain: grip ? 0 : -12,
                  hope: 6,
                  deed: "asked",
                  name: n,
                },
                grip
                  ? `You said yes. It would’ve been hard to say anything else with everyone looking. ${n} let go of your wrist to shake hands.`
                  : `You said yes. ${n} said, “Really?” You said yes again. It’s the only thing you said for about an hour. You can plan the wedding in People, or let ${n} do it.`,
              );
            },
          ],
          wait: [
            "Say “not yet”",
            () =>
              so(
                s,
                { close: grip ? 0 : -4, strain: grip ? 10 : 6 },
                grip
                  ? `${n} kept smiling until the car. Nothing was said on the way home, and it was said very loudly.`
                  : `“Not yet isn’t no,” said ${n}. You agreed that it wasn’t. ${n} put the ring in the butter dish, where you’d see it.`,
              ),
          ],
          no: [
            "Say no",
            () => {
              if (grip || wins(s, "proposal", 55)) {
                part(
                  s,
                  grip
                    ? `You said no. You said it in front of everybody, which turned out to be the safest place to say it. ${parentOf(s) ? s.people[parentOf(s)!].name : s.people.friend.name} drove you home and stayed the night.`
                    : `“Right,” said ${n}. “Right. Good. Well.” ${n} saw you to your door and shook your hand. You’ve both been out of the country for the other’s birthday ever since.`,
                  grip ? "safe" : "leftyou",
                );
                so(
                  s,
                  {
                    cheer: grip ? 6 : -14,
                    talk: 6,
                    deed: grip ? "got out" : "passed",
                    name: n,
                  },
                  grip
                    ? `The texts went on for four months. You kept them all, unread, in a folder, because somebody sensible told you to.`
                    : `You did the right thing. You’ve checked. You check it most weeks.`,
                );
              } else
                so(
                  s,
                  { close: -10, strain: 12, cheer: -5 },
                  `${n} took it well, which was dreadful. You’re still together. You’re both extremely careful about jewellers’ windows.`,
                );
            },
          ],
        },
      };
    },
  },
  oops: {
    forced: true,
    when: (s) => paired(s) && !engaged(s) && !married(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const { aunt } = cast(s);
      const kind = Math.floor(chance(s, "oops") * 3);
      return {
        title: ["It’s in the pudding", "The wrong balcony", "They were asleep"][
          kind
        ],
        text: [
          `You had the ring put in the pudding. ${n} doesn’t like pudding. ${n} has just given it to a child at the next table, who eats like a bin. The child has stopped chewing and looks thoughtful.`,
          `You learned the song. You hired the light. You’ve been singing up at a balcony for three minutes, and the person crying on it isn’t ${n}. ${n} is on the next balcony along, with ${aunt}, holding a watering can.`,
          `You said the whole speech with your eyes shut, because of nerves. When you opened them, ${n} was asleep. ${n} has been asleep since “from the first day”. A nurse on the next beach towel is dabbing her eyes and nodding at you to go on.`,
        ][kind],
        answers: {
          on: [
            "Carry on regardless",
            () => {
              if (wins(s, "oops:on", 60 + natures[them(s).nature].yes)) {
                engage(s);
                so(
                  s,
                  {
                    cheer: 14,
                    close: 12,
                    talk: 4,
                    deed: "oops:yes",
                    name: n,
                  },
                  [
                    `${n} said yes in an ambulance, with one hand on the ring’s new owner. They got it back on the Tuesday. ${n} wears it. ${n} has asked you never to describe Tuesday.`,
                    `You turned fifteen degrees and started again from the top. ${n} said yes before the chorus. The other balcony has written to you. They’re very happy for you both.`,
                    `You said it all again, louder. ${n} said, “Is this about the bins?” and then, sitting up, “Yes. Oh! Yes.” The nurse took the photograph.`,
                  ][kind],
                );
              } else
                so(
                  s,
                  {
                    cheer: -14,
                    close: -5,
                    talk: 6,
                    deed: "oops:no",
                    name: n,
                  },
                  `“Can we not do this here?” said ${n}. It’s what people say when they mean something else. You’ve still got the ring. ${["The restaurant", "The whole street", "The nurse"][kind]} was very nice about it.`,
                );
            },
          ],
          stop: [
            "Pretend it was about something else",
            () =>
              so(
                s,
                { cheer: -3, close: 2, trust: 4 },
                `You said it was a rehearsal for a play. You then had to be in a play. ${n} came on the opening night with flowers and said, “You were better last time.” So ${n} knows.`,
              ),
          ],
        },
      };
    },
  },
  prenup: {
    soon: true,
    each: true,
    odds: 0.7,
    yearly: 0.5,
    style: ["digger"],
    when: (s) =>
      engaged(s) &&
      them(s).nature !== "grip" &&
      (wealth(them(s)) >= 3 || s.cash >= 120000),
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const theirs = wealth(m) >= 3;
      return {
        title: "Nobody’s suggesting anything",
        text: theirs
          ? `${n}’s family has a lawyer, and the lawyer has a very quiet pen. “Nobody’s suggesting anything,” the lawyer says. It’s eleven pages. On page nine, if you ever leave, you get a car. It says which car.`
          : `Your accountant has sent a draft. If it ends, what’s yours stays yours. ${n} is reading it at the counter with a pencil behind one ear. “You’ve got a clause about the kettle,” says ${n}.`,
        answers: {
          sign: [
            theirs ? "Sign it" : `Ask ${n} to sign it`,
            () => {
              sync(s);
              them(s).prenup = true;
              so(
                s,
                theirs
                  ? { trust: 12, strain: -6 }
                  : { trust: -10, strain: 8, close: -4 },
                theirs
                  ? `You signed all eleven pages. ${n} cried in the lift. Everyone before you had asked for a better car.`
                  : `${n} signed. ${n} crossed out the kettle and initialled it. You bought a new kettle, and ${n} has never once used it.`,
              );
            },
          ],
          tear: [
            "Tear it up",
            () =>
              so(
                s,
                {
                  cheer: 6,
                  close: theirs ? 4 : 10,
                  trust: theirs ? -6 : 12,
                  strain: theirs ? 6 : -10,
                },
                theirs
                  ? `You tore it up. ${n} laughed. The lawyer didn’t, and has put you in a different sort of folder. There’s nothing now between you and the carpets, or the car parks, or whatever it is.`
                  : `You tore it up over the sink. ${n} said it was the most romantic thing anybody had ever done with an accountant.`,
              ),
          ],
          leave: [
            theirs ? "Ask for a better car" : null,
            () => {
              begin(s).tally.gifts += 6000;
              so(
                s,
                { trust: -15, strain: 12, cash: 6000, talk: 6 },
                `You got a better car, and sold it for $6,000 more than the first one was worth. ${n} watched you do the sum. ${n} watched you do it quite fast.`,
              );
            },
          ],
        },
      };
    },
  },
  eve: {
    soon: true,
    each: true,
    odds: 1,
    yearly: 0.6,
    style: ["runaway"],
    when: (s) => engaged(s) && them(s).nature !== "grip",
    scene: (s) => {
      const n = s.people.peer.name;
      const { pal } = cast(s);
      const runs = begin(s).tally.altars;
      const nth = runs % 3;
      return {
        title: runs
          ? `Your ${runs === 1 ? "second" : runs === 2 ? "third" : "next"} aisle`
          : "Ten minutes, everybody",
        text: `The flowers have come and they’re the wrong ones and they’re better. You’re in a small room with a mirror, ${pal} and a window. ${
          runs
            ? [
                `${pal} has had the window nailed shut. “You can still use the door,” says ${pal}. “I wouldn’t stop you. I’d just like you to use a door.”`,
                `${pal} is standing in front of the window. “Just in case,” says ${pal}.`,
                `${pal} has opened the window already, and put a chair under it, and isn’t looking at you.`,
              ][nth]
            : `${pal} is trying to get a hair off your shoulder and has started crying on it.`
        } Through the wall, a hundred people are doing the sound a hundred people make.`,
        answers: {
          quiet: ["Go out there", () => altar(s)],
          hall: [
            canBookHall(s) && s.cash >= hall * 3
              ? `Go out there, with the big band · ${money(hall)}`
              : null,
            () => altar(s, "vows:hall"),
          ],
          window: [
            "Climb out of the window · it’s over if you do",
            () => {
              const l = begin(s);
              l.tally.altars++;
              part(
                s,
                runs
                  ? [
                      `You used the door this time. You walked down the middle, past everybody, nodding, and out of the other end. ${n} said, “Oh, there it is.” Some people thought it was the ceremony, and clapped.`,
                      `${pal} stood in front of the window for as long as anyone could have. You landed in the same sort of hedge as last time. ${n} had asked people to watch the doors. Nobody ever says windows.`,
                      `You went down a drainpipe with a carnation in your teeth. ${n} was at the bottom, having a last cigarette. You looked at each other for a bit. “Bus is at ten past,” said ${n}.`,
                    ][nth]
                  : `You went out of the window in your good shoes. A gardener looked at you, looked at the building and pointed to the bus stop. ${n} was told by a cousin.`,
                "ran",
              );
              so(
                s,
                {
                  cheer: l.way === "runaway" ? 10 : -12,
                  talk: 18,
                  hope: -6,
                  deed: "ran",
                  name: n,
                  due: "gifts",
                },
                runs
                  ? [
                      "The caterer has your name on a list. It’s a short list. It’s underlined.",
                      "The band kept the deposit. So did the last band.",
                      "You ate a sandwich at the station in your wedding clothes. A child asked who’d won.",
                    ][nth]
                  : "You got as far as the end of the bus line. You sat there in your wedding clothes and the driver let you ride back for nothing.",
              );
            },
          ],
          doubt: [
            `Send for ${n}, and say you’re not sure`,
            () => {
              if (wins(s, "doubt", 50 + s.people.peer.trust / 4)) {
                callOff(s);
                so(
                  s,
                  {
                    cheer: 4,
                    trust: 12,
                    close: 4,
                    strain: -8,
                    deed: "called it off",
                    name: n,
                  },
                  `${n} sat down on the floor in all that good cloth. “I’m not either,” said ${n}. You went out together and told everyone it was just a party. It was a very good party. You’re still a couple. You’re not engaged.`,
                );
              } else {
                part(
                  s,
                  `${n} listened to all of it. “I was sure,” said ${n}. “I wanted you to know that somebody was.” ${n} went out and thanked everyone for coming.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -20, hope: -12, deed: "doubted", name: n },
                  `${pal} drove you home the long way, with the flowers.`,
                );
              }
            },
          ],
        },
      };
    },
  },
  jilted: {
    forced: true,
    scene: (s) => {
      const name = did(s, "jilted")?.name ?? "They";
      const { pal, aunt } = cast(s);
      return {
        title: "Eighty portions of chicken",
        text: `${name} isn’t coming. It’s twenty past three. ${name}’s cousin has read you a note that said “sorry” and some other things. The caterer wants to know, and hates to ask, about the chicken. A hundred people are facing the front and trying not to have faces.`,
        answers: {
          feast: [
            "Tell everyone to sit down and eat",
            () =>
              so(
                s,
                { cheer: 10, hope: 8, talk: 4, deed: "feast", name },
                `You had the first dance with ${aunt}, the second with the caterer and the rest by yourself. People still talk about it as the best wedding they’ve been to. They stop when you come in, and you tell them they needn’t.`,
              ),
          ],
          moon: [
            "Go on the honeymoon alone",
            () =>
              so(
                s,
                { cheer: 14, hope: 5, shape: 3, deed: "honeymoon for one" },
                `There were two of everything. You had both breakfasts. On the fourth day you were made to do the couples’ canoe with a retired judge, and you’ve been friends ever since.`,
              ),
          ],
          door: [
            `Go round to ${name}’s in what you’re wearing`,
            () =>
              so(
                s,
                { cheer: -14, hope: -8, talk: 8 },
                `You rang the bell for twenty minutes in all that cloth. A curtain moved. ${pal} came and got you, and you ate cold chicken in the car. It was very good chicken.`,
              ),
          ],
        },
      };
    },
  },
  gifts: {
    forced: true,
    scene: (s) => {
      const name = did(s, "ran")?.name ?? "they";
      return {
        title: "Eleven toasters",
        text: `The presents came to your address. There are eleven toasters, a canoe and an envelope from ${name}’s grandmother with $1,800 in it, and “for the start of things” on the front. By law they go back. By habit, people wait for you to say something.`,
        answers: {
          back: [
            "Take every one back yourself",
            () =>
              so(
                s,
                { cheer: 2, talk: -12, tire: 20, hope: 4 },
                `You did it in person, in the rain, with a canoe. The grandmother opened the envelope and gave you twenty dollars back. “For the bus,” she said. “I nearly got on it myself, in ’58.”`,
              ),
          ],
          keep: [
            "Keep the lot · $1,800 and a canoe",
            () => {
              begin(s).tally.gifts += 1800;
              so(
                s,
                { cash: 1800, cheer: 5, talk: 12, deed: "kept the toasters" },
                "You kept them. You’ve got a toaster in every room and one in the car. Nobody you know will lend you anything.",
              );
            },
          ],
        },
      };
    },
  },
  sofas: {
    each: true,
    odds: 0.6,
    yearly: 0.4,
    when: (s) => living(s) && together(s) <= 8 && them(s).nature !== "grip",
    scene: (s) => {
      const n = s.people.peer.name;
      const loner = them(s).nature === "loner";
      return {
        title: loner ? "A door that shuts" : "Two sofas, one wall",
        text: loner
          ? `${n} loves living with you and has started sitting in the car. You found out from a neighbour. It’s an hour, most evenings, in the drive, with the light on. “It’s not you,” says ${n}. “It’s everybody. You’re just the one who’s here.”`
          : `There are two sofas and one wall that takes a sofa. Yours has the good springs. ${n}’s belonged to a grandmother and has a smell that ${n} calls lavender. You’ve been eating dinner between them for a month, like people in a ferry lounge.`,
        answers: {
          theirs: [
            loner ? `Give ${n} the small room, with a lock` : "Keep theirs",
            () => {
              so(
                s,
                { close: 7, trust: 6, strain: -10 },
                loner
                  ? `You painted the small room and put a lock on the inside. ${n} uses it for an hour a day, and the rest of the day is all yours. The neighbour has the drive back.`
                  : `You kept the grandmother’s. It isn’t lavender. Yours went on the kerb and somebody took it before you’d got back up the stairs.`,
              );
            },
          ],
          yours: [
            loner ? "Say that’s what being married is" : "Keep yours",
            () =>
              so(
                s,
                { close: -4, strain: 9, cheer: 1 },
                loner
                  ? `You said it lightly. ${n} has moved the hour to the supermarket car park, where you won’t be told.`
                  : `You’ve got your springs. ${n}’s sofa went to a cousin. ${n} visits it.`,
              ),
          ],
          both: [
            loner ? "Get in the car and sit there too" : "Keep both, somehow",
            () =>
              so(
                s,
                { cheer: 6, close: 5, strain: -4 },
                loner
                  ? `You got in the back and didn’t speak. After forty minutes ${n} passed you a mint. It’s quite nice in there. You’ve got your own side.`
                  : `They face each other now, an arm’s length apart. You have to climb. When you argue it’s like parliament, and when you don’t you put your feet up on each other.`,
              ),
          ],
        },
      };
    },
  },
  polar: {
    odds: 0.4,
    yearly: 0.16,
    style: ["romantic", "true"],
    when: (s) =>
      paired(s) &&
      together(s) >= 1 &&
      together(s) <= 12 &&
      s.age < 58 &&
      them(s).nature !== "grip" &&
      !s.memories.some((k) => k.startsWith("peer:offer")),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Fourteen months of night, roughly",
        text: `${n} has been offered a place on an ice station. They need somebody who can cook for twenty and not go mad. It’s fourteen months. The post is a plane in November. “I’d be back,” says ${n}. ${n} has already looked up what you’re allowed to take.`,
        answers: {
          wait: [
            "Say go, and say you’ll wait",
            () => {
              due(s, "airport");
              sync(s);
              const m = them(s);
              if (m.gave.length < 8 && !m.gave.includes("thursdays"))
                m.gave.push("thursdays");
              so(
                s,
                { cheer: -8, trust: 12, close: 4, strain: -4, deed: "waiting" },
                `${n} went. You get four minutes on a satellite phone on Sundays, with a gap in it. You’ve both learned to say one thing and then wait to find out how it went.`,
              );
            },
          ],
          loose: [
            "Say go, and that you’ll both see who you see",
            () => {
              due(s, "airport");
              so(
                s,
                { cheer: 2, close: -4, strain: 6, deed: "loose year" },
                `You shook hands on it, laughing. You went on two dates and talked about ice on both of them.`,
              );
            },
          ],
          stay: [
            "Ask them not to",
            () => {
              sync(s);
              const m = them(s);
              if (m.got.length < 8 && !m.got.includes("job")) m.got.push("job");
              so(
                s,
                { close: 3, strain: 12 },
                `${n} stayed. ${n} said it was the food, in the end, all that powdered egg. There’s a map of the ice inside the wardrobe door, where you weren’t meant to find it.`,
              );
            },
          ],
        },
      };
    },
  },
  airport: {
    forced: true,
    when: paired,
    scene: (s) => {
      const n = s.people.peer.name;
      const odd = chance(s, "thaw") < 0.45;
      return {
        title: "Arrivals",
        text: odd
          ? `${n} came through the doors with a beard, or the feeling of one, and stood blinking at the colours. ${n} keeps stopping to look at trees. ${n} hasn’t got anything to say about it. For months, the only person ${n} talked to was ${n}.`
          : `${n} came through the doors at a run and knocked over a family from Perth. You’ve got fourteen months of things to say, and neither of you can remember one.`,
        answers: {
          slow: [
            "Take the slow road home",
            () =>
              so(
                s,
                {
                  cheer: 12,
                  close: odd ? 8 : 16,
                  strain: odd ? -6 : -18,
                  deed: "waited out",
                  name: n,
                },
                odd
                  ? `You drove past four hundred trees. At the last one ${n} said, “There was a day I forgot your voice, and I went out in it to try and remember.” You turned the engine off.`
                  : `It took five hours and should’ve taken two. You both talked the whole way, at once. There’s no gap in it now.`,
              ),
          ],
          ask: [
            "Ask if there was anybody",
            () => {
              const yes = chance(s, "ice") < 0.4;
              so(
                s,
                yes
                  ? { cheer: -10, trust: 4, strain: 12 }
                  : { cheer: 3, trust: 6, strain: -4 },
                yes
                  ? `“For a bit,” said ${n}. “In July. It was very dark.” You were in the short-stay car park. You paid for another hour.`
                  : `“There were nineteen people and a dentist,” said ${n}. “So, no.” Then, after a while, “The dentist asked.”`,
              );
            },
          ],
          end: [
            "Say you got used to the quiet",
            () => {
              part(
                s,
                `You told ${n} in the car park. “I thought so,” said ${n}. “You’d stopped saying ‘over’.” ${n} is living somewhere with a lot of trees.`,
                "left",
              );
              so(
                s,
                { cheer: -6, hope: -4 },
                "You drove home with the window down. It was a very ordinary road.",
              );
            },
          ],
        },
      };
    },
  },
  flame: {
    each: true,
    odds: 0.4,
    yearly: 0.12,
    when: (s) =>
      paired(s) && together(s) >= 2 && them(s).nature !== "grip" && s.age < 70,
    scene: (s) => {
      const n = s.people.peer.name;
      const risk = percent(
        12 + them(s).strain / 2 + (them(s).nature === "charmer" ? 15 : 0),
      );
      return {
        title: `Before you, there was Dashiell`,
        text: `Dashiell is in town for a week, has kind eyes and restores harps. Dashiell and ${n} were going to run away together once. Dashiell has brought you a very thoughtful present. ${n} has changed shirts twice. “It was a hundred years ago,” says ${n}, to the mirror.`,
        answers: {
          trust: [
            `Tell ${n} to go to dinner, and mean it · ${risk}% risk`,
            () => {
              if (wins(s, "flame", risk)) {
                part(
                  s,
                  `${n} rang from the station. “I didn’t plan it,” said ${n}. There was a harp in the background. You said you knew. You did know. You’d ironed the shirt.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -26, hope: -18, deed: "harp", name: n },
                  "You can’t go near an orchestra. It’s surprising how often people suggest one.",
                );
              } else
                so(
                  s,
                  { cheer: 8, close: 12, trust: 14, strain: -14 },
                  `${n} was home by ten. “So much about harps,” said ${n}, getting into bed with cold feet on purpose. “Hours. I kept thinking of things to tell you.”`,
                );
            },
          ],
          invite: [
            "Have Dashiell to dinner, with you",
            () =>
              so(
                s,
                { cheer: 6, close: 4, strain: -5, tire: 10 },
                `You liked Dashiell. That was the worst of it. You all did the washing-up. ${n} watched the two of you laughing about grouting and said, “Well, this is awful.”`,
              ),
          ],
          forbid: [
            "Say you’d rather they didn’t",
            () =>
              so(
                s,
                { close: -5, trust: -8, strain: 12 },
                `${n} didn’t go. ${n} told you so three times, with the date. Dashiell left the present anyway. It’s a lovely lamp. You can’t look at anything by it.`,
              ),
          ],
        },
      };
    },
  },
  envy: {
    odds: 0.55,
    yearly: 0.14,
    when: (s) => paired(s) && together(s) >= 3,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Marcus and Philippa",
        text: `Marcus and Philippa finish each other’s sentences and run marathons in one pair of matching socks each. They’ve never had a cross word. They told you so at dinner, holding hands, while passing the salad. In the car, ${n} says, “Do you think they’re all right?” in a voice you don’t like.`,
        answers: {
          race: [
            "Try to be more like them",
            () => {
              due(s, "envied");
              so(
                s,
                { shape: 4, close: -3, strain: 5, cheer: -2 },
                `You bought the socks. You and ${n} ran for a week and argued for the length of it. You finished one of ${n}’s sentences. It wasn’t how it was going to end.`,
              );
            },
          ],
          crack: [
            "Do an impression of them at the lights",
            () => {
              due(s, "envied");
              so(
                s,
                { cheer: 9, close: 9, strain: -7 },
                `You did Marcus. ${n} did Philippa. The lights changed twice. A bus hooted, and you both held hands and forgave it.`,
              );
            },
          ],
        },
      };
    },
  },
  envied: {
    forced: true,
    when: paired,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "The matching socks",
        text: `Philippa is on your doorstep with one bag. It was the accountant. It had been the accountant for six years. “We used to drive home from yours and not speak,” Philippa says. “Marcus always said, ‘Why can’t we be like them?’” You look at ${n}. ${n} has toothpaste on one ear.`,
        answers: {
          sofa: [
            "Give Philippa the sofa and hold your tongue",
            () =>
              so(
                s,
                { cheer: 5, close: 10, strain: -10, deed: "envied" },
                `Philippa stayed three weeks and watched the two of you argue about a pan. “God,” said Philippa, “look at you.” You looked. ${n} was looking too.`,
              ),
          ],
          both: [
            "Tell Philippa about the impressions",
            () =>
              so(
                s,
                { cheer: 7, close: 5, talk: 3, deed: "envied" },
                `Philippa asked to see them. ${n} did Philippa for Philippa. There was a terrible pause and then she laughed so hard she had to go outside.`,
              ),
          ],
        },
      };
    },
  },
};

// Walking in doesn’t mean they will.
export function altar(s: Life, id?: "vows:hall") {
  sync(s);
  const m = them(s);
  const n = m.name;
  const cold =
    4 +
    Math.max(0, m.strain - 25) / 3 +
    (m.nature === "charmer" ? 10 : m.nature === "loner" ? 6 : 0);
  if (wins(s, "feet:" + m.id, cold)) {
    deed(s, "jilted", n);
    part(
      s,
      `You walked in to the music. There was a gap at the front where ${n} should have been. The organist went round again.`,
      "jilted",
    );
    const bill = Math.min(Math.max(0, s.cash), 1200);
    so(
      s,
      { cheer: -28, hope: -22, cash: -bill },
      `The room, the band and the chicken came to ${money(bill)}, and none of it could be sent back.`,
    );
    due(s, "jilted");
    return;
  }
  wed(s, id);
  const awful = did(s, "awful")?.name === n;
  so(
    s,
    {
      cheer: 18,
      close: 14,
      strain: -18,
      hope: 10,
      deed: "wed",
      name: n,
    },
    awful
      ? `You married ${n}. There was a candle on every table and a bucket under each one. You called ${n} by the right name. In the speech ${n} read out the whole of a burned menu, and there wasn’t a dry eye or a dry sleeve.`
      : did(s, "pact")?.name === n
        ? `You married ${n}. Your vows were on a napkin. It’s framed in the hall, and people ask what it says, and it says “deal”.`
        : `You married ${n}. ${n} got the words wrong and promised to “love, horror and keep” you. ${n} has done all three.`,
  );
}
