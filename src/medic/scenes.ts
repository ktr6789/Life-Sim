import type { Life } from "../life";
import { more } from "./more";
import type { Medic, Post } from "./state";
type Effect = {
  trust?: number;
  board?: number;
  fatigue?: number;
  risk?: number;
  cash?: number;
  mood?: number;
  home?: number;
  next?: [string, number];
  split?: boolean;
  bar?: boolean;
  leave?: boolean;
};
type Reply = [label: string, line: string, effect: Effect];
type When =
  Post | "work" | "school" | "due" | "old" | ((s: Life, m: Medic) => boolean);
export type Scene = [
  when: When,
  title: string,
  body: string,
  a: Reply,
  b: Reply,
];
export const scenes: Record<string, Scene> = {
  letter: [
    "due",
    "The second envelope",
    "Under the rejection is a slip asking if you’d care to carry samples between buildings. Someone has written ‘try again’ over the word ‘casual’.",
    [
      "Take the rounds",
      "By October you knew which lift went straight to anatomy.",
      { cash: 900, trust: 12 },
    ],
    [
      "Ask for the marking sheet",
      "You lost six marks for never once addressing the patient.",
      { board: 12 },
    ],
  ],
  bones: [
    "school",
    "One box short",
    "The skeleton has two left feet. Your demonstrator has just failed somebody for saying so.",
    [
      "Put them side by side",
      "The class applauded. Your next oral lasted an hour.",
      { board: -9, trust: 9 },
    ],
    [
      "Draw what they want",
      "You got a tick for a foot you made up.",
      { board: 7, risk: 3 },
    ],
  ],
  call: [
    "school",
    "Wrong number",
    "The dissection room phone rings. A woman wants to know whether her brother got his wish to teach.",
    [
      "Find the donor office",
      "Someone rang her back with the date of the service.",
      { trust: 8, fatigue: 6 },
    ],
    [
      "Let it ring",
      "It rang through the entire lesson on the ear.",
      { mood: -4 },
    ],
  ],
  rent: [
    "school",
    "The useful arm",
    "A firm needs a very still arm for a hundred photographs of a watch. It’s the week of your practical.",
    [
      "Sit for them",
      "Your wrist went up on a hoarding. The examiner recognised it.",
      { cash: 1700, fatigue: 18 },
    ],
    [
      "Practise on a grapefruit",
      "You got through a whole box. The flat smelt expensive.",
      { trust: 5 },
    ],
  ],
  clock: [
    (s, m) => s.dating && !m.end && !!m.route && m.blocks < 6,
    "A table for two",
    "Your partner has brought a folding chair to the library. ‘I thought it might be easier to get a booking here.’",
    [
      "Go out together",
      "You left the books open on coagulation and went dancing.",
      { home: 15, fatigue: -8 },
    ],
    [
      "Keep the chair for books",
      "You came home to a note about the difference between lonely and alone.",
      { home: -22, board: 9 },
    ],
  ],
  rank: [
    "work",
    "Matron Quill",
    "Quill has the keys, the roster and a drawer full of spectacles. ‘Which of those three do you suppose the director can do without?’",
    [
      "Ask for the night roster",
      "Eight names for twenty shifts. You saw why she kept the drawer locked.",
      { trust: 12, fatigue: 7, next: ["roster", 5] },
    ],
    [
      "Ask for the director",
      "Quill lent you a pair of glasses to read the name on her door.",
      { board: 8, trust: -6 },
    ],
  ],
  roster: [
    "due",
    "In her hand",
    "An old roster falls out of a book. Quill put herself down for Christmas twelve times. On the thirteenth she wrote ‘no’.",
    [
      "Frame it",
      "A union newsletter picked up the picture.",
      { trust: 9, board: -8 },
    ],
    [
      "Return it quietly",
      "It went back in an envelope with a Christmas stamp.",
      { mood: 4 },
    ],
  ],
  nell: [
    "due",
    "The woman with the ticket",
    "Nell Brill, nineteen, brings a numbered ticket from the waiting room. ‘Can I keep it? First time I’ve been anywhere by myself.’",
    [
      "Sign the back",
      "Nell put number 86 in a little plastic sleeve.",
      { trust: 7, next: ["decade", 10] },
    ],
    [
      "Give her a fresh book",
      "Nell started at 001. ‘I’ll probably need the lot.’",
      { cash: -15, next: ["decade", 10] },
    ],
  ],
  decade: [
    "due",
    "Number 86",
    "Nell has found you. She’s kept every appointment ticket. She wants a letter for the housing office explaining that the stairs are winning.",
    [
      "Go and count them",
      "Sixty-three. You wrote that down instead of ‘reduced mobility’.",
      { fatigue: 6, trust: 9, next: ["stairs", 10] },
    ],
    [
      "Give her the address of an advocate",
      "Nell got elected to the tenants’ committee.",
      { mood: 3, next: ["stairs", 10] },
    ],
  ],
  stairs: [
    "due",
    "Ground floor",
    "Nell sends a photograph of her front door. No steps. On the back, ‘They forgot the shops are up a hill.’",
    [
      "Take the petition round",
      "Nell got a bus stop. You got appointed secretary.",
      { fatigue: 7, next: ["forty", 20] },
    ],
    [
      "Send a shopping trolley",
      "Nell sent it back full of plums.",
      { cash: -90, next: ["forty", 20] },
    ],
  ],
  forty: [
    "due",
    "The last ticket",
    "Nell lays out four decades of appointment slips in a long blue line. ‘I went all those times hoping to be told I could go home.’",
    [
      "Ask to keep one",
      "She gave you a blank one. ‘Make your own appointment.’",
      { mood: 9, next: ["patient", 1] },
    ],
    [
      "Make a paper chain",
      "It went twice round the room. Nell kept the bit with the bad years.",
      { mood: 6 },
    ],
  ],
  error: [
    "due",
    "The amendment",
    "There’s a wrong call in your notes. The new system will let you replace a page. In tiny grey type it says ‘retain original’.",
    [
      "Tell the family",
      "They asked you to say it again with the recorder running.",
      { board: -14, trust: 10, next: ["tape", 8] },
    ],
    [
      "Replace the page",
      "The printer ran twice.",
      { risk: 35, next: ["carbon", 6] },
    ],
  ],
  carbon: [
    "due",
    "Version history",
    "A clerk sends both versions of your notes. They’ve circled the six minutes in which you appear to have learnt the future.",
    [
      "Settle privately",
      "You paid for six minutes at a rate you never earned.",
      { cash: -8000, risk: 15 },
    ],
    [
      "Blame the software",
      "The clerk sent the login record to the board.",
      { risk: 50, board: -20 },
    ],
  ],
  tape: [
    "due",
    "Side B",
    "The family sends the recording back. After your apology there are nine minutes of chairs moving and someone quietly making tea.",
    [
      "Listen to the end",
      "Right at the end someone says ‘At least we know.’",
      { mood: 8 },
    ],
    [
      "Send it back",
      "You didn’t want to be the keeper of those nine minutes.",
      { mood: -2 },
    ],
  ],
  chair: [
    "due",
    "The empty chair",
    "A letter about a patient you lost. ‘There was a chair by the bed. I was in it. You never looked my way.’",
    [
      "Write without a letterhead",
      "You wrote the first line eleven times. The last one began ‘I’m sorry’.",
      { mood: -3, next: ["chairAgain", 15] },
    ],
    [
      "Send the official account",
      "They returned it with ‘I was there’ on every page.",
      { mood: -8 },
    ],
  ],
  chairAgain: [
    "due",
    "A forwarding address",
    "After fifteen years the letter about the chair has a reply. ‘You were the only one who told me you were sorry.’",
    [
      "Keep it with your papers",
      "You left directions for someone to read it aloud.",
      { mood: 7 },
    ],
    [
      "Let it go",
      "You put it through the shredder a line at a time.",
      { mood: 2 },
    ],
  ],
  pupil: [
    "due",
    "Fin Moss",
    "A former trainee sends a draft textbook. Four of your calls are in it. In the margin Fin has written ‘check with original source’.",
    [
      "Give Fin the ugly drafts",
      "Fin kept the crossings-out. They made the book.",
      { trust: 15, next: ["pass", 7] },
    ],
    [
      "Demand first billing",
      "The book came out a year late, two names in alphabetical order.",
      { board: 12, trust: -12, next: ["pass", 7] },
    ],
  ],
  pass: [
    "due",
    "The keynote",
    "Fin Moss is giving the address you were hoping for. A steward has mistaken you for Fin’s guest.",
    [
      "Sit in the front",
      "Fin stopped halfway through a slide. ‘I learnt this bit sitting where you are.’",
      { mood: 8, trust: 6 },
    ],
    [
      "Ask a vicious question",
      "Fin thanked you for clearing up a common misunderstanding.",
      { mood: -7, board: -7 },
    ],
  ],
  sleep: [
    "due",
    "Six minutes",
    "You remember sitting down. You remember standing up. A clock and two witnesses put six minutes between the two.",
    [
      "Put it on the incident form",
      "The form asked if you were rested when you filled it in.",
      { fatigue: -25, board: -12 },
    ],
    [
      "Say you were thinking",
      "Someone has a photograph of your cheek on the keyboard.",
      { risk: 25, next: ["photo", 4] },
    ],
  ],
  photo: [
    "due",
    "Portrait in repose",
    "The picture of you asleep turns up on a training slide under ‘What would you do?’",
    [
      "Offer to narrate",
      "You recorded the voiceover in a room with no chairs.",
      { trust: 8, risk: -10 },
    ],
    [
      "Demand a fee",
      "The training office paid. The board asked for a copy.",
      { cash: 800, risk: 14 },
    ],
  ],
  drink: [
    "work",
    "Peppermints",
    "Your rival Dr Penn has dropped a set of keys three times. Under the peppermint there’s gin. ‘Just get me through to seven.’",
    [
      "Call in relief",
      "Penn didn’t speak to you in the lift. The relief doctor stayed for breakfast.",
      { trust: 12, board: -7, next: ["dry", 6] },
    ],
    [
      "Sign the sheet for Penn",
      "You finished two shifts under two different names.",
      { risk: 28, fatigue: 16, next: ["keys", 3] },
    ],
  ],
  dry: [
    "due",
    "Six little coins",
    "Penn posts a coin for every year sober. ‘You were an absolute swine. Put that in your reference.’",
    ["Ask for the reference", "Penn wrote both sentences.", { board: 16 }],
    ["Send a seventh coin", "It came back. ‘I’ll earn that one.’", { mood: 5 }],
  ],
  keys: [
    "due",
    "The duplicate",
    "Penn’s lawyer says you certified fitness for duty. They’ve got a copy with your signature.",
    [
      "Give evidence",
      "Penn’s lawyer knew all your nicknames.",
      { risk: 16, board: -12 },
    ],
    [
      "Pay for joint counsel",
      "Counsel advised you to stop sharing things with Penn.",
      { cash: -5000, risk: -8 },
    ],
  ],
  scripts: [
    "work",
    "The pad",
    "A clinic buys signed blank prescriptions. The courier has a little machine that counts notes.",
    [
      "Sell a book",
      "The machine counted twice. It still came to twelve thousand.",
      { cash: 12000, risk: 35, next: ["serial", 4] },
    ],
    [
      "Give the number to Quill",
      "The next courier was met by a woman with a clipboard and a very long afternoon.",
      { trust: 8, board: -4 },
    ],
  ],
  serial: [
    "due",
    "Consecutive numbers",
    "A pharmacist has kept every one of your blank forms. They want to know why you saw thirty people in a minute.",
    [
      "Admit the sale",
      "The pharmacist stayed on the line while you found a pen.",
      { risk: 38 },
    ],
    [
      "Claim theft",
      "They sent a picture of you accepting delivery.",
      { risk: 60 },
    ],
  ],
  minister: [
    "work",
    "The short list",
    "A minister’s driver has a place at the back of the queue. The minister has a cheque for a new scanner.",
    [
      "Move the driver up",
      "The scanner arrived with a brass plate larger than its screen.",
      { board: 20, trust: -15, risk: 20, next: ["driver", 9] },
    ],
    [
      "Read the list aloud",
      "The cheque went to a hospital with better manners.",
      { board: -18, trust: 14 },
    ],
  ],
  driver: [
    "due",
    "The passenger",
    "The minister’s old driver is writing a book. Your name is the title of a very short chapter.",
    [
      "Check the proofs",
      "You corrected the price of the scanner.",
      { risk: 18 },
    ],
    [
      "Buy the chapter",
      "The book jumps from six to eight.",
      { cash: -9000, risk: -9 },
    ],
  ],
  will: [
    "work",
    "A very good listener",
    "A patient wants to change a will in your favour. The solicitor asks whether you’re there as a doctor or a beneficiary.",
    [
      "Stay for the signing",
      "The solicitor made a careful note of where you sat.",
      { risk: 15, next: ["estate", 11] },
    ],
    [
      "Step outside",
      "Through the door you heard a small charity become a large one.",
      { trust: 9 },
    ],
  ],
  estate: [
    "due",
    "Probate",
    "Your former patient has left you the proceeds of a flat. Three nieces have hired the same barrister.",
    [
      "Keep the money",
      "You banked the cheque. The nieces applied for your files.",
      { cash: 95000, risk: 65, next: ["nieces", 6] },
    ],
    [
      "Disclaim it",
      "The nieces sent one thank-you card between them.",
      { risk: -10, mood: 4 },
    ],
  ],
  nieces: [
    "due",
    "Costs follow the event",
    "The nieces won. The order for costs is longer than the will.",
    [
      "Pay the judgement",
      "You bought the same flat in reverse.",
      { cash: -115000 },
    ],
    [
      "Plead hardship",
      "The court suspended collection and published your name.",
      { board: -35, risk: 25 },
    ],
  ],
  study: [
    "work",
    "A round hundred",
    "There are eighty-seven names in the study. Penn has left thirteen empty rows and gone out for a sandwich.",
    [
      "Fill them in",
      "Thirteen imaginary people all turned up for follow-up.",
      { cash: 6500, board: 18, risk: 23, next: ["audit", 14] },
    ],
    [
      "Publish eighty-seven",
      "The journal called it underpowered. Quill bought a copy for the ward.",
      { trust: 10, board: -8 },
    ],
  ],
  audit: [
    "due",
    "Thirteen birthdays",
    "A graduate trying to repeat your study has noticed that thirteen patients have the same birthday.",
    [
      "Retract the paper",
      "The retraction was downloaded more often than the paper.",
      { board: -24, risk: 26 },
    ],
    [
      "Blame Penn",
      "Penn kept the sandwich receipt. It has the time on it.",
      { risk: 45 },
    ],
  ],
  inquiry: [
    "due",
    "The register",
    "The panel has laid out your file in order of seriousness. There’s a second table. Voluntary surrender ends registered work. A hearing could clear you.",
    [
      "Surrender the registration",
      "They took the little card. You had to keep the plastic sleeve.",
      { bar: true },
    ],
    [
      "Fight the case",
      "You spent the morning explaining your handwriting.",
      { mood: -6 },
    ],
  ],
  fraud: [
    "due",
    "Class photograph",
    "A records officer wants you to point to yourself in your graduation photograph. There is a useful patch of shade behind a tree.",
    [
      "Point into the shade",
      "The officer ordered a higher resolution print.",
      { risk: 42, next: ["original", 7] },
    ],
    [
      "Admit the forgery",
      "The officer didn’t need the photograph. They’d been in that class.",
      { bar: true },
    ],
  ],
  original: [
    "due",
    "Behind the tree",
    "The graduation photographer has found the negative. There’s a bicycle behind the tree.",
    [
      "Give a statement",
      "You described the shop that printed your certificate.",
      { bar: true },
    ],
    [
      "Buy the negative",
      "You own a very good photograph of a bicycle.",
      { cash: -18000, risk: 36 },
    ],
  ],
  family: [
    (s, m) => !!m.post && s.dating,
    "A familiar voice",
    "Your partner is on the line asking for a private opinion. ‘Please don’t do the voice you use at work.’",
    [
      "Arrange another doctor",
      "You sat beside each other for forty minutes. Neither of you did the voice.",
      { home: 12, fatigue: 5 },
    ],
    [
      "Open a chart yourself",
      "Halfway through, you discovered a confidence you’d rather have heard at home.",
      { home: -15, risk: 9 },
    ],
  ],
  door: [
    (s, m) => !!m.post && s.dating && s.people.peer.trust < 40,
    "Your key still fits",
    "Your partner wants an answer by breakfast. ‘Will there ever be a week when I don’t have to come second to a phone?’",
    [
      "Give up this post",
      "You came home with a box of mugs and no salary.",
      { leave: true, home: 18 },
    ],
    ["Choose the phone", "You took the next call outside.", { split: true }],
  ],
  outbreak: [
    "work",
    "Bed seventeen",
    "Three wards have the same outbreak. Reporting it will close the profitable wing. The director’s office asks if you’ve counted properly.",
    [
      "Close the wing",
      "The staff got a day to clean. Your name came off a shortlist.",
      { board: -24, trust: 18, fatigue: 10, next: ["beds", 3] },
    ],
    [
      "Count by ward",
      "Each ward came in under the threshold. The cleaners worked all night.",
      { board: 15, risk: 28, next: ["cleaner", 2] },
    ],
  ],
  beds: [
    "due",
    "The closed wing",
    "A porter gives evidence that the closure kept the outbreak out of maternity. The board would like a joint photograph.",
    [
      "Stand with the porters",
      "The board cropped you out. The union didn’t.",
      { board: -12, trust: 12 },
    ],
    [
      "Take the middle seat",
      "You cut the ribbon at the reopening.",
      { board: 18, trust: -8 },
    ],
  ],
  cleaner: [
    "due",
    "One wage slip",
    "A cleaner has kept a slip showing overtime on all three wards. The dates match.",
    [
      "Back the claim",
      "The insurer paid up. The board looked for your original figures.",
      { board: -16, risk: 10 },
    ],
    [
      "Dispute the dates",
      "The cleaner brought a diary and fourteen friends.",
      { risk: 30 },
    ],
  ],
  war: [
    "work",
    "Orra",
    "A surgical team in Orra needs a relief crew for six weeks. The allowance is large. So is the list of jobs left behind.",
    [
      "Volunteer",
      "You slept under the admissions desk and learnt the local words for ‘next of kin’.",
      { cash: 4200, fatigue: 35, home: -10, next: ["translator", 18] },
    ],
    [
      "Find a crew",
      "Three people volunteered before you finished the notice.",
      { board: 6, trust: 4 },
    ],
  ],
  translator: [
    "due",
    "One of the interpreters",
    "An interpreter from Orra writes. ‘I told you we had informed the families. Half the time we couldn’t find them.’",
    [
      "Help find the addresses",
      "You found two people. One wrote back in a language you could now read.",
      { cash: -600, mood: 5 },
    ],
    [
      "Ask for no more letters",
      "The next envelope contained only a list of names.",
      { mood: -6 },
    ],
  ],
  town: [
    "gp",
    "The second key",
    "At Salt End you’re the only doctor. The undertaker has a key to the surgery. ‘Someone’s got to unlock if it’s you.’",
    [
      "Give the spare to the bus driver",
      "Soon everyone on the route knew when to expect you.",
      { trust: 10, next: ["bus", 8] },
    ],
    [
      "Change the locks",
      "The first time you locked yourself out, the undertaker was magnificent.",
      { cash: -180, board: 4 },
    ],
  ],
  bus: [
    "due",
    "Last stop",
    "The Salt End bus driver is retiring. At the farewell you learn how many fares they quietly paid for patients.",
    [
      "Endow a pass",
      "Your name is on a ticket nobody ever has to show.",
      { cash: -1400, trust: 12 },
    ],
    [
      "Collect from the room",
      "The undertaker matched the collection.",
      { mood: 5 },
    ],
  ],
  locum: [
    "gp",
    "Every other Sunday",
    "A locum offers alternate weekends. The town committee would rather keep the money for a fountain.",
    [
      "Pay for relief",
      "You saw the sea on a Sunday. It was still there.",
      { cash: -1900, fatigue: -35, home: 9 },
    ],
    [
      "Vote for the fountain",
      "They cut the ribbon at noon. You were called away at eleven.",
      { board: 9, fatigue: 18 },
    ],
  ],
  cow: [
    "gp",
    "The midnight bell",
    "A bell rings at the surgery. It’s a cow. There’s a note tied to the collar asking you to ring the vet.",
    [
      "Make the call",
      "The vet put you down as next of kin.",
      { fatigue: 5, trust: 5 },
    ],
    [
      "Lead it home",
      "You arrived at the right gate by following the cow.",
      { mood: 5 },
    ],
  ],
  glove: [
    "surgery",
    "The left glove",
    "A trainee notices your hand shaking. The list is full and there’s a visitor in the gallery.",
    [
      "Hand over",
      "The trainee finished early. The visitor asked for their name.",
      { trust: 13, board: -6, fatigue: -12 },
    ],
    [
      "Keep the list",
      "You spent the interval gripping a tap.",
      { fatigue: 18, risk: 18 },
    ],
  ],
  count: [
    "surgery",
    "One short",
    "Quill stops the room. One instrument is missing. Penn says it’s always been a set of eleven.",
    [
      "Stop the list",
      "It was in the laundry. Penn missed a flight.",
      { trust: 14, board: -11 },
    ],
    [
      "Accept eleven",
      "The laundry billed the department for a torn drum.",
      { risk: 15, board: 5 },
    ],
  ],
  gallery: [
    "surgery",
    "Season tickets",
    "A donor wants a seat in theatre. They offer to pay for a second table.",
    [
      "Sell the view",
      "The donor fainted. You needed both tables.",
      { board: 15, risk: 18 },
    ],
    [
      "Send a diagram",
      "The donor sent back a drawing of a cheque.",
      { trust: 7 },
    ],
  ],
  queue: [
    "emergency",
    "The score",
    "The waiting room has started a sweep on who goes in next. The favourite looks well enough to run the book.",
    ["Explain triage", "The odds moved sharply.", { trust: 8, fatigue: 6 }],
    [
      "Put up a screen",
      "Someone immediately started selling seats by the gap.",
      { board: 4 },
    ],
  ],
  hall: [
    "emergency",
    "Corridor C",
    "There’s a request to call the corridor a ward. That will bring the waiting time down to zero.",
    [
      "Send measurements",
      "The fire inspector came round with a tape of their own.",
      { trust: 13, board: -17 },
    ],
    [
      "Order a sign",
      "The sign arrived before the first bed.",
      { board: 14, risk: 16 },
    ],
  ],
  radio: [
    "emergency",
    "The open channel",
    "An ambulance crew is still broadcasting. Half the department can hear what they think of you.",
    [
      "Ask for details",
      "They gave you three examples and a better route to the ramp.",
      { trust: 11 },
    ],
    [
      "File a complaint",
      "You learnt exactly how formal a greeting could be.",
      { board: 9, trust: -10 },
    ],
  ],
  poem: [
    "mind",
    "In confidence",
    "A poet wants you to sign a release so they can quote you. You recognise the poem as your entire fee discussion.",
    [
      "Sign",
      "The review called your contribution spare and unforgiving.",
      { mood: 7 },
    ],
    ["Negotiate a share", "Your royalties arrived in stamps.", { cash: 12 }],
  ],
  bench: [
    "mind",
    "Two chairs",
    "A patient only wants to talk on a park bench. The billing system requires a room number.",
    [
      "Book the garden",
      "The gardener put a little 4 on the bench.",
      { trust: 10, board: -6 },
    ],
    [
      "Keep the appointment indoors",
      "You spent fifty minutes looking out at the empty bench.",
      { board: 5, trust: -6 },
    ],
  ],
  notes: [
    "mind",
    "The word difficult",
    "Someone has written ‘difficult’ on every page of a file. You recognise three different hands.",
    [
      "Ask the patient",
      "‘It started when I asked to read my file.’",
      { trust: 12, fatigue: 8 },
    ],
    [
      "Copy it forward",
      "The fourth hand looked rather like yours.",
      { board: 5, risk: 8 },
    ],
  ],
  ring: [
    "court",
    "The ring",
    "Two people have arrived to collect the same wedding ring. Neither knew about the other.",
    [
      "Find a private room",
      "By tea they were comparing dates and travel expenses.",
      { trust: 8, fatigue: 8 },
    ],
    [
      "Wait for probate",
      "You sealed the ring in a bag with space for one name.",
      { board: 6 },
    ],
  ],
  dust: [
    "court",
    "The quarry",
    "There’s a run of similar deaths from one quarry. A finding about dust will cost the town its largest employer.",
    [
      "Reopen the files",
      "Someone left a sack of gravel on your step.",
      { trust: 15, board: -20, next: ["dustback", 19] },
    ],
    [
      "Report individually",
      "Every file was correct. The pile told a different story.",
      { risk: 16, board: 9 },
    ],
  ],
  dustback: [
    "due",
    "The quiet quarry",
    "The quarry has been a lake for years. A court wants to know why you kept the dust samples.",
    [
      "Go in person",
      "The families sat together. They filled three rows.",
      { mood: 5 },
    ],
    [
      "Send the register",
      "The verdict quoted your smallest footnote.",
      { board: 8 },
    ],
  ],
  unknown: [
    "court",
    "Unknown",
    "A parcel contains a button that might identify someone buried as unknown. The archive closes in ten minutes.",
    [
      "Stay late",
      "You found a matching cuff and a forwarding address.",
      { trust: 14, fatigue: 12 },
    ],
    [
      "Put it in the queue",
      "The button went into a drawer labelled Miscellaneous Persons.",
      { mood: -3 },
    ],
  ],
  mare: [
    "vet",
    "The wrong door",
    "A vet from the stock pavilion wheels in a trolley. ‘It’s the rider this time. Last year was a misunderstanding.’",
    [
      "Share the handover",
      "You learnt more about the rider from the horse’s file.",
      { trust: 9 },
    ],
    [
      "Insist on a referral",
      "It arrived on paper headed ‘Large Animals’.",
      { board: 5 },
    ],
  ],
  brand: [
    "vet",
    "The show",
    "The show committee wants one health certificate for the shearers and the sheep.",
    [
      "Run two desks",
      "You still had to ask one entrant which queue they wanted.",
      { fatigue: 9, trust: 9 },
    ],
    [
      "Decline the tent",
      "They hired a judge from the preserves pavilion.",
      { board: 7 },
    ],
  ],
  barn: [
    "vet",
    "A question of rent",
    "The livestock office wants your consulting room back for a prize bull.",
    [
      "Share a wall",
      "For six months you had the louder neighbour.",
      { cash: 1100, fatigue: 7 },
    ],
    ["Appeal", "The committee voted narrowly for people.", { trust: 7 }],
  ],
  vitamins: [
    "luxury",
    "Reserve vintage",
    "A supplier offers identical vitamins in numbered bottles. A waiting list is included.",
    [
      "Sell the limited edition",
      "Number one sold twice, once to each side of a divorce.",
      { cash: 14000, risk: 19, next: ["refund", 5] },
    ],
    [
      "Show the wholesale price",
      "Your client bought the supplier instead.",
      { trust: 9, board: -7 },
    ],
  ],
  refund: [
    "due",
    "The collector",
    "A buyer has compared bottle 12 to bottle 412. They’re much more upset about the numbering than the contents.",
    [
      "Buy both back",
      "You put them on a shelf in numerical order.",
      { cash: -6000, risk: -7 },
    ],
    ["Offer a certificate", "It became exhibit A.", { risk: 25 }],
  ],
  jet: [
    "luxury",
    "The house call",
    "A client wants you on a charter flight in case they feel ordinary on landing.",
    [
      "Fly",
      "The client slept. You spent seven hours holding a hat.",
      { cash: 8400, fatigue: 19, home: -6 },
    ],
    ["Send your regrets", "The hat got its own seat.", { fatigue: -8 }],
  ],
  price: [
    "luxury",
    "The free sample",
    "A receptionist asks if staff get a discount. Until now you hadn’t realised what a visit costs.",
    [
      "Start a free list",
      "It filled before the sign went up.",
      { trust: 16, fatigue: 12 },
    ],
    [
      "Offer instalments",
      "The receptionist took a job across the road.",
      { cash: 1800, trust: -14 },
    ],
  ],
  wing: [
    "chief",
    "Naming rights",
    "You can keep the children’s wing open if you put a betting company’s name above the door.",
    [
      "Take the deal",
      "The sign flashed even when the children were asleep.",
      { board: 20, trust: -18, cash: 5000 },
    ],
    [
      "Cut executive pay",
      "Your first payslip was a personal rebuke.",
      { cash: -4500, board: -20, trust: 22 },
    ],
  ],
  lift: [
    "chief",
    "One lift",
    "There’s enough money for one new lift. The theatre lift jams. The public one has stairs in front of it.",
    [
      "Fix public access",
      "The first passenger had filed the original complaint.",
      { trust: 14, board: -8 },
    ],
    [
      "Keep theatre moving",
      "The waiting list shrank. The stairs stayed.",
      { board: 15 },
    ],
  ],
  strike: [
    "chief",
    "Outside the gate",
    "The night staff have walked out. Your car is inside the picket. Your deputy has ordered taxis.",
    [
      "Join the line",
      "Your deputy got a very short turn at running the place.",
      { trust: 22, board: -30 },
    ],
    [
      "Cover the ward",
      "You discovered three duties you’d abolished were still being done.",
      { fatigue: 29, board: 10 },
    ],
  ],
  cuts: [
    "chief",
    "Half a hospital",
    "The board asks for ten beds back. Quill sends them ten beds, wheels and all, by courier.",
    [
      "Pay the freight",
      "They filled the boardroom. You held the meeting lying down.",
      { cash: -550, trust: 18 },
    ],
    [
      "Discipline Quill",
      "Your next budget arrived without a single helpful pencil mark.",
      { board: 14, trust: -20 },
    ],
  ],
  backdoor: [
    "back",
    "Two knocks",
    "Someone knocks twice and says they’re from the council. Then they ask if you take cash.",
    [
      "Open up",
      "They paid with notes still warm from the photocopier.",
      { cash: 950, risk: 16 },
    ],
    [
      "Keep quiet",
      "The knocking stopped. You kept the lights off until morning.",
      { fatigue: 10 },
    ],
  ],
  alias: [
    "back",
    "An old badge",
    "A dealer offers a dead doctor’s badge. There’s a surprisingly good likeness.",
    [
      "Wear it",
      "You answered to the wrong name in a supermarket.",
      { cash: 3100, risk: 22 },
    ],
    ["Cut it up", "Under the photograph was another photograph.", { mood: 3 }],
  ],
  press: [
    (s, m) => !!s.press && !!m.post,
    "Two notebooks",
    "A source from the paper asks for a death count before the morning edition.",
    [
      "Release verified totals",
      "The paper put the count beside an old promise about beds.",
      { board: -15, trust: 10 },
    ],
    [
      "Ask for a byline",
      "The editor offered you the corrections column.",
      { risk: 9 },
    ],
  ],
  orbit: [
    (s, m) => !!s.orbit?.trips.length && !!m.post,
    "Travel history",
    "The intake form asks for your travel history. Your trip with the Space Office doesn’t fit in the box.",
    [
      "Redesign the form",
      "There’s now a line for unusual workplaces.",
      { trust: 5 },
    ],
    [
      "Attach a photograph",
      "The photo became a souvenir. You never got it back.",
      { board: 7 },
    ],
  ],
  crime: [
    (s, m) => !!s.crime?.record.length && !!m.post,
    "Prior history",
    "A clerk recognises your name from the court pages. ‘Did you declare it?’",
    [
      "Ask to see the form",
      "The box asked about parking permits. The clerk looked disappointed.",
      { trust: 6 },
    ],
    [
      "Buy the clerk lunch",
      "The clerk kept the receipt.",
      { cash: -85, risk: 10 },
    ],
  ],
  nights: [
    (s, m) => !!s.nights && s.nsfw && !!m.post,
    "The other door",
    "Someone you know from private work is waiting outside. They’d like to get through reception without giving a stage name.",
    [
      "Find a private desk",
      "You both used the names on your paperwork.",
      { trust: 9 },
    ],
    [
      "Pass the file on",
      "For once you had the same reason to be discreet.",
      { board: 4 },
    ],
  ],
  land: [
    (s, m) => !!s.land && !!m.post,
    "The farm road",
    "A farmer asks which paddock an ambulance can cross in the wet. For once your other life is on the syllabus.",
    [
      "Walk the route",
      "The shortest way was under water.",
      { trust: 9, fatigue: 7 },
    ],
    [
      "Pay for a survey",
      "They put reflective arrows on every gate.",
      { cash: -400, board: 6 },
    ],
  ],
  politics: [
    (s, m) => !!s.politics && !!m.post,
    "Question time",
    "A politician wants you to stand behind a lectern and look reassured. You know where the cameras will be.",
    [
      "Stand just out of shot",
      "A close-up of your sleeve led the news.",
      { board: 9 },
    ],
    [
      "Ask for questions",
      "The first one took an hour.",
      { trust: 12, board: -14 },
    ],
  ],
  faith: [
    (s, m) => !!s.belief && !!m.post,
    "The quiet room",
    "A visitor asks what you believe happens afterwards. The pager goes off halfway through your answer.",
    [
      "Come back",
      "The visitor had an answer of their own. You sat down to hear it.",
      { trust: 9, fatigue: 6 },
    ],
    [
      "Send the chaplain",
      "You met in the doorway and exchanged pagers by mistake.",
      { board: 4 },
    ],
  ],
  patient: [
    "due",
    "The paper gown",
    "You’re the patient. Someone asks what you do for a living. You can hear a trainee quietly practising your name.",
    [
      "Say ‘I know a little medicine’",
      "Three more people came in to watch.",
      { mood: -3 },
    ],
    [
      "Ask them to start at the beginning",
      "For once someone told you what would happen before it did.",
      { mood: 8 },
    ],
  ],
  waiting: [
    "old",
    "The other side",
    "You’re in a waiting room with a number on your knee. A young doctor calls you by your first name and asks if you know why you’re here.",
    [
      "Give the short version",
      "You heard your own case presented through a thin door.",
      { mood: -3, next: ["patient", 2] },
    ],
    [
      "Start with your first job",
      "The doctor pulled up a chair.",
      { mood: 6, next: ["patient", 2] },
    ],
  ],
  museum: [
    "old",
    "Medical history",
    "A museum wants something that shows what the work was like. The curator suggests a white coat.",
    ["Send your shoes", "The museum displayed them soles up.", { mood: 5 }],
    [
      "Send an unpaid bill",
      "The museum paid fifty dollars for it. It went in the case marked Instruments.",
      { cash: 50 },
    ],
  ],
  reunion: [
    "old",
    "The photograph",
    "A reunion invitation says to bring a photograph of yourself at work. The only one you like has a patient in it.",
    [
      "Cut yourself out",
      "You arrived carrying a small paper version of yourself.",
      { mood: 4 },
    ],
    [
      "Stay home",
      "You had an excellent evening identifying people in the background.",
      { mood: 2 },
    ],
  ],
  street: [
    "old",
    "Across the street",
    "Someone calls ‘Doctor!’ across a busy road. Three people turn round. You make four.",
    [
      "Wait",
      "A very young person in cycling shorts went over to help.",
      { mood: 4 },
    ],
    ["Go over", "They wanted directions. You knew the way.", { mood: 6 }],
  ],
  archive: [
    "old",
    "Destruction date",
    "The records office has reached your first year. There’s a surprisingly small amount of paper.",
    [
      "Watch it go",
      "The machine dealt with a year in eleven seconds.",
      { mood: -4 },
    ],
    [
      "Keep the cardboard box",
      "It was exactly the right size for your important things.",
      { mood: 3 },
    ],
  ],
  toast: [
    "old",
    "The toast",
    "At a dinner someone proposes a toast to all the lives you saved. You can think of several other names.",
    [
      "Read the names",
      "People put their glasses down one by one.",
      { mood: 3 },
    ],
    [
      "Thank the kitchen",
      "The kitchen got the longest round of applause.",
      { mood: 6 },
    ],
  ],
  ...more,
};
