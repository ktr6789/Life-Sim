import { begin as enterPolitics, gain } from "../politics/state";
import { inOffice } from "../publicLife";
import { wrong } from "../press/state";
import type { Ctx, Opt } from "./context";
import {
  leave,
  shows,
  take,
  wars,
  warsOf,
  type Dirt,
  type Post,
  type War,
} from "./state";

export type Visit = {
  title: string;
  text: (c: Ctx) => string;
  options: (c: Ctx) => Opt[];
  when?: (c: Ctx) => unknown;
  // Follows an earlier answer, some years later.
  after?: [key: string, answer: number | null, years: number];
  // Can’t be left to luck once it’s due.
  soon?: boolean;
};
type Options = ((c: Ctx) => Opt)[];
const visit = (
  title: string,
  text: (c: Ctx) => string,
  rule: Pick<Visit, "when" | "after" | "soon">,
  ...options: Options
): Visit => ({
  title,
  text,
  options: (c) => options.map((o) => o(c)),
  ...rule,
});
const on = (...posts: Post[]) => ({
  when: (c: Ctx) => !!c.m.post && posts.includes(c.m.post),
});
// The thing everybody else remembers you for.
const treasured = (c: Ctx) =>
  c.m.done.includes("sofa:0")
    ? "llama"
    : c.m.done.includes("reporter:3")
      ? "duck"
      : c.m.trips
        ? "war"
        : "laugh";
const star = (c: Ctx) => !!c.m.post && shows.includes(c.m.post);
const working = (c: Ctx) => !!c.m.post && c.m.post !== "runner";
const off = (c: Ctx) => !c.m.post && c.s.age < 65;
const kind = (k: Ctx["kind"], more: (c: Ctx) => unknown = working) => ({
  when: (c: Ctx) => c.kind === k && more(c),
});
const lost = (c: Ctx) =>
  warsOf(c.s).find((w) => c.m.fixers[w]?.fate === "lost") as War;
const safe = (c: Ctx) =>
  warsOf(c.s).find((w) => c.m.fixers[w]?.fate === "here") as War;
const asking = (c: Ctx) =>
  warsOf(c.s).find((w) => {
    const f = c.m.fixers[w];
    return (
      f &&
      !f.fate &&
      f.bond >= 45 &&
      (c.m.trips >= 4 || c.s.age >= (c.m.tripped ?? 0) + 3)
    );
  }) as War;

export const visits: Record<string, Visit> = {
  // Three sorts of rival, so three different lives at work.
  charm_credit: visit(
    "A lovely speech",
    (c) =>
      `${c.rival}, who started the same year as you, has won an award for your story. They thank “the little team”. They find you in the crowd, and they wave you up.`,
    kind("charmer"),
    () => ({
      label: "Go up, and take the microphone",
      line: "You told the room how the story was found. It was short, and everyone enjoyed it except one.",
      fx: { rival: -18, name: 6, trust: 5 },
    }),
    (c) => ({
      label: "Wave back",
      line: `${c.Rival} told everyone you were terribly shy. The award lives on a piano, and gets played to people.`,
      fx: { rival: 14, mood: -4 },
    }),
  ),
  charm_piano: visit(
    "The piano",
    (c) =>
      `${c.rival} has been found out. The boarding school, the war wound, the accent, all of it. ${c.Rival} is outside your house in a good coat. “You always knew, didn’t you?”`,
    { after: ["charm_credit", null, 9], when: working },
    (c) => ({
      label: "Let them in",
      line: `It was never ${c.Rival}. It’s Terry. Terry stayed until two and was far better company. The award came in the post.`,
      fx: { rival: 35, mood: 5 },
    }),
    () => ({
      label: "Tell them you’re on air at six",
      line: "You led with it at six. You were fair. You could see the coat from the window for quite a while.",
      fx: { rival: -30, ratings: 9, mood: -3 },
    }),
  ),
  graft_notes: visit(
    "Notes on your interview",
    (c) =>
      `${c.rival}, your rival, has sent you two pages on last night’s programme. “You interrupted at 4.10. She was about to cry.” You’ve checked. She was.`,
    kind("grafter"),
    () => ({
      label: "Send two pages back",
      line: "It went on for years. Neither of you has ever said a kind word, and you’re both twice as good.",
      fx: { craft: 9, rival: 15 },
    }),
    () => ({
      label: "Put it in the bin",
      line: "You interrupted somebody else at 4.10 the next night, and heard yourself do it.",
      fx: { rival: -8, mood: -2 },
    }),
  ),
  graft_ill: visit(
    "Cover",
    (c) =>
      `${c.rival} is ill. It’s the serious kind. ${c.Rival} has asked for one person to fill in, and written down why. “Hates me. Won’t ruin it.”`,
    { after: ["graft_notes", 0, 6], when: working },
    () => ({
      label: "Keep the seat warm, and give it back",
      line: "You did eleven weeks. On the first morning back there were two pages on your desk. The last line said “not bad”.",
      fx: { rival: 30, craft: 5, trust: 5, energy: -10 },
    }),
    (c) => ({
      label: "Keep the seat",
      line: `The station was delighted. ${c.Rival} cleared the desk in a headscarf, and left the chair at the right height for you.`,
      fx: { ratings: 12, name: 8, rival: -40, mood: -8 },
    }),
  ),
  snake_leak: visit(
    "A source close to the sofa",
    (c) =>
      `The papers say you’re “impossible” and “frightened of milk”. Only ${c.rival}, from the next desk, knows about the milk.`,
    kind("snake"),
    (c) => ({
      label: "Feed them something false",
      line: `You told ${c.Rival} you were training to be a bullfighter. It ran on Sunday, with a drawing.`,
      fx: { rival: -10, mood: 7, name: 4 },
    }),
    () => ({
      label: "Brief the papers back",
      line: "You said what you knew. It was worse, and it was true. You felt clever for a day and a half.",
      fx: { rival: -25, name: 5, dirt: "leak" },
    }),
  ),
  snake_offer: visit(
    "A truce",
    (c) =>
      `${c.rival}, who used to sell your secrets, has a proposal. They know who the next boss is. ${c.Rival} will put in a word, if you’ll forget something you saw in an edit suite.`,
    { after: ["snake_leak", null, 7], when: working },
    () => ({
      label: "Forget it",
      line: "You forgot it. You got a better office, and somebody who smiles at you in the lift.",
      fx: { cash: 7000, rival: 20, trust: -4, dirt: "faked" },
    }),
    (c) => ({
      label: "Remember it, in writing",
      line: `${c.Rival} was gone by the Friday. They took your milk.`,
      fx: { rival: -40, trust: 7, crew: 8 },
    }),
  ),
  // Work.
  runner_lift: visit(
    "Nine floors",
    (c) =>
      `You’re in the lift with ${c.boss}, who runs the station. Nine floors. They ask what’s wrong with the evening programme. They look as if they might want to know.`,
    on("runner", "reporter", "weather"),
    () => ({
      label: "Tell them",
      line: "You got to the sixth floor. On Monday you were in the meeting, by the wall, with a notebook.",
      fx: { craft: 8, name: 3 },
    }),
    (c) => ({
      label: "“Nothing at all.”",
      line: `${c.Boss} looked at the numbers above the door. It’s the slowest lift in the building.`,
      fx: { mood: -2 },
    }),
  ),
  earpiece: visit(
    "In your ear",
    () =>
      "The gallery has forgotten to switch off your earpiece. You’re on air, smiling, listening to two people discuss your neck.",
    { when: star },
    () => ({
      label: "Answer them, live",
      line: "“It’s my father’s neck,” you said, to two million people. They sent flowers, addressed to it.",
      fx: { name: 7, ratings: 6, crew: 4 },
    }),
    () => ({
      label: "Wear a scarf tomorrow",
      line: "By the end of the month half the country was in a scarf.",
      fx: { name: 5, mood: -5, cash: 1200 },
    }),
  ),
  hotmic: visit(
    "A live microphone",
    (c) =>
      `You said something about the viewers during the weather. It was one word, and it was heard from coast to coast. ${c.boss}, who runs the station, has brought a statement and a pen.`,
    { when: star },
    () => ({
      label: "Apologise in your own words",
      line: "You said you’d been tired and rude. Eleven viewers wrote in to say they’d called you the same.",
      fx: { trust: 5, name: 5, ratings: -3 },
    }),
    () => ({
      label: "Say it was “buffet”",
      odds: 45,
      line: "The word “buffet” had its best week since records began. Nobody could prove a thing.",
      fx: { name: 9, ratings: 8 },
      miss: [
        "An expert on lips was found. He had a very good week.",
        { trust: -14, name: 6, ratings: -6 },
      ],
    }),
  ),
  floor: visit(
    "The set",
    (c) =>
      `A lighting rig has come down on the empty set. It had been reported twice. ${c.camera}, who was nearly under it, has both notes. The station would prefer one.`,
    { when: working },
    (c) => ({
      label: `Stand with ${c.Cam}`,
      line: "You wouldn’t go on until it was fixed. They showed a film about canals for three nights, and then they fixed it.",
      fx: { crew: 20, ratings: -5, trust: 3 },
    }),
    () => ({
      label: "Read the station’s version",
      line: "“A minor incident.” The crew have stopped telling you when your collar’s up.",
      fx: { crew: -20, cash: 2000 },
    }),
  ),
  poach: visit(
    "The other side",
    (c) =>
      `${c.rival}’s channel wants you. It’s $12,000 to sign, and a mug. ${c.Cam}, who has filmed you from the start, asks if there’s room for two.`,
    { when: (c) => star(c) && c.m.name >= 30 },
    () => ({
      label: "Go, and take your crew",
      line: "You arrived with nine people and a kettle. Your old mug was in the yard by lunchtime.",
      fx: { cash: 9000, crew: 20, rival: -10, name: 4 },
    }),
    () => ({
      label: "Go alone",
      line: "You got the whole amount. Your first camera operator there asked you to spell your name.",
      fx: { cash: 12000, crew: -25, name: 4 },
    }),
    () => ({
      label: "Stay, and let it be known",
      line: "It was on your boss’s desk before you were. They found some money in a drawer.",
      fx: { cash: 4000, crew: 5 },
    }),
  ),
  stalker: visit(
    "The same seat",
    () =>
      "The same person is in the front row every night. They’ve started sending you drawings of your house. They’re quite good drawings.",
    { when: (c) => star(c) && c.m.name >= 35 },
    () => ({
      label: "Go to the police, and move your routine",
      line: "You take a different road each night now. An officer rings on Fridays. You’ve stopped opening the big envelopes.",
      fx: { mood: -6, strain: 6, cash: -1500 },
    }),
    () => ({
      label: "Say nothing and carry on",
      line: "One night they were in the kitchen. They’d made tea. It took forty minutes for anybody to come.",
      fx: { mood: -12, strain: 20, peer: -6 },
    }),
  ),
  politics: visit(
    "A face people know",
    (c) =>
      `A party wants a candidate people already let into their living rooms. That’s you. ${c.Cam}, who films you, asks if you’ll still be allowed to ask questions.`,
    {
      when: (c) =>
        c.m.name >= 40 &&
        c.m.trust >= 50 &&
        c.s.age < 62 &&
        !c.s.politics?.candidate &&
        !c.s.politics?.role &&
        !inOffice(c.s),
    },
    () => ({
      label: "Say you’ll think about it in public",
      line: "You thought about it in every newspaper. The door’s open, under Politics. People have started asking what you’d do about the bins.",
      fx: { name: 4, trust: -4 },
      then: (c) => {
        const p = enterPolitics(c.s);
        gain(p, "voice", 30);
        gain(p, "standing", 12);
      },
    }),
    () => ({
      label: "Ask them who else said no",
      line: "You read out the list at ten o’clock. It was longer than the party.",
      fx: { trust: 8, ratings: 5 },
    }),
  ),
  // The one coming up behind you.
  junior_first: visit(
    "Your first researcher",
    (c) =>
      `${c.junior} is twenty-two and has been given to you. They’ve watched everything you’ve ever done. They’ve brought a list of the ones they’d have done differently.`,
    { when: (c) => working(c) && c.s.age >= 28 },
    (c) => ({
      label: "Read the list",
      line: `Three of them were right. You said which three. ${c.Junior} still has the piece of paper.`,
      fx: { junior: 22, craft: 4 },
    }),
    (c) => ({
      label: "Send them for coffee",
      line: `${c.Junior} went, and came back with the right order, and a look you’d worn yourself.`,
      fx: { junior: -18, mood: 1 },
    }),
  ),
  junior_break: visit(
    "Their first slip",
    (c) =>
      `${c.junior}, your researcher, has put the wrong man’s photograph on the news. He’s a dentist. He’s now known to millions as the Harbour Strangler. Somebody has to have approved it.`,
    { after: ["junior_first", null, 2], when: working, soon: true },
    (c) => ({
      label: "Say it was you",
      line: `You went to see the dentist yourself. He did your teeth, in silence. ${c.Junior} saw the whole thing from the car.`,
      fx: { junior: 30, trust: -7, mood: -2 },
    }),
    (c) => ({
      label: `Say it was ${c.Junior}`,
      line: `It was. ${c.Junior} went to local radio for four years, and got very, very good.`,
      fx: { junior: -35, trust: 2 },
    }),
  ),
  junior_return: visit(
    "The name above yours",
    (c) =>
      `${c.junior}, who you once sent down to local radio, runs the evening schedule now. They’ve kept the photograph of the dentist. They’ve kept it on the wall.`,
    { after: ["junior_break", 1, 7], when: working, soon: true },
    (c) => ({
      label: "Apologise",
      line: `“I know,” said ${c.Junior}. “You were frightened. I’ve done it to two people since.” It was moved to a drawer.`,
      fx: { junior: 30, mood: 2 },
    }),
    (c) => ({
      label: "Say it made them",
      line: `${c.Junior} agreed that it had. You do the late shift now, including the farming.`,
      fx: { junior: -10, ratings: -14, mood: -5 },
    }),
  ),
  junior_chair: visit(
    "What they’d like to know",
    (c) =>
      `${c.junior}, who you once covered for, has been offered your job. They’ve come to your kitchen to tell you before the station does. They haven’t said yes.`,
    {
      after: ["junior_break", 0, 10],
      when: (c) => star(c) && c.s.age >= 44,
      soon: true,
    },
    (c) => ({
      label: "Tell them to take it",
      line: `You handed it over on air. You showed ${c.Junior} where the chair sticks. They asked you back every New Year, and meant it.`,
      fx: { cash: 15000, trust: 14, junior: 25, mood: 6 },
      then: (c) => {
        if (c.m.post)
          leave(
            c.s,
            "replaced",
            "You left by the front door. The whole floor had come down to hold it.",
          );
      },
    }),
    (c) => ({
      label: "Ask them to wait two years",
      line: `${c.Junior} waited. They did the two years on breakfast, smiling. You could tell what it cost. You’d been up at three yourself.`,
      fx: { junior: -12, ratings: 5 },
    }),
  ),
  // War, after the war.
  fireworks: visit(
    "New Year’s Eve",
    (c) =>
      `Somebody lets off a firework. You’re under the table before you’ve thought about it. You’ve brought ${c.peer || c.friend} down with you. They have trifle in their hair.`,
    { when: (c) => c.m.trips >= 1 && c.m.strain >= 25 },
    (c) => ({
      label: "Tell them what it’s like",
      line: `You talked under the table until it got light. ${c.peer || c.friend} asked two questions, and both were good ones.`,
      fx: { strain: -18, peer: 12, friend: 6, mood: 3 },
    }),
    () => ({
      label: "Make a joke about the trifle",
      line: "Everybody laughed. You went round the house afterwards, checking the windows.",
      fx: { strain: 8, mood: -4, peer: -6 },
    }),
  ),
  butter: visit(
    "The smallest room",
    (c) =>
      `${c.peer} has found you asleep in the bath again, in your clothes, with your boots on. They’ve sat down on the floor. “I want the one who went. Where did you leave them?”`,
    { when: (c) => !!c.peer && c.m.trips >= 2 && c.m.strain >= 40 },
    (c) => ({
      label: "Promise to stop going, and get help",
      line: `You rang a number that afternoon, with the door open. It was eighteen months before you slept in the bed all night. ${c.peer} kept count.`,
      fx: { strain: -35, peer: 22, cash: -1200 },
    }),
    (c) => ({
      label: "Say you’re fine",
      line: `${c.peer} put a pillow in the bath, and has stopped asking. It’s very quiet, and you know quite a lot about quiet.`,
      fx: { strain: 6, peer: -22, mood: -7 },
    }),
  ),
  recital: visit(
    "The third recital",
    (c) =>
      `You missed the last two. ${c.kid} is on at four. The desk has rung. Something’s happening, a long way off, and there’s a plane at three.`,
    { when: (c) => !!c.kid && (c.m.post === "foreign" || c.m.trips >= 2) },
    (c) => ({
      label: "Stay for the recital",
      line: `${c.Rival} got the story. You got four minutes of a recorder, aimed at you. You’d do it again.`,
      fx: { kids: 16, rival: -4, name: -3, mood: 5 },
    }),
    (c) => ({
      label: "Get the plane",
      line: `You were on at four as well. They’d wheeled a television into the hall. ${c.kid} played facing it.`,
      fx: { kids: -18, name: 9, strain: 6, mood: -5 },
    }),
  ),
  sofa_child: visit(
    "The tape",
    (c) =>
      `${c.kid} has found the tape your captors made. Somebody at school had it. ${c.kid} has watched it eleven times, and wants to know why you look so bored.`,
    { when: (c) => !!c.kid && c.m.held > 0 },
    (c) => ({
      label: "Watch it with them",
      line: `You said which bits were acting. ${c.kid} held the remote, and stopped it after a while, which was sooner than you’d have guessed.`,
      fx: { kids: 15, strain: -10, mood: 2 },
    }),
    (c) => ({
      label: "Take it away",
      line: `${c.kid} had made a copy. You can hear it through the wall, sometimes, quite low.`,
      fx: { kids: -12, strain: 8 },
    }),
  ),
  visa: visit(
    "A letter, please",
    (c) => {
      const w = asking(c);
      return `${c.fixer(w)}, who got you in and out of ${wars[w][0]}, writes for the first time without a joke. Their name’s on a wall. They need a visa, a guarantor and $3,000 by Friday.`;
    },
    { when: asking, soon: true },
    (c) => ({
      label: "Pay, and sign for them",
      line: `${c.Fixer(asking(c))} stepped off the plane with one bag and your old boots. They slept on your sofa for a year and corrected your maps.`,
      fx: { cash: -3000, mood: 8, strain: -12 },
      then: () => {
        c.m.fixers[asking(c)]!.fate = "here";
      },
    }),
    (c) => ({
      label: "Ask the station to help",
      odds: 55,
      line: "You stood in the boss’s office until they signed. The station called it a great day for the station.",
      fx: { crew: 5, trust: 3, mood: 5 },
      miss: [
        "It went to legal, who were very sympathetic. Friday came. The phone in that flat was answered, for a while, by somebody else.",
        { strain: 20, mood: -14 },
      ],
      then: (_, won) => {
        c.m.fixers[asking(c)]!.fate = won ? "here" : "lost";
      },
    }),
    (c) => ({
      label: "Say you can’t get involved",
      line: `${c.Fixer(asking(c))} wrote back to say they quite understood. It was the understanding you couldn’t get past. There were no more letters.`,
      fx: { strain: 18, mood: -12 },
      then: () => {
        c.m.fixers[asking(c)]!.fate = "lost";
      },
    }),
  ),
  sister: visit(
    "Somebody at reception",
    (c) =>
      `It’s the sister of ${c.fixer(lost(c))}, who worked for you in ${wars[lost(c)][0]}. She’s come a long way with a folder. She wants to hear it from you. She’s seen the programmes, and never once heard the name.`,
    { when: (c) => !!lost(c) && c.s.age >= (c.m.tripped ?? 0) + 2 },
    () => ({
      label: "Tell her everything",
      line: "You told her what you’d done and hadn’t. She wrote it all down, and checked the spelling of your name. She didn’t shake hands. She did say thank you.",
      fx: { strain: -12, mood: -6, trust: 5 },
    }),
    () => ({
      label: "Say you don’t know what happened",
      line: "She closed the folder. “I know what happened,” she said. “I wanted to see if you did.”",
      fx: { strain: 20, mood: -12 },
    }),
  ),
  names: visit(
    "A name on a wall",
    (c) =>
      `The station’s putting up a plaque to its war reporters. It has your name on it. It doesn’t have ${c.fixer(lost(c))}. They were freelance, somebody explains.`,
    { after: ["sister", null, 5], when: lost },
    () => ({
      label: "Have your name taken off",
      line: "There’s a gap on the plaque, with two screw holes. People ask about it. That’s the point of it.",
      fx: { trust: 10, strain: -10, crew: 8 },
    }),
    () => ({
      label: "Pay to have theirs added",
      line: "It’s at the bottom, in slightly newer brass. You clean it yourself. Nobody’s ever asked why.",
      fx: { cash: -700, strain: -12, mood: 3 },
    }),
  ),
  desk: visit(
    "The new foreign editor",
    (c) =>
      `${c.fixer(safe(c))}, who once got you through ${wars[safe(c)][0]}, runs the foreign desk now. They want to send a twenty-four-year-old somewhere bad. They’ve asked what you’d have needed to hear.`,
    { after: ["visa", null, 7], when: safe },
    (c) => ({
      label: "“That you’re allowed to say no.”",
      line: `${c.Fixer(safe(c))} wrote it on the whiteboard, and underlined it. It hasn’t been rubbed off. Two people have used it.`,
      fx: { strain: -10, trust: 4, mood: 6 },
    }),
    (c) => ({
      label: "“Bring your own boots.”",
      line: `${c.Fixer(safe(c))} laughed until they had to sit down. Then neither of you said anything for a bit.`,
      fx: { mood: 7, strain: -5 },
    }),
  ),
  subject: visit(
    "The person in the picture",
    (c) =>
      `Somebody’s written to you from ${wars[c.m.shot!.war][0]}. They were in the picture you showed. They’ve never earned a cent from it, and it’s on a tote bag. They’d like to meet.`,
    {
      when: (c) => c.m.shot?.shown && c.s.age >= c.m.shot.age + 7,
    },
    () => ({
      label: "Go, and take the money from it",
      line: "You brought every fee it had ever earned you. They counted it, and gave you lunch. Then they showed you some other pictures, in which everybody was laughing.",
      fx: { cash: -4000, strain: -18, trust: 7, mood: 5 },
    }),
    () => ({
      label: "Go, and listen",
      line: "They told you what had happened five minutes before, and five minutes after. You’d only ever had the one second.",
      fx: { strain: -8, mood: -2, craft: 4 },
    }),
    () => ({
      label: "Send a signed print",
      line: "It came back. They’d signed it too, across your name.",
      fx: { strain: 12, mood: -9 },
    }),
  ),
  drawer: visit(
    "The tape in the drawer",
    (c) =>
      `A court is hearing about ${wars[c.m.shot!.war][0]}. The general says nobody was there. You were there. You have the picture you never showed, in the drawer with the batteries.`,
    {
      when: (c) => c.m.shot && !c.m.shot.shown && c.s.age >= c.m.shot.age + 9,
    },
    () => ({
      label: "Give it to the court",
      line: "It was shown once, to nine judges, with the blinds down. The general asked for water. It’s back in the drawer.",
      fx: { trust: 14, strain: -15, name: 5, mood: 2 },
    }),
    () => ({
      label: "Say you lost it",
      line: "He got off two of the charges. You moved the batteries.",
      fx: { strain: 18, mood: -11 },
    }),
  ),
  // Home and money.
  partner_diary: visit(
    "In the diary",
    (c) =>
      `${c.peer} has written “dinner” in your diary, with their own surname, like a source. You’ve moved it three times. Tonight the minister’s resigned.`,
    { when: (c) => !!c.peer && working(c) },
    (c) => ({
      label: "Go to dinner",
      line: `${c.peer} had prepared questions. You answered every one. They said you’d given them nothing they could use, and held your hand.`,
      fx: { peer: 15, ratings: -4, mood: 4 },
    }),
    () => ({
      label: "Go to work",
      line: "You were very good on the minister. There was a plate in the oven, with a by-line.",
      fx: { peer: -14, name: 5, ratings: 4 },
    }),
  ),
  parent_tapes: visit(
    "Every single one",
    (c) =>
      `${c.parent} has recorded every programme you’ve ever been on. There are four hundred tapes, labelled by tie. ${c.parent} wants to watch the good ones with you, and thinks they’re all good ones.`,
    { when: (c) => !!c.parent && working(c) && c.s.age >= 30 },
    (c) => ({
      label: "Take a week off, and watch",
      line: `You got as far as the blue ties. ${c.parent} knew what you were going to say, and said it with you.`,
      fx: { mood: 9, energy: -10, strain: -5 },
    }),
    () => ({
      label: "Say you’ll do it at Christmas",
      line: "You were reading the news at Christmas. It’s on tape three hundred and ninety.",
      fx: { mood: -4, name: 2 },
    }),
  ),
  grown_war: visit(
    "Runs in the family",
    (c) =>
      `${c.grown} has signed up with a news agency. The flight’s on Sunday, to somewhere with a hotel roof. Your old vest is packed. ${c.grown} wanted to tell you in person.`,
    { when: (c) => !!c.grown && c.m.trips >= 2 },
    (c) => ({
      label: "Teach them everything by Sunday",
      line: `Which wall. Which side of the car. How to say “press” in nine languages. You didn’t sleep until ${c.grown} rang, and ${c.grown} rang late.`,
      fx: { kids: 0, strain: 8, mood: 3, craft: 2 },
    }),
    (c) => ({
      label: "Tell them about the bath",
      line: `You told ${c.grown} all of it, for the first time. ${c.grown} still went, came home after one tour, and rang you from the airport to say so.`,
      fx: { strain: -12, mood: 4 },
    }),
  ),
  // Off air.
  lighthouse: visit(
    "Celebrity Lighthouse",
    () =>
      "Eight people who used to be on television will live in a lighthouse for six weeks. There’s one bed. They’d like you to be “the difficult one”. It pays $20,000.",
    { when: (c) => off(c) && c.m.name >= 15 },
    () => ({
      label: "Be difficult",
      line: "You ate somebody’s jam on the first night. You’re the most famous you’ve ever been. Children do your walk.",
      fx: { cash: 20000, name: 25, trust: -12, mood: -5 },
    }),
    () => ({
      label: "Go, and be yourself",
      line: "You fixed the light and read to the others. You were voted off second. Old women stop you in the street to say well done.",
      fx: { cash: 20000, name: 8, trust: 12, mood: 4 },
    }),
    () => ({
      label: "Say no",
      line: "They got somebody who looks like you. You watched every episode.",
      fx: { mood: -2, trust: 3 },
    }),
  ),
  junior_call: visit(
    "One more go",
    (c) =>
      `${c.junior}, who used to work for you, has a show of their own. One of the presenters has walked out. ${c.Junior} rang you first. “I remember who was decent to me.”`,
    {
      when: (c) => off(c) && c.m.junior >= 70 && c.m.moved < c.s.age,
      soon: true,
    },
    () => ({
      label: "Get the good shoes out",
      line: "You were back on at six on Monday. Your hands shook until the music, and then they didn’t.",
      fx: { name: 10, mood: 10 },
      then: (c) => {
        delete c.m.cold;
        take(c.s, "sofa", 0.9, 2);
      },
    }),
    () => ({
      label: "Say you’re happier now",
      line: "You were surprised to hear yourself say it. You checked, and it was true.",
      fx: { mood: 7, strain: -8 },
    }),
  ),
  podcast: visit(
    "The garden shed",
    (c) =>
      `${c.camera}, who filmed you for years, has put a microphone in a shed. They’d like the two of you to talk about what really happened on air. It would cost $900, and some friendships.`,
    { when: (c) => off(c) && c.m.jobs.length > 1 && c.m.crew >= 50 },
    (c) => ({
      label: "Tell the stories straight",
      line: `It has more listeners than the programme you used to do. ${c.Cam} does the sound effects with a bucket.`,
      fx: { cash: -900, name: 12, trust: 9, crew: 10, mood: 6 },
    }),
    (c) => ({
      label: "Say let it lie",
      line: `${c.Cam} kept the shed. It has tomatoes in it, and the microphone, just in case.`,
      fx: { mood: 1, crew: -3 },
    }),
  ),
  shopping: visit(
    "Channel Ninety-One",
    () =>
      "A shopping channel would like you to sell porcelain hens at night. Your old face, their hens. It’s $9,000 for the run. You’d have to describe each one as “limited”.",
    { when: off },
    () => ({
      label: "Sell the hens",
      line: "You sold eleven thousand. Lonely people rang in to talk to you, and bought a hen so they could. You gave the last night’s money back.",
      fx: { cash: 9000, name: 4, trust: -3, mood: -3 },
    }),
    () => ({
      label: "Keep your evenings",
      line: "You had supper at supper time. It gets dark very gradually. You’d never seen it do that.",
      fx: { mood: 6 },
    }),
  ),
  // Long afterwards.
  obituary: visit(
    "Copy for approval",
    (c) =>
      `The station has already written your obituary, to be ready. By mistake, ${c.Cam}, who filmed you, has been asked to send it to you. It has you dying “after a short illness”, and leaves out the ${treasured(c)}.`,
    { when: (c) => c.s.age >= 60 && c.m.jobs.length > 2 },
    (c) => ({
      label: `Put the ${treasured(c)} in`,
      line: "You sent back two small corrections and a better photograph. They asked if you’d read it out yourself, to save time.",
      fx: { mood: 7 },
    }),
    () => ({
      label: "Ask who wrote it",
      line: "It was somebody of twenty-three, who was mortified. You bought lunch, and filled in some things they’d left out.",
      fx: { mood: 5, trust: 3 },
    }),
  ),
  rival_bench: visit(
    "Two chairs",
    (c) =>
      `${c.rival}, your old rival, lives in a home for retired performers now. Most faces have gone. Yours hasn’t. ${c.Rival} has told the nurses you’re after the job.`,
    { when: (c) => c.s.age >= 66 },
    (c) => ({
      label: "Visit, and be after their job",
      line: `You read the news to each other on Thursdays. ${c.Rival} corrects you. On a good day they let you have the headlines.`,
      fx: { rival: 30, mood: 5 },
    }),
    (c) => ({
      label: "Send the tape of the old days",
      line: `${c.Rival} plays it in the lounge. They all boo you, every time, with tremendous joy.`,
      fx: { rival: 10, mood: 2 },
    }),
  ),
  demolition: visit(
    "Studio Four",
    (c) =>
      `They’re pulling down the old studio. ${c.Cam}, retired from cameras, has a hard hat for each of you. There’s a skip with your whole working life in it. You may take one thing.`,
    { when: (c) => c.s.age >= 68 && c.m.jobs.length > 1 },
    () => ({
      label: "The red light from above the door",
      line: "You wired it up in the hall. When it’s on, people lower their voices. Nobody’s told them to.",
      fx: { mood: 7 },
    }),
    () => ({
      label: "The tape you were ashamed of",
      line: "You watched it that night. It was shorter than you remembered. You rang somebody up and said sorry, and they’d forgotten.",
      fx: { mood: 4, strain: -12 },
    }),
  ),
};

// What comes out, if you’re known enough for anybody to look.
type Break = [string, (c: Ctx) => string, (c: Ctx) => unknown];
const own = (d: Dirt) => (c: Ctx) => c.m.dirt.includes(d);
export const breaks: Record<string, Break> = {
  faked: [
    "The untrimmed tape",
    (c) =>
      `The papers have the full tape of something you made look better than it was. You can hear yourself say “and again, please”. ${c.camera}, who filmed it, has been asked who gave the order.`,
    own("faked"),
  ],
  leak: [
    "An old invoice",
    (c) =>
      `A newspaper has closed, and somebody’s bought its files. There’s a page of things you told them about ${c.rival}, who worked beside you, with your initials and the fee.`,
    own("leak"),
  ],
  freebie: [
    "The kitchen",
    () =>
      "Somebody has asked who paid for your kitchen. It’s a very nice kitchen. It was in a magazine. So was the company that gave it to you, and so was what you’d said about them.",
    own("freebie"),
  ],
  cruel: [
    "Where are they now?",
    () =>
      "A person you once laughed at on television has written a book. Chapter one is the show. Chapter two is the year after. It’s well written, and it isn’t even unkind.",
    own("cruel"),
  ],
  fixer: [
    "The notebook",
    (c) =>
      `Your captors’ notebook has turned up in a market. Your answers are in it. Under ${lost(c) ? c.fixer(lost(c)) : "your fixer"}, in your words, it says what the job was, and the address.`,
    (c) => own("fixer")(c) && !!lost(c),
  ],
  record: [
    "A younger face",
    () =>
      "They’ve found your police photograph. It’s from before. You look about twelve. It’s on the front page beside one of you in a good jacket, asking a question about crime.",
    (c) => !!c.s.crime?.record.length && c.m.route !== "known",
  ],
  affair: [
    "The hotel lift",
    (c) =>
      `There’s a photograph of you in a hotel lift with ${c.s.lovers?.affair?.name ?? "somebody"}. ${c.peer || "Your partner"} has seen it. So has the man who does the crossword.`,
    (c) => !!c.peer && !!c.s.lovers?.affair,
  ],
  habit: [
    "Unsteady",
    () =>
      "There’s a clip of you holding on to the weather map. It had been a long lunch, and a long year. They’ve slowed it down and put music to it.",
    (c) => c.s.habits?.drink?.hooked || c.s.habits?.drugs?.hooked,
  ],
  print: [
    "A story you got wrong",
    () =>
      "Somebody has dug out a piece from your newspaper days. It was false, and you’d been told so. The person you wrote about is sitting in reception, in a suit.",
    (c) => c.s.press?.clips.some((r) => wrong(c.s, r)),
  ],
};
for (const [key, [title, text, when]] of Object.entries(breaks))
  visits["break_" + key] = {
    title,
    text,
    when: (c) => working(c) && c.m.name >= 30 && when(c),
    options: (c) => {
      const deny = Math.round(
        Math.min(70, Math.max(10, 15 + c.m.crew / 3 + c.m.rival / 5)),
      );
      return [
        {
          label: "Say it’s true, on air",
          line: "You said it was true, and what you’d done, and that nobody had made you. It took two minutes. There was a bad month. Then people started nodding at you in shops.",
          fx: { trust: 6, name: 4, ratings: -12, mood: -4 },
        },
        {
          label: "Deny it · or lose the job",
          odds: deny,
          line: "You denied it, and everyone you work with said nothing at all. You know who they are. So do they.",
          fx: { crew: -12, ratings: 4, mood: -3 },
          miss: [
            "You denied it at six. By nine there was a second witness. Your name was off the door before your coat was.",
            { trust: -25, name: 6, mood: -8 },
          ],
          out: "miss",
        },
        key === "faked" || key === "freebie"
          ? {
              label: `Let ${c.Cam} take the blame`,
              line: `${c.camera} had filmed you since the beginning. They cleared their locker on a Wednesday. You still have a job. You have to hold your own umbrella.`,
              fx: { crew: -50, trust: -5, mood: -9 },
            }
          : {
              label: "Say nothing, and wait",
              line: "You waited. A prince fell off a horse, and they forgot you by the weekend. A few of them didn’t.",
              fx: { trust: -9, ratings: -4, mood: -3 },
            },
      ];
    },
  };
