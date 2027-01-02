import { current as overseas } from "./abroad/state";
import { communal } from "./belief/state";
import { onChef } from "./chef/state";
import { away } from "./crime/state";
import {
  bond as closeness,
  has,
  mate,
  oldId,
  onTerms,
  pals,
  type Mate,
} from "./friends/state";
import { inCare } from "./lateLife/state";
import type { Life } from "./life";
import { onRounds } from "./medic/state";
import { offWorld, onStaff } from "./orbit/state";
import {
  apart,
  bond as warmth,
  brood,
  isOwn,
  present,
  years as raised,
  type Ctx,
} from "./raising/state";
import {
  currentHousing,
  familyParents,
  parentLabel,
} from "./relationships/shared";
import { siblingInfo } from "./relationships/siblings";
import { atSea } from "./sea/state";
import { yearRoll } from "./storyMix";
import { onTv } from "./tv/state";
import { first, onJob, who, type Colleague, type Role } from "./working/state";

// What the people around you got up to this year, in a line. Nothing here changes anything, and every
// line only says what fits who they are and what the two of you have done, so no scene can contradict it.
// {n} is their name. A line is only ever told once in a life, whoever it’s about.
type Line<T> = readonly [
  text: string,
  when?: (s: Life, x: T, is: Facts) => boolean | undefined,
];
// What people know you for.
const facts = (s: Life) => ({
  doctor: onRounds(s),
  tv: onTv(s),
  cook: onChef(s),
  paper: !!s.press && !s.press.end,
  teacher: !!s.teach && !s.teach.end && !s.teach.studying,
  space: onStaff(s),
  farm: !!s.land?.on,
  seat: !!s.politics?.role,
  record: !!s.crime?.record.length,
});
type Facts = ReturnType<typeof facts>;
const did = (s: Life, key: string) => s.memories.includes(key);

const known = (s: Life, p: Colleague) => s.age - p.from;
const colleagues: Record<Role, Line<Colleague>[]> = {
  boss: [
    [
      "{n} learned your name this year and now puts it at the end of every sentence.",
      (s, p) => known(s, p) <= 2,
    ],
    [
      "{n} has put a plant on the meeting table. Nobody’s allowed to say it’s plastic.",
    ],
    [
      "{n} came back from a leadership course and asked everybody to stand up. That was as far as the course had got.",
      (s, p) => known(s, p) >= 2,
    ],
    ["{n} signed your birthday card “Regards”.", (_, p) => p.bond < 45],
    [
      "{n} gave you the good parking space for a week. You still don’t know what you did.",
      (_, p) => p.bond >= 55,
    ],
    ["{n} printed out an email to show you that it had been sent."],
  ],
  rival: [
    [
      "{n} got a better chair. You’ve agreed not to mention it, and {n} mentions it.",
    ],
    [
      "{n} said “no offence” on a Monday. You were still working it out on the Friday.",
      (_, p) => p.bond < 45,
    ],
    [
      "{n} held the lift for you. You both looked at the numbers all the way up.",
      (_, p) => p.bond >= 35,
    ],
    [
      "{n} has started coming in ten minutes before you. You’ve started coming in twenty minutes before {n}.",
      (s) => ["climber", "workaholic", "snake"].includes(s.working?.way ?? ""),
    ],
    [
      "{n} brought in a homemade cake and said it was from a shop, in case anybody didn’t like it.",
    ],
  ],
  mate: [
    [
      "You and {n} had lunch in the same two seats all year. In August somebody new was sitting in one. You both just stood there.",
    ],
    [
      "{n} does an impression of your phone voice. It’s so good that you’ve had to change the voice.",
      (_, p) => p.bond >= 50,
    ],
    [
      "{n} covered for you in March and hasn’t asked for anything back. You’re still waiting.",
      (_, p) => p.bond >= 50,
    ],
    [
      "{n} had a fortnight off. You found out how much of the day you’d been spending on {n}.",
      (s, p) => known(s, p) >= 2,
    ],
    [
      "{n} knows that you’ve given up sugar in your tea, and that you haven’t.",
      (s, p) => known(s, p) >= 4,
    ],
    [
      "{n} needed a reference for a flat. You wrote that {n} was quiet. You share a desk with {n}.",
      (_, p) => p.bond >= 40,
    ],
    [
      "{n} went round with your petition all year. You’ve never seen anybody so happy with a clipboard.",
      (s) => s.working?.way === "union",
    ],
  ],
  kid: [
    [
      "{n} asked you how to do something, and you knew. You were pleased with yourself until home time.",
    ],
    [
      "{n} called you “old school” and meant it nicely. You looked it up, to be sure.",
      (s) => s.age >= 40,
    ],
    [
      "{n} mended the machine at work that you’ve been hitting for ten years.",
      (s) => (s.working?.served ?? 0) >= 12,
    ],
    [
      "{n} keeps a list of things you say. You asked to see it, and {n} said it wasn’t ready.",
      (s, p) => known(s, p) >= 2,
    ],
  ],
};

const near = (_: Life, m: Mate) => !m.place;
const nature =
  (kind: Mate["nature"]) =>
  (s: Life, m: Mate): boolean =>
    m.nature === kind && near(s, m);
const trade =
  (kind: Mate["job"]) =>
  (s: Life, m: Mate): boolean =>
    m.job === kind && near(s, m);
const mates: Line<Mate>[] = [
  [
    "{n} told you the truth about your haircut. You hadn’t had one.",
    nature("blunt"),
  ],
  [
    "{n} cried at an advert for gravy, and then rang you to describe it, and cried at that.",
    nature("soft"),
  ],
  [
    "{n} rang at two in the morning from somewhere with a band. You said you were asleep. {n} said you were doing very well.",
    nature("wild"),
  ],
  [
    "{n} said that your dinner was “fine”. You’ve told everybody.",
    nature("dry"),
  ],
  [
    "{n} told the one about the parking ticket again. There’s a horse in it now.",
    nature("grand"),
  ],
  [
    "{n} won’t sit facing away from a door. The two of you have swapped chairs in every café in town.",
    nature("nervy"),
  ],
  [
    "{n} came round to borrow a ladder and left having fixed your back door. You don’t own a ladder.",
    nature("steady"),
  ],
  [
    "{n} knew what you’d paid for your coat before you’d taken it off.",
    nature("sly"),
  ],
  [
    "{n} waved to you from a crane. You waved back at three cranes, to be safe.",
    trade("crane"),
  ],
  [
    "{n} played you the oboe down the phone. You said it was a bad line.",
    trade("oboe"),
  ],
  [
    "You laughed at something, and {n} leaned in and looked at your back teeth. {n} says it’s a habit.",
    trade("teeth"),
  ],
  [
    "{n} gave you a parking ticket, and then half the money for it.",
    trade("parking"),
  ],
  [
    "You heard {n} on the radio, selling a mattress. You very nearly bought it.",
    trade("adverts"),
  ],
  [
    "{n} gave your star sign a terrible week. You’d forgotten to ring.",
    trade("stars"),
  ],
  [
    "You got into a lift with {n}, who listened for a second and got out again. You both took the stairs.",
    trade("lifts"),
  ],
  [
    "{n} looked you up and down and said, “Six foot two, with handles.” You’d only asked about lunch.",
    trade("coffins"),
  ],
  [
    "{n} let you into the museum after closing. You stood very close to a chair.",
    trade("museum"),
  ],
  [
    "{n} gave you a jar of honey with a bee in it. Apparently that’s how you can tell.",
    trade("bees"),
  ],
  [
    "{n} was late for your birthday, and said so in the card, which had been written the week before.",
    (s, m) => m.flaw === "late" && near(s, m),
  ],
  [
    "{n} gave you back a book you’d lent out years ago. It was a different book.",
    (s, m) => m.flaw === "borrow" && near(s, m) && s.age - m.met >= 3,
  ],
  [
    "{n}’s child calls you by your surname. Nobody can remember who started it.",
    (s, m) => {
      const born = has(m, "kid")?.age;
      return near(s, m) && !!born && s.age - born >= 4 && s.age - born <= 15;
    },
  ],
  [
    "{n} rang from a long way off. There was a bird in the background that you’d never heard before. You talked about the bird.",
    (_, m) => m.place === "away",
  ],
  [
    "You worked out what time it was where {n} lives now, and then what day, and then you went to bed.",
    (_, m) => m.place === "away",
  ],
];
// The one who’s known you since school.
const school: Line<Mate>[] = [
  [
    "{n} still has a key to your family’s spare room. It’s been too long now for either of you to say so.",
    (s) => did(s, "host") && s.age >= 24 && s.age < 45,
  ],
  [
    "{n} paid for lunch and counted the money out loud. You got the rent back years ago, and {n} still likes you to see it.",
    (s) => did(s, "takeRepayment") && s.age >= 26,
  ],
  [
    "{n} told a whole table about the rent money you wouldn’t take back. You read the menu very carefully.",
    (s) => did(s, "giftRent") && s.age >= 26,
  ],
  [
    "{n} found a copy of your game from the school fair. You both lost to it.",
    (s) => did(s, "fairGame") && s.age >= 28,
  ],
  [
    "{n} brought up your school relay again. The teachers won it by a shoelace. This year it was two shoelaces.",
    (s) => did(s, "fairRun") && s.age >= 26,
  ],
  [
    "{n} ordered a toastie somewhere with tablecloths and sent you a photograph. “Not as good as ours at the fair,” it said.",
    (s) => did(s, "fairFood") && s.age >= 26,
  ],
  [
    "{n} can still recite the phone number you had at school, and does it at parties.",
    (s) => s.age >= 30,
  ],
  [
    "{n} sent you a photograph of a door. It took you a week to realise it was the door of your old classroom.",
    (s) => s.age >= 30,
  ],
  [
    "{n} rang you while you were ringing {n}. You both got the engaged tone, and were both annoyed until Thursday.",
    (s) => s.people.friend.closeness >= 60,
  ],
  [
    "{n} said you should catch up properly. You say it to each other every year, and every year it’s true.",
    (s) => s.people.friend.closeness < 40,
  ],
  [
    "{n} has started walking with a stick, and uses it mostly for pointing at you.",
    (s) => s.age >= 72,
  ],
  [
    "{n} watches you on television with the sound off. You’re told it’s an improvement.",
    (_s, _m, is) => is.tv,
  ],
  [
    "{n} showed you a rash in a restaurant. The waiter asked if you’d both like to move.",
    (_s, _m, is) => is.doctor,
  ],
  [
    "{n} introduces you to people without mentioning the court case. You can hear it not being mentioned.",
    (_s, _m, is) => is.record,
  ],
];

type Sibling = NonNullable<Life["sibling"]>;
const siblings: Line<Sibling>[] = [
  [
    "{n} moved house this year, and carried the cardboard post office in the front of the van with the seat belt on.",
    (s) => did(s, "sib:build") && s.age >= 24,
  ],
  [
    "{n} drew your house on the back of an envelope. You’re at the window, waiting for the post.",
    (_, b) => b.creative && !b.rift,
  ],
  [
    "{n} rang from the top of a hill to tell you about the hill.",
    (_, b) => !b.creative && !b.rift,
  ],
  [
    "{n} sent a card with only a name in it. You read it twice, in case.",
    (_, b) => b.rift,
  ],
  [
    "{n} texted you a word the two of you made up when you were small. You were at a funeral, and had to leave the room.",
    (_, b) => b.bond >= 65 && !b.rift,
  ],
  [
    "{n} still cuts the cake and lets you choose, and watches which one you take.",
    (_, b) => b.kind === "older" && !b.rift,
  ],
  [
    "{n} beat you at cards for the first time, and posted you a certificate.",
    (_, b) => b.kind === "younger" && !b.rift,
  ],
  [
    "You and {n} got one birthday card between you again. {n} has asked you for half the stamp.",
    (_, b) => b.kind === "twin" && !b.rift,
  ],
  [
    "{n} is starting to look like the photograph on the stairs at home. {n} says you got there first.",
    (s, b) => s.age >= 50 && !b.rift,
  ],
  [
    "You and {n} spoke twice this year. Both times it was about parking.",
    (_, b) => b.bond < 50 && !b.rift,
  ],
  [
    "{n} tells people that you’re related, and then what you were like when you were nine.",
    (_s, b, is) => !b.rift && (is.tv || is.seat || is.space),
  ],
];

type Parent = {
  id: "mum" | "dad";
  strict: boolean;
  closeness: number;
  trust: number;
  left: number;
};
const warm = (_: Life, p: Parent) => p.closeness >= 35 && p.trust >= 30;
const parents: Line<Parent>[] = [
  [
    "{n} rang to ask if you’d seen the weather. You had. You went through it together anyway.",
    warm,
  ],
  [
    "{n} has learned how to send pictures. You’ve got eleven of the same thumb.",
    (s, p) => warm(s, p) && s.age >= 25,
  ],
  [
    "{n} ran a finger along your shelf and didn’t say anything. You heard it.",
    (s, p) => p.strict && !["stay", "temporary"].includes(currentHousing(s)),
  ],
  [
    "{n} gave you twenty dollars for petrol. You’re too old for that now, so you said thank you twice.",
    (s, p) => !p.strict && warm(s, p) && s.age >= 27,
  ],
  [
    "{n} keeps your school reports in a biscuit tin and reads them out to visitors.",
    warm,
  ],
  [
    "{n} left you a voicemail of an oven timer. You knew which cake it was.",
    (s, p) => did(s, p.id + ":bake"),
  ],
  [
    "{n} found one of your paper boats behind a radiator. It’s on the mantelpiece now, as if it had won something.",
    (s, p) => did(s, p.id + ":boats") && s.age >= 20,
  ],
  [
    "{n} gave you a drawerful of string. You’d asked for nothing, and you’re told you’ll want it one day.",
    (s, p) => warm(s, p) && p.left <= 9 && s.age >= 40,
  ],
  [
    "{n} rang on a Sunday. You watched it ring.",
    (_, p) => p.closeness < 35 || p.trust < 30,
  ],
  [
    "{n} has told the pharmacist, the bus driver and the pharmacist’s mother that you’re a doctor.",
    (_s, _p, is) => is.doctor,
  ],
  [
    "{n} records everything you’re in, including the night you were only the sound of a door.",
    (_s, _p, is) => is.tv,
  ],
  [
    "{n} sent back your soup, and then came into the kitchen to tell you why.",
    (_s, _p, is) => is.cook,
  ],
  [
    "{n} has cut out everything you’ve written, and keeps the corrections in a separate book.",
    (_s, _p, is) => is.paper,
  ],
  [
    "{n} put your leaflet in the front window, with a note underneath about ringing home.",
    (_s, _p, is) => is.seat,
  ],
  [
    "{n} has never once said the word “court”. It’s always “your busy time”.",
    (_s, _p, is) => is.record,
  ],
  [
    "{n} came to see the farm in white shoes and had to be carried back to the car.",
    (_s, _p, is) => is.farm,
  ],
  [
    "{n} asked you to mark a letter from the council. You gave it six out of ten, and it’s gone on the fridge.",
    (_s, _p, is) => is.teacher,
  ],
  [
    "{n} goes out some nights and waves at the sky, in case you’re testing something.",
    (_s, _p, is) => is.space,
  ],
];

const aged =
  (from: number, to: number, more?: Line<Ctx>[1]): Line<Ctx>[1] =>
  (s, c, is) =>
    c.age >= from && c.age <= to && (!more || more(s, c, is));
const like = (kind: Ctx["nature"]) => (_: Life, c: Ctx) => c.nature === kind;
const young: Line<Ctx>[] = [
  [
    "{n} told your visitors how long you’d spent tidying, and which cupboard it was all in.",
    aged(5, 12, like("watcher")),
  ],
  [
    "{n} sold the woman next door a bag of her own lemons. She came round to say how polite it had been.",
    aged(7, 13, like("charmer")),
  ],
  [
    "{n} came home from school with one shoe and wouldn’t say who had the other. On Friday you saw a boy with three.",
    aged(6, 12, like("scrapper")),
  ],
  [
    "{n} made you practise leaving the house in a fire. It took you four minutes. You’re doing it again on Sunday.",
    aged(6, 13, like("worrier")),
  ],
  [
    "{n} missed the bus because of a cloud. You were taken out to see where it had been.",
    aged(5, 14, like("dreamer")),
  ],
  [
    "{n} put up a chart with your name on it. You’ve got two stars, and one of them’s under review.",
    aged(5, 12, like("boss")),
  ],
  [
    "{n} stuck eyes on everything in the fridge. You said sorry to a yoghurt.",
    aged(5, 13, like("clown")),
  ],
  [
    "{n} said no to carrots in January. It’s still no.",
    aged(3, 10, like("mule")),
  ],
  ["{n} borrowed your coat. It came back cooler than it left.", aged(14, 17)],
  [
    "{n} asked you not to wave at the school gates, or to be on television.",
    aged(11, 17, (_s, _c, is) => is.tv),
  ],
  [
    "{n} asked you for a sick note. You said you’d have to examine the patient, and {n} went to school.",
    aged(10, 17, (_s, _c, is) => is.doctor),
  ],
  [
    "{n} asked to stay up until nine, in writing, with a dotted line for your signature.",
    aged(7, 12, (_, c) => raised(c, "strict") >= 3),
  ],
  [
    "{n} signed the school form for you. It’s a better signature than yours.",
    aged(9, 16, (_, c) => raised(c, "ignore") >= 3),
  ],
  [
    "{n} wrote a list for Father Christmas, with an index, and left you a copy.",
    aged(5, 9, (_, c) => raised(c, "spoil") >= 3),
  ],
];
const grown: Line<Ctx>[] = [
  [
    "{n} remembers a row you had in a car park years ago, and who was wrong, and what you were wearing.",
    (_, c) => c.nature === "watcher" && c.age >= 25,
  ],
  [
    "{n} has made a spreadsheet for your old age. You’ve only been shown the first page.",
    (s, c) => c.nature === "boss" && s.age >= 60,
  ],
  [
    "{n} rang to check that you’d locked the door. You had. You went and looked.",
    like("worrier"),
  ],
  ["You found out that you’re in {n}’s phone as “Head Office”.", like("clown")],
  [
    "{n} finally took your advice about the boiler. It took four years, and it was the plumber who got the credit.",
    (_, c) => c.nature === "mule" && c.age >= 27,
  ],
  [
    "{n} talked you into paying for lunch, and you were at the bus stop before you noticed.",
    like("charmer"),
  ],
  [
    "{n} texted “Hope you’re well”. You wrote four answers and sent the shortest.",
    (s, c) => warmth(s, c) < 45,
  ],
  [
    "{n} asked about the court case at last. You told it in the order it happened.",
    (_s, _c, is) => is.record,
  ],
  [
    "{n} sent you a photograph of a hammock. “Nobody’s timing it,” it said.",
    (_, c) => raised(c, "push") >= 3,
  ],
  [
    "{n} rang on a Wednesday for no reason. You’ve always had Wednesdays.",
    (_, c) => raised(c, "steady") >= 5,
  ],
];

const flat = (s: Life) =>
  ["studio", "share", "together"].includes(currentHousing(s));
const house = (s: Life) => flat(s) || currentHousing(s) === "owned";
const stayed = (s: Life) => s.age - (s.movedIn ?? s.age);
const street: Line<null>[] = [
  [
    "Magda next door won another raffle. It was only a ham, and you were both relieved.",
    (s) => !!s.neighbour && s.neighbour.left === undefined,
  ],
  [
    "The people opposite had their new sofa taken in through a window. Half the street was holding a corner of it, and you had a cushion.",
    house,
  ],
  [
    "The man at number nine washes his car every Sunday. This year he got a different car, and washes that.",
    (s) => house(s) && stayed(s) >= 3,
  ],
  [
    "Somebody on your street put out a box of free books. You took one and put back two, and now it’s you who looks after the box.",
    house,
  ],
  [
    "The woman downstairs came up with a parcel she’d signed for in winter. It was a scarf. It was January by then, and thirty-eight degrees.",
    flat,
  ],
  [
    "Next door had a long argument about the hedge, and then both of them went out and took it out on the hedge.",
    (s) => currentHousing(s) === "owned",
  ],
  [
    "Nobody on your street calls you the new one any more. There’s a new new one, with a drum kit.",
    (s) => house(s) && stayed(s) >= 8,
  ],
  [
    "Your neighbour came round for a cup of sugar and rolled up a trouser leg.",
    (s, _, is) => is.doctor && house(s),
  ],
  [
    "The boy across the road asked for your autograph, and then asked who you were.",
    (s, _, is) => is.tv && house(s),
  ],
  [
    "Everybody on your street says hello to you again. It’s taken a few years. You’ve been counting houses.",
    (s) =>
      house(s) &&
      !!s.crime?.record.length &&
      s.age - s.crime.record.at(-1)!.age >= 6,
  ],
  [
    "The farm next door lost a cow. It had been at yours for a week, eating, and you’d thought you’d miscounted.",
    (_s, _, is) => is.farm,
  ],
  [
    "Somebody on the lane left a bag of marrows at your gate. You left it at somebody else’s. By March it was back.",
    (_s, _, is) => is.farm,
  ],
  [
    "The girl next door carried your shopping in and told you about her exams. You nodded the whole way. You think it was chemistry.",
    (s) => house(s) && s.age >= 70,
  ],
];
export const passingLines: string[] = [
  ...Object.values(colleagues).flat(),
  ...mates,
  ...school,
  ...siblings,
  ...parents,
  ...young,
  ...grown,
  ...street,
].map(([text]) => text);

// The longest piece of a line without a name in it, which is how it’s recognised later.
const core = (text: string) =>
  text.split("{n}").reduce((a, b) => (b.length > a.length ? b : a));
const fill = (text: string, name: string) => text.replaceAll("{n}", name);

// Everybody who could be in the journal this year, with what’s left to say about them.
export function passing(s: Life) {
  const is = facts(s);
  const told = (text: string) => {
    const part = core(text);
    return s.log.some((x) => x.text.includes(part));
  };
  const all: { who: string; lines: string[] }[] = [];
  const add = <T>(name: string, x: T, lines: readonly Line<T>[]) => {
    const open = lines
      .filter(([text, when]) => (!when || when(s, x, is)) && !told(text))
      .map(([text]) => fill(text, name));
    if (open.length) all.push({ who: name, lines: open });
  };
  if (onJob(s))
    for (const role of ["boss", "rival", "mate", "kid"] as const) {
      const p = who(s, role);
      if (p) add(first(p.name), p, colleagues[role]);
    }
  for (const m of pals(s))
    // Nobody makes jokes about somebody who’s ill, or inside.
    if (!m.ill && m.place !== "inside" && m.bond >= 30 && m.met < s.age)
      add(m.name, m, mates);
  const old = mate(s, oldId);
  if (old && !old.gone && onTerms(s) && closeness(s, old) >= 15)
    add(s.people.friend.name, old, school);
  if (s.sibling && (siblingInfo(s)?.age ?? 0) >= 18)
    add(s.sibling.name, s.sibling, siblings);
  for (const id of familyParents(s)) {
    const p = s.people[id];
    const left = p.lostAt - s.age;
    // The first of an heir’s parents is the life you’ve already finished.
    if (left > 0 && !(s.lineage && id === "mum"))
      add(s.lineage ? p.name : parentLabel(s, id), { ...p, id, left }, parents);
  }
  for (const c of brood(s)) {
    if (!isOwn(c) || c.kid.gone !== undefined) continue;
    if (c.age < 18) {
      if (present(s, c) && !apart(s, c)) add(c.name, c, young);
    } else if (c.age >= 19) add(c.name, c, grown);
  }
  if (!["stay", "temporary", "big"].includes(currentHousing(s)))
    add("", null, street);
  return all;
}
// At most one line a year, usually in a year that asked nothing, about whoever the journal has
// gone longest without.
export function passingYear(s: Life) {
  if (
    s.missing === undefined ||
    s.seed === 42 ||
    s.age < 20 ||
    s.age >= s.end ||
    away(s) ||
    s.dropout ||
    communal(s) ||
    overseas(s) ||
    inCare(s) ||
    atSea(s) ||
    offWorld(s)
  )
    return;
  const busy = s.log.filter(
    (x) => x.age === s.age && x.saved === undefined,
  ).length;
  if (busy >= 4 || yearRoll(s, "passing") >= (s.choice ? 0.3 : 0.75)) return;
  const silence = ({ who, lines }: { who: string; lines: string[] }) => {
    // The street has no one name, so it takes its chances with the rest.
    if (!who) return 6 * yearRoll(s, "passing:street");
    const last = s.log.filter((x) => x.text.includes(who)).at(-1)?.age ?? 18;
    return (
      Math.min(12, s.age - last) + 4 * yearRoll(s, "passing:" + lines[0].length)
    );
  };
  const [next] = passing(s)
    .map((x) => ({ ...x, silence: silence(x) }))
    .sort((a, b) => b.silence - a.silence);
  if (!next || next.silence < 2) return;
  s.log.push({
    age: s.age,
    text: next.lines[
      Math.floor(yearRoll(s, "passing:line") * next.lines.length)
    ],
  });
}
