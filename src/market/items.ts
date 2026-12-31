// What’s on offer each year. Every clue is true and any two can be true together, because a mixed
// year shows one from each side. What people say is only what people say.
export type Kind = "firm" | "crop" | "currency" | "craze" | "bond";
export type Item = {
  name: string;
  kind: Kind;
  // What it is. This never leans either way.
  pitch: string;
  // Facts that point up, and facts that point down.
  up: [string, string, string];
  down: [string, string, string];
  rose: string;
  fell: string;
};
const item = (
  name: string,
  kind: Kind,
  pitch: string,
  up: Item["up"],
  down: Item["down"],
  rose: string,
  fell: string,
): Item => ({ name, kind, pitch, up, down, rose, fell });

export const items = {
  cranes: item(
    "Halloway Cranes",
    "firm",
    "They make cranes. The brochure shows one of them lifting another one.",
    [
      "The finance director has bought shares with her own money, three times since March.",
      "You rang four of their suppliers. All four were paid early.",
      "The yard is hiring welders, and paying them to start before Christmas.",
    ],
    [
      "Profits doubled on paper. The cash in the bank didn’t move.",
      "The auditor resigned in June. The next one lasted nine days.",
      "Half of the new orders come from a company registered at the chairman’s house.",
    ],
    "Halloway Cranes won the harbour job, and the price went up with it.",
    "Halloway Cranes asked its lenders for more time. They gave it until Thursday.",
  ),
  biscuits: item(
    "Larkrise Biscuits",
    "firm",
    "A hundred and ten years of biscuits. There’s a new boss, who used to run an airline.",
    [
      "The supermarkets have given them the shelf at eye level.",
      "They own the factory, the land under it and the road outside.",
      "Flour has got cheaper all year. The price of the biscuits hasn’t.",
    ],
    [
      "The new boss has sold two thirds of his shares, and mentioned it on page 91.",
      "The packets weigh a tenth less than last year. You put one on the kitchen scales.",
      "They’ve borrowed the money to pay this year’s dividend.",
    ],
    "Larkrise sold more biscuits than ever, mostly the plain ones.",
    "Larkrise admitted that people had stopped buying the biscuits.",
  ),
  parcels: item(
    "Bobbin Parcels",
    "firm",
    "They deliver things. The vans are yellow and there are a lot of them.",
    [
      "The depot is busy at four in the morning. You went and counted the vans out.",
      "Two bigger firms have had their lawyers in the building this month.",
      "They’ve paid off the loan on the vans two years early.",
    ],
    [
      "A third of the drivers have left since spring. One of them drove you home.",
      "Parcels handed back unopened are counted as sales until the end of the year.",
      "They’ve sold the head office and rented it back, on a very short lease.",
    ],
    "Somebody bigger bought Bobbin, vans and all.",
    "Bobbin lost its largest customer, along with some of the customer’s parcels.",
  ),
  pills: item(
    "Yarrow Medical",
    "firm",
    "One pill, for knees. It’s been nearly ready for six years.",
    [
      "The scientist running the trial has put off her retirement to see it finished.",
      "A hospital group has already ordered enough for two years, and paid a deposit.",
      "The regulator has booked a date. It doesn’t book dates for things it’s about to refuse.",
    ],
    [
      "They’ve stopped publishing the number of people who dropped out of the trial.",
      "The company’s lawyer has sold every share he had, on one Tuesday.",
      "There’s money left for seven months. The next results are due in ten.",
    ],
    "The pill worked. Knees everywhere were informed.",
    "The pill did as well as the sugar one. The sugar one tasted better.",
  ),
  boots: item(
    "Pendle Walking Boots",
    "firm",
    "Good boots, sensibly priced. The website hasn’t changed since you were at school.",
    [
      "There’s a nine-week wait for the brown ones, and nobody’s cancelling.",
      "The family that started it has begun buying back shares from everybody else.",
      "Fewer than one pair in two hundred comes back. You found the returns bench. It had a cat on it.",
    ],
    [
      "The warehouse in the photographs is empty. You looked through the letterbox.",
      "They’ve changed how they count a sale, and explained it in a footnote.",
      "Their leather comes from one tannery, and the tannery has closed.",
    ],
    "Pendle had its best year since the war, whichever war they meant.",
    "Pendle closed eleven shops and called it a new direction.",
  ),
  ferries: item(
    "Skerry Ferries",
    "firm",
    "Nine ferries, four islands and a monopoly on the bacon roll.",
    [
      "The council has signed them up for another twelve years. It’s in the minutes.",
      "Every crossing in August sold out by May.",
      "They bought next year’s fuel in the cheap month.",
    ],
    [
      "Two of the nine boats haven’t left the dock since their last inspection.",
      "The insurance has gone up by half. The insurer isn’t saying why.",
      "Three captains have left, and one of them wrote to the newspaper.",
    ],
    "Skerry carried more people than live on all four islands put together.",
    "Skerry tied up half the fleet and stopped selling season tickets.",
  ),
  software: item(
    "Thimble Systems",
    "firm",
    "They make software for other people who make software. Nobody at the party could explain it.",
    [
      "Customers who joined five years ago are still there, and paying more.",
      "The two founders take the smallest salaries in the building.",
      "Three of their competitors have started using the product.",
    ],
    [
      "They’ve had three finance directors in fourteen months.",
      "Every customer in the advert is owned by the same man.",
      "They describe the money they lost as “time well spent”, in bold.",
    ],
    "Thimble doubled its customers. Still nobody could explain it.",
    "Thimble turned out to have eleven customers, and four of them were Thimble.",
  ),
  mine: item(
    "Umber Hill Mining",
    "firm",
    "There’s copper in the hill, or there isn’t. They’ve dug the hole.",
    [
      "They’ve ordered a railway siding. Nobody buys a siding for a rumour.",
      "The rock samples were tested by three laboratories. All three agree.",
      "The local people have been offered jobs in writing, with start dates.",
    ],
    [
      "The geologist has moved to a country that doesn’t send people back.",
      "The latest photograph of the mine is the same one as last year, with a different sky.",
      "The directors paid themselves more than they spent on digging.",
    ],
    "They found the copper. It was where the map said.",
    "The hill turned out to be mostly hill.",
  ),
  shops: item(
    "Pottinger’s Department Stores",
    "firm",
    "Thirty shops with a lift attendant in each one. You were lost in one as a child.",
    [
      "They own the buildings. The buildings are worth more than the whole company.",
      "The people who run the big fund that never sells have quietly started buying.",
      "The tills took more this spring than last. You asked a till.",
    ],
    [
      "Suppliers now want paying before they unload the lorry.",
      "They’ve stopped replacing the light bulbs above the third floor.",
      "The pension fund has asked for a meeting. Pension funds hate meetings.",
    ],
    "Somebody bought Pottinger’s for the buildings and kept the lift attendants.",
    "Pottinger’s shut twelve shops. The lift attendants went down with them.",
  ),
  water: item(
    "Tarn Valley Water",
    "firm",
    "They own a reservoir and everybody’s taps.",
    [
      "The regulator will let them put up bills next year. It’s in a table at the back.",
      "They fixed the leaks last winter, so there’s less to spend this one.",
      "Nobody has ever cancelled their water.",
    ],
    [
      "They’ve borrowed eleven times what they earn in a year.",
      "The river below the works has a sign up, and a man in waders taking samples.",
      "The owners took out more last year than the company made.",
    ],
    "Tarn Valley put the bills up. Everybody complained and nobody moved.",
    "Tarn Valley was fined for the river, and then for the other river.",
  ),
  wheat: item(
    "Winter wheat",
    "crop",
    "A field of it, or the price of one. You’ll never see any.",
    [
      "Two big growing regions had no rain in the month that matters.",
      "The mills have been buying early, and not saying so.",
      "The grain ships that usually sail in June are still in the harbour.",
    ],
    [
      "The silos are so full that farmers are storing it in a school gym.",
      "A government is about to sell its emergency stock before it goes off.",
      "Everybody planted it this year, because of last year’s price.",
    ],
    "Bread went up. So did your wheat.",
    "It was the biggest harvest in thirty years. Wheat was practically given away.",
  ),
  coffee: item(
    "Coffee",
    "crop",
    "Green beans, in sacks, on another continent. The chart looks like a heartbeat.",
    [
      "There was a frost in the hills that grow a third of it. You found the weather station’s own page.",
      "The biggest roaster has locked in two years of supply at today’s price.",
      "The port that ships it is on strike, and the strike fund is healthy.",
    ],
    [
      "The warehouse at the port is stacked to the roof. A forklift driver told you.",
      "Trees planted in the last boom start bearing this year.",
      "Cafés have been making the same bag last longer. You counted beans.",
    ],
    "The frost was real, and by spring a coffee cost what lunch used to.",
    "There was coffee everywhere. They were burning it to heat the sheds.",
  ),
  cocoa: item(
    "Cocoa",
    "crop",
    "It’s chocolate, before anybody’s been nice to it.",
    [
      "A disease is going through the trees. The growers’ union has posted photographs.",
      "The chocolate firms have hired somebody whose whole job is finding cocoa.",
      "Half the farms have replanted with rubber. Rubber doesn’t get you chocolate.",
    ],
    [
      "The big bars have changed their recipe to use less of it.",
      "Two years of beans are sitting in a warehouse by the canal, dry and paid for.",
      "The rains came exactly when they should have.",
    ],
    "The trees failed and cocoa went to a price that made the evening news.",
    "The chocolate firms had plenty in the cellar and let everybody else panic alone.",
  ),
  onions: item(
    "Onions",
    "crop",
    "Nobody respects onions. That’s part of the appeal.",
    [
      "A third of the crop rotted in the sheds. You could smell it from the bus.",
      "Two countries have stopped exporting them until after the election.",
      "The pickle factory is offering farmers cash on the day.",
    ],
    [
      "The store by the railway is full, and the doors won’t shut.",
      "A second harvest comes in eight weeks. It always does.",
      "Lorries of cheap ones have been crossing the border every night since May.",
    ],
    "Onions doubled. There was a queue, and in one town a scuffle.",
    "There were too many onions. Farmers left them at the roadside with an honesty box.",
  ),
  wool: item(
    "Wool",
    "crop",
    "It grows on sheep. Beyond that it gets complicated.",
    [
      "The mills are down to six weeks of stock. They like to have twenty.",
      "An army has changed its uniform, and there’s a lot of army.",
      "Farmers have been selling sheep for three years. There are fewer backs to shear.",
    ],
    [
      "Last year’s clip is still in the sheds with its labels on.",
      "Two of the largest mills have switched to something made from bottles.",
      "The biggest buyer has gone six months without placing an order.",
    ],
    "Wool had its best year since sheep.",
    "Nobody wanted wool. The sheep took it well.",
  ),
  sugar: item(
    "Sugar",
    "crop",
    "White, brown or on paper. You’d be buying the paper.",
    [
      "The biggest producer is turning its cane into fuel instead.",
      "A storm took the roof off the only refinery on that coast.",
      "Stocks are the lowest since records began, and the records are quite old.",
    ],
    [
      "A tax on fizzy drinks starts in April, in three countries at once.",
      "Beet farmers have had two perfect summers. The heaps are visible from the train.",
      "A subsidy that nobody mentions has been renewed for five years.",
    ],
    "Sugar ran short, and jam became a talking point.",
    "Sugar went down and stayed there. Dentists were neutral.",
  ),
  talder: item(
    "The talder",
    "currency",
    "The money of a small, tidy country with a large flag.",
    [
      "They’ve found gas, and the pipeline is finished. There’s a ribbon on it.",
      "The central bank has raised rates twice and says it’ll do it again.",
      "Tourists are paying in advance, two summers out.",
    ],
    [
      "The bank has been spending its reserves to hold the price. There’s about a year’s worth left.",
      "Rich people there have started buying flats here.",
      "The finance minister promised never to devalue, twice in one week.",
    ],
    "The talder climbed all year. The flag got bigger.",
    "They devalued the talder on a Sunday night, when everybody was having a bath.",
  ),
  vesk: item(
    "The vesk",
    "currency",
    "It has a poet on the front. The poet died in debt.",
    [
      "They’ve paid back an old loan nobody expected to see again.",
      "The new government has published its real accounts, including the embarrassing parts.",
      "Factories are moving there. You found the planning notices.",
    ],
    [
      "Prices in the shops there are changing between breakfast and supper.",
      "They’re printing a new note with more noughts on it.",
      "Civil servants were paid three weeks late.",
    ],
    "The vesk had a quiet, excellent year. So did the poet.",
    "The vesk lost its value and then its poet. The new note has a bridge on it.",
  ),
  orrin: item(
    "The orrin",
    "currency",
    "An old, heavy, respectable currency. The coins ruin your pockets.",
    [
      "They sell more to the world than they buy, and have done for nine years.",
      "Two other central banks have started keeping some in the cellar.",
      "Wages there are going up faster than prices.",
    ],
    [
      "The coalition is down to a majority of one, and he’s been seen at lunch with the others.",
      "Their biggest export is a car engine nobody will be allowed to buy.",
      "Interest rates have been cut four times, each time “for the last time”.",
    ],
    "The orrin rose, slowly and with great dignity.",
    "The orrin fell, slowly and with great dignity.",
  ),
  dosh: item(
    "Two currencies tied together",
    "currency",
    "Two neighbours have promised their money will always be worth the same. You’d be betting on the smaller one.",
    [
      "The big one has lent the small one everything it could need, in writing.",
      "The small one’s factories cost less to run every year.",
      "Both governments have an election to win, and both have run on the promise.",
    ],
    [
      "The small one has half the interest rate it needs and twice the prices.",
      "Lorry drivers at the border only take the big one’s money.",
      "Both central banks were seen at the same hotel, on a weekend, without spouses.",
    ],
    "The tie held, and everybody who’d bet against it paid for the privilege.",
    "The tie snapped before lunch. One neighbour isn’t speaking to the other.",
  ),
  tulips: item(
    "Glow lamps",
    "craze",
    "Lamps that change colour with your mood. People are buying them to sell to people who are buying them.",
    [
      "The factory can only make four hundred a week, and it isn’t growing.",
      "A museum has bought one, and put a rope round it.",
      "The shops sell out in an hour, and the people walking out are plugging them in.",
    ],
    [
      "Nobody you’ve met has taken theirs out of the box.",
      "A second factory opens in the spring and can make forty thousand a week.",
      "The man who started it has begun asking for payment in something else.",
    ],
    "Glow lamps went up again. Someone swapped one for a car.",
    "One morning there were only sellers. You can get a glow lamp now with a tank of petrol.",
  ),
  tokens: item(
    "Whelk tokens",
    "craze",
    "A coin that isn’t a coin. There’s a picture of a whelk, and a song.",
    [
      "A real supermarket has started taking them at the till.",
      "The number that can ever exist is fixed, and two professors have checked.",
      "Old holders aren’t selling. You can see every sale, and there aren’t many.",
    ],
    [
      "Six accounts own nine tenths of them.",
      "You can buy them in seconds. Getting money out takes “five to eight weeks”.",
      "The founder’s photograph belongs to a dentist, who’d like it back.",
    ],
    "The whelk went up like a kite. People quit jobs. There was a second song.",
    "The website said “back soon”. The song is still up.",
  ),
  llamas: item(
    "Breeding llamas",
    "craze",
    "Everybody’s buying llamas, because of what the next llama will be worth.",
    [
      "A clothing firm has signed for ten years of the wool.",
      "The export ban means nobody can bring in any more.",
      "A good female has one baby a year, and there’s a waiting list for each.",
    ],
    [
      "The only people who buy llamas are people who breed llamas.",
      "Feed costs more than the wool brings in. A breeder showed you his kitchen table.",
      "The magazine that prints the prices is owned by the man with the most llamas.",
    ],
    "A llama called Contessa was sold for the price of a house.",
    "The llama market fell over. There are a great many llamas, and they’re all disappointed.",
  ),
  trainers: item(
    "Numbered plimsolls",
    "craze",
    "Canvas shoes with a number on the heel. Wearing them halves the value.",
    [
      "The maker has smashed the moulds. There’s film of it, and it’s the right moulds.",
      "An auction house has opened a department for them.",
      "Pairs are selling abroad for twice what they fetch here.",
    ],
    [
      "The low numbers keep turning up. There are at least three pairs numbered seven.",
      "Teenagers have moved on to hats. You asked one, and it cost you some dignity.",
      "The biggest dealer has rented a second warehouse, because he can’t shift the first.",
    ],
    "Pair number nineteen went for more than a hospital scanner.",
    "They were shoes. Everybody remembered at about the same time.",
  ),
  town: item(
    "Barrowgate town bonds",
    "bond",
    "Lend a town some money for its drains. It pays you back, dully.",
    [
      "The town collects more in rates than it spends, and has a jar for the difference.",
      "The mayor’s own savings are in it. It’s on the register.",
      "The new drains are built and people are paying to use them.",
    ],
    [
      "They’ve put off counting the pension fund for the third year running.",
      "The factory that pays a quarter of the rates has given notice.",
      "They’re borrowing this year to pay the interest on last year.",
    ],
    "Barrowgate paid on time, as it has since 1884.",
    "Barrowgate asked if it could pay half now. The drains were very good drains.",
  ),
  rails: item(
    "Pontoon Railway debt",
    "bond",
    "A loan to a railway. The certificate has a lovely engraving of a viaduct.",
    [
      "The government has said in writing that it’ll pay if the railway can’t.",
      "Season tickets are sold out for next year.",
      "They’ve finished the tunnel, and it came in under budget. People have been fired for less.",
    ],
    [
      "The viaduct in the engraving has scaffolding on it.",
      "The railway has asked holders to accept “a slightly later” date.",
      "The freight customer has built its own road.",
    ],
    "The trains ran and the interest arrived. You felt nothing, pleasantly.",
    "The railway missed a payment. An announcement blamed leaves.",
  ),
  church: item(
    "Quince & Daughters loan notes",
    "bond",
    "A family firm that makes organ pipes would like to borrow from you at a sensible rate.",
    [
      "They’ve never missed a payment. You read all sixty-one years.",
      "There are only two firms left who do this, and eight hundred old organs.",
      "The daughters have put the workshop up as security.",
    ],
    [
      "The daughters have stopped speaking, and one has the keys.",
      "The two biggest cathedrals on the order list have cancelled.",
      "The rate they’re offering is twice what a bank would charge. A bank has said no.",
    ],
    "Quince & Daughters paid in full and sent you a small whistle.",
    "One daughter sold the workshop while the other was at lunch.",
  ),
  highland: item(
    "Drumlin government stock",
    "bond",
    "A loan to a whole country. It’s been going for nine hundred years, with gaps.",
    [
      "Inflation has halved, and the interest you’d get hasn’t.",
      "They’ve sold the royal train and used the money to pay down debt.",
      "Every pension fund there has to buy it. It’s the law.",
    ],
    [
      "The last sale only found buyers for two thirds of it.",
      "They’ve promised a tax cut, a bridge and a second bridge.",
      "Prices are rising faster than the stock pays.",
    ],
    "Drumlin paid. The bridge opened. You could see it on the news.",
    "Drumlin changed the terms, very politely, after nine hundred years.",
  ),
  timber: item(
    "Brindle Timber",
    "firm",
    "They plant trees, wait forty years and cut them down. It’s not a business for the nervous.",
    [
      "The trees planted in a good year are ready, and builders have run out of wood.",
      "They’ve turned down two offers, and explained why with arithmetic.",
      "A paper mill has agreed a price for everything that’s too thin for planks.",
    ],
    [
      "There’s a beetle. The forestry office has shut two of the woods.",
      "They count the trees as sold when they’re planted.",
      "The biggest wood is on the far side of a bridge that’s been closed.",
    ],
    "Brindle sold forty years of patience in one good spring.",
    "Brindle lost the big wood. It’s hard to look a beetle in the eye.",
  ),
  bikes: item(
    "Plover Bicycles",
    "firm",
    "Electric bicycles, with a basket. You’ve been overtaken by one.",
    [
      "The post office has ordered two thousand, after trying forty for a year.",
      "They make the batteries themselves, and everybody else is short of batteries.",
      "Repairs are down by half. The man in the bike shop is quite upset.",
    ],
    [
      "Three of the bikes have caught fire, and they’ve settled all three quietly.",
      "There’s a field behind the airport with about nine thousand of them in it.",
      "The money from the last share sale has gone on a velodrome.",
    ],
    "Plover sold out, and the post started arriving before you got up.",
    "Plover recalled every bicycle it had sold. They had to come back on a lorry.",
  ),
} satisfies Record<string, Item>;
export type ItemId = keyof typeof items;
export const ids = Object.keys(items) as ItemId[];

export const kindName: Record<Kind, string> = {
  firm: "a firm",
  crop: "a crop",
  currency: "a currency",
  craze: "a craze",
  bond: "a dull bond",
};
// Said loudly and meaning nothing.
export const talk: Record<Kind, string[]> = {
  firm: [
    "Your dentist has some. He told you while you couldn’t answer.",
    "The research note is forty pages long and comes with a pen.",
    "A man at the bus stop says it can only go one way. He won’t say which.",
  ],
  crop: [
    "A professional forecaster is 80% sure, and was last time.",
    "People on the radio keep saying “fundamentals”.",
    "Your barber has a cousin who’s been near a farm.",
  ],
  currency: [
    "Four experts agree, which has never helped anybody.",
    "A taxi driver has strong views and a photograph of his boat.",
    "The headline has a question mark in it.",
  ],
  craze: [
    "Everybody at work has made money. Nobody’s seen it.",
    "Your neighbour has cashed in a pension for it. She waves more than she used to.",
    "There’s a podcast. There are nineteen podcasts.",
  ],
  bond: [
    "Nobody has mentioned it at a party, ever.",
    "The salesman yawned while he described it, and apologised, and yawned.",
    "An uncle would approve.",
  ],
};
// Prices don’t have to do what the evidence says, and the evidence stays true when they don’t.
export const against = {
  up: [
    "Everything you’d read was true. It went up anyway.",
    "Nothing you’d found out was wrong. Somebody very large bought it regardless.",
    "The problems were all still there. The price just stopped caring.",
  ],
  down: [
    "Everything you’d read was true. It went down anyway.",
    "Nothing you’d found out was wrong. A big holder needed cash and sold the lot.",
    "It was a good story, and true, and nobody wanted it that year.",
  ],
};
