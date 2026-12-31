import type { Kind, End } from "./state";
export const terms = {
  grow: "reach +10, strain +8",
  shrink: "reach −6, strain −12",
  stand: "Glynis’s trust +12, reach −4",
  sell: "reach +18, scandal +20",
  cost: "$400, reach +8",
  clean: "scandal −20, reach −8",
  hurt: "Glynis’s trust −15, strain −15",
  care: "strain +12, Glynis’s trust +10",
  joy: "mood +6",
  pay: "$200, mood +10",
};
type Answer = [string, keyof typeof terms, string];
type Scene = {
  group: Kind | "people" | "later";
  text: string;
  answers: [Answer, Answer];
};
export const scenes: Record<string, Scene> = {};
function add(
  group: Scene["group"],
  key: string,
  text: string,
  a: Answer,
  b: Answer,
) {
  scenes[key] = { group, text, answers: [a, b] };
}
function later(key: End, text: string, a: Answer, b: Answer) {
  add("later", key, text, a, b);
}
add(
  "mask",
  "hood",
  "A woman crosses the road three times. You cross three times to keep her safe. She rings the police.",
  ["Take off the mask", "clean", "She asks if your mother knows you do this."],
  [
    "Keep your distance",
    "shrink",
    "You spend the rest of the night guarding a bollard.",
  ],
);
add(
  "mask",
  "double",
  "A second you has turned up at the station. Better boots. Worse manners.",
  [
    "Share the round",
    "sell",
    "By Friday you’ve been barred from a pub you’ve never been in.",
  ],
  [
    "Warn the night shift",
    "stand",
    "The porters agree on a password. They won’t tell you.",
  ],
);
add(
  "mask",
  "cat",
  "The only witness to the break-in saw you stop to stroke a cat. She wants the reward.",
  ["Pay her", "cost", "She buys the cat a heated bed."],
  [
    "Dispute the sighting",
    "hurt",
    "Glynis comes down to identify the cat. You leave her there.",
  ],
);
add(
  "mask",
  "school",
  "A school wants you at assembly. The last visitor was a bee keeper. The bar is high.",
  [
    "Go in costume",
    "grow",
    "A small boy asks if you can sting more than once.",
  ],
  [
    "Send the crossing patrol",
    "stand",
    "She gets a standing ovation from the infants.",
  ],
);
add(
  "mask",
  "print",
  "A paper prints the address of a man you followed. It’s the wrong flat. His post comes torn.",
  [
    "Print a correction",
    "clean",
    "He sends back the cutting. He’s circled the address. Again.",
  ],
  ["Move him for the weekend", "cost", "He sleeps through two checkout calls."],
);
add(
  "mask",
  "coat",
  "The women at the laundry have made you a cape. It says who washed it in enormous letters.",
  [
    "Wear the advert",
    "sell",
    "You catch it in the door of a taxi. The firm buys the footage.",
  ],
  [
    "Take the reflective strip",
    "shrink",
    "Drivers can see just the one ankle coming.",
  ],
);
add(
  "mask",
  "lift",
  "A lift sticks with you and a man you’ve spent six weeks watching inside. He offers you half his pear.",
  [
    "Hear him out",
    "care",
    "He’s been waiting outside the flats for a visit with his son.",
  ],
  ["Ring for relief", "hurt", "Glynis spends her birthday on the stairs."],
);
add(
  "kitchen",
  "chair",
  "One diner brings a tablecloth and asks very quietly if he can have a table for two on Friday.",
  [
    "Stay open late",
    "care",
    "His wife arrives by taxi. They split a tin of peaches.",
  ],
  [
    "Book them a table elsewhere",
    "cost",
    "He comes back for the cloth. It was a wedding present.",
  ],
);
add(
  "kitchen",
  "salt",
  "A donor’s given you nine hundred tins of low salt soup. A second van pulls up with salt.",
  [
    "Take both vans",
    "grow",
    "You lose the use of the hall downstairs till March.",
  ],
  [
    "Turn away the salt",
    "shrink",
    "The driver looks relieved. He’s got a chip shop next.",
  ],
);
add(
  "kitchen",
  "queue",
  "A camera crew want a longer queue. They ask you to slow down with the ladle.",
  [
    "Give them a good shot",
    "sell",
    "A man loses his place on the last bus. He’s in the trailer.",
  ],
  ["Film the washing up", "stand", "Glynis gets a letter about her rings."],
);
add(
  "kitchen",
  "eggs",
  "The cook wants a wage. You point out that you work for nothing. She points out that she’s a cook.",
  [
    "Pay the arrears",
    "cost",
    "She takes Sunday off and comes back with sharp knives.",
  ],
  [
    "Cut breakfast",
    "shrink",
    "Someone chalks a fried egg where the hatch used to be.",
  ],
);
add(
  "kitchen",
  "cake",
  "A hotel offers you a cancelled wedding cake. The bride is already in the queue.",
  [
    "Ask her to cut it",
    "care",
    "She takes the top tier for her mum and the little groom for the dog.",
  ],
  [
    "Send it back",
    "hurt",
    "Glynis had just walked four streets with the bottom tier.",
  ],
);
add(
  "kitchen",
  "token",
  "The council will pay per bowl. You catch a volunteer serving the same man his fifth.",
  [
    "Count the bowls",
    "sell",
    "He gets a sixth to take home. The inspector takes a photograph.",
  ],
  ["Count the diners", "clean", "You lose the subsidy for seconds."],
);
add(
  "kitchen",
  "fish",
  "The fishmonger leaves a crate on the step on the hottest day of the year. Nobody knows when.",
  ["Replace the lot", "cost", "You keep the receipt on ice."],
  ["Close for lunch", "shrink", "The gulls have an excellent afternoon."],
);
add(
  "gift",
  "wing",
  "Your surname won’t fit on the children’s wing without covering a window.",
  ["Buy smaller letters", "cost", "A girl can see the roundabout again."],
  ["Take the window", "sell", "At noon your initials fall across a cot."],
);
add(
  "gift",
  "bed",
  "The clinic keeps a bed empty for you. Tonight a porter has put his mother in it.",
  [
    "Give up the bed",
    "stand",
    "You get a plastic chair with your initials on the arm.",
  ],
  [
    "Make a second private room",
    "sell",
    "The linen cupboard moves into the corridor.",
  ],
);
add(
  "gift",
  "bust",
  "Your bronze head has arrived cash on delivery. The ears are handles.",
  ["Pay the balance", "cost", "The cleaners find it very easy to move."],
  ["Refuse delivery", "shrink", "You see yourself on a garden stall in April."],
);
add(
  "gift",
  "gala",
  "The dinner to raise money for a lift has cost nearly a lift.",
  ["Publish the bill", "clean", "A guest posts back six prawns."],
  [
    "Run a second sitting",
    "sell",
    "You raise enough to get to the first floor.",
  ],
);
add(
  "gift",
  "paper",
  "A surgeon offers you first author on a paper about knees. You’ve got two. That’s the extent of it.",
  ["Accept the credit", "sell", "A journal asks for your views on ankles."],
  [
    "Credit the registrar",
    "stand",
    "She spells your name right in the thanks.",
  ],
);
add(
  "gift",
  "bench",
  "The gardeners want a bench in the shade. Your architect wants a clean line to the fountain.",
  ["Order a bench", "cost", "By lunch you can’t get a seat."],
  ["Keep the view", "hurt", "Glynis eats her sandwiches in the car."],
);
add(
  "gift",
  "keys",
  "The night nurse says the expensive new unit has never opened. You have the only key. It’s ceremonial.",
  [
    "Sit through the inquiry",
    "care",
    "You learn the name of every locksmith within twenty miles.",
  ],
  ["Withdraw the plaque", "clean", "Four screw holes mark your contribution."],
);
add(
  "leak",
  "clock",
  "The clock above the packing line gains eight minutes at lunch and loses them at five.",
  [
    "Time every shift",
    "grow",
    "Three hundred people get a cheque for eight minutes a day.",
  ],
  [
    "Settle for a new clock",
    "shrink",
    "It runs beautifully. Last year is gone.",
  ],
);
add(
  "leak",
  "hand",
  "Your source writes a very distinctive seven. So does the anonymous letter on tomorrow’s front page.",
  [
    "Stop the presses",
    "stand",
    "The editor learns several new words from Glynis.",
  ],
  ["Let it run", "sell", "Payroll clears a desk before the afternoon edition."],
);
add(
  "leak",
  "offer",
  "They offer you a job investigating yourself. It comes with a swivel chair.",
  ["Take the chair", "sell", "Your first report praises your own persistence."],
  [
    "Give evidence standing up",
    "care",
    "The hearing goes on so long they lend you the chair.",
  ],
);
add(
  "leak",
  "box",
  "A box marked OVERTIME contains a dead printer and one payslip stuck to its foot.",
  [
    "Pay for a second opinion",
    "cost",
    "The examiner finds the rest in the paper tray.",
  ],
  ["Return the box", "shrink", "You get a receipt for one printer."],
);
add(
  "leak",
  "name",
  "A cleaner asks to be named. Her union wants her kept out of it. She’s bought a blouse for court.",
  [
    "Take her to court",
    "grow",
    "She reads her statement without looking down once.",
  ],
  [
    "Follow the union",
    "hurt",
    "She sends Glynis the blouse with the tags still on.",
  ],
);
add(
  "leak",
  "zero",
  "You put an extra zero on the total. It’s the only figure anyone remembers.",
  ["Correct it in public", "clean", "The company frames your apology."],
  [
    "Wait for the audit",
    "sell",
    "They find it. The headline has the right number of noughts.",
  ],
);
add(
  "leak",
  "cheque",
  "Back pay arrives for a worker who died in June. His widow can’t cash it.",
  ["Chase the signatures", "care", "She buys a stone with his nickname on it."],
  ["Advance her the money", "cost", "She sends you a photograph of the stone."],
);
add(
  "march",
  "loo",
  "The depot locks its toilets. The café across the road will give you a key if you buy something. Each.",
  ["Open a tab", "cost", "For a month the protest runs on boiled sweets."],
  ["Pack up at dusk", "shrink", "The night shift never see you."],
);
add(
  "march",
  "rain",
  "Your petition runs in the rain. A councillor disputes the existence of a Mr Blue Smudge.",
  [
    "Collect it all again",
    "grow",
    "You meet the man. He signs in pencil this time.",
  ],
  ["Count the smudges", "sell", "One thumbprint counts as a household."],
);
add(
  "march",
  "route",
  "The bus is back on the table if it skips the estate. The estate supplied the table.",
  ["Take the short route", "sell", "A deputation arrives for the furniture."],
  ["Hold out", "stand", "The drivers lend you chairs."],
);
add(
  "march",
  "hear",
  "Your loudest supporter lives over the depot. He’s just had twins.",
  ["March in socks", "care", "Both babies sleep through your best speech."],
  ["Move the rally", "shrink", "The only witness at the new site is a horse."],
);
add(
  "march",
  "tent",
  "A firm offers heated tents if the marchers dress as batteries.",
  ["Take delivery", "sell", "You spend winter as the positive end."],
  ["Buy blankets", "cost", "You wake up under three different tartans."],
);
add(
  "march",
  "shift",
  "The drivers walk out over split shifts. You’ve spent a year asking for more of them.",
  [
    "Join their line",
    "stand",
    "One shows you his payslip. He gets nothing between buses.",
  ],
  [
    "Run a volunteer minibus",
    "grow",
    "You discover what the gap between shifts was for. Sleep.",
  ],
);
add(
  "march",
  "chalk",
  "The depot puts up a sign banning signs. A small crowd gathers to read it.",
  [
    "Call a public meeting",
    "grow",
    "The manager comes out to explain. Somebody seconds him.",
  ],
  ["Take Sunday off", "hurt", "Glynis spends the day arguing with a sign."],
);
add(
  "room",
  "keysafe",
  "A guest gets a flat. She won’t take the keys till she knows who’ll get her side of the bed.",
  [
    "Introduce the next guest",
    "care",
    "They walk round the flat together checking sockets.",
  ],
  ["Keep a bed free", "shrink", "She takes the keys on Thursday."],
);
add(
  "room",
  "linen",
  "Your guest has ironed your underwear. You discover this at a particularly difficult moment in a row.",
  [
    "Agree on chores",
    "stand",
    "You both sign the list. Underwear has a line through it.",
  ],
  ["Pay for a laundry", "cost", "Your pants come back folded into triangles."],
);
add(
  "room",
  "flood",
  "You offer a family a dry night after a flood. By midnight your ceiling has come down too.",
  [
    "Book two rooms",
    "cost",
    "You share a hotel breakfast in borrowed slippers.",
  ],
  [
    "Go to the hall",
    "care",
    "You queue for blankets behind the people you came to rescue.",
  ],
);
add(
  "room",
  "bird",
  "The new guest has a budgie that says the address she’s just left.",
  [
    "Stay up teaching it songs",
    "care",
    "By dawn it can whistle the first two notes.",
  ],
  [
    "Find a foster home",
    "shrink",
    "It leaves by taxi with a tea towel over the cage.",
  ],
);
add(
  "room",
  "door",
  "A guest wants a lock on the inside. Another wants to know how you’ll get in if something happens.",
  ["Pay a joiner", "cost", "The first night nobody tries the handle."],
  ["Keep one room empty", "shrink", "You sleep beside a folded camp bed."],
);
add(
  "room",
  "letter",
  "A letter arrives for a former guest. It’s an offer of a flat. The deadline was Tuesday.",
  [
    "Spend the day appealing",
    "grow",
    "The clerk changes Tuesday to next Tuesday.",
  ],
  [
    "Leave it to Glynis",
    "hurt",
    "She misses her train by the length of a signature.",
  ],
);
add(
  "room",
  "tour",
  "A donor wants to see someone asleep in the bed before he pays for another.",
  [
    "Let him in",
    "sell",
    "Your guest opens one eye. By morning the bed is empty.",
  ],
  ["Show him your own pillow", "stand", "He takes his cheque book home."],
);
add(
  "secret",
  "meter",
  "A family think the electricity meter is faulty. They’ve called an engineer to undo your good deed.",
  ["Pay the callout too", "cost", "The engineer checks his own balance twice."],
  [
    "Stop the payments",
    "shrink",
    "The family congratulate him on a quick repair.",
  ],
);
add(
  "secret",
  "boots",
  "You leave boots outside a door. Next morning there’s a note. ‘Lovely. Two left feet.’",
  [
    "Find the other pair",
    "grow",
    "Two doors down there’s a very similar note.",
  ],
  ["Send a voucher", "cost", "The shop window fills up with single boots."],
);
add(
  "secret",
  "credit",
  "A man takes credit for your gifts. He gets a seat on the council.",
  [
    "Keep him as cover",
    "sell",
    "His election leaflet lists every penny you spent.",
  ],
  [
    "Send unsigned receipts",
    "clean",
    "He resigns to spend more time with his accountant.",
  ],
);
add(
  "secret",
  "return",
  "An envelope comes back through the post office. Inside is twice the money and a list of addresses.",
  [
    "Do the whole street",
    "grow",
    "For a week the rent collector has nothing to do.",
  ],
  ["Pass on the list", "stand", "Glynis recognises her old front door."],
);
add(
  "secret",
  "coin",
  "A school opens the anonymous bursary tin. One coin is worth more than the school roof.",
  [
    "Arrange a valuation",
    "cost",
    "The first thing they mend is the leak over the tin.",
  ],
  [
    "Leave it to the governors",
    "shrink",
    "They put the coin in a display case under a bucket.",
  ],
);
add(
  "secret",
  "stamp",
  "A stamp collector is tracing the postmarks. He’s narrowed you down to a bus route.",
  [
    "Suspend deliveries",
    "shrink",
    "He moves on to a much older mystery involving a duck.",
  ],
  [
    "Send parcels by hand",
    "care",
    "Glynis walks eleven miles. The trail ends at a postbox.",
  ],
);
add(
  "secret",
  "wrong",
  "You’ve paid a landlord’s gas bill instead of his tenant’s. He sends a thank you to the gas board.",
  [
    "Pay the tenant’s too",
    "cost",
    "She turns the heating on in the hall for the first time.",
  ],
  [
    "Contest the payment",
    "grow",
    "The refund reaches her on the first cold morning.",
  ],
);
add(
  "people",
  "cling",
  "Digby is still here. You got him through one bad night. Now he brings his slippers to meetings.",
  [
    "Give him a job",
    "grow",
    "He appoints himself keeper of the biscuits. Stocks improve.",
  ],
  [
    "Set visiting hours",
    "shrink",
    "He waits outside until the minute hand moves.",
  ],
);
add(
  "people",
  "copy",
  "Digby has started signing letters on your behalf. His spelling is better.",
  [
    "Give him the post",
    "sell",
    "He promises three things by Friday. You learn about them on Thursday.",
  ],
  [
    "Read every letter together",
    "care",
    "One is a request for company. It’s in his hand.",
  ],
);
add(
  "people",
  "miss",
  "Clemency has kept the message you left promising to ring back. She plays it to a full hall.",
  [
    "Let her finish",
    "clean",
    "There’s a long silence on the recording. You can hear yourself eating.",
  ],
  [
    "Pay for another meeting",
    "cost",
    "She books a smaller room and fills it again.",
  ],
);
add(
  "people",
  "appeal",
  "Clemency wants your help with a complaint. It’s about you.",
  ["Sit beside her", "care", "She asks for a different chair. You fetch one."],
  ["Hire an advocate", "cost", "The first letter asks you to stay away."],
);
add(
  "people",
  "enemy",
  "Bertolt wants the waiting list published. His sister has been on it longer than any of your friends.",
  [
    "Let him check the dates",
    "clean",
    "His sister goes up six places. He finds two people ahead of her.",
  ],
  ["Give her the next place", "sell", "He turns it down. She doesn’t."],
);
add(
  "people",
  "vote",
  "Bertolt stands against you. His entire speech is a list of streets you never visit.",
  [
    "Walk them with him",
    "grow",
    "You wear a hole in your sock before you reach the third.",
  ],
  [
    "Give him a district",
    "stand",
    "Within a month his district has opening hours.",
  ],
);
add(
  "people",
  "faith",
  "Glynis has guaranteed a bill with her own savings. ‘You’d have done it for me.’",
  [
    "Buy back the guarantee",
    "cost",
    "You keep meaning to tell her you had to think about it.",
  ],
  ["Let it stand", "sell", "She puts off getting her teeth seen to."],
);
add(
  "people",
  "hero",
  "Glynis has written a training manual. Step one is to ring you. There is no step two.",
  [
    "Train a deputy",
    "stand",
    "The first time the phone stays quiet you check the line.",
  ],
  ["Take every call", "grow", "You start answering the kettle."],
);
add(
  "people",
  "strings",
  "A donor offers three years of rent if you turn away anyone who smells of drink.",
  [
    "Take the lease",
    "sell",
    "The first person refused is a barmaid straight off shift.",
  ],
  [
    "Stay where you are",
    "shrink",
    "You put felt under the short leg of the desk.",
  ],
);
add(
  "people",
  "rescue",
  "You promise a family a lift out of a flooded street. Your van stalls. They get out to push.",
  [
    "Pay for a cab",
    "cost",
    "The driver takes the long way home to avoid the water.",
  ],
  [
    "Wait with them",
    "care",
    "At dawn a farmer comes for all of you. You sit in the back.",
  ],
);
add(
  "people",
  "audit",
  "A reporter asks why a meeting for six cost enough to feed sixty. Glynis remembers four.",
  [
    "Open the books",
    "clean",
    "Two dinners were yours. You’d forgotten going back.",
  ],
  ["Call it outreach", "sell", "The phrase turns up on a menu."],
);
add(
  "people",
  "badge",
  "A volunteer asks to be paid for the hours she spends explaining why nobody gets paid.",
  ["Pay her", "cost", "She clocks off halfway through an explanation."],
  ["Cut the induction", "shrink", "New starters learn by watching the door."],
);
add(
  "people",
  "rank",
  "Bertolt wants a vote for everyone who’s asked for help. You’d be badly outnumbered.",
  [
    "Issue ballot papers",
    "stand",
    "Your first defeat is over the time of the next meeting.",
  ],
  [
    "Keep the casting vote",
    "sell",
    "You carry your own motion by sitting very still.",
  ],
);
add(
  "people",
  "rota",
  "Glynis has put you down for a holiday in ink. She’s even filled in the weather.",
  ["Go", "shrink", "It rains on the correct days."],
  [
    "Cross it out",
    "hurt",
    "She takes the week herself. You have no idea where the spare key lives.",
  ],
);
later(
  "saint",
  "The pigeons have left one bit of your statue clean. People rub your toe for luck.",
  [
    "Pay to clean the rest",
    "pay",
    "You find a second inscription under the birds.",
  ],
  ["Try the toe", "joy", "You get the last seat on the bus."],
);
later(
  "exposed",
  "A lecturer asks you to sit in on a class about your accounts. Nobody recognises you.",
  ["Put up your hand", "joy", "You get question four wrong."],
  ["Buy the textbook", "pay", "Your sums are on the page about receipts."],
);
later(
  "burnt",
  "An old volunteer sends you a shoelace in a birthday card. ‘Did you ever get the other one done up?’",
  ["Send a photograph", "joy", "Both bows. Double knots."],
  [
    "Take them out to lunch",
    "pay",
    "You stay till closing without once checking the time.",
  ],
);
later(
  "prison",
  "A prison museum has your visiting slip labelled ‘unknown inmate’.",
  ["Correct the label", "joy", "The curator asks you to spell it twice."],
  ["Pay for a visitors’ bench", "pay", "It faces out through the gate."],
);
later(
  "handed",
  "Glynis’s successor invites you to the annual dinner. Your ticket says ‘guest of a guest’.",
  ["Sit at the back", "joy", "The speeches are much shorter now."],
  ["Buy a round", "pay", "Somebody asks how you know Glynis."],
);
later(
  "forgotten",
  "A local history group wants to know who started it. They’ve got the year right.",
  [
    "Leave the space blank",
    "joy",
    "They print a very good picture of the street instead.",
  ],
  [
    "Fund the next edition",
    "pay",
    "The receipt comes addressed to a friend of the archive.",
  ],
);
later(
  "boss",
  "Staff have won a day off on the anniversary of the first strike against you.",
  ["Send a cake", "pay", "They cut it into equal pieces."],
  ["Take the day off too", "joy", "You find the park full of familiar faces."],
);
