import type { Life } from "../life";
import { clamp, familyParents, parentLabel } from "../relationships/shared";
import { brood, present, shift } from "../raising/state";
import {
  finish,
  printed,
  ratings,
  run,
  wrong,
  type Feature,
  type Ending,
} from "./state";
import { leads } from "./leads";

export type Answer = [
  label: string,
  line: string,
  fee: number,
  reach: number,
  effect?: () => void,
];
export type FeatureScene = [Feature, string, string, Answer, Answer];

// Build from the people still here today. Store the answer and age, never a snapshot of the family.
export function candidates(s: Life) {
  const q = s.press!,
    t = q.run,
    a = t?.answers ?? {},
    age = s.age,
    years = age - q.from;
  const active = !q.end,
    tv = active && q.desk === "tv",
    war = active && q.desk === "war",
    weekly = active && q.desk === "independent",
    editor = active && q.desk === "editor";
  const trips = t?.trips ?? 0,
    clips = printed(q),
    bad = clips.find((r) => wrong(s, r)),
    hidden = q.clips.find((r) => r.method === "friend");
  const since = (k: Feature) => (a[k] ? age - a[k]!.age : -1);
  const first = (k: Feature) => a[k]?.first;
  const list: FeatureScene[] = [];
  function offer(
    when: unknown,
    key: Feature,
    title: string,
    text: string,
    left: Answer,
    right: Answer,
  ) {
    if (when && !a[key] && (left[2] >= 0 || s.cash >= -left[2]))
      list.push([key, title, text, left, right]);
  }
  const end = (how: Ending) => () => finish(s, how);
  const points = (by: number) => () => {
    run(q).ratings = clamp(ratings(q) + by);
  };
  const trust = (who: "friend" | "peer" | "mum" | "dad", by: number) => () => {
    const p = s.people[who];
    p.trust = clamp(p.trust + by);
  };
  const peer = s.people.peer.name,
    friend = s.people.friend.name;
  const parent =
    !s.lineage && familyParents(s).find((id) => age < s.people[id].lostAt);
  const kid = brood(s).find((c) => present(s, c) && c.age >= 7 && !c.kid.guest);
  const grown = brood(s).find(
    (c) => !c.kid.guest && c.age >= 20 && c.kid.gone === undefined,
  );
  const subject = bad && leads[bad.id].subject;
  const title = clips.length ? leads[clips[0].id].title : "";
  offer(
    tv && !a.slot,
    "producer",
    "The finger in your ear",
    "Your producer Fen taps the glass once for stop, twice for keep going. Tonight a guest asks who paid for the poll. Fen drums a tattoo.",
    [
      "Read the sponsor’s name",
      "Fen took a long walk round the car park. The poll disappeared from the next bulletin.",
      0,
      6,
      points(-4),
    ],
    [
      "Go to the weather",
      "Fen brought you a slice of the sponsor’s birthday cake.",
      500,
      -4,
      points(6),
    ],
  );
  offer(
    tv && !a.slot,
    "double",
    "The other stool",
    "Your co-presenter Lou Sedge is better at crying than you are. Tonight Lou’s hands are shaking. “Can you do the bit about the little boat?”",
    [
      "Swap scripts",
      "Lou did the interest rates with wet eyes. Thousands rang the banks.",
      0,
      3,
      points(3),
    ],
    [
      "Leave it to Lou",
      "Lou got through the names. In the lift they turned to face the wall.",
      800,
      -3,
      points(8),
    ],
  );
  offer(
    tv && !a.camera,
    "debate",
    "Both lights are red",
    "Live debate. The challenger calls a nurse a thief. Your researcher shakes their head. The nurse is on the line. Through the glass Fen is pointing at the clock.",
    [
      "Put the nurse on",
      "The nurse read out the acquittal. The challenger walked off with a live microphone and asked outside if they could start again.",
      0,
      8,
      points(-6),
    ],
    [
      "Let the row run",
      "You broke the audience record. A brick went through the nurse’s window.",
      1200,
      -12,
      points(18),
    ],
  );
  offer(
    tv && (first("debate") === false || t?.distort),
    "camera",
    "Straight down the lens",
    first("debate") === false
      ? "The nurse wants the same minute of the same programme. The station has written you an apology starting “If anybody”."
      : "A viewer has cut your headline together with the facts that followed it. Your producer Fen slides a card across the desk. “We regret any confusion.”",
    [
      "Say what you got wrong",
      "You said “I”. The station lawyer took off both earphones at once.",
      0,
      12,
      points(-10),
    ],
    [
      "Read the card",
      "They played you saying it in a class on how to avoid the question.",
      0,
      -7,
      points(3),
    ],
  );
  offer(
    tv,
    "chemist",
    "Number thirty-six",
    "At the chemist somebody recognises your voice. They ask for a picture. Behind you the pharmacist is spelling out the name of your prescription.",
    [
      "Ask for a minute",
      "They guarded the queue for you, facing outwards like a very small police force.",
      0,
      3,
    ],
    [
      "Pose with the bag",
      "A rival bulletin enlarged the receipt. You’d bought a comb.",
      350,
      -2,
    ],
  );
  offer(
    tv && !first("sponsor") && ratings(q) >= 65,
    "slot",
    "A whole hour",
    "Six at Six has won its slot. Fen offers you the whole hour. Lou has already moved a box of things off the desk.",
    [
      "Share the hour",
      "Lou unpacked a pear, two socks and a letter from somebody who’d named a baby after you both.",
      0,
      6,
      points(5),
    ],
    [
      "Take it alone",
      "By minute forty you were interviewing a man about a large spoon.",
      3000,
      -3,
      points(-8),
    ],
  );
  offer(
    tv && !a.slot && ratings(q) < 35,
    "sponsor",
    "The half past eleven",
    "They’re moving you to the hour when the kitchen staff get home. A mattress firm can save your slot if you do the news lying down.",
    [
      "Take the late shift",
      "The first caller had finished washing up. You could hear the plates still settling.",
      0,
      6,
      points(12),
    ],
    [
      "Lie down",
      "A spring gave way in the middle of the budget. You’ve never had such figures.",
      1500,
      -7,
      points(30),
    ],
  );
  offer(
    tv && since("double") >= 4 && first("slot") !== false,
    "clip",
    "Sound only",
    first("double")
      ? "Lou kept a recording of the night you took over. “You can hear me breathing again.”"
      : "Lou plays you the boat story. “That’s what it sounds like when I’m trying to get out of a room.”",
    [
      "Give Lou the final edit",
      "The programme went to air over a still photograph of the water.",
      0,
      5,
    ],
    [
      "Keep the close-up",
      "Lou stopped looking across at you between items.",
      600,
      -5,
    ],
  );
  offer(
    tv && age >= 50 && age - q.moved >= 5,
    "younger",
    "A face for the future",
    "The new presenter used to stay up past bedtime to see you. They’ve been given your chair. Fen can find room for you on the research desk.",
    [
      "Take the desk · go freelance",
      "You found a mistake in the first script. A hand came round the door with a biscuit.",
      0,
      4,
      () => {
        q.desk = "tip";
      },
    ],
    [
      "Say goodbye on air · leave reporting",
      "You thanked the people who ate their tea with you. For once Fen let you run over.",
      0,
      1,
      end("signoff"),
    ],
  );
  offer(
    since("younger") >= 5,
    "reel",
    "Best of Six",
    first("younger")
      ? "The new presenter has put your name on a retrospective. The credit says “Research”."
      : "The station is running your farewell again. A family sends a film of five children waving back at the set.",
    [
      "Send the outtakes",
      "They ended on the time you got the hiccups in a lift.",
      350,
      3,
    ],
    [
      "Let it stand",
      "You watched the credits. There were people on there you’d never thanked.",
      0,
      1,
    ],
  );

  offer(
    war && trips && !a.visa && !a.museum,
    "hotel",
    "The Hotel Minnow",
    "Seli Venn knocks with a kettle and three passports. The laundry roof has gone. Can their father and the two children have your room for a few nights?",
    [
      "Sleep in the press room",
      "At breakfast one child showed you a drawing of your room. The windows were immense.",
      0,
      4,
    ],
    [
      "Keep the room",
      "Seli took the night shift to pay for another room. You waited until noon for a translation.",
      0,
      -3,
    ],
  );
  offer(
    war && trips,
    "checkpoint",
    "The third barrier",
    "Watching the checkpoint tape back at the hotel, Seli spots a cousin waving a van through. “You can tell them about the flour without showing that face.”",
    [
      "Cut the face",
      "The desk wanted proof. Seli counted every sack on the tape aloud for them.",
      0,
      4,
    ],
    [
      "Send it uncut",
      "The cousin lost the job. The next tape arrived without sound.",
      2400,
      -6,
    ],
  );
  offer(
    war && trips && !a.visa,
    "photo",
    "The washing line",
    "In your photograph, a child has hung a white shirt between two ruined houses. Seli points to a school badge. “That’s my youngest. They’ll know which street.”",
    [
      "Enter it as it is · earn $4,000",
      "You won the Glass Plate. By the time you got the cheque the family had moved twice.",
      4000,
      7,
    ],
    [
      "Crop it down to the pegs",
      "The judges wanted a face. Seli sent you a photograph of the shirt dry.",
      0,
      2,
    ],
  );
  offer(
    since("photo") >= 2,
    "cost",
    "The price of the frame",
    first("photo")
      ? "Seli sends a list. Two deposits, three fares, a different uniform. At the bottom, the exact dimensions of your prize."
      : "Seli’s youngest has entered a school exhibition. It’s a photograph of you cropping the photograph.",
    [
      "Buy the family’s print · $900",
      "The money went on a lease. The print came rolled round a broom handle.",
      -900,
      5,
    ],
    [
      "Write back",
      "A short reply came on the back of your envelope. “We’re keeping the negative.”",
      0,
      -1,
    ],
  );
  offer(
    trips && active,
    "rent",
    "The missing days",
    "Accounts won’t pay for days when no dispatch went out. Seli spent one of them finding the names of the dead. The family lives on those day rates.",
    [
      "Cover the gap · $400",
      "Seli’s father sent a receipt for a month of clean sheets.",
      -400,
      3,
    ],
    [
      "Fight accounts",
      "By the time the money arrived Seli had taken a second job.",
      0,
      -2,
    ],
  );
  offer(
    t?.captured,
    "hostage",
    "Eleven weeks",
    "Somebody offers to buy the tape your captors made in Orra. In the last few seconds you ask if anybody has fed a cat you’ve never owned.",
    [
      "Ask Seli to erase it",
      "You stayed on the line until the hiss stopped.",
      0,
      5,
    ],
    ["Sell it", "They played the bit about the cat over the titles.", 5000, -6],
  );
  offer(
    trips && !war,
    "door",
    "At the door",
    "Home from Orra, you still put a shoe against the door so you’ll hear it open. Tonight a neighbour brings it back from the landing.",
    [
      "Explain the shoe",
      "For a while the neighbour knocked from a long way down the hall.",
      0,
      3,
    ],
    [
      "Make a joke",
      "You laughed together. You used both shoes that night.",
      0,
      -3,
    ],
  );
  offer(
    war && trips >= 4,
    "again",
    "The return half",
    "Seli has seen how often you come back. “There’s a war here. What’s happening where you live?” Your suitcase is still packed.",
    [
      "Give up the posting · go freelance",
      "The first thing you unpacked was the hotel teaspoon. It had worn a hole in a shirt.",
      0,
      4,
      () => {
        q.desk = "tip";
      },
    ],
    [
      "Stay on the desk",
      "Seli gave you the number of another driver. “I need Sundays.”",
      0,
      -3,
    ],
  );
  offer(
    trips && years >= 8,
    "visa",
    "Three passport photographs",
    first("hotel")
      ? "Seli’s father has kept the key to your hotel room. Now the family needs a reference for a flat abroad."
      : "Seli sends a form for a flat abroad. There’s a line for an employer. Three faces look up from the bottom.",
    [
      "Sign your name",
      "A year’s worth of pay slips came back for checking. Then a postcard of a front door.",
      0,
      3,
    ],
    [
      "Pass it to the agency",
      "The form went round the world and came back to Seli unsigned.",
      0,
      -4,
    ],
  );
  offer(
    trips && years >= 12,
    "translation",
    "In the other language",
    "Seli has written a book about foreign reporters. In translation your name appears under a chapter called “Expenses”.",
    [
      "Read it in public",
      "You got a laugh in the wrong place. Seli rang to explain the joke.",
      500,
      4,
    ],
    [
      "Ask for a cut",
      "Seli sent a new edition with the price crossed out.",
      0,
      -2,
    ],
  );
  offer(
    since("photo") >= 14,
    "museum",
    "The other side of the street",
    first("photo")
      ? "The child in your prize picture is grown. They want the museum to hang the eviction notice beside it."
      : "The child you cropped out is grown. They want the museum to show what stood behind your camera.",
    [
      "Give them the wall",
      "Your credit went on a small card on the floor. People bent to read it.",
      0,
      6,
    ],
    [
      "Withdraw the picture",
      "They hung a rectangle of clean washing instead.",
      0,
      -3,
    ],
  );
  offer(
    weekly,
    "pay",
    "Two sets of books",
    "Oli Linn, who sets the type, has worked out that your biggest advertiser owns three of the four empty shops. They want a day a week to follow the money.",
    [
      "Pay for a month · $800",
      "Oli found the fourth shop under a spelling mistake. The queue for copies went round it.",
      -800,
      14,
    ],
    [
      "Offer a byline instead",
      "Oli took the figures down the road. Your rival spelled all four names right.",
      0,
      -6,
    ],
  );
  offer(
    weekly,
    "copies",
    "One paying customer",
    "Forty people read the copy in the barber’s. This morning a councillor rang to complain the barber shuts on Mondays.",
    [
      "Sell a shop subscription",
      "The barber paid for six copies and six hooks. Other shops asked for hooks.",
      650,
      6,
    ],
    [
      "Put it online free",
      "The whole street knew about the boil-water notice before tea. Nobody bought a copy.",
      0,
      10,
    ],
  );
  offer(
    weekly && a.copies,
    "map",
    "On the high side",
    "The river’s up. Nobody knows where the relief buses stop. You have a map, a press and enough paper for one run.",
    [
      "Print the map on both sides",
      "People taped them to poles facing both ways. The last bus came in full.",
      0,
      12,
    ],
    [
      "Put the map in the paid edition",
      "You sold out. The library put a copy of the map in every window.",
      1400,
      -4,
    ],
  );
  offer(
    weekly && age > q.moved,
    "strike",
    "No paper on Thursday",
    "The people who fold the weekly want paying for the time they spend waiting for it. They’ve folded a single copy into a hat and put it on your chair.",
    [
      "Pay the arrears · $1,200",
      "Somebody unfolded the hat. The following week you went to press exactly on time.",
      -1200,
      10,
    ],
    [
      "Fold it yourself",
      "You finished on Saturday. The racing page made excellent reading.",
      0,
      -10,
    ],
  );
  offer(
    weekly && (q.readers < 25 || first("strike") === false),
    "sale",
    "The price of the masthead",
    "A liquidator offers to clear the printer’s bill for the name of the weekly. The town hall has rung three times to check where it should send the notices.",
    [
      "Sell up · leave reporting",
      "The name went on a sheet of discount coupons. The town clerk went back to drawing pins.",
      0,
      -4,
      end("liquidated"),
    ],
    [
      "Ask for subscriptions",
      "The town bought you another run. Seven subscriptions came from the same address.",
      900,
      8,
    ],
  );
  offer(
    editor,
    "owner",
    "The proprietor’s number",
    "The owner rings during a meeting. A warehouse has burnt down. “If you need a picture, use the one from before. The sign looked better.”",
    [
      "Run the new picture",
      "The owner rang back. This time the question was how you’d got inside the fence.",
      0,
      7,
    ],
    [
      "Use the old one",
      "A man who’d fought the fire sent a photograph of his boots.",
      1800,
      -8,
    ],
  );
  offer(
    editor || weekly,
    "proof",
    "Better than yours",
    "A junior has rewritten your leader. Shorter, funnier, right about the law. There’s a handwritten question mark beside your name.",
    [
      "Give them the page",
      "They took out the question mark and put it after the minister’s promise.",
      0,
      9,
    ],
    [
      "Put your name on it",
      "The next draft came through a union representative.",
      800,
      -7,
    ],
  );
  offer(
    (editor || weekly) && s.people.friend.closeness >= 20,
    "friendPage",
    "Somebody you know",
    friend +
      " speaks at a meeting against closing a refuge. The minute you see the photograph you know which door everyone will recognise.",
    [
      "Get a different picture",
      "You ran a close-up of the voting board. " +
        friend +
        " sent you the next meeting date.",
      0,
      5,
      trust("friend", 8),
    ],
    [
      "Print the front door",
      friend + " asked you to take the address out of your contacts too.",
      700,
      -5,
      trust("friend", -20),
    ],
  );
  offer(
    editor && (a.owner || a.proof),
    "picket",
    "One line of type",
    "The night desk has walked out over unpaid Sundays. The owner dictates an editorial about loyalty. In the street somebody holds up a sign with your salary on it.",
    [
      "Walk out too · leave reporting",
      "They made space for you under a very small umbrella.",
      0,
      6,
      end("union"),
    ],
    [
      "Print the editorial",
      "You got a bonus. It came to exactly what the night desk had asked for.",
      2500,
      -12,
    ],
  );
  offer(
    editor && age - q.moved >= 8,
    "successor",
    "The second chair",
    first("proof")
      ? "The junior you gave a page to wants your job. Their application includes a better budget."
      : "The board asks you to interview your successor. The first candidate has already changed the locks.",
    [
      "Recommend them · go freelance",
      "Your first commission came back with an excellent cut of eleven words.",
      0,
      6,
      () => {
        q.desk = "tip";
      },
    ],
    [
      "Fight for another term",
      "You kept the chair. The best two applicants took their desks elsewhere.",
      0,
      -8,
    ],
  );
  offer(
    weekly && age - q.moved >= 8,
    "school",
    "The class set",
    first("pay")
      ? "Oli has drawn up a plan for the school to take a share in the weekly."
      : "A class has sent the weekly a business plan. The arithmetic on the first page is better than yours.",
    [
      "Offer shares to the staff · hand it over",
      "The children counted the votes. Your first copy arrived with a renewal slip.",
      0,
      6,
      end("handed"),
    ],
    [
      "Sell a class set",
      "A child returned your editorial with a mark out of ten. Six.",
      600,
      3,
    ],
  );

  offer(
    hidden && active,
    "patron",
    "An old favour",
    "Your friend on the harbour board, Ash Vell, remembers what you did with ‘" +
      (hidden && leads[hidden.id].title) +
      "’. Now there’s a tender and an invitation to lunch.",
    [
      "Keep the tender quiet",
      "Ash slid you a consulting fee under a plate of oysters. You kept the receipt.",
      3500,
      -5,
    ],
    [
      "Send a colleague",
      "Ash cancelled lunch. A week later the board cancelled the tender.",
      0,
      6,
    ],
  );
  offer(
    active && since("patron") >= 4,
    "contract",
    "The chair of the board",
    first("patron")
      ? "Ash has risen to chair. The same lunch is now listed in the accounts as an annual retainer."
      : "Ash has risen to chair. The first order of business is to bar you from the public gallery.",
    [
      "Publish the minutes",
      "The chair resigned over a paragraph about catering. You got a Christmas card with nothing inside.",
      0,
      9,
    ],
    [
      "Make peace with Ash",
      "The doors opened for you. The public still had to wait outside.",
      2800,
      -8,
    ],
  );
  const lies = clips.filter((r) => wrong(s, r));
  offer(
    lies.length >= 2 && bad && age - bad.age >= 15,
    "cub",
    "Every single issue",
    "A cub called Bev has read everything you filed. On the desk are " +
      lies.length +
      " slips of paper. The top one says ‘" +
      (bad && leads[bad.id].title) +
      "’. “Can I see the original?”",
    [
      "Open the files",
      "Bev spent all night checking. By dawn the slips had names and telephone numbers.",
      0,
      -5,
    ],
    [
      "Shut the drawer",
      "Bev had copies. One of them had your thumb over the date.",
      0,
      -10,
    ],
  );
  offer(
    since("cub") >= 1,
    "ledger",
    "The corrections page",
    first("cub")
      ? "Bev has given you the whole page to put things right. There’s a space at the bottom for your signature."
      : "Bev’s account runs to a pull-out section. A lawyer offers to hold the presses for an hour.",
    [
      active ? "Sign it · leave reporting" : "Sign it",
      "Bev printed your name in the size you used to reserve for disasters.",
      0,
      -12,
      active ? end("exposed") : undefined,
    ],
    [
      active ? "Deny it · lose your job" : "Deny it",
      "They printed the facsimiles. Somebody had circled every place you’d signed.",
      0,
      -30,
      active ? end("exposed") : undefined,
    ],
  );
  offer(
    since("ledger") >= 3,
    "interview",
    "Bev’s recorder",
    first("ledger")
      ? "Bev wants to know which correction was hardest."
      : "Bev has one more question. “Which bit do you still deny?”",
    [
      "Tell the long version",
      "The recorder ran out. Bev turned over the last slip of paper and took notes.",
      0,
      3,
    ],
    [
      "Charge by the hour",
      "Bev paid for six minutes. The story ran for six pages.",
      600,
      -4,
    ],
  );
  offer(
    since("contract") >= 10,
    "footnote",
    "A harbour history",
    first("contract")
      ? "Ash’s memoir blames the press for a promising career cut short. You have a whole chapter."
      : "Ash thanks you in the acknowledgements, just above a company that no longer exists.",
    [
      "Supply the receipts",
      "The paperback came with a twelve-page correction.",
      0,
      4,
    ],
    ["Sign a copy", "It went for more than the hardback at auction.", 450, -3],
  );

  offer(
    active && years >= 1 && years <= 25,
    "nix",
    "A line down the middle",
    "Nix Peel draws a line through the phone book. “You do up to L. Ring if somebody dies with a hyphen.”",
    [
      "Share the numbers",
      "You both rang the same widow. She put you on a conference call.",
      0,
      4,
    ],
    ["Take the book", "Nix pinched your chair on the way out.", 300, -1],
  );
  offer(
    since("nix") >= 7,
    "scoop",
    "Under the door",
    first("nix")
      ? "Nix slips you half a story. The other half is in a locked cabinet."
      : "Nix slips you an invitation to a press conference that took place yesterday.",
    [
      "Ring Nix first",
      "Nix laughed. You got a second number. “This one’s for home.”",
      0,
      6,
    ],
    [
      "File what you have",
      "Nix filed what was missing. The two pieces made a very good pair.",
      900,
      -3,
    ],
  );
  offer(
    since("scoop") >= 14,
    "peace",
    "Two old rivals",
    first("scoop")
      ? "Nix has kept the home number all these years. Today it rings. “I’m hanging up the notebook. Come and get your half.”"
      : "Nix is clearing out a desk. A parcel arrives addressed to “The other one”.",
    [
      "Go through it together",
      "You divided a lifetime of tips. In the end you each took a copy of the phone book.",
      0,
      5,
    ],
    [
      "Send flowers",
      "Nix sent a correction. “Retiring. Still breathing.”",
      0,
      1,
    ],
  );
  offer(
    active && years < 20,
    "dot",
    "Red pencil",
    "Dot Fane has crossed out your first seven lines. “Read it to me. Tell me where you run out of breath.”",
    [
      "Start at line eight",
      "Dot slid you a mint. You could still taste it at the end of the story.",
      0,
      5,
    ],
    ["Keep the lot", "Dot drew a tiny ambulance in the margin.", 350, -2],
  );
  offer(
    since("dot") >= 8,
    "pencil",
    "The other end",
    first("dot")
      ? "Dot asks you to edit a farewell speech. Seven lines in, you see what Dot is up to."
      : "Dot hands you a very long farewell speech. There’s a tiny ambulance at the top.",
    ["Cut the first page", "Dot laughed so hard somebody fetched water.", 0, 4],
    [
      "Let Dot have the floor",
      "By dessert even the waiters knew how to set type.",
      0,
      1,
    ],
  );
  offer(
    since("pencil") >= 10,
    "drawer",
    "Effects of D. Fane",
    first("pencil")
      ? "Dot has left you a drawer of openings cut from other people’s work. Yours is on top."
      : "In the box Dot left you is a recording of the farewell. It runs to three discs.",
    [
      "Give it to the trainees",
      "For the first time in years a roomful of beginners was frightened of Dot Fane.",
      0,
      4,
    ],
    [
      "Keep it private",
      "You put it beside the good cutlery. Both came out on special occasions.",
      0,
      1,
    ],
  );
  offer(
    q.source !== "out" && active && !q.seen.includes("promise"),
    "list",
    "A list of callers",
    "Merritt Foy wants to know where you keep your numbers. “It’s the people either side of me I’m worried about.”",
    [
      "Use a code",
      "You spent a week trying to remember who “Dentist Two” was.",
      0,
      4,
    ],
    [
      "Keep the names",
      "Merritt stopped leaving messages with anybody else.",
      400,
      -2,
    ],
  );
  offer(
    years >= 10 && (a.list || q.source === "out"),
    "retire",
    "Records, lower ground",
    q.source === "out"
      ? "You spot Merritt at a records reunion. They turn their badge round."
      : first("list")
        ? "At a records reunion a badge says “Dentist Two”. Merritt winks."
        : "Merritt is collecting old staff directories. Your number is in every one.",
    ["Leave a note", "It came back folded into a paper kettle.", 0, 3],
    [
      "Keep walking",
      "You heard the clink of a spoon against a cup all the way out.",
      0,
      -1,
    ],
  );
  offer(
    since("retire") >= 9,
    "seal",
    "Closed records",
    q.source === "safe"
      ? "Merritt has deposited a statement about your year inside. You can decide when it opens."
      : q.source === "out"
        ? "The archivist shows you Merritt’s instructions. “No interviews. Especially that one.”"
        : "Merritt has sent the library a sealed directory of sources. There’s a blank for a closing date.",
    [
      "Ask for fifty years",
      "The archivist did the arithmetic twice. “That should do it.”",
      0,
      5,
    ],
    [
      "Leave it to the library",
      "Your access card stopped working before you reached the door.",
      0,
      -2,
    ],
  );
  offer(
    active && years >= 2 && years <= 30,
    "crisp",
    "The spare notebook",
    "Yolande Crisp is training a new intake. “Can you show them how you write standing up?” There’s one chair between twelve.",
    [
      "Let the trainees interview you",
      "You discovered the difference between being quoted and being understood.",
      0,
      5,
    ],
    [
      "Invoice the course",
      "Yolande paid you in front of the class. The next lesson was expenses.",
      450,
      -1,
    ],
  );
  offer(
    since("crisp") >= 9,
    "witness",
    "The class of that year",
    first("crisp")
      ? "One of Yolande’s trainees has kept the interview with you."
      : "Yolande Crisp has kept your invoice. The trainees want to know what you’d charge now.",
    [
      "Give a return lesson",
      "You spent an hour being corrected by people you’d taught.",
      0,
      5,
    ],
    [
      "Sell a recording",
      "Yolande showed it at double speed. The class got an early lunch.",
      600,
      -1,
    ],
  );
  offer(
    since("witness") >= 12,
    "spiral",
    "Last intake",
    first("witness")
      ? "Yolande Crisp wants you to teach the last class together."
      : "Yolande Crisp invites you to the last class. “In person this time.”",
    [
      "Bring twelve notebooks",
      "Yolande put the spirals at the top. You both said why at exactly the same time.",
      0,
      6,
    ],
    [
      "Sit at the back",
      "For the first time you saw how Yolande got everybody to listen. By waiting.",
      0,
      2,
    ],
  );
  offer(
    bad && q.seen.includes("return") && age >= bad.age + 16,
    "face",
    "A name tag",
    subject +
      " is at a public meeting. " +
      (q.corrected
        ? "They’ve brought a copy of your correction."
        : "They’ve covered the surname on their badge."),
    [
      "Let them speak first",
      "You heard what the story had cost. It took longer than reading it.",
      0,
      4,
    ],
    [
      "Slip out",
      "You waited outside for the sound of the microphone being switched off.",
      0,
      -2,
    ],
  );
  offer(
    since("face") >= 6,
    "wake",
    "After the service",
    "At a photographer’s funeral " +
      subject +
      " takes the seat beside you. " +
      (first("face")
        ? "“You heard me out that day. I’m still waiting for one word.”"
        : "“There’s only one door here. Can I have an apology before you go?”"),
    [
      "Say sorry",
      "“I wanted to hear it. I didn’t say I’d forgive you.” You both stayed for the sandwiches.",
      0,
      4,
    ],
    [
      "Pass the order of service",
      "They folded it down the middle and left it between you.",
      0,
      -5,
    ],
  );
  offer(
    active && s.dating,
    "partner",
    "Leave a message",
    peer +
      " sends a recording of a telephone ringing. At the end, very quietly, “That’s what dinner sounds like.”",
    [
      "Switch off for the evening",
      "You missed a resignation. " + peer + " got to finish a story for once.",
      0,
      -2,
      trust("peer", 9),
    ],
    [
      "Keep the line open",
      "By the time you rang back " + peer + " had stopped picking up.",
      800,
      4,
      trust("peer", -12),
    ],
  );
  offer(
    active && kid,
    "kid",
    "For publication",
    kid?.name +
      " asks if something told to you in confidence can end up in the paper. There’s a folded sheet of homework halfway across the table.",
    [
      "Put the notebook away",
      "The sheet came the rest of the way. You helped spell ‘anonymous’.",
      0,
      2,
      () => shift(s, kid!, { trust: 9, warm: 6 }),
    ],
    [
      "Ask for a quote",
      "The paper disappeared up a sleeve. “I thought so.”",
      0,
      -2,
      () => shift(s, kid!, { trust: -10 }),
    ],
  );
  offer(
    parent && clips.length,
    "parent",
    "A pair of scissors",
    (parent && parentLabel(s, parent)) +
      " cuts out every piece. There’s a gap in the album where ‘" +
      title +
      "’ should go.",
    [
      "Find a copy",
      "You got a picture of the finished page. The glue was still wet.",
      0,
      3,
      trust(parent || "mum", 8),
    ],
    [
      "Ask them to leave a gap",
      "A small envelope went in instead, just in case.",
      0,
      0,
    ],
  );
  offer(
    active && s.people.friend.closeness >= 20,
    "friend",
    "Recognisable details",
    friend +
      " finds a sentence from a private conversation in your column. “It’s the bit about the chipped tooth. Everybody knows.”",
    [
      "Take it out",
      friend + " read the new version twice. “That could be anybody.”",
      0,
      2,
      trust("friend", 6),
    ],
    [
      "Insist it’s anonymous",
      friend + " started saying ‘off the record’ before asking the time.",
      350,
      -4,
      trust("friend", -12),
    ],
  );
  offer(
    grown && years >= 12,
    "adult",
    "A different surname",
    grown?.name +
      " is looking for work and asks you to leave one particular employer alone. “I want to know if I can do this myself.”",
    [
      "Stay out of it",
      "You typed three introductions and deleted all three.",
      0,
      2,
      () => shift(s, grown!, { warm: 8 }),
    ],
    [
      "Make a call",
      "Word got back before you put the phone down.",
      0,
      -2,
      () => shift(s, grown!, { warm: -10 }),
    ],
  );

  offer(
    clips.length && age - clips[0].age >= 20,
    "reopen",
    "Exhibit A",
    "An inquiry has reopened ‘" +
      title +
      "’. There’s a note in the margin of the exhibit in your own handwriting. “Check this.”",
    [
      "Read the original aloud",
      "The chair made everybody wait while the clerk fetched the second page.",
      0,
      5,
    ],
    [
      "Stick to what ran",
      "Your paragraph took forty seconds. The questions took two days.",
      500,
      -2,
    ],
  );
  offer(
    clips.length && years >= 25,
    "thesis",
    "Chapter four",
    "A student’s thesis begins with ‘" +
      title +
      "’. You appear fifty-six times under ‘sources of error’.",
    [
      "Offer the notebooks",
      "You came out of the revision with fifty-seven mentions and a very warm acknowledgement.",
      0,
      4,
    ],
    [
      "Charge for an interview",
      "Your fee appeared in a chapter on the cost of access.",
      750,
      -1,
    ],
  );
  offer(
    clips.length >= 4 && age >= 60,
    "medal",
    "Service to the district",
    "A medal for services to the district. The citation misspells the district. " +
      (bad
        ? "Somebody has enclosed a cutting about " + subject + "."
        : "They want a hundred words for the programme."),
    [
      "Accept and correct the spelling",
      "The engraver did it again. This time they got your name wrong.",
      0,
      4,
    ],
    [
      "Nominate the copy desk",
      "They sent a list of names in alphabetical order. Yours was missing.",
      0,
      2,
    ],
  );
  offer(
    clips.length >= 2 && (s.late?.fog ?? 0) >= 18,
    "fog",
    "Two bits of paper",
    "Halfway through telling ‘" +
      title +
      "’ you hear yourself give the name " +
      (clips[1] && leads[clips[1].id].subject) +
      ". That’s ‘" +
      (clips[1] && leads[clips[1].id].title) +
      "’. Both stories feel perfectly clear.",
    [
      "Lay them side by side",
      "It helped to put a finger on each date. You asked for two different colours of paper.",
      0,
      4,
    ],
    [
      "Stop for today",
      "You put both pages in one folder and wrote “Two” on the front.",
      0,
      1,
    ],
  );
  offer(
    age >= 68 && clips.length,
    "last",
    "A last piece",
    "A small paper offers you the back page. Anything you like. You sit down intending to write about ‘" +
      title +
      "’ and find yourself describing the room where you wrote it.",
    [
      active ? "Finish the piece · retire" : "Finish the piece",
      "You ended with the sound the door made when the wind caught it. A reader wrote in with the name of the wind.",
      400,
      6,
      active ? end("last") : undefined,
    ],
    [
      "Leave the page to a beginner",
      "The first sentence went on for miles. You read it all the way through.",
      0,
      3,
    ],
  );
  offer(
    !active && years >= 15,
    "catalogue",
    "The archive card",
    q.end === "archive"
      ? "The library has finished indexing your notebooks. Under “Personal” there’s a single entry."
      : "The library has a folder bearing your name. Under “Personal” there’s a single entry.",
    [
      "Look it up",
      "A shopping list. Halfway down, between soap and onions, a perfect opening line.",
      0,
      3,
    ],
    [
      "Ask for the public file",
      "You spent the afternoon looking at your own face getting younger.",
      0,
      1,
    ],
  );
  return list;
}
