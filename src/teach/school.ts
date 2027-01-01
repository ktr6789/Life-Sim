import type { Life } from "../life";
import { littleOnes } from "../orbit/state";
import type { Scene } from "./scenes";

export const ownClass = (s: Life) =>
  littleOnes(s).find((c) => !c.kid.guest && c.age >= 8 && c.age <= 16);
export const places = {
  yard: ["breakfast", "laundry", "gate", "boots", "night"],
  hall: ["drive", "crest", "donor", "ski", "latin"],
  island: ["boat", "storm", "roll", "post", "goat"],
  head: ["budget", "sack", "rescue", "deputy", "lift"],
  partner: ["tea", "keys", "weekend"],
  child: ["name", "mark", "trip"],
  vale: ["twins", "entrance", "trustFund", "wedding", "legacy"],
  old: ["clock", "demolition", "archive", "cover"],
  papers: ["reference", "licence"],
} as const;
export type Extra = (typeof places)[keyof typeof places][number];
export const extras = Object.values(places).flat();
export const campus = {
  breakfast: [
    "Breakfast club",
    "The cook keeps finding dry cereal in coat pockets. One boy is taking breakfast home for three.",
    [
      "Buy takeaway tubs",
      "The cook adds lids and a spoon for his mum.",
      { cash: -65, trust: 2 },
    ],
    [
      "Open earlier",
      "Three children arrive in slippers.",
      { mood: -2, trust: 1 },
    ],
  ],
  laundry: [
    "Wash day",
    "The uniform rule has cost you half a class. The laundrette next door stands empty until lunch.",
    [
      "Hire six machines",
      "A row of children in gym kit watch their shirts go round.",
      { cash: -90, trust: 2 },
    ],
    [
      "Drop the rule",
      "One boy wears a dinner suit all week.",
      { trust: 1, results: -1 },
    ],
  ],
  gate: [
    "The safe way home",
    "Two brothers are waiting outside the gates to settle a debt with a pupil. She’s still at her desk.",
    [
      "Call for help",
      "A youth worker walks her home. The brothers wait for him tomorrow.",
      { trust: 1 },
    ],
    [
      "Move dismissal indoors",
      "Families collect children from the hall. You lock up at eight.",
      { energy: 10, trust: 2 },
    ],
  ],
  boots: [
    "Steel toes",
    "The factory offers work boots to every leaver who signs up before exams. The soles last longer than the contracts.",
    [
      "Invite the union",
      "A fitter shows the class his last payslip.",
      { results: 1 },
    ],
    [
      "Ask for a trial week",
      "Four come back. Two stay on the line.",
      { trust: 1 },
    ],
  ],
  night: [
    "The night shift",
    "The caretaker is doing sums on the board after dark. He left school at twelve.",
    [
      "Teach a night class",
      "By Christmas he’s doing your tax return.",
      { energy: 15, mood: 4 },
    ],
    ["Leave him the answers", "He corrects two in green.", { results: 1 }],
  ],
  drive: [
    "The long drive",
    "A chauffeur asks if you could teach him what you taught his passenger. He has four hours between runs.",
    ["Save him a desk", "He finishes the paper before the bell.", { trust: 1 }],
    [
      "Give him the notes",
      "The next set comes back on embossed paper.",
      { results: 1 },
    ],
  ],
  crest: [
    "An ancient tradition",
    "The school claims a charter from 1602. A pupil finds a receipt for the coat of arms dated last Tuesday.",
    [
      "Put it on display",
      "The bursar takes you off the tour rota.",
      { trust: 2 },
    ],
    [
      "Teach heraldry",
      "The class chooses a rampant credit card.",
      { results: 1 },
    ],
  ],
  donor: [
    "The west wing",
    "A donor wants a wing named for his daughter. The only available building is a shed.",
    ["Show him the shed", "By September it has central heating.", { trust: 1 }],
    [
      "Offer the library",
      "You get new shelves and a very long brass plate.",
      { results: 2, trust: -1 },
    ],
  ],
  ski: [
    "The scholarship seat",
    "Only one child can’t afford the ski trip. The parents’ committee suggests a week in the library.",
    [
      "Move the trip indoors",
      "The gym floor turns out to be slippery enough.",
      { trust: 2 },
    ],
    [
      "Pay the fare",
      "You get a postcard signed by every child.",
      { cash: -900, mood: 5 },
    ],
  ],
  latin: [
    "A dead language",
    "A governor insists on Latin grace. The kitchen wants to know how to say ‘contains nuts’.",
    [
      "Set it as homework",
      "Three families send in legal opinions.",
      { results: 1 },
    ],
    [
      "Keep the warning in English",
      "The cook gives you a second pudding.",
      { trust: 1 },
    ],
  ],
  boat: [
    "The ferry exam",
    "The ferry leaves at nine. The external examiner arrives at ten. Nobody has told the tide.",
    [
      "Hire a launch",
      "The examiner marks papers in a life jacket.",
      { cash: -260, results: 2 },
    ],
    [
      "Ask for a local invigilator",
      "The postmistress locks her own grandson out for being late.",
      { trust: 1 },
    ],
  ],
  storm: [
    "Storm windows",
    "The roof comes off in one piece. From the pier you can read the multiplication tables on its underside.",
    [
      "Teach in the chapel",
      "The congregation learns the sevens.",
      { results: 1 },
    ],
    [
      "Help patch the roof",
      "The tables go back upside down.",
      { energy: 15, trust: 2 },
    ],
  ],
  roll: [
    "One name short",
    "A family moves to the mainland. Six pupils remain. The council funds a school for seven.",
    [
      "Offer a ferry place",
      "A mainland child starts coming the other way.",
      { energy: 10, trust: 2 },
    ],
    [
      "Share a teacher",
      "For half the week you teach from a screen in the shop.",
      { results: -1, trust: 1 },
    ],
  ],
  post: [
    "The supply box",
    "The mainland sends forty sets of compasses and no pencils. The harbourmaster offers a swap.",
    [
      "Trade for charts",
      "The class finds a sandbank missing from the chart.",
      { results: 2 },
    ],
    ["Make circles in sand", "The tide rubs out the mistakes.", { mood: 3 }],
  ],
  goat: [
    "A full attendance",
    "A goat follows the youngest child in. She says it can count to four.",
    ["Test it", "The goat eats four worksheets and stops.", { mood: 3 }],
    [
      "Send it outside",
      "It watches through the window like an inspector.",
      { trust: -1 },
    ],
  ],
  budget: [
    "One envelope",
    "The budget covers a reading aide or a new boiler. The aide is already wearing gloves.",
    [
      "Keep the aide",
      "She teaches three children to read the gas meter.",
      { trust: 2, results: -1 },
    ],
    [
      "Buy the boiler",
      "One classroom gets hot enough to hatch eggs.",
      { results: 2, trust: -1 },
    ],
  ],
  sack: [
    "The last warning",
    "A teacher has left a class alone for the third time. A child was hurt. The investigation is complete. You must dismiss him.",
    [
      "Tell him yourself",
      "You read the findings aloud. His union rep asks for a copy.",
      { mood: -4, trust: 2 },
    ],
    [
      "Bring in the board",
      "The chair delivers the decision. You meet the injured child’s family.",
      { energy: 10, trust: 1 },
    ],
  ],
  rescue: [
    "The closure vote",
    "The board will keep the school open if you share the building with the local clinic. The clinic needs your office and half the hall.",
    [
      "Move into the cupboard · save the school",
      "The nurse takes your office. Your new desk folds up against the wall.",
      { trust: 2 },
    ],
    [
      "Accept the merger · lose your job",
      "The removal men label each chair with its next school.",
    ],
  ],
  deputy: [
    "The second key",
    "Fran wants the deputy job. Another candidate has run a school twice this size.",
    [
      "Appoint Fran",
      "She moves the copier into your office and shares the key.",
      { trust: 2 },
    ],
    [
      "Hire outside",
      "The new deputy cuts meeting time by half.",
      { results: 2 },
    ],
  ],
  lift: [
    "Upstairs",
    "A wheelchair lift is six months late. A governor suggests carrying a pupil upstairs. The pupil has already said no.",
    [
      "Move your office upstairs",
      "The whole class moves into the boardroom.",
      { trust: 2 },
    ],
    [
      "Hire a temporary lift",
      "On Monday she beats you to the top.",
      { cash: -650, trust: 2 },
    ],
  ],
  tea: [
    "Dinner for two",
    "Your partner sets a third place for the marking. The pile gets the good fork.",
    ["Put it away", "You eat a hot meal together.", { home: 4 }],
    [
      "Finish the pile",
      "The food goes cold. Your partner goes out.",
      { home: -4, results: 2 },
    ],
  ],
  keys: [
    "A quiet Saturday",
    "Your partner finds the school keys in the freezer beside a bag of peas.",
    [
      "Hand them to Fran",
      "You sleep until the neighbours start mowing.",
      { home: 3, mood: 3 },
    ],
    [
      "Go in anyway",
      "You find the peas on your desk.",
      { home: -3, results: 1 },
    ],
  ],
  weekend: [
    "The spare bed",
    "Your partner wants the spare room back. Thirty cardboard volcanoes have spent the weekend there.",
    ["Take them in", "One erupts on the bus.", { energy: 10, home: 4 }],
    [
      "Wait for Monday",
      "Your partner sleeps beside a mountain range.",
      { home: -3 },
    ],
  ],
  name: [
    "What do I call you?",
    "Your own child has landed in your class. They call you by your first name to see what happens.",
    ["Let it stand", "By lunch everyone is doing it.", { child: 3 }],
    [
      "Ask for a class change",
      "At home they use your full title until Christmas.",
      { child: -2 },
    ],
  ],
  mark: [
    "Your child’s paper",
    "Your child gets full marks in your class. Two parents demand a recount.",
    [
      "Ask for blind marking",
      "A second teacher gives the same mark. Your child frames both sheets.",
      { child: 3, trust: 1 },
    ],
    [
      "Publish the answer key",
      "A parent spots a spelling mistake. It’s yours.",
      { results: -1 },
    ],
  ],
  trip: [
    "The back seat",
    "Your child asks you to sit at the front of the coach and pretend you’re no relation.",
    [
      "Keep your distance",
      "At the last stop a hand slides you half a sandwich.",
      { child: 3 },
    ],
    [
      "Sing the family song",
      "Your child spends the trip home facing the window.",
      { child: -3 },
    ],
  ],
  twins: [
    "Two grand pianos",
    "The Vale twins sit in separate wings. Their parents want identical marks. One twin wants to be a mechanic.",
    [
      "Teach ratios in the garage",
      "The twins change a tyre before tea.",
      { mood: 3 },
    ],
    [
      "Keep to the paper",
      "Both score eighty. On different halves.",
      { cash: 500 },
    ],
  ],
  entrance: [
    "Two envelopes",
    "One Vale twin gets into college. Their father wants the other to appeal on headed school paper.",
    ["Refuse", "The other twin takes an apprenticeship.", { mood: 3 }],
    [
      "Write a truthful appeal",
      "A second interview ends with the same answer.",
      { energy: 10, cash: 600 },
    ],
  ],
  trustFund: [
    "Coming of age",
    "The twins inherit a trust. They ask what a teacher earns and assume you mean a week.",
    [
      "Show them a payslip",
      "They set up a bursary for a whole class.",
      { mood: 4 },
    ],
    [
      "Quote a new fee",
      "They accept before you finish the number.",
      { cash: 2400 },
    ],
  ],
  wedding: [
    "The Vale wedding",
    "A Vale twin asks you to sit at the family table. The bride’s father thinks you’re here to supervise the children.",
    ["Take your seat", "A former chauffeur proposes the toast.", { mood: 4 }],
    ["Take the shift", "You go home with cake and a cheque.", { cash: 800 }],
  ],
  legacy: [
    "The next Vales",
    "The twins have children of their own. They ask if you still teach ratios with a wheel jack.",
    [
      "Teach one more lesson",
      "Four small hands tighten the last nut.",
      { energy: 10, cash: 900 },
    ],
    [
      "Send the jack",
      "A parcel comes back with a drawing of you under a car.",
      { mood: 4 },
    ],
  ],
  clock: [
    "A slow clock",
    "The retirement clock loses four minutes a day. At last it’s running on school time.",
    ["Take it back", "The secretary has a cupboard full of them.", { mood: 2 }],
    ["Leave it", "You get later for lunch every week."],
  ],
  demolition: [
    "The last tile",
    "A demolition crew has found your initials behind a sink. The foreman asks if you want the tile.",
    [
      "Collect it",
      "It becomes the only coaster you own that needs two hands.",
      { mood: 3 },
    ],
    ["Leave it there", "A new wall goes up over your name."],
  ],
  archive: [
    "The archive",
    "A local historian wants your register. The margins contain things no family agreed to share.",
    [
      "Copy just the names",
      "You remember the sound of each one.",
      { energy: 10, mood: 4 },
    ],
    ["Keep it shut", "The historian settles for a photograph of the cover."],
  ],
  cover: [
    "One morning back",
    "The school needs a substitute. You haven’t stood at a board in years.",
    [
      "Go back",
      "Your hand still knows the date before you do.",
      { cash: 260, energy: 15 },
    ],
    ["Sleep in", "At nine you turn the pillow over.", { mood: 3 }],
  ],
  reference: [
    "The wrong signature",
    "The person who supposedly wrote your reference is now chair of the board. She asks to see you alone.",
    [
      "Admit the forgery · leave your job",
      "She lets you say goodbye to the class.",
    ],
    [
      "Deny it · face dismissal",
      "She lays the two signatures side by side. Yours has an extra letter.",
      { mood: -6 },
    ],
  ],
  licence: [
    "The last waiver",
    "Foundry has run out of emergency permits. You can sit the qualifying assessment tonight or give up the post.",
    [
      "Sit the assessment",
      "You pass with one mark to spare.",
      { cash: -800, energy: 15 },
    ],
    [
      "Hand back the permit · leave your job",
      "The school advertises your post again at dawn.",
    ],
  ],
} satisfies Record<Extra, Scene>;
