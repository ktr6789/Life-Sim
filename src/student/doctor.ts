import { a, bet, type Story } from "./events";
import { topics } from "./people";

// The years between “I’m thinking of staying on” and “Dr”.
export const doctorStories: Record<string, Story> = {
  norway: {
    at: "doctor",
    odds: 0.7,
    when: ({ st }) => st.doc!.done >= 1,
    scene: ({ st, clever }) => ({
      title: "A man in Norway",
      text: `A man in Norway has published your thesis. He doesn’t know it’s your thesis. He’s never heard of you. It’s about ${topics[st.doc!.topic]}, it’s eleven pages long, and it says everything that you were going to say in three hundred. It’s got a joke in it. It’s a good one.`,
      answers: {
        write: a(
          "Write to him",
          { doubt: -12, cheer: 5, deed: "norway" },
          "He wrote back in an hour, in capitals. HE’D THOUGHT THAT HE WAS THE ONLY ONE. You’ve had a letter every week since. You’ve changed your angle, slightly, to the left.",
        ),
        attack: bet(
          "Prove that he’s wrong",
          clever(48),
          { tire: 15 },
          [
            { chapter: 1, skill: 5, doubt: -6, deed: "norway beaten" },
            "He’d counted the same one twice. It’s on page seven. It’s a chapter now, and it’s the one people will quote. You hear he’s taken up skiing.",
          ],
          [
            { doubt: 18, cheer: -8 },
            "He isn’t wrong. You’ve been through it eleven times. You’ve found a comma.",
          ],
        ),
        hide: a(
          "Never mention it to anyone",
          { doubt: 14, cheer: -3 },
          "You put it in a drawer. You can hear it. At parties, when people ask what you do, you look at the door in case he comes in.",
        ),
      },
    }),
  },
  gone: {
    at: "doctor",
    odds: 0.6,
    scene: ({ st }) => ({
      title: "Your supervisor has left",
      text: `Professor Dunkeld was going to read your chapter on ${topics[st.doc!.topic]}. Professor Dunkeld has gone to live on an island with a man who makes flutes. There’s a new supervisor. He’s twenty-six. He does volcanoes. “I’m sure there’s an overlap,” he says.`,
      answers: {
        boat: bet(
          "Get on a boat and find Dunkeld",
          55,
          { cost: 400, tire: 10 },
          [
            { chapter: 1, doubt: -10, cheer: 6 },
            "You found Dunkeld up a ladder, with no shoes on. Dunkeld read the whole chapter aloud to the sea, and crossed out one word. You’d been stuck behind that word for two years.",
          ],
          [
            { doubt: 9, cheer: -2 },
            "Dunkeld was very happy. Dunkeld said that none of it matters, and gave you a flute. You’ve thought about that a lot, on the boat and since. You can’t play the flute.",
          ],
        ),
        volcano: a(
          "Add a volcano",
          { doubt: 5, skill: 4, tire: 10 },
          "There’s a volcano in it now. It’s in chapter two. It’s done wonders for chapter two. The examiners will ask you about nothing else.",
        ),
        alone: a(
          "Get on with it by yourself",
          { doubt: 10 },
          "You sign your own forms. You’ve had several meetings with yourself. You were late to one, and you didn’t say anything, but you noticed.",
        ),
      },
    }),
  },
  marking: {
    at: "doctor",
    odds: 0.7,
    scene: () => ({
      title: "A hundred and forty of them",
      text: "They pay you to mark. It’s a hundred and forty essays at four dollars each by Monday, and by the thirtieth the word “society” has stopped being a word. Number thirty-one is about how nobody will ever read this. It’s quite short. The last line’s a phone number.",
      answers: {
        ring: a(
          "Ring it",
          {
            cash: 560,
            tire: 10,
            cheer: 5,
            deed: "thirty-one",
            due: ["thirtyone", 16],
          },
          "It rang for a long time. You said, “I’ve read it.” There was a silence, and then a very young voice said, “Was it any good?” You were on for two hours. You gave it sixty-eight. It was a sixty-one.",
        ),
        stairs: a(
          "Throw them down the stairs and grade them by where they land",
          { cash: 560, trouble: 8, cheer: 6 },
          "The heavy ones went furthest. You checked a few, afterwards, against the proper way of doing it. It was within two marks. You’ve been thinking of writing it up.",
        ),
        proper: a(
          "Mark every one of them properly",
          { cash: 560, tire: 20, skill: 4, cheer: -5 },
          "It took you ninety hours. That’s six dollars an hour, and then you passed number thirty-one to somebody in an office, who rang. You’ve had a card. It says, “140 thank yous”, and there’s one in it.",
        ),
      },
    }),
  },
  finished: {
    at: "doctor",
    odds: 0.8,
    when: ({ partner, s, st }) => !!partner && s.age - st.doc!.from >= 2,
    scene: ({ partner, s, st }) => ({
      title: "“When will it be finished?”",
      text: `${partner} asked when it’ll be finished. It wasn’t a trap. It was over the washing-up. It’s been ${s.age - st.doc!.from} years. There’s a room in your home that’s only for this, and ${partner} stands in the doorway of it, sometimes, with a cup of tea, like someone visiting a grave.`,
      answers: {
        date: a(
          "Give a date, and mean it",
          { doubt: 6, peer: 6, tire: 10, chapter: st.doc!.done < 3 ? 1 : 0 },
          `You said June. ${partner} wrote it on the calendar and drew a small hat on it. You’ve worked like a dog ever since, and the hat’s looking at you.`,
        ),
        snap: a(
          "Say that nobody ever asked Darwin",
          { peer: -10, cheer: -3 },
          `“They did,” said ${partner}, drying a plate. “His wife did. All the time.” You looked it up. She did.`,
        ),
        day: a(
          "Shut the door of the room, and go out",
          { peer: 13, cheer: 9, doubt: 3 },
          `You went to the zoo. You didn’t mention ${topics[st.doc!.topic]} until the penguins, and ${partner} let you have the penguins.`,
        ),
      },
    }),
  },
  conference: {
    at: "doctor",
    odds: 0.7,
    scene: ({ st, rival, r, clever }) => ({
      title: "Any questions?",
      text: `You’ve flown to a conference to talk about ${topics[st.doc!.topic]}. You’re on at 8.30 on the Sunday, in a room called Breakout C. There’s one person in it. It’s ${rival}. ${r} has a name badge with “KEYNOTE” on it, and a croissant.`,
      answers: {
        talk: bet(
          "Give the talk to one person",
          clever(52),
          {},
          [
            { chapter: 1, rival: 14, doubt: -9, cheer: 7 },
            `You did all forty minutes. ${r} forgot about the croissant. “That’s it,” said ${r}. “That’s the thing nobody’s said.” You were both a bit embarrassed. You had the croissant between you.`,
          ],
          [
            { doubt: 11, rival: -5 },
            `“It’s not so much a question,” said ${r}, “as a comment.” It was a long comment. It had parts. You were still in there when they came to do the chairs.`,
          ],
        ),
        bar: a(
          "Take the croissant, and go to the bar",
          { cheer: 6, rival: 8, shape: -2 },
          `You and ${r} got drunk on complimentary wine at nine in the morning, and told each other what you really earn. You’ve not been enemies in quite the same way since.`,
        ),
      },
    }),
  },
  desk: {
    at: "doctor",
    odds: 0.7,
    when: ({ s, st }) => s.age - st.doc!.from >= 5,
    scene: ({ s, st }) => ({
      title: "They want the desk back",
      text: `It’s been ${s.age - st.doc!.from} years. They’ve sent a letter about the desk. Everyone you started with is a doctor, or happy. You found a grey hair in chapter two, and it was holding the place.`,
      answers: {
        push: a(
          "Finish the next bit this month, whatever it does to you",
          { chapter: 1, tire: 20, shape: -6, cheer: -6, doubt: -5 },
          "You did it on toast. You wore the same jumper for the whole of March, and at the end you didn’t so much take it off as leave it.",
        ),
        beg: bet(
          "Ask for one more year",
          68,
          {},
          [
            { doubt: 4, cheer: 2 },
            "They gave you a year. There was a form, and the form asked for “expected impact”. You put “none”. They said it was the first honest one they’d had.",
          ],
          [
            { doubt: 15, cheer: -7 },
            "They’ve given the desk to a volcano. You’ve been writing in the café. You know the names of all the scones.",
          ],
        ),
        stop: a(
          "Give them the desk, and stop",
          {
            cheer: 7,
            deed: "gave up doctorate",
            who: topics[st.doc!.topic],
            do: () => {
              delete s.student!.doc;
            },
          },
          "You cleared it into two carrier bags. You’d thought that you’d cry. You went down the steps into an ordinary Tuesday, and there was such a lot of it.",
        ),
      },
    }),
  },
};
