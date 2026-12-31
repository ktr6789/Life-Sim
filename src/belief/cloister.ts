import type { Life } from "../life";
import { available, becomePartner } from "../relationships/connections";
import { city, money } from "../relationships/shared";
import type { Story } from "./events";
import {
  cast,
  depart,
  did,
  kids,
  kidsAt,
  raise,
  since,
  yearsOn,
} from "./state";

const pet = (s: Life) => s.people.friend.name;

// The Quiet House at Sallow Point. Nobody speaks before supper, and supper’s short.
export const cloisterStories: Record<string, Story> = {
  vows: {
    forced: true,
    on: ["cloister"],
    scene: (s) => {
      const { hum } = cast(s);
      return {
        title: "Two years, and then the scissors",
        text: `You’ve been a novice for two years. Tonight they’ll ask you a question and, if you say yes, cut your hair and burn your shoes. Companion ${hum}, who sits next to you, has been humming since breakfast. It would be for good. You’d be sitting next to that for good.`,
        answers: {
          yes: [
            "Say yes",
            { faith: 10, standing: 12, cheer: 6, deed: "vowed" },
            () => {
              raise(s, 1);
              return "You said yes. It was the first word you’d said aloud that day and it came out as a croak. They cut your hair with the garden scissors. The shoes took ages to catch.";
            },
          ],
          sock: [
            "Say yes, with $2,000 in a sock",
            { faith: -4, standing: 12, deed: "sock" },
            () => {
              raise(s, 1);
              return "You own nothing now, except a sock. It’s behind the third brick along. You’ve never spent any of it. You just like to know it’s having a rest.";
            },
          ],
          no: [
            "Ask for your shoes back",
            { cheer: 6 },
            () => {
              depart(s, "drifted");
              return `They gave you your shoes, a loaf and ${money(300)} for the train. At the gate you said, “Thank you,” quite loudly, and frightened a heron.`;
            },
          ],
        },
      };
    },
  },
  hum: {
    on: ["cloister"],
    odds: 1,
    yearly: 0.5,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const { hum } = cast(s);
      return {
        title: `Companion ${hum}`,
        text: `Companion ${hum} hums. It isn’t a tune. It’s three notes and a sort of sniff, and it comes from eighteen inches to your left, from five in the morning. There are forty years of this. You’ve worked it out on your fingers, under the table.`,
        answers: {
          note: [
            "Slip a note under the door",
            { standing: -4, deed: "hum note" },
            `You wrote, “Please stop humming.” The next morning there was a note under your door. It said, “Please stop sighing.” You hadn’t known. You’ve been listening to yourself ever since.`,
          ],
          hum: [
            "Hum back",
            { cheer: 7, deed: "hum back" },
            `You put in a harmony. Companion ${hum} stopped dead, looked at you with real horror and moved up a bit. It lasted until lunch.`,
          ],
          offer: [
            "Offer it up, every day, whatever that means",
            { faith: 9, cheer: -3, deed: "hum bore" },
            "You offered it up. You offered it up about eleven thousand times. By the end you couldn’t have told anybody whether you were very holy or simply deaf on that side.",
          ],
        },
      };
    },
  },
  hum2: {
    on: ["cloister"],
    odds: 0.95,
    yearly: 0.3,
    when: (s) => humYears(s) >= 8,
    scene: (s) => {
      const { hum } = cast(s);
      return {
        title: "It’s stopped",
        text: `You woke at five and lay there for some time trying to think what was wrong. Companion ${hum} isn’t humming. Companion ${hum} is in the infirmary, looking at the ceiling. You’ve wanted this for ${humYears(s)} years.`,
        answers: {
          sit: [
            "Go and sit on the left",
            { faith: 10, tire: 20, cheer: -4, deed: "sat with", name: hum },
            `You sat there for nineteen days. On the last one, without having planned to, you hummed it. Three notes and the sniff. Companion ${hum} beat time on the blanket with one finger, and corrected you.`,
          ],
          enjoy: [
            "Enjoy the quiet",
            { cheer: 4, faith: -6, deed: "enjoyed" },
            `It was lovely. It was lovely for about four days. There was a note in your place on the fifth. It said, “I always thought you liked it. ${hum}.” The stool on your left has been empty since.`,
          ],
          write: [
            "Write down the tune, so that somebody’s got it",
            { faith: 5, cheer: 3, deed: "tune", name: hum },
            `You wrote it out on the back of a seed packet. It took you all morning. It turns out it was a tune. You’d been hearing it for ${humYears(s)} years, a bit at a time, and it’s about a girl who keeps a lighthouse.`,
          ],
        },
      };
    },
  },
  cabbage: {
    on: ["cloister"],
    odds: 0.8,
    yearly: 0.3,
    scene: () => ({
      title: "The cabbage",
      text: "You’ve grown a cabbage the size of an armchair. Pride isn’t allowed. Neither, strictly, is measuring, and you’ve measured it every day since June. There’s a show in the village on Saturday, with a prize of $50 and a man called Gerald, who’s won it eleven times.",
      answers: {
        show: [
          "Enter it anonymously",
          { cheer: 12, standing: -4, deed: "cabbage" },
          "You wheeled it down in a barrow, in your habit, with a bag on your head. It beat Gerald’s by four kilos. He shook the bag by the hand. You were given a month of washing-up, and four Companions asked, in writing, what you’d fed it.",
        ],
        soup: [
          "Cut it up for soup",
          { faith: 9, cheer: -4, standing: 6 },
          "You cut it up. It fed thirty people for nine days. By the end nobody could look at it or at you. You’ve never been so humble, and you’ve told several people so.",
        ],
        gerald: [
          "Leave it at Gerald’s gate at night",
          { cheer: 8, faith: 5 },
          "He came second with it. He told everybody that he’d found it. Nobody believed him, and for the first time in eleven years somebody bought him a drink.",
        ],
      },
    }),
  },
  post: {
    on: ["cloister"],
    odds: 0.9,
    yearly: 0.25,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const child = kidsAt(s, 18, 60).find((c) => c.kid.gone === undefined);
      const who = child?.name ?? pet(s);
      return {
        title: "The post comes in April",
        text: `Letters are given out once a year. You’ve got one from ${who}. It was written last May. “I don’t know if you’re allowed to,” it says, “but I’m in a bit of trouble, and you’re the person I’d ring.” It’s April.`,
        answers: {
          go: [
            "Go, now, in the habit",
            {
              friend: child ? 0 : 20,
              standing: -14,
              tire: 20,
              cheer: 6,
              deed: "went out",
              name: who,
            },
            () => {
              if (child) kids(s, 16);
              return `You walked out at breakfast and got a lift with a fishmonger. It had all been over for ten months. ${who} opened the door and laughed until they had to hold on to the frame, and then didn’t. You stayed three days. They’ve kept your place at the table, but it’s been noted.`;
            },
          ],
          write: [
            "Write back",
            { friend: child ? 0 : 5, faith: 2 },
            () => {
              if (child) kids(s, 3);
              return `You wrote four pages. It’ll go out in the April bag. ${who} got it, eventually, and wrote “This is the slowest conversation I’ve ever had” on a postcard, which you’ll have next year.`;
            },
          ],
          shelf: [
            "Put it back in the envelope",
            {
              faith: 6,
              standing: 8,
              friend: child ? 0 : -18,
              cheer: -8,
              deed: "didn’t go",
              name: who,
            },
            () => {
              if (child) kids(s, -15, 6);
              return "You put it back in the envelope. The Head of the house said it was the hardest thing there is, and well done. You looked at the envelope during every meal until about November.";
            },
          ],
        },
      };
    },
  },
  bread: {
    on: ["cloister"],
    odds: 0.65,
    yearly: 0.2,
    when: (s) =>
      s.age <= 62 && s.belief!.rank >= 1 && !s.dating && !!available(s).length,
    scene: (s) => {
      const name = flour(s)?.name ?? "The flour driver";
      return {
        title: `${name}, who brings the flour`,
        text: `${name} brings the flour on Fridays, and for two years you’ve carried the other end of the sack. Neither of you has said anything, because you can’t and ${name} is polite. This morning there was a sentence on the sack, in pencil. It said, “I’ve handed in my notice. Are you coming?”`,
        answers: {
          go: [
            "Go · you’d be leaving for good",
            { cheer: 18, faith: -6, deed: "flour", name },
            () => {
              const p = flour(s);
              depart(s, "love");
              if (p) becomePartner(s, p.id, p.name, 58);
              return `You climbed into the van in your habit. At the first roundabout ${name} said, “So what’s your name?” and you both had to pull over. You’d carried two hundred sacks together. It turns out you snore, and ${name} talks.`;
            },
          ],
          pencil: [
            "Write underneath",
            { faith: 6, cheer: -10, standing: 2, deed: "stayed", name },
            `You wrote, “No. But thank you for the two years.” ${name} read it, nodded and drove off with it. The new driver’s called Keith. You carry your own end.`,
          ],
          tell: [
            "Take the sack to the Head of the house",
            { faith: 3, standing: 12, cheer: -6 },
            "The Head of the house read the sack, twice. Then you were told that there’d been a piano tuner, once, in 1978, and that the piano hasn’t been touched since. The flour comes from another mill now.",
          ],
        },
      };
    },
  },
  gin: {
    on: ["cloister"],
    odds: 0.8,
    yearly: 0.25,
    when: (s) => yearsOn(s) >= 4,
    scene: (s) => ({
      title: "The Quiet House needs $80,000",
      text: `The boiler has died, and the house has got $212 and some honey. A man from ${city(s)} with no socks has offered to turn the east wing into a “silence spa”. Companion Cuthbert has been making something in the bathtub since the war, and wonders, in writing, if people might buy it.`,
      answers: {
        gin: [
          "Sell what’s in the bathtub",
          { standing: 14, cheer: 9, deed: "gin" },
          "Quiet House Gin has a picture of nobody saying anything on the label. It’s won three awards. The boiler’s fixed, and so is Companion Cuthbert, who’s been told it wasn’t gin. Nobody will say what it was.",
        ],
        spa: [
          "Let the man have the east wing",
          { standing: 4, faith: -8 },
          "They pay $400 a night to be told to be quiet by people who’ve had to do it for free. One of them cried because there was no pillow menu. One stayed on. She’s very good with bees.",
        ],
        cold: [
          "Be cold",
          { faith: 10, fit: -8, standing: 4 },
          "You were cold. You wore the blankets to supper. Two of the older ones didn’t see April, and it was nobody’s fault, and you go and stand by the boiler sometimes.",
        ],
      },
    }),
  },
  speak: {
    on: ["cloister"],
    odds: 0.7,
    yearly: 0.2,
    when: (s) => yearsOn(s) >= 10,
    scene: (s) => {
      const { hum } = cast(s);
      return {
        title: "One question each",
        text: `Every ten years there’s a day when anybody can say anything. Most people use it to apologise for a spoon. It’s your turn, and the whole table has put down its bread. You’ve had ten years to think of something.`,
        answers: {
          why: [
            "Ask if any of them ever hears anything back",
            { faith: 4, standing: 4, deed: "asked them" },
            `Nobody spoke for a long time, and you couldn’t tell if that was the answer. Then the oldest of them said, “I thought that was what the silence was,” and somebody passed the butter.`,
          ],
          joke: [
            "Tell a joke",
            { cheer: 12, standing: 6 },
            "You told the one about the parrot. It took a while. They’d forgotten how one goes. It went off at the far end first and came down the table towards you, and Companion Aldith had to be taken outside. They’ll be saving it for ten years.",
          ],
          hum: [
            `Say what you think of Companion ${hum}`,
            { cheer: 5, standing: -8, faith: -4 },
            () =>
              did(s, "sat with") || did(s, "tune")
                ? `You said you missed them. There’d been a stool there, and you’d like it put back. It’s back.`
                : `You said it. It took four minutes and had headings. Companion ${hum} thought about it and said, “I hum because you frighten me.” Nobody finished their bread.`,
          ],
        },
      };
    },
  },
  chair: {
    on: ["cloister"],
    odds: 0.9,
    yearly: 0.35,
    when: (s) =>
      s.belief!.rank === 2 && yearsOn(s) >= 12 && s.belief!.standing >= 55,
    scene: (s) => {
      const { hum } = cast(s);
      return {
        title: "Beans in a bowl",
        text: "The Head of the house has died, sitting up, in the middle of a pause. They choose the next one by putting beans in a bowl. There’s a lot of beans in front of you. You came here so that nobody would ever ask you anything again.",
        answers: {
          take: [
            "Take the keys",
            { standing: 8, cheer: 2, deed: "head" },
            () => {
              raise(s, 3);
              return "You’ve got the keys, the debts and a bed with a drawer in it. In the drawer there were forty letters asking to be let off things. You’ve started writing yes on them.";
            },
          ],
          pass: [
            "Push the beans along",
            { faith: 8, cheer: 6 },
            `You pushed the beans one place to the left. It was hailed as an act of great humility. Nobody noticed that it was Companion ${hum} who’d been sitting there${did(s, "sat with") || did(s, "enjoyed") || did(s, "tune") ? ", and that the stool was empty. They elected the next one along" : ""}.`,
          ],
          speak: [
            "Take the keys and let people talk at breakfast",
            { standing: -6, cheer: 10, faith: -2, deed: "breakfast" },
            () => {
              raise(s, 3);
              return "It was meant to be a kindness. By Wednesday there were two factions and a petition. They voted the silence back in. They were quite emotional about it. Somebody hugged you, and you were told, in writing, that it was the best thing you’d ever done.";
            },
          ],
        },
      };
    },
  },
};
// The years since you first noticed. A saved scene can come back without its first half.
export function humYears(s: Life) {
  const from = ["hum note", "hum back", "hum bore"]
    .map((k) => since(s, k))
    .find((n) => n >= 0);
  return from ?? 0;
}
const flour = (s: Life) => {
  const list = available(s);
  return list[s.seed % Math.max(1, list.length)];
};
