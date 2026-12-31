import { a, atFamily, bet, type Story } from "./events";
import { familyParents } from "../relationships/shared";

// Where you live, and who’s in there with you.
export const digStories: Record<string, Story> = {
  fire: {
    digs: ["halls"],
    odds: 0.8,
    scene: ({ h, g, r }) => ({
      title: "Ten past four in the car park",
      text: `The alarm’s gone off again and all of halls is in the car park in its nightwear. ${h} has saved a toaster. ${r} has come out of ${g}’s door, wearing ${g}’s coat. All three of you have seen each other. It was you who’d left the sausages on.`,
      answers: {
        own: a(
          "Put your hand up about the sausages",
          { name: 9, trouble: 6, mate: 5, deed: "sausages" },
          "You put your hand up. Two hundred people said “ohhh”, quite quietly, all together. They call you Sausages now. The fire officer was nice about it, and asked if you’d heard of timers.",
        ),
        quiet: a(
          "Say nothing, and look at the coat",
          { other: -8, rival: -6, trouble: 2 },
          `You looked at the coat. ${r} looked at the coat. By breakfast it was known that ${r} had been cooking sausages in ${g}’s room, which is worse than either thing.`,
        ),
        blame: bet(
          `Say it was ${h}`,
          55,
          {},
          [
            { mate: -28, name: 3, deed: "sausages blamed" },
            `${h} was fined $200 and was too surprised to argue. ${h} was still holding the toaster, which didn’t help.`,
          ],
          [
            { mate: -35, name: -9, trouble: 14, cash: -200 },
            `${h} doesn’t eat meat. Everybody knew that but you. You were fined $200, and somebody’s left a single sausage outside your door every Monday since.`,
          ],
        ),
      },
    }),
  },
  egg: {
    digs: ["house"],
    odds: 0.8,
    scene: ({ h, g, ways }) => ({
      title: "The last egg",
      text: `You ate an egg. It had “NOT YOURS” written on it, and you’d taken that as a general remark. ${h}, who ${ways.h}, has called a house meeting. There’s an agenda. The egg is items one to nine. ${g} is taking minutes.`,
      answers: {
        sorry: a(
          "Buy a dozen and hand them over",
          { cost: 10, mate: 10, deed: "egg", who: h },
          `You bought twelve. ${h} counted them, twice, in front of you. Item ten was “any other business” and it was also the egg.`,
        ),
        deny: a(
          "Ask who can really be said to own an egg",
          { mate: -16, name: 5, skill: 2, deed: "egg", who: h },
          `You spoke for eleven minutes. ${g} got all of it down. ${h} has bought a small fridge with a padlock, and keeps it in bed.`,
        ),
        war: a(
          "Write “MINE” on everything in the house",
          { mate: -8, other: 8, cheer: 6, deed: "egg", who: h },
          `You did the kettle, the stairs and the landlord. ${g} woke up with it on one foot. It took ${h} four days to laugh, and then it couldn’t be stopped.`,
        ),
      },
    }),
  },
  ceiling: {
    digs: ["house"],
    odds: 0.8,
    scene: ({ h, g }) => ({
      title: "The ceiling",
      text: `The kitchen ceiling is on the kitchen floor. You can see up into the bathroom, where ${g} is in the bath, looking down. You rang Mr Hobday, who owns the house. He says he’s been meaning to go open-plan. He’d like the rent on Friday.`,
      answers: {
        live: a(
          "Put a sheet up and pay him",
          { cheer: -7, shape: -4, other: 4 },
          `The sheet lasted until ${h}’s birthday. There’s a mushroom by the cooker now. Nobody’s sure of its rights.`,
        ),
        hold: bet(
          "Stop paying until he mends it",
          52,
          {},
          [
            {
              cash: 500,
              name: 7,
              mate: 6,
              other: 6,
              deed: "ceiling",
            },
            `You kept back $500 and sent him a photograph every morning. In week six he came with a man, a board and four screws. You’re told it’s the first repair he’s ever done, and that he’s asked for the photographs.`,
          ],
          [
            { cash: -400, cheer: -8, trouble: 4 },
            "He sent two brothers round, who were polite, and very wide. You paid it all, and $400 for the brothers’ time. They took the sheet.",
          ],
        ),
        fix: bet(
          "Mend it yourselves, from a library book",
          40,
          { tire: 15 },
          [
            { skill: 5, mate: 8, other: 8, cheer: 6 },
            `It’s up. It isn’t flat. If you put a ball down in the bathroom it finds ${h}.`,
          ],
          [
            { shape: -8, other: -6, cheer: -4 },
            `It came down again at breakfast, with the bath. ${g} was in it. ${g} stepped out into the kitchen and made toast.`,
          ],
        ),
      },
    }),
  },
  cupboard: {
    digs: ["house"],
    odds: 0.7,
    scene: ({ h }) => ({
      title: "The airing cupboard",
      text: `There’s a man living in the airing cupboard. He’s called Norbert. He’s been there since February. He thought you knew. He’s been putting money in the biscuit tin, and it’s him who’s been buying the milk.`,
      answers: {
        keep: a(
          "Let him stay",
          {
            cash: 300,
            mate: 5,
            cheer: 5,
            deed: "norbert",
            due: ["norbert", 24],
          },
          `Norbert stayed until June. He was the best housemate you had. ${h} cried when he went. He’d ironed the towels.`,
        ),
        out: a(
          "Ask him to go",
          { cheer: -6 },
          "He folded his blanket and thanked you for having him. The milk ran out on the Thursday. The boiler ran out on the Friday. It turns out he’d been doing something to the boiler.",
        ),
        rent: a(
          "Charge him properly",
          { cash: 800, name: -4, trouble: 3 },
          "You drew up a lease for a shelf. He read every word and asked for a second hook. You made $800 out of a cupboard. There’s a landlord in you, and now you’ve met him.",
        ),
      },
    }),
  },
  dark: {
    digs: ["halls", "house"],
    odds: 0.75,
    scene: ({ h, g }) => ({
      title: "The plates outside the door",
      text: `${h} hasn’t come out for nine days. There’s a light under the door at all hours. The plates outside it were stacked, at first. ${g} says it’s exams. ${g} says it a bit too quickly.`,
      answers: {
        sit: a(
          "Sit on the floor outside and talk through the door",
          {
            tire: 15,
            mark: -4,
            mate: 30,
            deed: "sat outside",
            who: h,
            due: ["door", 26],
          },
          `You read the back of a cereal packet out loud through a door. You did that for three nights. On the fourth night the door opened about an inch. ${h} said, “Do the bit about riboflavin again.” You rang the doctor together in the morning.`,
        ),
        home: bet(
          "Ring their parents",
          65,
          {},
          [
            { mate: 8, deed: "rang home", who: h, due: ["door", 26] },
            `They drove through the night in their slippers. ${h} wouldn’t look at you, getting into the car. A postcard came in August with nothing on it but your address, and a full stop.`,
          ],
          [
            { mate: -30, cheer: -10, deed: "rang home", who: h },
            `The father came. It turned out that the father was what it was about. ${h} was gone by lunchtime, and you’ve still got the key.`,
          ],
        ),
        leave: a(
          "Agree that it’s probably exams",
          { mark: 3, cheer: -9, mate: -20, deed: "left it", who: h },
          `It wasn’t exams. A cleaner found out, a week later, by knocking. ${h} is all right. ${h} was in hospital for a month, and is all right. You’d walked past that door about sixty times.`,
        ),
      },
    }),
  },
  gas: {
    digs: ["house"],
    odds: 0.75,
    scene: ({ g, h }) => ({
      title: "The gas",
      text: `The gas has been cut off. You’ve each been giving ${g} the money since September. ${g} hasn’t been giving it to anybody. ${g} has bought a horse. It’s a share of a horse, ${g} says. It’s the back half.`,
      answers: {
        pay: a(
          "Pay it yourself, and say nothing",
          {
            cost: 600,
            other: 6,
            cheer: -6,
            deed: "gas",
            who: g,
          },
          `You paid. ${g} said you’d get it back when the horse came in. You’ve seen the horse. It was eating a fence.`,
        ),
        show: a(
          "Tell the house",
          { other: -30, mate: 8, deed: "gas told", who: g },
          `${h} threw a cold saucepan, and it had been cold since Tuesday. ${g} moved out at the weekend, with the good lamp. You all wore coats until April.`,
        ),
        horse: bet(
          "Take the horse",
          25,
          {},
          [
            { cash: 1800, other: -4, cheer: 8, deed: "horse won", who: g },
            "It won. It won at Dubbo, by a neck, at thirty to one, and nobody has been able to explain it, least of all the horse. You paid the gas in cash.",
          ],
          [
            { cash: -300, cheer: 2, other: 5 },
            "It came fifth out of four. You still don’t know how. You owe $300 for hay.",
          ],
        ),
      },
    }),
  },
  rat: {
    digs: ["halls", "house"],
    odds: 0.7,
    scene: ({ h, g }) => ({
      title: "The vice-chancellor",
      text: `There’s a rat. ${h} has named it after the vice-chancellor, who’s also seldom seen and also very well fed. ${g} has made it a gown. This morning it was on the table when the actual vice-chancellor came round with a photographer.`,
      answers: {
        introduce: a(
          "Introduce them",
          { name: 12, trouble: 9, cheer: 7, mate: 5, deed: "rat" },
          "They looked at each other for some time. It’s a wonderful photograph. It was on the front page, and the caption had them the wrong way round.",
        ),
        hide: a(
          "Put a bowl over it",
          { tutor: 4, trouble: -4 },
          "You put a bowl over it. The bowl moved slowly along the table for the whole visit. The vice-chancellor talked about investment, and followed it with both eyes.",
        ),
        complain: a(
          "Show her the droppings and ask about the rent",
          { cash: 250, name: 4, trouble: 4 },
          "You got $250 back, each, and a leaflet called “Living With Nature”. The rat got a man in overalls. There was a small service.",
        ),
      },
    }),
  },
  home: {
    digs: ["home"],
    odds: 0.8,
    ages: [18, 26],
    when: ({ s }) =>
      atFamily(s) && familyParents(s).some((p) => s.age < s.people[p].lostAt),
    scene: ({ s, r }) => {
      const p =
        s.people[
          familyParents(s).find((x) => s.age < s.people[x].lostAt) ?? "mum"
        ];
      return {
        title: "A packed lunch",
        text: `You still live at home. ${p.name} makes you a packed lunch, and today it had a note in it. It said “Be brilliant. Your blue pants are dry.” You found out what it said when ${r} read it to the whole of the front row.`,
        answers: {
          frame: a(
            "Ask for it back, and read it out again, louder",
            { name: 8, cheer: 5, rival: -3 },
            `You read it like a poem. Somebody clapped. ${p.name} has been told, and is thinking of doing a longer one.`,
          ),
          stop: a(
            "Ask them to stop making the lunch",
            {
              cheer: -7,
              do: () => {
                p.closeness = Math.max(0, p.closeness - 8);
              },
            },
            `${p.name} said of course, and that they should have thought. The next morning there was a sandwich on the side with no name on it. Nobody mentioned it.`,
          ),
          eat: a(
            "Eat the sandwich and look at the board",
            {
              mark: 4,
              do: () => {
                p.closeness = Math.min(100, p.closeness + 4);
              },
            },
            "You ate the sandwich. It was egg. You got more done in that hour than you had all week, out of rage.",
          ),
        },
      };
    },
  },
  wall: {
    digs: ["halls", "house"],
    odds: 0.8,
    when: ({ s }) => s.nsfw,
    scene: ({ h, g }) => ({
      title: "A thin wall",
      text: `The wall between you and ${h} is a sort of cardboard. ${h} has met someone. You’ve been told about it nightly, at some length, with the headboard doing the vowels. You’ve an exam at nine. They’ve just started on “Greensleeves”.`,
      answers: {
        clap: a(
          "Applaud at the end",
          { hush: true, mate: 6, name: 4, cheer: 5, mark: -3 },
          `You clapped. There was a silence, and then a small voice said, “Thank you.” ${g} joined in, from the other side.`,
        ),
        bang: a(
          "Bang on the wall",
          { hush: true, mate: -6, mark: -2 },
          "You banged on the wall. They took it as a rhythm.",
        ),
        out: a(
          "Sleep in the library",
          { mark: 4, tire: 10 },
          "You slept under Economics, R to T. Seven other people were already there. They’ve got a rota, and a kettle.",
        ),
      },
    }),
  },
};
