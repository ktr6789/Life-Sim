import type { Life } from "../life";
import type { Call, Haul } from "./state";
import { children } from "../relationships/parenting";
type Reply = [string, string, number?, string?];
export type Scene = [string, string, Reply, Reply];
export const threads = {
  bow: [
    ["nell", 3],
    [
      "The spare bow",
      "Nell has a van full of instruments and nobody to teach the first lesson. She reminds you that you know exactly one note.",
      [
        "Teach that note",
        "Six bows moved together. Nell stood outside with her hand over her mouth.",
        0,
        "4",
      ],
      [
        "Drive the van",
        "You strapped the bass in beside you. It wore the belt better than Vic.",
        350,
      ],
    ],
  ],
  front: [
    ["!nell", 4],
    [
      "The front row",
      "Nell has lost the hall. Could the orchestra rehearse in the yard before the morning shift?",
      [
        "Open the gates",
        "Every reversing alarm was in a different key.",
        0,
        "3",
      ],
      [
        "Find a hall",
        "The caretaker let them in for the price of a new lock.",
        -180,
      ],
    ],
  ],
  tour: [
    ["bow", 5],
    [
      "The county circuit",
      "Your first pupil has booked six towns. Her mother can manage five. The sixth is the old border post.",
      [
        "Take the sixth",
        "Nell kept your place in the front of the van. This time the cello went in the back.",
        600,
      ],
      ["Stay behind", "You learnt a second note while they were away.", 0, "2"],
    ],
  ],
  gate: [
    ["front", 6],
    [
      "A covered stage",
      "The council wants to buy the yard for concerts. The drivers want somewhere dry to eat.",
      [
        "Build a roof",
        "The first concert sold out before lunch. Lunch came with the ticket.",
        -800,
      ],
      ["Keep the yard", "Nell sent a folding chair for each driver.", 0, "3"],
    ],
  ],
  number: [
    ["tin", 2],
    [
      "Nine twice",
      "Dot gives the same job to two drivers. She asks you over the radio to keep it between the three of you.",
      [
        "Cover the second run",
        "Dot stayed up talking until the road signs made sense again.",
        500,
      ],
      [
        "Stop for sleep",
        "Dot found a third driver. You woke to the sound of her counting wheels.",
        0,
        "rest",
      ],
    ],
  ],
  tape: [
    ["number", 6],
    [
      "The night tapes",
      "Dot recorded your calls to train dispatchers. One tape is mostly the sound of you crying at a lay-by.",
      [
        "Keep it in",
        "For years new drivers rang to ask which lay-by. You gave them the mile marker.",
        0,
        "3",
      ],
      [
        "Buy the tape",
        "Dot sent the cassette with a pencil through one spool.",
        -80,
      ],
    ],
  ],
  silence: [
    ["!number", 4],
    [
      "Dead air",
      "Dot misses her first call in twelve years. A replacement reads out a list of unfamiliar place names.",
      [
        "Talk him through it",
        "At dawn Dot came back. She had been listening from a hospital bed.",
        0,
        "3",
      ],
      [
        "Turn in",
        "The replacement learnt the pass from a bakery driver.",
        0,
        "rest",
      ],
    ],
  ],
  dial: [
    ["tape", 8],
    [
      "Open line",
      "Dot wants a number drivers can ring when they have nothing to say. She needs a voice for the small hours.",
      [
        "Take Fridays",
        "Some nights you just heard the wipers. Nobody wanted you to hang up.",
        0,
        "4",
      ],
      ["Pay for the line", "The first bill was eight pages long.", -240],
    ],
  ],
  nine: [
    ["radio", 2],
    [
      "Nine o’clock sharp",
      "Dot’s hearing has gone on one side. She wants you to sit where she can watch your mouth.",
      ["Swap desks", "You learnt to say nine exactly as she did.", 0, "3"],
      [
        "Order a headset",
        "She heard the kettle three rooms away and demanded a cup.",
        -190,
      ],
    ],
  ],
  share: [
    ["vic", 2],
    [
      "Half each",
      "Vic has enough money for half a depot. He has drawn a line down the middle, straight through the toilet.",
      [
        "Go halves",
        "Vic rubbed out the line. He put both names on the door.",
        -900,
      ],
      ["Rent him a bay", "He put the line back in yellow paint.", 450],
    ],
  ],
  race: [
    ["!vic", 4],
    [
      "The other tender",
      "Vic undercut your price by one dollar. Now his lorry won’t start.",
      ["Tow him in", "He paid you one dollar more than you asked.", 301],
      [
        "Take his run",
        "Vic watched you load his customer’s boxes one at a time.",
        800,
      ],
    ],
  ],
  pair: [
    ["share", 3],
    [
      "Two signatures",
      "Vic wants both partners to have a veto on tired drivers. Neither of you would have passed last Tuesday.",
      [
        "Give him a veto",
        "He took your keys first. Your crash risk fell by two points.",
        0,
        "safe",
      ],
      [
        "Take the night money",
        "You both signed. Neither of you looked at the other.",
        1300,
      ],
    ],
  ],
  carry: [
    ["pair", 7],
    [
      "The passenger side",
      "Vic can’t feel the pedals any more. The clinic is on your old route. He says he can get the bus.",
      [
        "Carry him each week",
        "You moved the seat back. Vic put his own mug in the holder.",
        0,
        "4",
      ],
      ["Pay the fares", "He posted you every ticket in date order.", -320],
    ],
  ],
  steps: [
    ["carry", 4],
    [
      "The bottom step",
      "Vic can still climb into the cab if somebody holds the bottom step steady. He won’t let you do it.",
      [
        "Fit a lift",
        "He ran it up and down twice for the sheer pleasure of it.",
        -700,
      ],
      ["Borrow a low van", "Vic called it the company limousine.", 0, "3"],
    ],
  ],
  receipt: [
    ["crate", 2],
    [
      "Item seven",
      "Bell asks who signed for the pups. She has the right depot and the wrong year.",
      [
        "Give her the year",
        "Bell closed three files. The fourth had your photograph on it.",
        0,
        "2",
      ],
      ["Ask for expenses", "She counted out the exact bus fare.", 12],
    ],
  ],
  carbon: [
    ["receipt", 4],
    [
      "Carbon paper",
      "Bell has a blank sheet from your old pad. Held sideways it gives her every word except the buyer’s name.",
      [
        "Read the name",
        "She turned the sheet over. She had written down the wrong brother.",
        0,
        "3",
      ],
      [
        "Bring a solicitor",
        "The solicitor made her give you back the pad.",
        -450,
      ],
    ],
  ],
  ledger: [
    ["bell", 3],
    [
      "The last page",
      "Retired officer Bell wants to give evidence about the border. She needs your old ledger to prove the dates.",
      [
        "Hand it over",
        "Your account was frozen for a month. The bank charged for every letter.",
        -380,
      ],
      ["Keep it shut", "Bell left one blank line in her statement.", 0, "-2"],
    ],
  ],
  tea: [
    ["!bell", 5],
    [
      "One more cup",
      "Bell’s niece has found a drawer of receipts for tea. One has your registration on the back.",
      [
        "Buy the drawer",
        "Inside was a list of all the questions she never asked you.",
        -120,
      ],
      [
        "Explain the number",
        "Her niece laughed. Bell had tried to buy your van.",
        0,
        "3",
      ],
    ],
  ],
  brother: [
    ["ira", 2],
    [
      "Arrivals",
      "Ira’s brother has a passport now. He wants to see the place where the call came through.",
      [
        "Meet the flight",
        "He brought a list of names. You knew the last one under a different spelling.",
        0,
        "4",
      ],
      [
        "Send a taxi",
        "The driver waited while he took a photograph of the phone.",
        -95,
      ],
    ],
  ],
  papers: [
    ["!ira", 3],
    [
      "A new crew list",
      "Ira’s other name appears on tomorrow’s manifest. There is a passenger with the same date of birth.",
      [
        "Change the roster",
        "Ira lost a shift. You made up the difference.",
        -400,
      ],
      [
        "Ask the passenger",
        "It was Ira’s twin. She had been looking for nine years.",
        0,
        "4",
      ],
    ],
  ],
  returning: [
    ["brother", 6],
    [
      "A seat back",
      "Ira can come home under the old name. The airline wants a reference from the person who lent the phone.",
      [
        "Sign it",
        "Ira’s first flight back was empty except for the two of you.",
        0,
        "5",
      ],
      [
        "Pay for retraining",
        "Ira passed the test before the cheque cleared.",
        -950,
      ],
    ],
  ],
  twins: [
    ["!papers", 3],
    [
      "Two uniforms",
      "Ira and the twin have both passed the simulator test. They want one trip together.",
      [
        "Swap your shift",
        "They sent a picture with the names on their badges swapped.",
        0,
        "rest",
      ],
      ["Keep the hours", "You took them both to breakfast after landing.", 680],
    ],
  ],
  sister: [
    ["names", 2],
    [
      "A blue coat",
      "The man from the border found his sister. She wants the number of the person who took the money.",
      [
        "Give her your number",
        "She asked you to pay back her share. You sent it that night.",
        -600,
      ],
      [
        "Meet her at the depot",
        "She wanted a witness for a hearing. You agreed to go.",
        0,
        "3",
      ],
    ],
  ],
  poster: [
    ["!names", 5],
    [
      "Still missing",
      "The same photograph is taped to a petrol pump. Someone has added a second number.",
      [
        "Ring it",
        "His sister answered. She had spent five years on the other side of the road.",
        0,
        "4",
      ],
      [
        "Drive past",
        "You could still read the number when you closed your eyes.",
        0,
        "-4",
      ],
    ],
  ],
  refund: [
    ["sister", 4],
    [
      "The third fare",
      "The third passenger has heard about the refund. He sends the receipt you wrote on a cigarette packet.",
      [
        "Pay him too",
        "He sent back the packet. Your handwriting had been very neat.",
        -600,
      ],
      [
        "Offer a job",
        "He brought his own trolley and a list of conditions.",
        0,
        "3",
      ],
    ],
  ],
  witness: [
    ["!sister", 3],
    [
      "The waiting bench",
      "The hearing is today. The woman in the blue coat has saved you a seat by the door.",
      [
        "Stay to give evidence",
        "The clerk got her name right on the third try. She squeezed your sleeve.",
        0,
        "4",
      ],
      [
        "Leave early",
        "Your delivery earned a bonus. The hearing went on without you.",
        900,
      ],
    ],
  ],
  file: [
    ["widow", 3],
    [
      "The correction",
      "The woman with the file found the missing minute. Her son had stopped to buy milk. She asks you to correct the record.",
      [
        "Go back to court",
        "The clerk added one sentence. His mother read it twice.",
        0,
        "-3",
      ],
      [
        "Pay for a transcript",
        "She marked the minute in green and sent you a copy.",
        -150,
      ],
    ],
  ],
  letter: [
    ["!widow", 7],
    [
      "Return address",
      "A daughter has found your letter. She was too young to read it when it arrived. She asks to hear you read it now.",
      [
        "Make the call",
        "You read slowly. She asked you to start again at the date.",
        0,
        "-4",
      ],
      [
        "Send a recording",
        "You hired a quiet room above a shop. It took all afternoon.",
        -90,
      ],
    ],
  ],
  minute: [
    ["file", 4],
    [
      "A minute at the gate",
      "His mother asks for one minute without engines at the gate. The manager says the queue will reach the bridge.",
      [
        "Stop the line",
        "The last driver turned off his engine before you reached him.",
        -500,
      ],
      [
        "Stand with her",
        "She held the watch. You watched the second hand go round.",
        0,
        "2",
      ],
    ],
  ],
  schoolrun: [
    ["letter", 3],
    [
      "The school crossing",
      "His daughter wants a crossing outside the school. She has a petition and a sharp pencil.",
      [
        "Walk the street",
        "You got the last signature at a garage just before it shut.",
        0,
        "3",
      ],
      ["Pay for signs", "The first sign went up on his birthday.", -350],
    ],
  ],
  learner: [
    ["@long", 2],
    [
      "The spare key",
      "A young driver called Kit asks to ride along. The instructor says Kit takes too long checking the tyres.",
      [
        "Teach Kit",
        "Kit found a nail you had missed. You were late for the ferry.",
        -200,
      ],
      [
        "Recommend another yard",
        "Kit sent you a photograph of the first payslip.",
        0,
        "2",
      ],
    ],
  ],
  reverse: [
    ["learner", 2],
    [
      "Between two cones",
      "Kit can reverse round a corner but freezes with anyone watching. The examiner arrives in ten minutes.",
      [
        "Make the examiner wait",
        "Kit put the trailer between the cones in one go. You paid for the extra slot.",
        -120,
      ],
      [
        "Give up your slot",
        "You spent the afternoon asleep on the bench. Kit passed at dusk.",
        0,
        "rest",
      ],
    ],
  ],
  key: [
    ["reverse", 5],
    [
      "Your old keys",
      "Kit is training a new driver. The first lesson is how to refuse a dangerous load. Will you play the boss?",
      [
        "Play the boss",
        "Three trainees told you where to put the load. Kit passed all three.",
        0,
        "4",
      ],
      [
        "Hire the class",
        "They turned up together on Monday carrying their own cones.",
        -850,
      ],
    ],
  ],
  lesson: [
    ["!learner", 6],
    [
      "The new examiner",
      "Kit is testing experienced drivers now. Your name is first on the sheet.",
      [
        "Take the test",
        "Kit found the same nail you missed years ago. The retest cost extra.",
        -200,
      ],
      [
        "Ask for a lesson",
        "You learnt a way to turn without waking the passenger.",
        0,
        "3",
      ],
    ],
  ],
  lake: [
    ["@ice", 2],
    [
      "Black water",
      "The marker posts have moved overnight. The foreman offers double for the first crossing.",
      [
        "Wait for daylight",
        "The old road was open water. You slept in the grader.",
        0,
        "rest",
      ],
      [
        "Take the marked detour",
        "The trip took fourteen hours. The foreman paid for every one.",
        1600,
      ],
    ],
  ],
  buoy: [
    ["lake", 4],
    [
      "The winter map",
      "The lake committee wants your route marked on a new chart. They offer a job measuring ice.",
      [
        "Measure it",
        "You stopped trusting the old markers. Ice runs got safer.",
        0,
        "ice",
      ],
      ["Sell the notes", "The chart still has your coffee ring on it.", 600],
    ],
  ],
  strip: [
    ["@bush", 2],
    [
      "A strip of red earth",
      "The island runway ends at a washing line. The owner won’t take it down until somebody buys her a dryer.",
      ["Buy the dryer", "The socks came down. The windsock went up.", -500],
      [
        "Pay her to flag arrivals",
        "She turned out in a yellow hat for every flight.",
        -150,
      ],
    ],
  ],
  wind: [
    ["strip", 5],
    [
      "The yellow hat",
      "The woman at the strip has taught half the island to guide planes in. She wants a proper radio.",
      [
        "Fit one",
        "Your first call came from a child asking if you could see the whales.",
        -700,
      ],
      [
        "Fly in a trainer",
        "The trainer stayed and married the postmaster.",
        0,
        "3",
      ],
    ],
  ],
  drift: [
    ["@crop", 2],
    [
      "The next field",
      "A beekeeper finds yellow dust on the hives. Your client says the wind changed after you left.",
      [
        "Replace the hives",
        "The beekeeper kept one jar of honey for the inquiry.",
        -900,
      ],
      [
        "Hand over the wind charts",
        "The client cancelled the spraying work. Seed contracts stayed open.",
        0,
        "block",
      ],
    ],
  ],
  bees: [
    ["drift", 3],
    [
      "The first swarm",
      "The beekeeper brings you a queen in a matchbox. There’s a field going cheap beside the hangar.",
      [
        "Lease the field",
        "Your first tenant brought thirty thousand workers.",
        -800,
      ],
      ["Send her back", "The beekeeper paid you in wax and small change.", 65],
    ],
  ],
  clock: [
    ["@night", 2],
    [
      "Three in the afternoon",
      "The curtains let in a thin bar of light. Your body thinks it’s breakfast. Dispatch wants you back by six.",
      [
        "Turn the phone off",
        "You woke in darkness for the first time that month.",
        0,
        "rest",
      ],
      [
        "Take the sorting shift",
        "You could sort parcels by ear before midnight.",
        720,
      ],
    ],
  ],
  room: [
    ["clock", 4],
    [
      "A room without windows",
      "The night crew want beds at the terminal. The airline offers a cupboard with a lock.",
      [
        "Put in bunks",
        "The shortest pilot took the top one. Nobody ever found the key.",
        -650,
      ],
      ["Take the allowance", "You bought a better pair of curtains.", 380],
    ],
  ],
  door: [
    ["@captain", 2],
    [
      "The last bus",
      "Your crew have missed the last bus again. The airline offers you a car with one passenger seat.",
      ["Hire a minibus", "The crew slept all the way to the hotel.", -240],
      [
        "Sell the car voucher",
        "The night porter bought it for his wedding.",
        110,
      ],
    ],
  ],
  vote: [
    ["door", 3],
    [
      "A ballot in the galley",
      "Your crew want you as their representative. The first dispute is over who pays for the bus.",
      [
        "Stand for election",
        "You won by one vote. The porter sent flowers.",
        0,
        "4",
      ],
      [
        "Take the management shift",
        "The crew hired their own bus and left without you.",
        1200,
      ],
    ],
  ],
  list: [
    ["@jet", 2],
    [
      "The guest list",
      "Your client wants a cleaner taken off the passenger list. She has a paid ticket and a suitcase full of presents.",
      [
        "Keep her seat",
        "The client took his lunch flights elsewhere.",
        0,
        "jets",
      ],
      [
        "Refund her twice over",
        "She counted the money and took the train.",
        -450,
      ],
    ],
  ],
  case: [
    ["list", 4],
    [
      "A suitcase returned",
      "The cleaner now books flights for a union. She needs a pilot who can keep to a timetable.",
      ["Take the contract", "Nobody asked you to turn back for mustard.", 1800],
      [
        "Train her replacement",
        "She introduced you as the pilot who read the small print.",
        0,
        "3",
      ],
    ],
  ],
  books: [
    ["fleet", 0],
    [
      "Two Mondays",
      "Your driver has put the same Monday in the log twice. One copy shows a night off. The other has your initials.",
      [
        "Pay for a relief driver",
        "The duplicate pages stopped coming. Your driver started sleeping again.",
        -950,
      ],
      [
        "Keep both invoices",
        "You got paid twice. The drivers kept copies too.",
        1500,
      ],
    ],
  ],
  strike: [
    ["books", 2],
    [
      "The picket kettle",
      "Your drivers want the relief rate for everyone. They have chained the yard gate and plugged the kettle into your office.",
      [
        "Meet the rate",
        "They cut the chain. Nobody could find the key.",
        -1800,
      ],
      [
        "Wait them out",
        "The tea ran out on Friday. They still had the gate on Monday.",
        0,
        "-5",
      ],
    ],
  ],
  axle: [
    ["!books", 2],
    [
      "Your name on the door",
      "Your truck has hit a wall. You were eating breakfast at home. The driver is in hospital. The insurer wants both logbooks.",
      ["Send both", "You paid the excess. The driver kept the job.", -2200],
      [
        "Close the yard for an audit",
        "You sat through every interview. Your initials came up eleven times.",
        0,
        "-6",
      ],
    ],
  ],
  cover: [
    ["fleet", 0],
    [
      "The relief rota",
      "Two drivers need the same Friday off. One is getting married. The other is the registrar.",
      [
        "Cover both runs",
        "You spent the reception asleep in a folding chair.",
        850,
      ],
      ["Hire a driver", "The registrar married them at the loading bay.", -350],
    ],
  ],
  coat: [
    ["child", 0],
    [
      "The coat hook",
      "Your child points to your coat when asked where you are. You’re standing beside it.",
      [
        "Stay for breakfast",
        "Small hands checked both pockets before you sat down.",
        0,
        "4",
      ],
      [
        "Take the early run",
        "You found a drawing of the coat on the passenger seat.",
        450,
      ],
    ],
  ],
  pocket: [
    ["coat", 3],
    [
      "The inside pocket",
      "Your child has sewn a pocket into your coat. It holds a list of dates when you should be home.",
      [
        "Keep the dates",
        "The list got shorter. The stitches got straighter.",
        0,
        "5",
      ],
      ["Buy a second coat", "The new one went straight onto the hook.", -130],
    ],
  ],
  drawing: [
    ["!coat", 6],
    [
      "Parents’ evening",
      "Your child has drawn the family again. You are a small square in a phone screen.",
      [
        "Take the evening off",
        "You sat on a very small chair and heard about fractions.",
        0,
        "3",
      ],
      [
        "Work the late run",
        "The teacher sent home a photograph of the empty chair.",
        700,
      ],
    ],
  ],
  spare: [
    ["partner", 0],
    [
      "The spare bed",
      "Your partner has started sleeping in the spare room so the alarm only wakes one of you.",
      ["Move the alarm", "You learnt to dress in the dark.", 0, "bond"],
      [
        "Take more early starts",
        "Your partner moved a reading lamp into the spare room.",
        650,
      ],
    ],
  ],
  table: [
    ["spare", 4],
    [
      "Sunday dinner",
      "Your partner has invited everyone who has covered a shift for you. There aren’t enough chairs.",
      [
        "Borrow benches",
        "Half the table knew the other half by voice.",
        0,
        "bond",
      ],
      [
        "Hire a hall",
        "The hall had a kitchen and a very strict closing time.",
        -450,
      ],
    ],
  ],
  rent: [
    ["!spare", 2],
    [
      "Two front doors",
      "Your partner has priced a flat near the depot. The spare room has become a rehearsal.",
      [
        "Give up the early starts",
        "The reading lamp came back first.",
        0,
        "bond",
      ],
      ["Pay the deposit", "You spent Saturday carrying boxes upstairs.", -1200],
    ],
  ],
  parcel: [
    ["@van", 2],
    [
      "A parcel for yourself",
      "The address is yours. The sender is Dot. You can hear a ticking noise inside.",
      [
        "Open it",
        "An alarm clock. Dot had set it for your day off.",
        0,
        "rest",
      ],
      ["Return it", "Dot charged you postage both ways.", -24],
    ],
  ],
  bench: [
    ["parcel", 5],
    [
      "A bench by the sea",
      "Dot asks if you still have the clock. She wants you to time a relay of vans carrying one letter.",
      [
        "Run the relay",
        "The last van got there before the stamp was dry.",
        350,
      ],
      ["Watch from the bench", "You slept through the finish.", 0, "rest"],
    ],
  ],
} satisfies Record<string, [[string, number], Scene]>;
export type Thread = keyof typeof threads;
export const threadKeys = Object.keys(threads) as Thread[];
// These only make sense while you’re still on the roster.
const onDuty: Thread[] = [
  "front",
  "gate",
  "number",
  "silence",
  "share",
  "race",
  "pair",
  "papers",
  "twins",
  "reverse",
  "room",
  "vote",
  "strike",
  "axle",
];
// Years can pass before a follow-up comes round. Check who’s still at home.
function stillTrue(s: Life, q: Haul, key: Thread) {
  if (q.end && onDuty.includes(key)) return false;
  if (key === "pocket" || key === "drawing")
    return children(s).some((c) => c.age >= 5 && c.age <= 12);
  if (key === "table" || key === "rent") return s.dating;
  return true;
}
export function nextThreads(s: Life, q: Haul) {
  const follow: Call[] = [],
    work: Call[] = [];
  for (const key of threadKeys) {
    if (q.answers[key] || !stillTrue(s, q, key)) continue;
    const [source, delay] = threads[key][0];
    if (
      source === "partner" ||
      source === "child" ||
      source === "fleet" ||
      source.startsWith("@")
    ) {
      if (q.end) continue;
      if (
        source === "partner"
          ? s.dating
          : source === "child"
            ? children(s).some((c) => c.age >= 3 && c.age <= 12)
            : source === "fleet"
              ? q.fleet === 3
              : q.runs.some(
                  (r) =>
                    r.route === source.slice(1) &&
                    r.result === "paid" &&
                    s.age - r.age >= delay,
                )
      )
        work.push(key);
    } else {
      const a = q.answers[source.replace("!", "") as Call];
      if (a && a.yes === !source.startsWith("!") && s.age - a.age >= delay)
        follow.push(key);
    }
  }
  return { follow, work };
}
