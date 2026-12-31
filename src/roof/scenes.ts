// The same street can look very different from either side of the fence.
export type Effect =
  | "stand"
  | "rest"
  | "row"
  | "gift"
  | "cash"
  | "bond"
  | "distance"
  | "warn"
  | "clear"
  | "health"
  | "exit"
  | "debt"
  | "trust";
type Answer = [label: string, after: string, effect: Effect];
type Scene = {
  title: string;
  text: string;
  answers: [Answer, Answer];
  when: string;
};
function scene(
  title: string,
  text: string,
  yes: Answer,
  no: Answer,
  when = "street",
): Scene {
  return { title, text, answers: [yes, no], when };
}
export const scenes: Record<string, Scene> = {
  tin: scene(
    "The biscuit tin",
    "@next brings over a tin for the street hardship fund. It still has biscuits in it.",
    ["Put in $50", "You got a receipt and the good biscuit.", "gift"],
    ["Ask who’s hard up", "Two days later the tin arrived for you.", "row"],
  ),
  line: scene(
    "The good peg",
    "Your washing keeps coming back folded. @other has matched your socks according to length.",
    ["Fold theirs", "You discovered the street has a uniform.", "stand"],
    [
      "Bring the line inside",
      "For three days you lived in a damp tent.",
      "rest",
    ],
  ),
  ramp: scene(
    "The lip",
    "A new strip of concrete stops @next’s wheelchair six inches from the bakery door.",
    [
      "Go to council together",
      "The baker brought buns to the hearing. The ramp was in by Friday.",
      "stand",
    ],
    [
      "Collect the bread yourself",
      "You got very good at remembering which loaf.",
      "trust",
    ],
  ),
  bee: scene(
    "The swarm",
    "A beekeeper wants $50 to remove the swarm from the letterboxes. @other would like to keep the honey.",
    [
      "Pay the beekeeper · $50",
      "The queen departed in a shoe box. Her subjects followed.",
      "gift",
    ],
    [
      "Wait for them to move",
      "The postie waited too. You missed a wedding.",
      "rest",
    ],
  ),
  bench: scene(
    "In loving memory",
    "The new memorial bench is directly under your window. The deceased’s friends gather at dawn.",
    [
      "Take the kettle down",
      "They moved along to make a space for you.",
      "stand",
    ],
    [
      "Ask for a quieter memorial",
      "They held a minute’s silence. Just the one.",
      "row",
    ],
  ),
  keys: scene(
    "The spare",
    "@next wants to leave a spare key with you. There are already three on the ring with no labels.",
    ["Take the key", "You labelled it ‘the last one’.", "stand"],
    [
      "Recommend a locksmith",
      "You had a good night’s sleep the next time a car alarm went off.",
      "rest",
    ],
  ),
  piano: scene(
    "Free to a good home",
    "An upright piano has been left by the bins. Every passing child knows the first four notes of something.",
    [
      "Organise a street concert",
      "The fifth note came as an enormous relief.",
      "stand",
    ],
    ["Sell the stool for $50", "The smaller children had to give up.", "cash"],
  ),
  map: scene(
    "Here be drains",
    "@other draws a map of where the water used to go. Your bed is in the middle of a creek.",
    [
      "Take it to the planners",
      "They recognised the creek by its old name.",
      "stand",
    ],
    [
      "Move the bed",
      "You woke up facing the sun for the first time in years.",
      "rest",
    ],
  ),
  bins: scene(
    "Numbers up",
    "Two wheelie bins bear your number. One is full of prawns. It’s February.",
    ["Wash both", "Three neighbours now think you run a service.", "health"],
    [
      "Wheel both next door",
      "@next returned one through the gate, at speed.",
      "row",
    ],
  ),
  bus: scene(
    "Last stop",
    "The night bus has been cut. @next is walking home from the hospital in work shoes.",
    [
      "Start a lift roster",
      "You met half the hospital before you saw it in daylight.",
      "stand",
    ],
    [
      "Walk the last mile together",
      "You wore through the soles of a decent pair of shoes.",
      "health",
    ],
  ),
  tree: scene(
    "Council property",
    "A street tree has swallowed a little brass plaque. Only ‘unveiled by’ is left.",
    [
      "Find out who",
      "You located a retired mayor who’d been waiting years for the call.",
      "stand",
    ],
    [
      "Let the tree finish",
      "By winter the tree had taken full credit.",
      "rest",
    ],
  ),
  milk: scene(
    "Wrong doorstep",
    "A box of groceries has your number and somebody else’s surname. The ice cream is going.",
    [
      "Knock on doors",
      "You found the right household by the spoons in their hands.",
      "stand",
    ],
    [
      "Put it in your freezer",
      "You returned it in November. They had given up in March.",
      "row",
    ],
  ),
  light: scene(
    "Security",
    "@other’s new floodlight can pick out a moth on your pillow.",
    [
      "Ask for a shade",
      "You both stood in the dark admiring the dark.",
      "clear",
    ],
    [
      "Stage shadow plays",
      "An audience gathered. @other invoiced you for electricity.",
      "row",
    ],
  ),
  sale: scene(
    "Everything must go",
    "A garage sale has spread into the road. @next is selling a box labelled ‘wedding, assorted’.",
    [
      "Buy the box · $50",
      "There were three different grooms and one very familiar celebrant.",
      "gift",
    ],
    [
      "Sell your folding table · $50",
      "They sold it on before you got home.",
      "cash",
    ],
  ),
  bell: scene(
    "A small procession",
    "A funeral car stops where the corner shop used to be. The driver asks whether anybody remembers the owner.",
    [
      "Tell them about the slate",
      "Four people came out to admit what they still owed.",
      "stand",
    ],
    [
      "Give them a moment",
      "The car sat there until the meter ran out.",
      "rest",
    ],
  ),
  pool: scene(
    "A public bath",
    "The burst main has filled a pothole deep enough for a duck. @other has named it after the mayor.",
    [
      "Send in a photograph",
      "A crew came to fill the hole. They asked after the duck.",
      "stand",
    ],
    ["Sell prints · earn $50", "The mayor bought two.", "cash"],
  ),
  post: scene(
    "Return to sender",
    "Every fortnight a postcard comes for a previous resident. The weather is always lovely. The handwriting is getting worse.",
    [
      "Track down the family",
      "They’d thought the two of them had stopped speaking.",
      "stand",
    ],
    [
      "Send it back",
      "The next one came addressed to ‘whoever you are’.",
      "rest",
    ],
  ),
  cricket: scene(
    "Six and out",
    "A tennis ball comes through the bathroom window. A delegation in batting gloves arrives to negotiate.",
    [
      "Pay for the pane · $50",
      "They named the bathroom end after you.",
      "gift",
    ],
    [
      "Retire the ball",
      "You acquired a collection of progressively softer fruit.",
      "row",
    ],
  ),
  garden: scene(
    "The verge",
    "@next has planted silverbeet in the nature strip. A laminated note calls it theft of public land.",
    [
      "Plant parsley",
      "Someone else added potatoes. By June you had soup.",
      "stand",
    ],
    [
      "Pull it out",
      "You spent an energetic morning on your knees and an awkward afternoon indoors.",
      "health",
    ],
  ),
  siren: scene(
    "Practice run",
    "The evacuation drill is at seven. @other is downstairs in slippers with a budgie and the deeds.",
    [
      "Help count heads",
      "You found two missing people in the queue for coffee.",
      "stand",
    ],
    [
      "Go back to bed",
      "Your name was called out over a loudspeaker for eleven minutes.",
      "warn",
    ],
  ),
  cat: scene(
    "Three dinners",
    "A cat has three names on the street and is getting too wide for any of its doors.",
    [
      "Compare notes",
      "You agreed on one dinner and joint custody of the vet bill.",
      "stand",
    ],
    [
      "Keep its confidence",
      "It spent the afternoon asleep on your feet.",
      "rest",
    ],
  ),
  paint: scene(
    "The sample pot",
    "Someone has painted a square of pink on every front gate. @next wants a public inquiry.",
    [
      "Wash it off",
      "You got halfway along the street before anyone thought to offer a hand.",
      "health",
    ],
    ["Paint a second coat", "The inquiry found against you.", "warn"],
  ),
  couch: scene(
    "Soft furnishings",
    "A discarded lounge sits under the bus shelter. People are missing their buses on purpose.",
    [
      "Bring a reading lamp",
      "For a week it was the best room in the district.",
      "stand",
    ],
    ["Get it collected", "A petition arrived on a cushion.", "row"],
  ),
  heat: scene(
    "Forty in the shade",
    "The library is staying open all night for the heatwave. @other is keeping a list of people who haven’t come out.",
    [
      "Go round with water · $50",
      "You found a man cooling his feet in a salad bowl. He came with you.",
      "gift",
    ],
    [
      "Sleep in the atlas aisle",
      "You woke with a map of Tasmania on your cheek.",
      "rest",
    ],
  ),
  glass: scene(
    "The bottle bank",
    "The recycling lorry comes at five. @next has counted every bottle from your end of the street.",
    [
      "Start counting theirs",
      "Hostilities opened with a respectable little shiraz.",
      "row",
    ],
    [
      "Take the empties for refunds · $50",
      "You walked home with a pocket full of coins.",
      "cash",
    ],
  ),
  vote: scene(
    "The missing pencil",
    "The polling booth has run short of pencils. @other would like the election declared void.",
    [
      "Lend them a handful",
      "You got one back, attached to a length of string.",
      "stand",
    ],
    [
      "Stay for the argument",
      "You were still there when they started counting.",
      "rest",
    ],
  ),
  dance: scene(
    "The old hall",
    "The floor is being ripped out on Monday. Somebody has booked one last dance for Sunday night.",
    [
      "Dance till closing",
      "You went home with wax on your shoes and somebody’s number on your wrist.",
      "health",
    ],
    [
      "Work the cloakroom · earn $50",
      "You learnt who went home in whose coat.",
      "cash",
    ],
  ),
  truck: scene(
    "The removal van",
    "A family is leaving before sunrise. There’s room in the van for the fridge or the cot.",
    [
      "Pay for a second run · $50",
      "They sent a photograph of the two standing side by side.",
      "gift",
    ],
    [
      "Help carry the fridge",
      "You learnt the new address was only round the corner. Uphill.",
      "health",
    ],
  ),
  snow: scene(
    "Christmas in July",
    "@next wants the whole street to put up lights. The competition prize is a single frozen turkey.",
    [
      "Put up lights",
      "You won a drumstick and custody of the trophy until August.",
      "stand",
    ],
    [
      "Enjoy an early night",
      "You woke to a red plastic nose flashing through the blind.",
      "rest",
    ],
  ),
  drill: scene(
    "Eight on the dot",
    "Somebody drills one hole every Saturday morning. Nobody can find the shelf.",
    [
      "Investigate with @other",
      "You found a retired dentist building a model railway.",
      "stand",
    ],
    [
      "Bang on the wall",
      "There were now two reliable ways to tell the time.",
      "warn",
    ],
  ),
  shoes: scene(
    "The walking group",
    "The street walking group has split into fast and slow factions. Both have asked you to captain them.",
    [
      "Walk with both",
      "By the end of the month your trousers were loose.",
      "health",
    ],
    [
      "Organise breakfast afterwards",
      "Both sides arrived at the same time.",
      "stand",
    ],
  ),
  eggs: scene(
    "The honesty box",
    "Someone has been paying for eggs with foreign coins. @next wants a camera.",
    [
      "Make up the difference · $50",
      "The hens got a new run and no criminal record.",
      "gift",
    ],
    ["Put up a currency chart", "Somebody left a traveller’s cheque.", "rest"],
  ),
  name: scene(
    "Street of the year",
    "The council wants a slogan. @other has submitted ‘Handy for the bypass’.",
    [
      "Second it",
      "You ended up on the brochure pointing at a slip road.",
      "stand",
    ],
    [
      "Suggest ‘Quiet until recently’",
      "The bypass committee asked you to resign from a committee you hadn’t joined.",
      "row",
    ],
  ),
  phone: scene(
    "Public telephone",
    "The last phone box is coming down. Inside, a list in biro starts with Mum and ends with Bail.",
    [
      "Save it for the archive",
      "The archivist recognised three of the numbers.",
      "stand",
    ],
    [
      "Ring your oldest friend",
      "You talked until the men came for the phone.",
      "trust",
    ],
  ),
  space: scene(
    "Reserved",
    "A kitchen chair is holding a parking place. The cushion has been tied on for winter.",
    [
      "Take a seat",
      "You met the entire afternoon shift on its way home.",
      "stand",
    ],
    [
      "Move the chair",
      "Somebody drew a chalk outline round where it had been.",
      "row",
    ],
  ),
  night: scene(
    "The watch",
    "@next wants volunteers to watch the street at night. The alleged prowler may be a possum.",
    [
      "Take the first shift",
      "You got a good walk and a very close look at a possum.",
      "health",
    ],
    [
      "Decline the torch",
      "You slept through the capture and release of a shopping bag.",
      "rest",
    ],
  ),
  toast: scene(
    "The smell of toast",
    "Every morning the smell comes through the vent. This morning it doesn’t. @other hasn’t been seen since Tuesday.",
    [
      "Knock until somebody answers",
      "A sleepy face appeared. First day of retirement.",
      "stand",
    ],
    [
      "Call your friend for advice",
      "Your friend turned up with bread and a sensible pair of shoes.",
      "trust",
    ],
  ),
  steps: scene(
    "One loose tile",
    "The footpath has claimed another pair of heels. Council requires evidence of repeated incidents.",
    [
      "Collect the broken heels",
      "You delivered a shopping bag of evidence. The repair took ten minutes.",
      "stand",
    ],
    [
      "Paint a warning",
      "The council wrote to you about unauthorised paint.",
      "warn",
    ],
  ),
  moon: scene(
    "Total eclipse",
    "@next has set up a telescope in the road. There’s a queue in dressing gowns.",
    [
      "Let the children go first",
      "By your turn the moon was back. The children talked you through it.",
      "stand",
    ],
    [
      "Watch from the roof",
      "You had the moon to yourself for nearly a minute.",
      "rest",
    ],
  ),
  paper: scene(
    "The free paper",
    "The local paper has printed your address as the place to take unwanted furniture.",
    [
      "Run a swap meet",
      "A sideboard changed hands five times without moving.",
      "stand",
    ],
    [
      "Charge for delivery · earn $50",
      "You spent Saturday carrying a pouffe up and down the street.",
      "cash",
    ],
  ),

  tap: scene(
    "Fair wear",
    "@agent has sent a form asking how often you use the tap. The tap came away in your hand on Tuesday.",
    [
      "Send the tap",
      "The plumber arrived with the envelope still attached.",
      "clear",
    ],
    [
      "Tick ‘never’",
      "You were congratulated on saving water. The tap stayed off.",
      "row",
    ],
    "tenant",
  ),
  photo: scene(
    "For the listing",
    "@agent wants to photograph the place with your things in it. ‘It looks bigger when somebody’s trying to live here.’",
    [
      "Charge a styling fee · earn $50",
      "They paid you and cropped you out.",
      "cash",
    ],
    [
      "Insist on an empty room",
      "They made do with an old photograph of a different building.",
      "clear",
    ],
    "tenant",
  ),
  bond: scene(
    "A clean break",
    "@agent reckons a mark on the ceiling is yours. You have a picture of it from before you moved in.",
    [
      "Find the photograph",
      "You got an apology addressed to the previous tenant.",
      "clear",
    ],
    ["Draw a circle round it", "The next inspection listed two marks.", "warn"],
    "tenant",
  ),
  cover: scene(
    "The short envelope",
    "@mate has been paid in vouchers again. The electricity company is unmoved.",
    [
      "Cover $300 as a loan",
      "You paid the bill. The vouchers expired at midnight.",
      "debt",
    ],
    [
      "Send them back to payroll",
      "They came home with the cash and ate in their room.",
      "distance",
    ],
    "mate",
  ),
  label: scene(
    "Yours and mine",
    "@mate has drawn a line down the butter. You’re accused of tunnelling.",
    ["Buy separate dishes", "Peace returned to breakfast.", "bond"],
    ["Measure their half", "You ate dry toast in separate rooms.", "distance"],
    "mate",
  ),
  cousin: scene(
    "Just the fortnight",
    "@mate’s cousin has started getting electoral mail here. Your towel is permanently wet.",
    [
      "Give the cousin a drawer",
      "The cousin made you breakfast and fixed the shower.",
      "bond",
    ],
    [
      "Ask them both to go",
      "Two mattresses went out through the front door.",
      "exit",
    ],
    "mate",
  ),
  stubs: scene(
    "The locked drawer",
    "@mate’s drawer has come loose. There are two passports underneath it.",
    ["Fix it without looking", "A week later the lock came off.", "bond"],
    [
      "Ask which one is real",
      "They asked which answer would let them stay.",
      "distance",
    ],
    "secret",
  ),
  book: scene(
    "The ledger",
    "@mate has recorded every cup of tea made for you as a payment towards the debt.",
    [
      "Laugh together",
      "You agreed the interest could be paid in biscuits.",
      "bond",
    ],
    ["Ask for receipts", "They moved out while you were at the shops.", "exit"],
    "owed",
  ),
  grout: scene(
    "White gloves",
    "@other runs a finger along your skirting board and asks if you’re taking bookings.",
    [
      "Take one job · earn $50",
      "You found a potato behind their bath.",
      "cash",
    ],
    ["Show them the brush", "Sunday became a grout clinic.", "stand"],
    "clean",
  ),
  dawn: scene(
    "The last guest",
    "At nine in the morning somebody is still introducing people. @next has a shift in an hour.",
    [
      "Send everyone home",
      "You walked @next to work by way of apology.",
      "clear",
    ],
    ["Serve breakfast", "Somebody brought the drums back in.", "warn"],
    "party",
  ),
  cot: scene(
    "Another plate",
    "A stranger at dinner says you looked after their mum once. She said you’d know what to do.",
    [
      "Make up a bed",
      "In the morning the washing was done and the bed was made.",
      "stand",
    ],
    [
      "Pay for a room · $50",
      "They returned the little bar of soap as a thank you.",
      "gift",
    ],
    "open",
  ),
  knock: scene(
    "Proof of life",
    "Somebody has drawn a chalk mark on your step to see if you go out.",
    ["Draw one back", "A quiet correspondence began.", "stand"],
    ["Go for a long walk", "You came home by a different road.", "health"],
    "quiet",
  ),
  path: scene(
    "Single file",
    "You can get to the kettle or the fridge. To reach both you’ll have to give up a box marked ‘leads’.",
    [
      "Sell the lot · $50",
      "The buyer sent you a picture of the one lead you needed.",
      "cash",
    ],
    [
      "Stack it on the landing",
      "A fire warden came round with a tape measure.",
      "warn",
    ],
    "hoard",
  ),
  dust: scene(
    "Progress report",
    "@next can tell which room you’re working on by the colour of the dust on the washing.",
    [
      "Pay for the wash · $50",
      "You were allowed to choose the next colour together.",
      "gift",
    ],
    ["Call it a feature", "The washing appeared on your doorstep.", "warn"],
    "build",
  ),
  file: scene(
    "Confidential",
    "Your file on the street is missing. @other offers to help find it, provided you start with the page about them.",
    [
      "Hand over the page",
      "Three dates were corrected and one marriage added.",
      "clear",
    ],
    [
      "Open a file on the theft",
      "You found it in the scanner at the library.",
      "row",
    ],
    "watch",
  ),
  hose: scene(
    "Final warning",
    "@agent has a photograph of your garden hose running through the letterbox.",
    [
      "Put it back",
      "The warning was downgraded to a strong suggestion.",
      "clear",
    ],
    ["Ask for a framed copy", "You got it by registered post.", "warn"],
    "bad",
  ),
  press: scene(
    "Stop press",
    "Rain is coming through the printworks roof. The old headlines are starting to run.",
    [
      "Pass buckets",
      "You spent the night shoulder to shoulder with a former typesetter.",
      "stand",
    ],
    [
      "Sell the dry papers · earn $50",
      "A collector took everything except last week’s news.",
      "cash",
    ],
    "squat",
  ),
  gavel: scene(
    "Casting vote",
    "As chair you have to settle the tie over whether to permit ties at meetings.",
    ["Abolish ties", "The secretary went home to change.", "stand"],
    ["Adjourn indefinitely", "Someone changed the locks on the hall.", "row"],
    "chair",
  ),
  exhibit: scene(
    "Missing exhibit",
    "A visitor says the left-handed kettle is their invention. They have a burn to prove it.",
    ["Credit the inventor", "They stayed to sign tea towels.", "stand"],
    [
      "Charge for a demonstration · earn $50",
      "You sold out of tea towels and plasters.",
      "cash",
    ],
    "museum",
  ),
  mould: scene(
    "On the news",
    "A tenant from your block is on television, peeling the wallpaper off in one damp sheet.",
    [
      "Face the camera",
      "You promised repairs on air. The tenants kept the recording.",
      "clear",
    ],
    ["Blame the tenant", "Your home address made the evening edition.", "row"],
    "slum",
  ),
  petition: scene(
    "Exhibit A",
    "Your framed court order over the fence has been requested for a law school lecture on costs.",
    ["Lend it", "You became a compulsory question in the final exam.", "stand"],
    ["Keep it above the loo", "You reread the judgement in peace.", "rest"],
    "fence",
  ),
  last: scene(
    "Discharged",
    "The bank has sent a statement showing you owe nothing. The next envelope offers you a loan.",
    [
      "Invite the street round · $50",
      "You cut the cake with the old letter opener.",
      "gift",
    ],
    ["Frame the zero", "It looked surprisingly handsome.", "rest"],
    "paid",
  ),
  oldTin: scene(
    "Compound interest",
    "Twenty years after you put $50 in a biscuit tin, a stranger brings it back. ‘It kept the lights on that winter.’",
    ["Take the $50", "You recognised the dent in the lid.", "cash"],
    ["Send it round again", "The tin left your hands still warm.", "stand"],
    "after:tin",
  ),
  oldKey: scene(
    "Still fits",
    "Decades after you accepted a spare key, an estate solicitor asks you to identify it. Your label has survived.",
    [
      "Walk them round",
      "The house was gone. The garden gate still opened.",
      "stand",
    ],
    [
      "Post it back",
      "The solicitor sent a receipt for one key, purpose unknown.",
      "rest",
    ],
    "after:keys",
  ),
  oldBand: scene(
    "The fifth note",
    "The child from the abandoned piano concert is touring again, twenty years on. A seat has been kept for you.",
    [
      "Go backstage",
      "They played the five notes for you on a dressing-room table.",
      "stand",
    ],
    [
      "Listen at home",
      "You could still hear the traffic in the pauses.",
      "rest",
    ],
    "after:piano",
  ),
  oldDoor: scene(
    "Your old spoon",
    "@old sends you the single spoon from the day you moved in together, more than twenty years ago. There’s an invitation to tea.",
    [
      "Go for tea",
      "You recognised the chairs before you recognised each other.",
      "stand",
    ],
    [
      "Keep the spoon",
      "It fitted your hand exactly as you remembered.",
      "rest",
    ],
    "former",
  ),
  oldHouse: scene(
    "Open inspection",
    "More than twenty years after the forced sale, the flat is on the market again. The sunken lounge is described as original.",
    [
      "Go through",
      "The agent asked if you knew anything about the building. You started at the beginning.",
      "stand",
    ],
    ["Fold up the advert", "You still knew the measurements by heart.", "rest"],
    "lost",
  ),
  oldSquat: scene(
    "Industrial heritage",
    "The old printworks gets a plaque. It lists everyone who worked there and nobody who lived there twenty years ago.",
    [
      "Submit the missing names",
      "You remembered everyone by their shelf in the fridge.",
      "stand",
    ],
    [
      "Visit after hours",
      "Through the glass you could see the outline of your bed.",
      "rest",
    ],
    "print",
  ),
  oldCourt: scene(
    "A narrow inheritance",
    "Twenty years after the judgement, a student wants to film your eleven centimetres of disputed ground.",
    ["Narrate the film", "It ran longer than the hearing.", "stand"],
    [
      "Charge for archive rights · $50",
      "The credits called you an interested party.",
      "cash",
    ],
    "case",
  ),
  oldFund: scene(
    "Precedent",
    "A tenants’ union sends the rent agreement you won decades ago. ‘Without precedent’ has been underlined twice.",
    [
      "Speak at the meeting",
      "Someone in the back row had kept all thirty copies.",
      "stand",
    ],
    [
      "Let the paper speak",
      "You put the letter beside your last rent receipt.",
      "rest",
    ],
    "union",
  ),
};
