import type { Kind } from "./projects";
type Effect =
  | "learn"
  | "cash"
  | "delay"
  | "buy"
  | "noise"
  | "lie"
  | "bond"
  | "rest"
  | "share"
  | "anger"
  | "bind"
  | "keep"
  | "leave"
  | "retract"
  | "home"
  | "push";
type Answer = [label: string, result: string, effect: Effect];
export type Scene = {
  when: Kind | "later" | "people";
  kind?: Kind;
  text: string;
  answers: [Answer, Answer];
};
export const scenes: Record<string, Scene> = {
  pea: {
    when: "engine",
    text: "A school asks to borrow the prototype. The children want to freeze a pea with the moon.",
    answers: [
      [
        "Let them try",
        "They took turns being the moon until the tide came in.",
        "learn",
      ],
      ["Charge admission", "Thirty parents paid to see a wet pea.", "cash"],
    ],
  },
  seal: {
    when: "engine",
    text: "A seal has adopted the float. The harbourmaster says it now counts as occupied.",
    answers: [
      [
        "Wait for it to leave",
        "It had twins. You lost the spring tides.",
        "delay",
      ],
      ["Pay for another mooring", "The seal waved at the launch.", "buy"],
    ],
  },
  hum: {
    when: "engine",
    text: "The pier hums in B flat. A man in the flats says his teeth do too.",
    answers: [
      [
        "Fit rubber feet",
        "He brought you an apple to demonstrate the improvement.",
        "buy",
      ],
      [
        "Call it a feature",
        "The recording made the evening bulletin.",
        "noise",
      ],
    ],
  },
  patent: {
    when: "engine",
    text: "@r found an earlier patent in the name of a convent.",
    answers: [
      [
        "Go and see them",
        "The sisters had been keeping butter cold since 1911.",
        "learn",
      ],
      ["Claim yours came first", "The abbess has a very good memory.", "lie"],
    ],
  },
  melt: {
    when: "engine",
    text: "The ice in the demonstration jug lasts eleven seconds.",
    answers: [
      [
        "Print the time",
        "The eleventh second got a standing ovation.",
        "learn",
      ],
      ["Call it a minute", "The judge looked at her wrist.", "lie"],
    ],
  },
  wharf: {
    when: "engine",
    text: "A fishmonger offers to pay for a drawer marked BAIT.",
    answers: [
      ["Take the order", "He paid in notes cold enough to hurt.", "cash"],
      [
        "Give the drawer to @a",
        "It now contains a single celebratory grape.",
        "bond",
      ],
    ],
  },
  bell: {
    when: "engine",
    text: "@a wants a bell when it gets cold. “My dad can’t see the dial.”",
    answers: [
      ["Make the bell", "His first call came at high tide.", "bond"],
      ["Sell the idea", "A doorbell firm bought the sound.", "cash"],
    ],
  },
  thaw: {
    when: "later",
    kind: "engine",
    text: "The old pier is coming down. Beneath it is your first tray, still marked with the date.",
    answers: [
      ["Take it home", "It fits your windowsill. You planted peas.", "rest"],
      [
        "Auction it",
        "A refrigeration engineer bid against her father.",
        "cash",
      ],
    ],
  },
  ink: {
    when: "gold",
    text: "The tug’s log has a brown stain across the last position.",
    answers: [
      [
        "Ask a conservator",
        "She recognised the shape of the missing coast.",
        "buy",
      ],
      [
        "Guess a longitude",
        "The guess appeared on six souvenir maps.",
        "noise",
      ],
    ],
  },
  widow: {
    when: "gold",
    text: "A widow says the captain always came home with money in his shoes.",
    answers: [
      ["Listen all afternoon", "She meant the money to get the tram.", "rest"],
      [
        "Sell the story",
        "His grandchildren stopped answering letters.",
        "cash",
      ],
    ],
  },
  anchor: {
    when: "gold",
    text: "@r is hauling up something enormous. A crowd gathers.",
    answers: [
      [
        "Help pull",
        "It was the old town anchor. Both of you got medals.",
        "share",
      ],
      [
        "Claim it from the bank",
        "You posed for a photograph with the rope.",
        "noise",
      ],
    ],
  },
  box: {
    when: "gold",
    text: "An empty tin bears the initials of the missing cashier.",
    answers: [
      [
        "Look under the lining",
        "A receipt put him ashore before the sailing.",
        "learn",
      ],
      ["Call it the payroll box", "The town paid for a glass case.", "lie"],
    ],
  },
  mud: {
    when: "gold",
    text: "The council wants its stretch of mud back before the regatta.",
    answers: [
      [
        "Hire a barge",
        "The search moved offshore with a brass band escort.",
        "buy",
      ],
      [
        "Wait a season",
        "You grew quite fond of watching the mud dry.",
        "delay",
      ],
    ],
  },
  curse: {
    when: "gold",
    text: "@a refuses to work after a coin lands on its edge three times.",
    answers: [
      ["Give the day off", "You both stood in the sun till it fell.", "bond"],
      [
        "Invite a reporter",
        "The headline blamed a drowned accountant.",
        "noise",
      ],
    ],
  },
  split: {
    when: "gold",
    text: "Descendants of the crew demand a share in anything found.",
    answers: [
      ["Promise them half", "They opened a trunk of private letters.", "learn"],
      ["Sell shares in the wreck", "A dentist bought the engine room.", "cash"],
    ],
  },
  payday: {
    when: "later",
    kind: "gold",
    text: "The cashier’s great-granddaughter brings a payslip you once asked for. She was in a pram then.",
    answers: [
      [
        "Read it with her",
        "His last deduction was for a dance he never made.",
        "rest",
      ],
      [
        "Send it for analysis",
        "The watermark settled the date at last.",
        "buy",
      ],
    ],
  },
  name: {
    when: "lab",
    text: "@a has named the two halves of the specimen Keith and Also Keith.",
    answers: [
      ["Print both names", "Also Keith got more mail.", "bond"],
      ["Sell naming rights", "A carpet shop went on the tank.", "cash"],
    ],
  },
  maze: {
    when: "lab",
    text: "A visiting philosopher wants to know which end is having the thought.",
    answers: [
      [
        "Let her ask it",
        "She spent a week designing a second question.",
        "learn",
      ],
      [
        "Declare both ends unhappy",
        "A crowd held a vigil outside the lab.",
        "noise",
      ],
    ],
  },
  light: {
    when: "lab",
    text: "A cleaner reports that the tank flashes when she tells it the time.",
    answers: [
      ["Stay for her shift", "It was the reflection off her watch.", "learn"],
      ["Announce a talking jelly", "The switchboard lit up too.", "lie"],
    ],
  },
  grant: {
    when: "lab",
    text: "The grant panel requires a head count.",
    answers: [
      ["Enter a fraction", "They sent half a cheque.", "cash"],
      ["Ask @r for advice", "You co-wrote a definition of a head.", "share"],
    ],
  },
  dream: {
    when: "lab",
    text: "You dream the animal has put you in a jar. The jar has a mortgage.",
    answers: [
      ["Take leave", "For four nights you slept without glass.", "rest"],
      ["Hire a night observer", "She found a rhythm you’d missed.", "buy"],
    ],
  },
  loop: {
    when: "lab",
    text: "The lab clock has stopped. Every result this week has the same time.",
    answers: [
      ["Repeat the week", "You got a different answer on Thursday.", "delay"],
      [
        "Certify the dates",
        "The journal asked why all your Thursdays fell on Monday.",
        "lie",
      ],
    ],
  },
  twin: {
    when: "lab",
    text: "@r wants a sample for an independent test.",
    answers: [
      ["Swap tanks", "Your result survived a trip on a trolley.", "share"],
      [
        "Send a photograph instead",
        "It made the front page upside down.",
        "noise",
      ],
    ],
  },
  mind: {
    when: "later",
    kind: "lab",
    text: "An ethics class reads your old notes aloud. Somebody asks when you first felt sorry for the animal.",
    answers: [
      [
        "Tell them about the jar",
        "Three students stayed to ask about dreams.",
        "rest",
      ],
      [
        "Accept a speaking fee",
        "You got paid more for the hour than for the first year.",
        "cash",
      ],
    ],
  },
  echo: {
    when: "cave",
    text: "A voice calls out your name half a minute before you speak.",
    answers: [
      [
        "Wait in silence",
        "A guide in the next chamber was counting heads.",
        "learn",
      ],
      [
        "Report a time slip",
        "A coach party arrived yesterday, according to the paper.",
        "noise",
      ],
    ],
  },
  chalk: {
    when: "cave",
    text: "@r has named a crawl after your nose.",
    answers: [
      ["Measure it", "It was a tight fit. You sent the figures back.", "share"],
      ["Sell souvenir noses", "The gift shop ordered a gross.", "cash"],
    ],
  },
  boot: {
    when: "cave",
    text: "A boot protrudes from a crack. The search party recognises the laces.",
    answers: [
      [
        "Stop the survey",
        "They found a second boot and an old camp. A family finally had a place to visit.",
        "delay",
      ],
      ["Fund a specialist search", "A name survived inside the tongue.", "buy"],
    ],
  },
  white: {
    when: "cave",
    text: "A wall of crystals carries the print of a small hand.",
    answers: [
      [
        "Ask for a dating test",
        "The print was older than the road across the range.",
        "buy",
      ],
      [
        "Claim a lost civilisation",
        "Someone offered to translate the fingers.",
        "lie",
      ],
    ],
  },
  dark: {
    when: "cave",
    text: "@a asks for five minutes with all the lights out.",
    answers: [
      ["Sit together", "You heard water moving through the stone.", "bond"],
      [
        "Hire the chamber for a retreat",
        "Four accountants paid for absolute darkness.",
        "cash",
      ],
    ],
  },
  stairs: {
    when: "cave",
    text: "A staircase on the original map leads straight into a wall.",
    answers: [
      [
        "Consult the draughtsman",
        "He had drawn a sandwich on his lunch break.",
        "learn",
      ],
      ["Start again outside", "You saw your first sunset in weeks.", "rest"],
    ],
  },
  pool: {
    when: "cave",
    text: "A film of oil shines on the underground lake.",
    answers: [
      [
        "Tell the water board",
        "They closed the chamber for a season.",
        "delay",
      ],
      ["Pay for a sample", "It came from a bus depot two valleys over.", "buy"],
    ],
  },
  map: {
    when: "later",
    kind: "cave",
    text: "The tourist lift opens. It takes forty seconds to cover your hardest winter.",
    answers: [
      [
        "Ride it twice",
        "You held the rail where the black lake used to be.",
        "rest",
      ],
      [
        "Guide the first party",
        "They tipped you for pointing out the dark.",
        "cash",
      ],
    ],
  },
  toast: {
    when: "beast",
    text: "A face appears in the breakfast toast at the lakeside café. It has gills.",
    answers: [
      ["Buy the toaster", "The third slice was a convincing trout.", "buy"],
      ["Call a press conference", "The café ran out of bread by ten.", "noise"],
    ],
  },
  wake: {
    when: "beast",
    text: "The first witness admits she wasn’t wearing her glasses.",
    answers: [
      [
        "Keep listening",
        "She could still tap out the exact beat of the wake.",
        "learn",
      ],
      [
        "Leave that bit out",
        "The headline called her an eagle-eyed local.",
        "lie",
      ],
    ],
  },
  float: {
    when: "beast",
    text: "@r floats past in a life-size model head, shouting for a tow.",
    answers: [
      ["Pull it in", "You compared the wake with last winter’s.", "share"],
      ["Sell the photograph", "It paid for a very good lunch.", "cash"],
    ],
  },
  grief: {
    when: "beast",
    text: "A man comes every morning to tell the lake what his wife would have made of the weather.",
    answers: [
      ["Give him the hide", "He left you half a flask and a dry seat.", "rest"],
      [
        "Move to another bay",
        "You lost a season learning the currents.",
        "delay",
      ],
    ],
  },
  call: {
    when: "beast",
    text: "A recording of the midnight call makes the ferry captain cry with laughter.",
    answers: [
      ["Ask why", "He took you to meet the foghorn.", "learn"],
      ["Play it on the news", "The lake got its own ringtone.", "noise"],
    ],
  },
  scale: {
    when: "beast",
    text: "@a finds a scale as big as a dinner plate. It has a maker’s mark.",
    answers: [
      ["Thank them for checking", "You ate sandwiches off it.", "bond"],
      ["Certify it as genuine", "A museum cleared a shelf.", "lie"],
    ],
  },
  tent: {
    when: "beast",
    text: "Every tent on the shore has a little hole pointing at your tent.",
    answers: [
      [
        "Put on a show",
        "A dramatic exit in flippers made you briefly famous.",
        "noise",
      ],
      [
        "Rent a quiet room",
        "For once you heard the lake before you heard the crowd.",
        "buy",
      ],
    ],
  },
  calf: {
    when: "later",
    kind: "beast",
    text: "A child sends a drawing of two giants. You recognise the smaller outline from a page you threw away.",
    answers: [
      ["Write back", "You drew the missing fin from memory.", "rest"],
      [
        "Pay for another survey",
        "A boat went out at dawn with the drawing taped to the bow.",
        "buy",
      ],
    ],
  },
  fan: {
    when: "record",
    text: "The hall caretaker says the fan comes on automatically at noon.",
    answers: [
      [
        "Hire the hall at night",
        "At midnight you could hear a card settle.",
        "buy",
      ],
      ["Wait for winter", "You practised in mittens.", "delay"],
    ],
  },
  queen: {
    when: "record",
    text: "The queen of hearts is thicker than the other cards.",
    answers: [
      ["Weigh the pack", "You found three different stocks of paper.", "learn"],
      [
        "Certify a standard pack",
        "The inspector kept a queen for later.",
        "lie",
      ],
    ],
  },
  floor: {
    when: "record",
    text: "@r wants everyone’s shoes off. There’s a spring under the boards.",
    answers: [
      ["Back the motion", "The judges sat in a row in their socks.", "share"],
      ["Sell slippers", "A size eleven paid double.", "cash"],
    ],
  },
  sneeze: {
    when: "record",
    text: "@a has hay fever and is crying silently in the front row.",
    answers: [
      ["Take a break", "You walked round the block together.", "bond"],
      ["Charge for the suspense", "People paid to watch a nose.", "cash"],
    ],
  },
  air: {
    when: "record",
    text: "A single card stands on end in an empty room.",
    answers: [
      ["Check the floor", "A thread of warm air came through a knot.", "learn"],
      ["Declare a haunting", "The hall took bookings through Easter.", "noise"],
    ],
  },
  edge: {
    when: "record",
    text: "A supplier offers a pack with an illegal edge under a perfectly ordinary wrapper.",
    answers: [
      ["Refuse delivery", "The replacement came six weeks late.", "delay"],
      ["Use it in a trial", "You signed a declaration about the edges.", "lie"],
    ],
  },
  king: {
    when: "record",
    text: "One king has your father’s face. You can’t bring yourself to put weight on him.",
    answers: [
      [
        "Keep him in your wallet",
        "You took him out for a look at the sea.",
        "rest",
      ],
      ["Commission a new pack", "The new king looked a bit like you.", "buy"],
    ],
  },
  dust: {
    when: "later",
    kind: "record",
    text: "The hall sends a card found behind a radiator. A pencilled number tells you exactly how high it fell from.",
    answers: [
      [
        "Write the height back",
        "For an instant you could feel it between your fingers.",
        "rest",
      ],
      [
        "Sell it to a collector",
        "He asked you to drop it into the envelope.",
        "cash",
      ],
    ],
  },
  brass: {
    when: "keys",
    text: "A jeweller says one of the keys is solid gold under the brass.",
    answers: [
      ["Pay for an assay", "It was brass under the brass.", "buy"],
      ["Tell the local paper", "Everyone checked their pockets.", "noise"],
    ],
  },
  maid: {
    when: "keys",
    text: "A retired maid remembers a floor the plans leave out.",
    answers: [
      [
        "Walk it with her",
        "She counted doors along an empty car park.",
        "learn",
      ],
      ["Offer her a fee", "She brought the night register too.", "buy"],
    ],
  },
  hook: {
    when: "keys",
    text: "@a won’t touch the key to the honeymoon suite. Their parents met there, married to other people.",
    answers: [
      ["Cover the hook", "You both agreed some labels could wait.", "bond"],
      [
        "Sell the anecdote",
        "It ran beside an advert for divorce services.",
        "cash",
      ],
    ],
  },
  bid: {
    when: "keys",
    text: "@r bids on a box marked LINEN.",
    answers: [
      ["Go halves", "You got the tags. @r got six pillowcases.", "share"],
      ["Hire a proxy", "You came home with a trolley full of towels.", "buy"],
    ],
  },
  copy: {
    when: "keys",
    text: "A locksmith offers a perfect copy of a missing key.",
    answers: [
      ["Mark it as a copy", "You learnt to spot the seam.", "learn"],
      [
        "Pass it off as original",
        "A dealer signed the inventory in good faith.",
        "lie",
      ],
    ],
  },
  door: {
    when: "keys",
    text: "The last surviving door is about to go into a skip.",
    answers: [
      ["Pay for storage", "You rented a room for a door.", "buy"],
      ["Let it go", "For a week you could turn round in the hall.", "rest"],
    ],
  },
  rattle: {
    when: "keys",
    text: "The board rattles in the night. A neighbour thinks someone wants out.",
    answers: [
      ["Take it down", "You slept till noon among little paper bags.", "rest"],
      ["Sell midnight tickets", "Six people came in dressing gowns.", "cash"],
    ],
  },
  guest: {
    when: "later",
    kind: "keys",
    text: "An old guest sends a key with a cheque for the towel. The bank on the cheque no longer exists.",
    answers: [
      ["Send a receipt", "She wrote back to say she could sleep now.", "rest"],
      [
        "Have the key dated",
        "The cut belonged to the hotel before the fire.",
        "buy",
      ],
    ],
  },
  oven: {
    when: "sky",
    text: "A promising burst starts every lunchtime on the dot.",
    answers: [
      [
        "Visit the canteen",
        "You heard it again as the soup went round.",
        "learn",
      ],
      [
        "Announce a lunch date with space",
        "A cartoonist gave you three mouths.",
        "noise",
      ],
    ],
  },
  reply: {
    when: "sky",
    text: "@a has written a reply beginning “Sorry about the delay.”",
    answers: [
      ["Sign it too", "It took three hours to agree on a stamp.", "bond"],
      ["Sell the first line", "A phone company bought it.", "cash"],
    ],
  },
  star: {
    when: "sky",
    text: "@r thinks the source is behind a nearby star.",
    answers: [
      ["Swap charts", "Two faint tracks crossed on the same night.", "share"],
      [
        "Name it after yourself",
        "Someone registered the name for a drain cleaner.",
        "noise",
      ],
    ],
  },
  gap: {
    when: "sky",
    text: "Eleven seconds are missing from the tape.",
    answers: [
      ["Start another watch", "You lost the best part of winter.", "delay"],
      [
        "Pretend the run was continuous",
        "You initialled the box marked COMPLETE.",
        "lie",
      ],
    ],
  },
  chair: {
    when: "sky",
    text: "The night chair has taken the exact shape of your back.",
    answers: [
      [
        "Get up for a month",
        "You met three neighbours you thought had moved.",
        "rest",
      ],
      [
        "Order a second chair",
        "A visiting astronomer stayed for the dawn shift.",
        "buy",
      ],
    ],
  },
  clock: {
    when: "sky",
    text: "Two clocks disagree by the length of a heartbeat.",
    answers: [
      [
        "Borrow a third",
        "One had been losing a second every foggy night.",
        "learn",
      ],
      [
        "Publish the faster time as certain",
        "The observatory asked for your clocks.",
        "lie",
      ],
    ],
  },
  rent: {
    when: "sky",
    text: "The dish landlord wants to hang a giant sock from the rim.",
    answers: [
      ["Take the rent", "A hosiery firm paid in advance.", "cash"],
      ["Pay to keep it clear", "For another year the sky was yours.", "buy"],
    ],
  },
  answer: {
    when: "later",
    kind: "sky",
    text: "A parcel arrives addressed to the person who used to listen. Inside is a tape labelled SECOND HALF.",
    answers: [
      [
        "Find a working player",
        "The hiss came back first, then your own young voice.",
        "buy",
      ],
      ["Leave it sealed", "For once you spent the night looking up.", "rest"],
    ],
  },
  deadline: {
    when: "people",
    text: "@p wants a photograph of the discovery for a banquet next week.",
    answers: [
      [
        "Admit how far off you are",
        "The place cards went straight into the bin.",
        "anger",
      ],
      [
        "Stage the photograph",
        "The guests ate pudding under a six-foot enlargement.",
        "lie",
      ],
    ],
  },
  rights: {
    when: "people",
    text: "@p has put a price on your silence. The envelope is thick.",
    answers: [
      ["Pocket the money", "The envelope came with a second contract.", "bind"],
      ["Send it back", "The next call came through a solicitor.", "anger"],
    ],
  },
  offer: {
    when: "people",
    text: "@r has offered @a a desk by a window and an actual wage.",
    answers: [
      [
        "Match the offer",
        "The desk faces a brick wall but the money is real.",
        "keep",
      ],
      [
        "Wish them luck",
        "You heard your filing system described at a rival lecture.",
        "leave",
      ],
    ],
  },
  credit: {
    when: "people",
    text: "A programme lists @a under Refreshments. They did half the work.",
    answers: [
      [
        "Insist on a correction",
        "Two names went up in the same size type.",
        "bond",
      ],
      [
        "Take the stage alone",
        "Halfway through, a chair scraped back.",
        "leave",
      ],
    ],
  },
  truce: {
    when: "people",
    text: "@r turns up with two coffees and a proposal to share the next result.",
    answers: [
      ["Trade notes", "The coffees went cold over a page of sums.", "share"],
      [
        "Leak the offer",
        "The interview made you look completely unhinged.",
        "noise",
      ],
    ],
  },
  proof: {
    when: "people",
    text: "@r spots something wrong in your figures and asks to see the originals.",
    answers: [
      [
        "Withdraw the claim",
        "You spent a year going back over the work.",
        "retract",
      ],
      ["Double down", "You signed your name a second time.", "lie"],
    ],
  },
  crank: {
    when: "people",
    text: "A stranger has been waiting outside since four. He wants you to certify a miracle in his garage.",
    answers: [
      [
        "Hear him out",
        "It was a very nice garage. You caught the last bus back.",
        "rest",
      ],
      ["Sell him a certificate", "He framed it above the miracle.", "lie"],
    ],
  },
  family: {
    when: "people",
    text: "Somebody at home has circled every missed dinner on a calendar. December is solid red.",
    answers: [
      ["Keep Sundays free", "You learnt where the plates live again.", "home"],
      [
        "Take the calendar to work",
        "You wrote a deadline over a birthday.",
        "push",
      ],
    ],
  },
};
