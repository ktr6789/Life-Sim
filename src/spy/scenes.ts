import type { Life } from "../life";
import { children } from "../relationships/parenting";
import { familyParents } from "../relationships/shared";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import type { Spy } from "./state";
import { sourceScenes } from "./sourceScenes";

export type Context = {
  s: Life;
  p: Spy;
  peer: string;
  friend: string;
  child: string;
  parent: string;
  mole: string;
};
export type Line = string | ((c: Context) => string);
export type Effects = {
  mood?: number;
  heat?: number;
  cash?: number;
  friend?: number;
  peer?: number;
  briefs?: number;
  official?: number;
  source?: [number, number];
  next?: [string, number];
};
type Answer = [
  label: string,
  fx: Effects,
  result: Line,
  risk?: [number, Effects, Line],
];
export type Scene = {
  title: string;
  text: Line;
  when?: (c: Context) => boolean;
  due?: true;
  after?: true | "either";
  answers: Answer[];
};
export const parentOf = (s: Life) =>
  familyParents(s).find((id) => s.people[id].lostAt > s.age);
const partnered = ({ s, p }: Context) =>
  s.dating && p.partner?.name === s.people.peer.name;
const senior = ({ p }: Context) =>
  p.post === "station chief" ||
  p.post === "head of the service" ||
  p.post === "ambassador";
const office: Record<string, Scene> = {
  drop: {
    title: "Lost property",
    text: "Your dead drop has been handed in at the bus depot. The clerk wants a description of the contents. You were expressly forbidden to look.",
    answers: [
      [
        "Claim it unopened",
        { briefs: 1 },
        "The clerk recognised the wrapping. Your office buys it by the mile.",
        [
          35,
          { heat: 2 },
          "The depot rang the number on the parcel. The call came through to your desk.",
        ],
      ],
      [
        "Let it go",
        { mood: -2 },
        "After ninety days the director bought it back at auction.",
      ],
    ],
  },
  glass: {
    title: "The bottom drawer",
    text: "Ilven has started missing the afternoon briefings. He asks you for a clean mug. You can smell the contents from the door.",
    answers: [
      [
        "Offer to cover while he takes leave",
        { mood: -2, next: ["return", 3] },
        "You did both shifts. Ilven sent a postcard from his sister’s. He said he’d write again.",
      ],
      [
        "Give the duty officer the facts",
        { heat: -1 },
        "They took him off the rota. He came back on Saturday to collect his mug.",
      ],
    ],
  },
  return: {
    title: "A clean mug",
    due: true,
    text: "Ilven has written again. He’s back at work, in a library. He needs a reference for a permanent post.",
    answers: [
      [
        "Describe what he did well",
        { mood: 4 },
        "You remembered how he could find a missing page in a room full of paper. They kept him.",
      ],
      ["Give dates only", { mood: -1 }, "His reply was just as short."],
    ],
  },
  cuts: {
    title: "Petty cash",
    text: "The budget has been cut by a fifth. The drivers are due a rise. The director has already ordered the wine.",
    answers: [
      [
        "Cancel the wine",
        { heat: 1, mood: 3 },
        "The drivers had their rise. The director drank tap water in a very small glass.",
      ],
      [
        "Cut the night service",
        { official: 1, mood: -3 },
        "The accounts balanced. You passed two drivers walking home in the rain.",
      ],
    ],
  },
  order: {
    title: "As instructed",
    text: "The minister wants the word ‘voluntary’ put back into the account of the dock evictions. You saw the photographs.",
    answers: [
      [
        "Refuse to sign",
        { heat: 1, briefs: 1 },
        "The photographs went in as an appendix. Your invitation to lunch was withdrawn.",
      ],
      [
        "Sign it",
        { official: 1, mood: -5 },
        "You learnt how little room a signature takes up under a lie.",
      ],
    ],
  },
  wedding: {
    title: "The seating plan",
    text: "At a wedding you’re down as a carpet buyer called Tarev. Your neighbour at dinner has brought samples.",
    answers: [
      [
        "Place a small order",
        { cash: -240, heat: -1 },
        "Six weeks later a runner arrived for the hall. The invoice was for Tarev.",
      ],
      [
        "Admit you’ve left the business",
        { mood: 1 },
        "Your neighbour took your hand. “The imports,” he said. You nodded.",
      ],
    ],
  },
  flat: {
    title: "The light fitting",
    text: "The embassy flat has a listening device in the ceiling. The caretaker wants to know whether to put it down as electrical work.",
    answers: [
      [
        "Move the meeting",
        { cash: -350, briefs: 1 },
        "You hired a church hall. Halfway through, the choir arrived.",
      ],
      [
        "Call the whole thing off",
        { heat: -1 },
        "The only thing recorded was the caretaker asking for a ladder.",
      ],
    ],
  },
  dog: {
    title: "Consular assistance",
    when: ({ p }) => p.post !== "ambassador",
    text: "The ambassador’s dog has crossed the border without papers. A junior official in Kestane has given it a temporary rank.",
    answers: [
      [
        "Recognise the rank",
        { official: 1 },
        "The dog came back in a staff car. You had to salute.",
      ],
      [
        "Leave it to the ambassador",
        { mood: 2 },
        "The ambassador spent the afternoon in a field with a piece of ham.",
      ],
    ],
  },
  recruit: {
    title: "An excellent opportunity",
    text: "A man offers to recruit you for your own service. He has a leaflet. You wrote it.",
    answers: [
      [
        "Hear the whole pitch",
        { briefs: 1 },
        "He got to the pension. You made a note to correct the figures.",
      ],
      [
        "Show your pass",
        { heat: -1 },
        "He looked relieved. It was his first morning.",
      ],
    ],
  },
  flag: {
    title: "Half mast",
    text: "Two notices arrive about the president of Orvela. One announces a death. The other announces a tennis result.",
    answers: [
      [
        "Wait for the doubles score",
        { official: 1 },
        "The president lost in straight sets and gave a short interview.",
        [
          25,
          { heat: 1 },
          "It was a repeat. The whole street saw you lowering the flag late.",
        ],
      ],
      [
        "Keep the flag indoors",
        { mood: -1 },
        "You sent the pole for inspection.",
      ],
    ],
  },
  translation: {
    title: "One small word",
    text: "The two versions of the fisheries agreement put the same island on different sides of the line. The photographers are here.",
    answers: [
      [
        "Keep everyone for another night",
        { cash: -450, official: 1 },
        "At breakfast the island became a joint weather station.",
      ],
      [
        "Postpone the signing",
        { heat: 1 },
        "The photographers took a splendid picture of the empty chairs.",
      ],
    ],
  },
  lift: {
    title: "A lift down",
    text: "The porter is being dismissed for knowing too much. You’ve just been asked to show his replacement round.",
    answers: [
      [
        "Recommend him for records",
        { briefs: 1 },
        "He found a pension file that had been missing since before you arrived.",
      ],
      [
        "Take up a collection",
        { cash: -100, mood: 2 },
        "He bought a fishing rod and sent a very long description of it.",
      ],
    ],
  },
  storm: {
    title: "Collect call",
    text: "The consular line is down. Three stranded visitors have got through on your own number. One wants to know the score.",
    answers: [
      [
        "Pay for a room",
        { cash: -190, official: 1 },
        "They shared a room above the station. The one who asked about the score sent the money to charity.",
      ],
      [
        "Stay on the line",
        { mood: -2 },
        "You listened to the rain on a tin roof for most of the night.",
      ],
    ],
  },
  basement: {
    title: "The ankle window",
    when: ({ p }) => p.post === "basement clerk",
    text: "A pair of shoes stops at your window. A voice asks whether you still have the original orders for the recall.",
    answers: [
      [
        "Pass up a copy",
        { heat: -2 },
        "The shoes went straight to the minister’s office.",
      ],
      [
        "Leave them in the file",
        { mood: 1 },
        "You pushed a pot of basil in front of the window.",
      ],
    ],
  },
  clerk: {
    title: "A second chair",
    when: senior,
    text: "Your deputy wants to sit in on the closed meetings. The last deputy was still taking coats after nine years.",
    answers: [
      [
        "Make room",
        { briefs: 1, next: ["deputy", 4] },
        "You asked for a second chair. Your deputy promised you a frank appraisal in four years.",
      ],
      [
        "Keep the door shut",
        { heat: -1 },
        "Your deputy applied for a transfer before the coats were collected.",
      ],
    ],
  },
  deputy: {
    title: "The frank appraisal",
    due: true,
    text: "Your old deputy sends the promised report on your leadership. There’s a whole page on what happened when people disagreed with you.",
    answers: [
      [
        "Send it to the next intake",
        { mood: 3 },
        "The trainees underlined different sentences from the ones you’d marked.",
      ],
      [
        "Put it away",
        { mood: -2 },
        "You knew which page it was by the crease.",
      ],
    ],
  },
  opposite: {
    title: "The spare umbrella",
    text: "Sorrelle from the Kestane delegation waits outside in the rain. You’ve spent a week calling each other unreasonable. There’s room under your umbrella.",
    answers: [
      [
        "Walk to the station together",
        { heat: 1, next: ["postcard", 3] },
        "By the station you were laughing. Sorrelle offered to send you the recipe for the buns at the talks.",
      ],
      [
        "Send the car back",
        { official: 1 },
        "The receipt came back signed ‘Your unreasonable colleague’.",
      ],
    ],
  },
  postcard: {
    title: "A pinch of salt",
    due: true,
    text: "Sorrelle’s recipe arrives on the back of a photograph of the two of you. There’s an invitation to supper at the bottom.",
    answers: [
      [
        "Go as a friend",
        { mood: 5, next: ["supper", 9] },
        "You burnt the first batch together. You agreed to meet again when the photograph was ten years old.",
      ],
      [
        "Send a formal thank you",
        { mood: -2 },
        "You wrote ‘Dear colleague’ on the third attempt.",
      ],
    ],
  },
  supper: {
    title: "The second batch",
    due: true,
    text: "Sorrelle has booked the same kitchen for your reunion. There’s a fresh photograph on the fridge. Both of you look older than you feel.",
    answers: [
      [
        "Bring the old photograph",
        { mood: 6 },
        "You put them side by side. Neither of you had learnt to stand up straight.",
      ],
      [
        "Cancel",
        { mood: -3 },
        "A tin of buns came by post. One had your initials in icing.",
      ],
    ],
  },
  caught: {
    title: "A name in the visitors’ book",
    after: "either",
    when: ({ p }) => p.hunt === "right",
    text: ({ mole }) =>
      `${mole}, the colleague you caught, wants you to confirm that the bargain was for a brother’s freedom. The file says cash.`,
    answers: [
      [
        "Give a statement",
        { heat: 1, mood: 3 },
        "The word ‘cash’ was struck out. The conviction stood.",
      ],
      [
        "Say nothing",
        { mood: -3 },
        "You kept the letter in the drawer with your payslips.",
      ],
    ],
  },
  wrong: {
    title: "A gap in the record",
    after: "either",
    when: ({ p }) => p.hunt === "wrong",
    text: "The colleague you wrongly accused needs a reference. Every interview stops at the same blank year.",
    answers: [
      [
        "Admit your mistake in writing",
        { heat: 1, next: ["appeal", 5] },
        "You signed every page. A review was set for five years’ time.",
      ],
      [
        "Pay for a course instead",
        { cash: -600, mood: -2 },
        "The certificate filled one gap. There was still the other one.",
      ],
    ],
  },
  appeal: {
    title: "Back pay",
    due: true,
    text: "The review panel wants to know whether the colleague you accused should receive five years’ back pay.",
    answers: [
      [
        "Speak for the claim",
        { mood: 4 },
        "The money came through. You weren’t invited to the celebration.",
      ],
      [
        "Stay away",
        { mood: -4 },
        "The panel split down the middle. The chair voted against.",
      ],
    ],
  },
};
const home: Record<string, Scene> = {
  trusted: {
    title: "The part you can tell",
    after: "either",
    when: (c) => partnered(c) && !!c.p.partner?.told,
    text: ({ peer }) =>
      `${peer} knows who employed you. “When you said you were frightened, was that the bit I was meant to forget?”`,
    answers: [
      [
        "Talk about that night",
        { peer: 7, mood: 3 },
        "You left out every name. For once that was enough.",
      ],
      [
        "Close the subject",
        { peer: -6 },
        "You heard the spare bed being made up.",
      ],
    ],
  },
  found: {
    title: "The other payslip",
    after: "either",
    when: (c) => partnered(c) && !c.p.partner?.told,
    text: ({ peer }) =>
      `${peer} has found the office number on a payslip. “All that time I thought you were seeing somebody.”`,
    answers: [
      [
        "Own up",
        { peer: -5, mood: 2 },
        "You went through the calendar together. Some of the nights were worse than an affair.",
      ],
      [
        "Call it an allowance",
        { peer: -14, heat: -1 },
        "The payslip stayed on the fridge for a month.",
      ],
    ],
  },
  boundary: {
    title: "An ordinary Thursday",
    after: "either",
    when: (c) =>
      partnered(c) &&
      (c.p.history?.seen.found !== undefined ||
        c.p.history?.seen.trusted !== undefined),
    text: ({ peer, p }) =>
      p.partner?.told
        ? `${peer} wants one night a week when you don’t talk about the office.`
        : `${peer} wants a separate account. The money from the office has made every joint purchase suspect.`,
    answers: [
      [
        "Agree to it",
        { peer: 6, mood: 2 },
        "You wrote down what belonged to each of you. The list ended with Thursdays.",
      ],
      [
        "Ask for more time",
        { peer: -4 },
        "“I gave you years,” came the reply.",
      ],
    ],
  },
  grown: {
    title: "A school form",
    after: "either",
    when: ({ p, s }) =>
      p.asked.includes("child") && children(s).some((c) => c.age >= 18),
    text: ({ child, p }) =>
      `${child} has kept a school form about your work. ${p.childLie ? "There’s a question mark after ‘trade’." : "Someone has written ‘don’t tell the teacher’ in the margin."}`,
    answers: [
      [
        "Explain the two staff passes",
        { mood: 4 },
        "You ended up talking about all the school things you’d missed.",
      ],
      [
        "Say the file is closed",
        { mood: -4 },
        "The form went back in its envelope.",
      ],
    ],
  },
  grownJob: {
    title: "Next of kin",
    after: "either",
    when: ({ s }) => children(s).some((c) => c.age >= 21),
    text: ({ child }) =>
      `${child} has been asked about family connections on a clearance form. The box is two lines long.`,
    answers: [
      [
        "Give the office address",
        { heat: 1, mood: 3 },
        "There was room for the address if you left out the floor.",
      ],
      [
        "Suggest an interview",
        { mood: -1 },
        "It took three appointments and a day off work.",
      ],
    ],
  },
  parents: {
    title: "A proud parent",
    when: ({ s }) => !!parentOf(s),
    text: ({ parent }) =>
      `${parent} has cut a photograph of the delegation out of the paper and put a ring round your head in red pen.`,
    answers: [
      [
        "Ask for it back",
        { heat: -1, mood: -2 },
        "The scissors came out. You were handed your own head.",
      ],
      [
        "Let it go on the wall",
        { heat: 1, mood: 4 },
        "By Sunday it had a frame and a small brass plate.",
      ],
    ],
  },
  friend: {
    title: "The alibi",
    after: "either",
    when: ({ p }) => p.asked.includes("friend"),
    text: ({ friend, p }) =>
      p.friendLie
        ? `${friend} kept the diary. “I covered for you twice. I still don’t know what for.”`
        : `${friend} knows about the service. “Did you ever put my name in a report?”`,
    answers: [
      [
        "Ask to see the file together",
        { friend: 7, heat: 1 },
        "The office sent back a sheet of black rectangles. You laughed until one of you cried.",
      ],
      [
        "Refuse",
        { friend: -8 },
        "Your friend took your spare key off the ring.",
      ],
    ],
  },
  birthday: {
    title: "The empty chair",
    when: ({ s }) => s.dating,
    text: ({ peer }) =>
      `There’s a farewell dinner on ${peer}’s birthday. Your invitation says attendance is voluntary, twice.`,
    answers: [
      [
        "Stay home",
        { peer: 6, heat: 1 },
        "You had cake for breakfast. Nobody rang until noon.",
      ],
      [
        "Go to the dinner",
        { peer: -7, official: 1 },
        "They gave you the chair by the kitchen door. At home the candles were back in the packet.",
      ],
    ],
  },
};
const other: Record<string, Scene> = {
  pretend: {
    title: "An old performance",
    when: ({ s }) =>
      !!(
        s.con?.on?.kind === "spy" || s.con?.past.some((a) => a.kind === "spy")
      ),
    text: "Somebody remembers when you only pretended to be a spy. They want you to do the voice again.",
    answers: [
      [
        "Do the voice",
        { heat: 1, mood: 3 },
        "It got a bigger laugh than the first time.",
      ],
      ["Say it was a long story", { mood: -1 }, "They told it for you."],
    ],
  },
  eye: {
    title: "The other notebook",
    when: ({ s }) => !!s.eye,
    text: "A clerk wants to buy the notes from your private detective work. “It would save us interviewing people.”",
    answers: [
      [
        "Protect the clients",
        { heat: 1, mood: 2 },
        "The clerk had to go out in the rain with a pencil.",
      ],
      [
        "Sell the index",
        { cash: 700, heat: 2 },
        "They paid by the name. You recognised the rate.",
      ],
    ],
  },
  vote: {
    title: "On the record",
    when: ({ s }) => inOffice(s) || seated(s),
    text: "A constituent has asked how much public money goes to the trade office. You know where some of it goes.",
    answers: [
      [
        "Declare your interest",
        { heat: 1, mood: 2 },
        "The chair read your declaration twice before understanding it.",
      ],
      [
        "Refer the question",
        { heat: -1, mood: -2 },
        "The question arrived on your own desk the following week.",
      ],
    ],
  },
  sea: {
    title: "The depth in the channel",
    when: ({ s }) => !!s.sea,
    text: "You know from your time at sea that the new chart is wrong. The delegation has already used it to agree a boundary.",
    answers: [
      [
        "Correct the soundings",
        { briefs: 1 },
        "The boundary moved the width of a fishing boat.",
      ],
      [
        "Request another survey",
        { heat: -1 },
        "You spent a pleasant morning arguing about tides.",
      ],
    ],
  },
  record: {
    title: "The clearance interview",
    when: ({ s }) => !!s.crime?.record.length,
    text: "The interviewer knows about your conviction. He wants to know who in the department vouched for you.",
    answers: [
      [
        "Ask him to check the register",
        { heat: 1 },
        "He found his own initials in the margin.",
      ],
      [
        "End the interview",
        { mood: -3 },
        "Your pass stopped working for the rest of the day.",
      ],
    ],
  },
  rich: {
    title: "A very private lunch",
    when: ({ s }) => !!s.rich && !s.rich.end && s.cash >= 15000,
    text: "The delegation would like a private sponsor. They’ve worked out what you can afford. The printed menu already thanks you.",
    answers: [
      [
        "Pay the bill",
        { cash: -5000, official: 1 },
        "The soup was cold. The agreement was signed before pudding.",
      ],
      [
        "Send back the menu",
        { heat: 1 },
        "They covered your name with a strip of silver paper.",
      ],
    ],
  },
};
const afterwards: Record<string, Scene> = {
  museum: {
    title: "The wrong end of the telescope",
    after: true,
    text: "The museum has labelled a kitchen timer from the embassy ‘listening apparatus’. A group of schoolchildren are taking notes.",
    answers: [
      [
        "Correct the guide",
        { mood: 2 },
        "The guide added a section on soft-boiled eggs.",
      ],
      [
        "Let the story stand",
        { mood: -1 },
        "The timer got its own display case.",
      ],
    ],
  },
  stranger: {
    title: "Somebody at the bus stop",
    after: true,
    text: ({ p }) =>
      p.sources.some((a) => a.state === "dead")
        ? "A stranger recognises you. “My family buried someone because of you.”"
        : p.crisis === "settled"
          ? "A stranger thanks you for bringing the trawlers home. His father was on the second boat."
          : "A stranger blames you for a visa refusal. You recognise the stamp on the letter.",
    answers: [
      [
        "Miss the bus and listen",
        { mood: 3 },
        "You sat there through two more buses. There was a lot you hadn’t heard.",
      ],
      [
        "Get on",
        { mood: -3 },
        "You stood all the way home despite the empty seats.",
      ],
    ],
  },
  homesick: {
    title: "The familiar accent",
    after: true,
    when: ({ p }) => p.end === "defected",
    text: "A visitor asks for directions in the accent you grew up with. For a second you nearly give your old name.",
    answers: [
      [
        "Walk with them",
        { mood: 4 },
        "You took the long way. They knew the shop on the corner.",
      ],
      [
        "Point and go",
        { mood: -3 },
        "You spent the evening listening to the weather forecast from home.",
      ],
    ],
  },
  prison: {
    title: "A prison envelope",
    after: true,
    when: ({ s, p }) =>
      p.end === "charged" &&
      !!s.crime?.record.some((r) => r.kind === "secrets" && r.years > 0),
    text: "A letter arrives from someone who served time with you for selling secrets. They think the two of you ought to write a book.",
    answers: [
      [
        "Compare the dates",
        { mood: 2 },
        "You’d both been promised the same early release. Neither promise was in writing.",
      ],
      [
        "Send it to the office",
        { mood: -2 },
        "A clerk signed for the envelope.",
      ],
    ],
  },
  late: {
    title: "Instructions for the drawer",
    after: true,
    when: ({ s }) => s.age >= 65,
    text: "You’re sorting the papers someone else will have to go through one day. One envelope still says to be opened in your presence.",
    answers: [
      [
        "Open it now",
        { mood: 3 },
        "A spare key fell out. You had no idea what it fitted.",
      ],
      ["Leave a note", { mood: -1 }, "You added ‘if practicable’."],
    ],
  },
  pension: {
    title: "Proof of life",
    after: true,
    when: ({ p }) => p.end === "retired",
    text: "The pensions office wants a witness to confirm you’re alive. Nobody who worked with you is allowed to say they know you.",
    answers: [
      [
        "Pay a solicitor",
        { cash: -150, mood: 2 },
        "The solicitor made you stand up and sit down. “That’ll do.”",
      ],
      ["Go in person", { mood: -2 }, "It took a day to prove you existed."],
    ],
  },
  alumni: {
    title: "The annual dinner",
    after: true,
    text: "The invitation to the former staff dinner says to come as you were. Someone has crossed it out and written ‘ordinary clothes’.",
    answers: [
      [
        "Buy a ticket",
        { cash: -80, mood: 4 },
        "You recognised three laughs before you recognised a face.",
      ],
      ["Send apologies", { mood: 1 }, "You wore ordinary clothes at home."],
    ],
  },
  paper: {
    title: "A missing chapter",
    after: true,
    when: ({ p }) => p.book,
    text: "A reader wants to know why your memoir jumps from chapter two to chapter six. The censor has retired.",
    answers: [
      [
        "Ask the censor",
        { mood: 2 },
        "The censor missed chapter four too. It had the only joke.",
      ],
      [
        "Blame the printer",
        { mood: -2 },
        "The printer sent a very precise correction.",
      ],
    ],
  },
  keys: {
    title: "The last key",
    after: true,
    text: "The office has sent a bill for a key you supposedly took home. It’s for a building that no longer exists.",
    answers: [
      [
        "Dispute it",
        { mood: 2 },
        "They sent you a photograph of a hole in the ground and withdrew the bill.",
      ],
      [
        "Pay it",
        { cash: -35 },
        "The receipt said ‘Building returned in good order’.",
      ],
    ],
  },
};
export const scenes: Record<string, Scene> = {
  ...office,
  ...home,
  ...other,
  ...afterwards,
  ...sourceScenes,
};
