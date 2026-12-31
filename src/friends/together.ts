import type { Life } from "../life";
import { children } from "../relationships/parenting";
import { money } from "../relationships/shared";
import { a, bet, type Scene, type Story } from "./events";
import {
  ageOf,
  begin,
  bond,
  chance,
  circle,
  dead,
  deed,
  did,
  due,
  has,
  isOld,
  mark,
  mate,
  mixed,
  near,
  old,
  onTerms,
  pals,
  shackStake,
  since,
  tie,
  leftAt,
  living,
  wardAge,
  wardName,
  type Mate,
} from "./state";

const lent = 4000;
const words =
  "_ one two three four five six seven eight nine ten eleven twelve thirteen fourteen".split(
    " ",
  );
const named = (s: Life, key: string) => {
  const d = did(s, key);
  return begin(s).mates.find((m) => m.name === d?.name);
};
// The other half of something you started together, if they’re still around.
const partner = (s: Life, key: string) => {
  const m = named(s, key);
  return m && !m.gone ? m : undefined;
};
const only = (key: string) => (s: Life, m: Mate) => partner(s, key) === m;
export const bizStake = 8000;
const rich = (s: Life) => s.cash >= 6000;

export const togetherStories: Record<string, Story> = {
  loan: {
    ages: [20, 70],
    odds: 0.85,
    yearly: 0.25,
    who: (s, m) => m.cash <= 1 && bond(s, m) >= 30,
    when: rich,
    scene: (s, { n, m }) => ({
      title: "Just until the fourteenth",
      text: `${n} needs $4,000. ${n} has said it to the sugar bowl. There’s a story with it, about a van and a man and a form. ${m.flaw === "borrow" ? `You’ve heard that ${n} does this. You heard it from ${n}, as a joke.` : "It has too many details in it, which could mean either thing."} “Just until the fourteenth,” says ${n}. They don’t say of what.`,
      answers: {
        lend: a(
          "Lend it",
          { cost: lent, bond: 8, deed: "lent" },
          `You did it on your phone, at the table. It made a little whoosh. ${n} hugged you and then didn’t know what to do with the rest of the evening.`,
        ),
        give: a(
          "Give it, and say you never want it back",
          { cost: lent, bond: 3, sore: 8, cheer: 4, deed: "gave" },
          `“Don’t say that,” said ${n}. “Now I can’t ever ask again.” You’d thought it was the kind one. It turned out there were two kind ones, and that was the other one.`,
        ),
        half: a(
          "Lend half, and ask about the man",
          { cost: lent / 2, bond: 5, deed: "lent half" },
          `There was a man. There’d also been a horse. ${n} told you about the horse. You both felt better, and you had $2,000 more than you might have.`,
        ),
        no: a(
          "Say you don’t lend to friends",
          { bond: -10, sore: 10 },
          `“No, quite right,” said ${n}. “Very sensible.” ${n} stirred the tea for a long time. There wasn’t any sugar in it. It was all still in the bowl.`,
        ),
      },
    }),
  },
  loanback: {
    soon: true,
    ages: [21, 78],
    odds: 1,
    yearly: 0.4,
    who: only("lent"),
    when: (s) => since(s, "lent") >= 1,
    scene: (s, { m, n }) => {
      const pays = m.flaw !== "borrow" && m.flaw !== "cards" && m.cash > 0;
      const years = since(s, "lent");
      return {
        title: "The fourteenth",
        text: `It’s been ${years === 1 ? "a year" : years + " years"} of fourteenths. ${n} has a new coat. You weren’t going to say anything. You’ve been not saying anything so hard that ${n} has asked if you’ve hurt your neck.`,
        answers: {
          ask: pays
            ? a(
                "Ask for it back",
                { cash: lent, bond: -3, deed: "paid back" },
                `${n} had it in an envelope. ${n} had had it in an envelope since the winter and had been waiting for you to mention it. “I thought you’d forgotten,” said ${n}, “and I thought, well, that’s nice.” It’s all there.`,
              )
            : a(
                "Ask for it back",
                {
                  cash: 300,
                  bond: -14,
                  sore: 12,
                  cheer: -6,
                  deed: "not paid back",
                },
                `${n} gave you $300 and a speech about what friendship is. The coat was second-hand, it turned out. You know what it cost because ${n} told you four times.`,
              ),
          coat: a(
            "Admire the coat",
            { cheer: -4, bond: 2, deed: "the coat" },
            `“Thanks,” said ${n}. “It was a bit of a stretch.” You’ve never said it. You’ll be ninety and you’ll know to the dollar what that coat cost.`,
          ),
          off: a(
            "Tell them it’s forgotten",
            { bond: 14, sore: -10, cheer: 5, deed: "let off" },
            `${n} said, “What is?” and then sat down on the kerb in the new coat. You sat down as well. It was quite a wet kerb.`,
          ),
        },
      };
    },
  },
  biz: {
    forced: true,
    who: only("business"),
    scene: (s, { n }) => {
      const idea = businessIdea(s);
      return {
        title: `${idea.name} has a problem`,
        text: `${idea.problem} You and ${n} have $11 in the account and a phone that won’t stop. ${n} says every great company had a week like this. ${n} is wearing the uniform. You’d said there didn’t need to be a uniform.`,
        answers: {
          on: bet(
            "Put more in",
            28,
            { cost: 3000 },
            [
              { cash: 26000, bond: 16, cheer: 18, deed: "business won" },
              `Somebody bought it. A real person, with a pen. You each got $26,000 for ${idea.name}, and neither of you has ever been able to explain it. ${n} says “when we were in business” at parties. So do you.`,
            ],
            [
              { bond: -10, sore: 12, cheer: -12, deed: "business lost" },
              `It went on a Friday. They came for the van on the Saturday and ${n} was asleep in it. There’s a shed somewhere with nine hundred of them in.`,
            ],
          ),
          stop: a(
            "Close it while you can still look at each other",
            { cash: 1200, bond: 8, cheer: -2, deed: "business closed" },
            `You split $2,400 and the uniforms. You shook hands on the pavement, formally, and then ${n} said, “Same again next year?” and you laughed until you had to hold on to the shutter.`,
          ),
          blame: a(
            "Say it was their idea",
            { bond: -26, sore: 24, cheer: -4, deed: "business blamed" },
            `It was their idea. You’d said it was a brilliant one. ${n} still had the text. ${n} read it out.`,
          ),
        },
      };
    },
  },
  trip: {
    forced: true,
    who: only("trip"),
    scene: (s, { m, n }) => ({
      title: "Kilometre 612",
      text: `The car’s in a ditch. ${n} was driving. ${n} says you were reading the map. It’s getting dark, and there’s a cow. You’ve been in the car together for nine days, and you now know what ${n}’s breathing sounds like when it’s being done at you.`,
      answers: {
        row: a(
          "Have the row. Get it all out",
          {
            tire: 10,
            sore: -12,
            bond: 10,
            cheer: 4,
            deed: "ditch",
            do: () => {
              const next = (["flaw", "wish"] as const).find(
                (k) => !m.known.includes(k),
              );
              if (next) m.known.push(next);
            },
          },
          `You did the driving, the map, the singing, the hotel in Dubbo and something from years ago that neither of you had known was still in there. The cow left. By the time the truck came you were sharing a peach.`,
        ),
        walk: bet(
          "Walk to the light",
          60,
          { tire: 20 },
          [
            { bond: 12, cheer: 14, shape: 3, deed: "ditch" },
            `It was a wedding. Neither of you had been invited, and both of you made speeches. ${n} caught the bouquet and was very serious about it.`,
          ],
          [
            { bond: 6, cheer: -6, shape: -4, deed: "ditch" },
            `It was the moon. You walked towards the moon for two hours. ${n} noticed first, and let you go on for a bit.`,
          ],
        ),
        silent: a(
          "Say nothing at all until help comes",
          { bond: -16, sore: 12, cheer: -5, deed: "ditch" },
          `Help came at six in the morning. The man asked what had happened. You both told him, at the same time, two entirely different things. You took separate trains home.`,
        ),
      },
    }),
  },
  intervene: {
    ages: [24, 74],
    odds: 0.9,
    yearly: 0.25,
    who: (s, m) =>
      ["drink", "cards"].includes(m.flaw) &&
      !has(m, "sober") &&
      bond(s, m) >= 30,
    scene: (s, x) => intervention(s, x.m, x.on),
  },
  alibi: {
    ages: [22, 72],
    odds: 0.75,
    yearly: 0.18,
    who: (s, m) => bond(s, m) >= 35,
    scene: (s, { m, n }) => ({
      title: "You were with me on Tuesday",
      text: `${n} has rung before breakfast. “If anybody asks,” says ${n}, “I was with you on Tuesday. All of Tuesday.” ${m.spouse ? `${m.spouse} might ask.` : `Somebody from ${n}’s work might ask.`} You were at the dentist on Tuesday. “Don’t ask me what,” says ${n}. “I’m only asking you once.”`,
      answers: {
        lie: a(
          "You were with them. You had soup",
          {
            bond: 16,
            cheer: -3,
            deed: "alibi",
            do: () => due(s, "alibi2@" + m.id),
          },
          `Somebody did ask. You heard yourself describe the soup. It had leeks in it. You were very good, and you didn’t enjoy finding that out.`,
        ),
        ask: a(
          "Not until they tell you what for",
          {
            bond: 4,
            sore: 3,
            do: () => {
              if (m.secret === "none" && !m.known.includes("secret"))
                m.known.push("secret");
            },
          },
          `There was a long breath. “I was at the sea,” said ${n}. “On my own. I told them I was ill. I just wanted to see if anybody would notice.” So you said it could’ve been worse, and that you’d have come.`,
        ),
        no: a(
          "Say you were at the dentist",
          { bond: -14, sore: 16 },
          `“Right,” said ${n}. It came out, whatever it was. ${n} has never told you what it cost. You’ve got very good teeth.`,
        ),
      },
    }),
  },
  alibi2: {
    forced: true,
    pool: pals,
    who: () => true,
    scene: (s, { m, n }) => ({
      title: "About the soup",
      text: `They want you to sign it. It’s two pages. It says you were with ${n} from ten until six, and it mentions the leeks. Below that there’s a line about what happens to people who sign things that aren’t so. ${n} is outside in the corridor, not looking at the door.`,
      answers: {
        sign: bet(
          "Sign",
          64,
          {},
          [
            {
              bond: 20,
              cheer: -4,
              deed: "signed",
              do: () => mark(s, m, "saved"),
            },
            `You signed. Nobody ever checked. ${n} drove you home without the radio on and has done anything you’ve asked since, straight away, without a joke. You’d quite like one of the jokes back.`,
          ],
          [
            { cash: -3500, bond: 10, cheer: -14, deed: "caught lying" },
            `There was a receipt from the dentist. You paid $3,500 and a very tired woman told you she was disappointed. It’s a strange thing to be told by somebody you’ve just met.`,
          ],
        ),
        truth: a(
          "Say there wasn’t any soup",
          {
            bond: -30,
            sore: 35,
            cheer: -8,
            deed: "took it back",
            do: () => {
              if (chance(s, "alibi:jail") < 0.4) {
                m.place = "inside";
                mark(s, m, "inside");
              }
            },
          },
          `The pen was very loud. ${n} could tell from how you came out. “You could’ve said no the first time,” said ${n}. “I’d have been all right with no.”`,
        ),
      },
    }),
  },
  hide: {
    ages: [24, 78],
    odds: 0.6,
    yearly: 0.14,
    who: (s, m) => bond(s, m) >= 30,
    scene: (s, { m, n }) => ({
      title: `${n}, a holdall, the back door`,
      text: `${n} has come round the back. ${n} has one bag, and one eye that’s closing up. “I need to not be anywhere for a bit,” says ${n}. A car goes slowly down your street, and then, after a while, goes slowly down it again.`,
      answers: {
        attic: a(
          "Put them in the attic and close the curtains",
          {
            tire: 15,
            bond: 24,
            cheer: -4,
            peer: -4,
            deed: "hid",
            do: () => mark(s, m, "saved"),
          },
          `It was three weeks. You bought food for two at a shop where they knew you. The car stopped coming on a Thursday. ${n} had alphabetised everything you own up there. You found a note in the Christmas box that you’ve never shown anybody.`,
        ),
        pay: a(
          "Go out and ask the car how much",
          { cost: 5000, bond: 18, cheer: 3, deed: "paid the car" },
          `It was $5,000 and they had change. They were almost chatty. ${n} watched from the landing. ${n} has paid you back $20 a month ever since, by hand, like a tithe.`,
        ),
        away: a(
          "Give them the bus fare to a cousin’s",
          {
            cost: 120,
            bond: -6,
            sore: 4,
            do: () => {
              m.place = "away";
              mark(s, m, "away");
            },
          },
          `${n} hasn’t got a cousin. You both knew it. ${n} took the $120, thanked you, and went back out the way they’d come in.`,
        ),
      },
    }),
  },
  joke1: {
    ages: [19, 55],
    odds: 0.85,
    yearly: 0.2,
    who: (s, m) => bond(s, m) >= 35,
    scene: (s, { n }) => ({
      title: "The heron",
      text: `It’s a pottery heron. It’s got human teeth. You gave it to ${n} as a joke, and ${n} has now given it back, inside your birthday cake. There’s icing in the teeth. Everybody’s waiting to see what you’ll do with your face.`,
      answers: {
        war: a(
          "Say thank you, and begin to plan",
          {
            cost: 60,
            bond: 12,
            cheer: 10,
            deed: "heron",
            do: () => due(s, "joke2"),
          },
          `You had it delivered to ${n}’s work, in a pram. $60. It’s begun. You can feel that this is going to take up quite a lot of your life.`,
        ),
        keep: a(
          "Put it on the mantelpiece and say you love it",
          { bond: 4, cheer: 3 },
          `It’s been there ever since. It watches the television. You’ve got rather fond of it, which means ${n} has won, and ${n} knows it.`,
        ),
        bin: a(
          "Put it in the bin",
          { bond: -6 },
          `${n} laughed, and then looked at the bin a bit. You’d thought it was a joke about a heron.`,
        ),
      },
    }),
  },
  joke2: {
    forced: true,
    places: ["home", "care"],
    pool: pals,
    who: only("heron"),
    when: (s) => since(s, "heron") >= 1,
    scene: (s, { m, n }) => {
      const years = since(s, "heron");
      const again = () => {
        if (years < 35) due(s, "joke2");
      };
      return {
        title: "It’s back",
        text:
          years < 12
            ? `The heron’s back. ${n} had it X-rayed into your suitcase. A man at the airport has laid it on a steel table and put on gloves. It’s smiling at both of you. “Is this yours?” he says, and there’s no good answer.`
            : `It’s ${years} years since the cake. The heron’s in your bed, under the covers, with your glasses on. It’s lost a foot. You’ve both got older and it’s just got the one expression. ${n} must have come in through the bathroom window, and ${n} is ${ageOf(s, m)}.`,
        answers: {
          up: a(
            "Escalate",
            {
              cost: 180,
              bond: 12,
              cheer: 12,
              lone: -6,
              deed: "heron again",
              name: n,
              do: again,
            },
            `You had it cast into the wet concrete of ${n}’s new step, looking up. It took ${n} a hammer and a bank holiday to get it out. Nobody’s spoken of it. You’re both waiting.`,
          ),
          note: a(
            "Hide it where they won’t find it for years",
            { bond: 8, cheer: 8, deed: "heron hidden", name: n },
            `You’re not going to say where. You’ve put it in your will.`,
          ),
          stop: a(
            "Say you’re too old for this",
            { bond: -8, cheer: -4 },
            `“Oh,” said ${n}. “All right.” ${n} carried it to the car under one arm. You watched it go, over ${n}’s shoulder, still smiling.`,
          ),
        },
      };
    },
  },
  pact2: {
    forced: true,
    places: ["home", "care"],
    when: (s) => !!did(s, "pact") && pals(s).length + (onTerms(s) ? 1 : 0) > 0,
    scene: (s) => {
      const d = did(s, "pact")!;
      const first = circle(s).find((m) => m.name === d.name) ?? circle(s)[0];
      const single = !s.dating;
      return {
        title: "You did say sixty",
        text: `It’s on a beer mat, dated, from when you were ${d.age}. “If we’re all still here at sixty we live next door to each other and nobody is allowed to be boring about it.” You all signed. ${first.name} has kept it in a plastic sleeve. ${first.name} has found two houses.`,
        answers: {
          do: a(
            "A pact’s a pact",
            {
              cost: 2500,
              all: 14,
              lone: -26,
              cheer: 12,
              peer: single ? 0 : -3,
              deed: "kept pact",
              name: first.name,
              do: () => tie(s, first, 8),
            },
            `It cost $2,500 to knock through the fence. ${first.name} comes in without knocking and has opinions about your fridge.${single ? "" : ` ${s.people.peer.name} has bought a bolt.`} It’s the noisiest you’ve ever been, and you sleep like the dead.`,
          ),
          street: a(
            "Same town, different streets",
            { all: 5, lone: -8, cheer: 3, deed: "bent pact", name: first.name },
            `${first.name} said that was probably wiser. You have a torch each. At nine o’clock you flash good night. It’s against no law that either of you has been able to find.`,
          ),
          mat: a(
            "Say it was only a beer mat",
            {
              all: -12,
              lone: 10,
              cheer: -6,
              deed: "broke pact",
              name: first.name,
            },
            `${first.name} slid it back into the sleeve. “No, of course,” said ${first.name}. “It was only ever a beer mat.” ${first.name} pressed all the air out of the sleeve, quite carefully.`,
          ),
        },
      };
    },
  },
  shack2: {
    ages: [24, 88],
    odds: 1,
    yearly: 0.22,
    when: (s) => {
      const k = begin(s).shack;
      return !!k && s.age - k.since >= 4;
    },
    scene: (s) => {
      const k = begin(s).shack!;
      const m = mate(s, k.with)!;
      const years = s.age - k.since;
      const worth = Math.round((shackStake * (1 + years * 0.07)) / 100) * 100;
      const gone = m.gone?.how === "died";
      return {
        title: gone
          ? "Their gumboots are still there"
          : "Whose turn is the roof",
        text: gone
          ? `You’ve gone up to the shack on your own. ${m.name}’s gumboots are by the door with a spider in. ${m.name}’s handwriting’s on the fuse box. “NOT THIS ONE.” Somebody wants to buy the whole thing and put up something with a gate.`
          : `The shack leaks. You and ${m.name} have owned it for ${years} years, half each, and in all that time neither of you has ever remembered whose turn it is. There’s a jar for repairs. There’s a note in it from ${m.name}. It says “IOU jar”.`,
        answers: {
          fix: a(
            gone ? "Fix it, badly" : "Fix it, badly, together",
            {
              cost: 1800,
              tire: 20,
              cheer: 10,
              lone: gone ? 0 : -8,
              deed: "roof",
              name: m.name,
              do: () => {
                if (!gone) tie(s, m, 12);
              },
            },
            gone
              ? `You did it the way ${m.name} would have, which was wrong. It still leaks, in the same place. You put ${m.name}’s boots under it.`
              : `It took a week and used every bucket. The roof leaks somewhere else now. You lay there and listened to it, and ${m.name} said, “That’s a much better leak.”`,
          ),
          sell: a(
            `Sell up · ${money(worth)} each`,
            {
              cash: worth,
              cheer: -6,
              deed: "sold shack",
              name: m.name,
              do: () => {
                delete begin(s).shack;
                if (!gone) tie(s, m, -8);
              },
            },
            `You drove past the next summer. There’s a gate. ${gone ? "You’d kept the fuse box cover." : `${m.name} says it’s what anybody would have done. ${m.name} doesn’t drive that way.`}`,
          ),
          leave: a(
            "Move the bed",
            { cheer: 3 },
            "You moved the bed. That’s nine places the bed’s been. There’s only one left, and it’s the porch.",
          ),
        },
      };
    },
  },
  tontine2: {
    soon: true,
    ages: [66, 95],
    places: ["home", "care"],
    odds: 1,
    yearly: 0.5,
    when: (s) => {
      const t = begin(s).tontine;
      return !!t && dead(s).length > 0 && circle(s).length <= 3;
    },
    scene: (s): Scene => {
      const t = begin(s).tontine!;
      const rest = circle(s);
      const other = rest[0];
      const sum = money(t.pot);
      return other
        ? {
            title: "The last ones in",
            text: `When you were ${t.since} you all put money in a tin, and the last one left would get the lot. It’s ${sum} now, at the bank, under a name none of you can spell. ${other.name} has started asking after your health. You’ve noticed that you’ve started asking after ${other.name}’s.`,
            answers: {
              split: a(
                "Break it now, and spend it together",
                {
                  cash: Math.round(t.pot / 2),
                  all: 12,
                  cheer: 16,
                  lone: -10,
                  deed: "broke tontine",
                  name: other.name,
                  do: () => {
                    delete begin(s).tontine;
                  },
                },
                `You drew it out in a room with a carpet. You and ${other.name} hired a boat with a man on it whose whole job was towels. It beat waiting. You drank to the ones who’d lost, and it sounded different out loud.`,
              ),
              wait: a(
                "Leave it, and take up swimming",
                {
                  shape: 8,
                  cheer: 6,
                  deed: "still in",
                  do: () => tie(s, other, -4),
                },
                `${other.name} was in the next lane. Neither of you said anything. You both did forty lengths, and then you both had to be helped out.`,
              ),
            },
          }
        : {
            title: "You’ve won",
            text: `There’s a letter from the bank. It says that, under the terms of an agreement made when you were ${t.since}, you’re the last one. It says congratulations. It’s ${sum}. You read it standing up, and then you look round for somebody to tell.`,
            answers: {
              take: a(
                "Take it",
                {
                  cash: t.pot,
                  cheer: -12,
                  lone: 12,
                  deed: "won tontine",
                  do: () => {
                    delete begin(s).tontine;
                  },
                },
                `You’d planned a speech for this, once. There’d been jokes in it about each of them. You went through the jokes on the bus. They were all still good.`,
              ),
              bar: a(
                "Put it behind the bar, in their names",
                {
                  cash: 0,
                  cheer: 14,
                  lone: -8,
                  deed: "tontine bar",
                  do: () => {
                    delete begin(s).tontine;
                  },
                },
                `It’s the old place. It’s got a different name. Anybody who gives one of your friends’ names at the bar gets a drink. Strangers have been saying them all year, out loud, every night.`,
              ),
            },
          };
    },
  },
  ward1: {
    forced: true,
    scene: (s) => {
      const from = did(s, "godparent")?.name ?? old(s).name;
      const kid = wardName(s);
      const w = byName(s, from);
      const jailed = w?.place === "inside";
      const was = leftAt(s, w);
      return {
        title: `${kid} and a rucksack`,
        text: `${kid} is ${words[was]}. ${kid} is ${from}’s, and ${jailed ? `${from} won’t be home for years` : `${from} isn’t coming home`}. There was a form. In the box for who, ${from} had written your name, and in the box for why, “because they’ll be surprised”. ${kid} has a rucksack in the shape of a frog and wants to know where the toilet is.`,
        answers: {
          yes: a(
            "Second door on the left",
            {
              cheer: 6,
              lone: -20,
              tire: 20,
              peer: -2,
              deed: "ward",
              name: kid,
              do: () => {
                begin(s).ward = { name: kid, from, since: s.age, was };
              },
            },
            `You’ve been bringing up ${kid} for about four hours. You’ve got a spare toothbrush and no plan. It costs $2,500 a year, and more on the days there’s a shoe. ${kid} has asked if you’re nice. You’ve said you’ll have to see.`,
          ),
          share: a(
            onTerms(s) ? `Take turns with ${old(s).name}` : null,
            {
              cheer: 5,
              lone: -14,
              old: 8,
              tire: 10,
              deed: "ward",
              name: kid,
              do: () => {
                begin(s).ward = { name: kid, from, since: s.age, was };
                deed(s, "shared ward", old(s).name);
              },
            },
            `It’s week about. The frog goes back and forth. ${kid} has two beds and two sets of rules, and has already found the gap between them.`,
          ),
          aunt: a(
            "Ring the aunt in Adelaide",
            { cheer: -14, lone: 6, deed: "sent away", name: kid },
            `The aunt came. She was perfectly nice. ${kid} shook your hand. You’ve still got the form. It’s the only time anybody ever wrote you down.`,
          ),
        },
      };
    },
  },
  ward2: {
    soon: true,
    odds: 1,
    yearly: 0.4,
    when: (s) =>
      !!begin(s).ward &&
      !begin(s).ward!.left &&
      wardAge(s) >= 13 &&
      wardAge(s) <= 17,
    scene: (s) => {
      const w = begin(s).ward!;
      const here = mixed(s) && living(s, w.from);
      return {
        title: here ? "The box in the wardrobe" : "The box marked theirs",
        text: `${w.name} is ${wardAge(s)}, and has found the box you kept. It’s ${w.from}’s things. There’s a photo of you and ${w.from}, sunburnt, holding up a fish that’s clearly from a shop. “What were they like${here ? ", before" : ""}?” says ${w.name}. “And don’t say lovely. Everybody says lovely.”`,
        answers: {
          true: a(
            "Tell the truth, including the fish",
            { cheer: 6, deed: "told ward", name: w.name },
            `You did the fish, the bail, the singing and the time with the ladder. ${w.name} laughed, and then was furious, and then wanted it all again from the ladder. You’d forgotten how much of ${w.from} you were carrying about.`,
          ),
          lovely: a(
            "Say lovely",
            { cheer: -5 },
            `“Right,” said ${w.name}, and took the photo upstairs. You heard the drawing pin go in. It’s up there next to the frog.`,
          ),
          bad: a(
            here
              ? "Say they’d still be hopeless at this"
              : "Say they’d have been hopeless at this",
            { cheer: 2, deed: "told ward", name: w.name },
            `“Worse than you?” said ${w.name}. You said much worse. ${w.name} had a look at you burning the rice and said it was hard to picture.`,
          ),
        },
      };
    },
  },
  ward3: {
    soon: true,
    places: ["home", "care", "adrift"],
    odds: 1,
    yearly: 0.4,
    when: (s) => !!begin(s).ward?.left && wardAge(s) >= 22,
    scene: (s) => {
      const w = begin(s).ward!;
      const own = children(s).find((c) => c.age >= 18)?.name;
      return {
        title: `${w.name} needs to put a name`,
        text: `${w.name} is ${wardAge(s)}, and there’s a form again. It’s for a wedding, or a passport, or a hospital. You didn’t catch which. There’s a box that says “parent”. ${w.name} has rung to ask how you spell your middle name, in a voice trying very hard to be about spelling.`,
        answers: {
          spell: a(
            "Spell it",
            { cheer: 20, lone: -16, deed: "ward grown", name: w.name },
            `You spelled it. There was a silence, with a pen in it. “It’s a terrible name,” said ${w.name}. “It’s going in.”${own ? ` ${own} said it was about time.` : ""}`,
          ),
          from: a(
            `Say it ought to be ${w.from}’s`,
            { cheer: 8, deed: "ward grown", name: w.name },
            `“There’s room for two,” said ${w.name}. “I’ve drawn another box.” They had, too, in biro, with a little frog on it.`,
          ),
        },
      };
    },
  },
  final: {
    soon: true,
    ages: [48, 90],
    odds: 0.9,
    yearly: 0.5,
    pool: pals,
    who: (s, m) =>
      !!m.ill && s.age - m.ill >= 1 && bond(s, m) >= 35 && m.place !== "inside",
    scene: (s, { m, n }) => ({
      title: "One more, then",
      text: `${n} has been told a number, and it’s in months. ${n} has bought a road atlas. ${did(s, "ditch")?.name === n ? "“And I’m driving,” says " + n + ". “You’re still not allowed the map.”" : `“I’d like to see one thing that isn’t a ceiling,” says ${n}.`} The doctor has said absolutely not. ${n} has asked you to ask what sort of absolutely.`,
      answers: {
        go: a(
          "Go. Take the good blankets",
          {
            cost: 1600,
            tire: 25,
            bond: 20,
            cheer: 8,
            deed: "final trip",
            do: () => mark(s, m, "last trip"),
          },
          `You got as far as the sea. ${n} looked at it for a whole afternoon and said it was a bit much. You had chips. ${n} fell asleep on your shoulder on the way back, and you drove past your turning, and the next one.`,
        ),
        near: a(
          "Go as far as the end of the street",
          {
            tire: 10,
            bond: 14,
            cheer: 4,
            deed: "final trip",
            do: () => mark(s, m, "last trip"),
          },
          `You packed anyway. Sandwiches, atlas, sun hats. You parked by the postbox for three hours and told each other what you were passing. ${n} did the camels.`,
        ),
        no: a(
          "Say when they’re a bit stronger",
          { bond: -4, cheer: -10, deed: "didn’t go" },
          `“Yes,” said ${n}. “When I’m a bit stronger.” ${n} let you have that. ${n} put the atlas under the bed, where you could both see it.`,
        ),
      },
    }),
  },
};
const byName = (s: Life, name: string) =>
  begin(s).mates.find((m) => m.name === name);

const ideas = [
  {
    name: "Gravy by Post",
    pitch: "Gravy. By post. In an envelope",
    problem:
      "It’s the envelopes. It’s been a warm week, and the post office has asked you to come down and look at a van.",
  },
  {
    name: "Second Wind",
    pitch: "Hire out old wedding dresses to people who only want to sit in one",
    problem:
      "Somebody’s been married in one. By accident, she says. Her new husband wants to know who he should be cross with.",
  },
  {
    name: "Goat Direct",
    pitch: "Goats, instead of lawnmowers, by the hour",
    problem:
      "The goats were booked for a lawn. They’ve also done the hedge, a washing line and part of a councillor’s car.",
  },
  {
    name: "The Honest Tour",
    pitch: "City tours that only point out what went wrong",
    problem:
      "You’ve had a letter from the mayor, a letter from the cathedral, and a letter from somebody’s grandson about stop four.",
  },
];
export const businessIdea = (s: Life) => ideas[s.seed % ideas.length];

export const helpOdds = (s: Life, m: Mate) =>
  30 +
  bond(s, m) / 4 +
  near(s).length * 4 +
  // Somebody who’s been there says it better.
  (Object.values(s.habits ?? {}).some(
    (h) => !Array.isArray(h) && h?.clean !== undefined,
  )
    ? 12
    : 0);
function intervention(s: Life, m: Mate, other: string) {
  const n = m.name;
  const cards = m.flaw === "cards";
  const alone = other === n || isOld(m);
  return {
    title: "Everybody sit in a circle",
    text: `${n} thinks it’s dinner. There are chairs, and a box of tissues with the price still on. ${
      cards
        ? `${n} has lost the car, twice, once to the same man.`
        : `${n} fell asleep in ${other}’s bath with the taps on, in ${other}’s absence.`
    } You’ve each written a letter. Yours starts, “I remember when”, and then it stops, because ${n} has just walked in with a cheesecake.`,
    answers: {
      read: bet(
        "Read it anyway",
        helpOdds(s, m),
        { tire: 20 },
        [
          {
            bond: 14,
            sore: -6,
            cheer: 8,
            deed: "intervention",
            do: () => {
              mark(s, m, "sober");
            },
          },
          `${n} listened to all of it with the cheesecake on their knee. Then ${n} said, “All right,” very quietly, to the cheesecake. There were bad months. ${n} rings you on the anniversary and never says what it’s the anniversary of.`,
        ],
        [
          { bond: -14, sore: 20, cheer: -8, deed: "failed intervention" },
          `“Is this about the bath?” said ${n}. “Is this about the car?” ${n} did each of you in turn, accurately. Then ${n} left, came back for the cheesecake, and left again.`,
        ],
      ),
      cake: a(
        "Pretend it’s dinner",
        { cheer: -7, bond: 2 },
        `You had to go out for some food. Everybody sat in the circle and ate it off their letters. ${n} said it was a lovely evening and asked why there weren’t any drinks.`,
      ),
      alone: a(
        alone
          ? "Send everyone home, and just sit with them"
          : `Send ${other} and the rest home, and just sit with them`,
        {
          tire: 10,
          bond: 10,
          cheer: -2,
          do: () => {
            if (chance(s, "sit:" + m.id) < 0.35) mark(s, m, "sober");
          },
        },
        `You sat there until it got light. Neither of you mentioned it. At about four ${n} said, “I know, you know,” and you said you knew. It might be the start of something. It might just have been four in the morning.`,
      ),
    },
  };
}
