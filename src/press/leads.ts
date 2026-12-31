import { roll } from "../storyMix";
import type { Life } from "../life";

// Both witnesses have a stake. The original, available next year, settles it.
function tip(
  title: string,
  subject: string,
  claim: string,
  denial: string,
  yes: string,
  no: string,
  fallout: string,
) {
  return { title, subject, claim, denial, yes, no, fallout };
}
export const leads = [
  tip(
    "The dry pool",
    "Kit Vale",
    "Kit charged the city for swimming lessons after the pool shut. “I was in there laying tiles.”",
    "“We took them to the baths on a bus. Come on, I’ll show you the route.”",
    "Each attendance sheet carries the same squashed fly. The baths never took a booking.",
    "The baths have thirty wet permission slips. You hold one up to the light. Kit signed for the towels.",
    "The city freezes Kit’s contract. Outside the gate somebody has dumped a paddling pool.",
  ),
  tip(
    "Berth nine",
    "Len Pike",
    "Len let a tanker sail with a split hull. “I could see daylight through it.”",
    "“Sister ship. Same colour. Different number on the stern.”",
    "The survey film runs from the crack to the stern in one shot. Number 81, the ship Len cleared.",
    "The crack is in 18. Len cleared 81. In the mirror of the wheelhouse they look identical.",
    "Len’s crew lose a season while the fleet is inspected.",
  ),
  tip(
    "An extra vote",
    "Ada Rill",
    "Ada voted twice for a pay rise. “I counted both hands.”",
    "“The second vote was to break a tie. Look up standing order six.”",
    "The uncut recording shows a clear majority before Ada votes again. Six only applies to ties.",
    "Nine green lights, nine red. Order six requires the chair to break a tie. Ada does.",
    "Ada withdraws from the ballot. All the other candidates vote to keep the money.",
  ),
  tip(
    "The collection",
    "Pip Moss",
    "Pip took the chapel roof fund to the races. “I saw the envelope.”",
    "“I was collecting from the bookies too. One of them is very devout in the wet.”",
    "The betting slips debit the roof account. The horse came fourth.",
    "The ledger shows a donation from the track and a matching deposit on the roofer’s invoice.",
    "Pip hands back the key. The choir sings under a sheet of plastic.",
  ),
  tip(
    "A name in pencil",
    "Val Reed",
    "Val sold the safe address of a witness. “Two days later a car turned up.”",
    "“That house was empty by then. The money was for the furniture.”",
    "A bank transfer marked LOCATION matches a message from Val with the new address.",
    "The witness moved in March. A signed April auction docket lists six chairs and a car outside.",
    "Val loses clearance. Somebody paints a target on the garage.",
  ),
  tip(
    "A really big cheque",
    "Bo Finch",
    "Bo paid for the hospital wing with money from the staff pension fund.",
    "“That trust has my name on it. My own savings. Ask the trustees.”",
    "The account numbers match the deductions on eleven payslips.",
    "The pension accounts are untouched. Probate records trace the gift to an aunt who made buttons.",
    "The plaque comes off in one piece. There’s a rectangular patch of clean brick.",
  ),
  tip(
    "Just the one face",
    "Joey Bell",
    "Joey hired an actor to pose as a rescued tenant for the relief appeal.",
    "“They act, yes. They also lived there. You can be two things.”",
    "The casting sheet offers a day rate to play a tenant. Joey’s note says to bring a damp dog.",
    "The tenancy tribunal has a lease, a flood claim and an order returning the actor’s bond.",
    "The appeal folds. Three families are still living in vans.",
  ),
  tip(
    "The night tray",
    "Ren March",
    "Ren billed the care home for dinners delivered to empty beds.",
    "“People went home. We sent the trays round to their houses.”",
    "The kitchen order book says zero portions on every billed night. Ren signed both books.",
    "Doorbell recordings show Ren delivering dinner to each address. At one door they stay for tea.",
    "Ren closes the kitchen. Supper now comes up the highway in a truck.",
  ),
  tip(
    "Second bell",
    "Sal Vine",
    "Sal kept a second register to hide expulsions before exam week.",
    "“It’s the roll for the breakfast club. We got a grant for toast.”",
    "A memo in Sal’s hand says to transfer likely failures off the main roll until results day.",
    "Both rolls include every pupil who failed. The extra one has a column for allergies.",
    "Sal is moved to a room with a photocopier and no children.",
  ),
  tip(
    "The little white car",
    "Lou Cray",
    "Lou used a council car for a private driving school.",
    "“Those are council apprentices. We teach them to drive between jobs.”",
    "Lou’s receipts list the council plate and charge twelve private pupils by the hour.",
    "All twelve learners are on the payroll. Their training orders specify the white car.",
    "They auction the car. Lou walks home carrying the spare pedal.",
  ),
  tip(
    "Rain on demand",
    "Max Dune",
    "Max rigged a gauge so the orchard would qualify for drought relief.",
    "“The pipe beside it drains the shed. The clouds are free to go where they like.”",
    "A site camera catches Max fitting a lid before each storm and removing it at dawn.",
    "An independent station across the fence recorded exactly the same rainfall all year.",
    "The orchard goes up for sale. Somebody sends you a box of rotten pears.",
  ),
  tip(
    "The echo ward",
    "Kim Lark",
    "Kim used a recording of a busy ward when inspectors rang an empty clinic.",
    "“Those voices carry down the stairwell. The place is built like a flute.”",
    "The same sneeze, apology and dropped spoon recur at exactly 46 seconds. Kim ordered the loop.",
    "The inspector’s body camera follows the noise downstairs to a full ward. The call is still connected.",
    "Kim resigns. Patients start taking two buses to the next clinic.",
  ),
  tip(
    "A very short tunnel",
    "Mel Pool",
    "Mel charged for a mile of track inside a half-mile tunnel.",
    "“You do want the trains to come back, don’t you?”",
    "A survey trolley runs the only line. Half a mile, with a siding outside the contract.",
    "Two separate half-mile lines. The surveyor sends a photo from the middle, looking both ways.",
    "The depot shuts out Mel. Commuters blame you for the replacement bus.",
  ),
  tip(
    "Spare keys",
    "Gray Snow",
    "Gray let holiday flats to tourists while claiming a grant for emergency beds.",
    "“Those are the guests’ own suitcases. What would you pack if your house burnt down?”",
    "The booking ledger pairs grant dates with tourist payments to Gray for the same rooms.",
    "The fire brigade’s placement list accounts for every occupied room on every grant date.",
    "Gray surrenders the keys. The waiting list grows by a page.",
  ),
  tip(
    "The clean sample",
    "Ray Fell",
    "Ray swapped river water for tap water before the mill inspection.",
    "“I rinsed the bucket. The sample went straight into a sealed bottle.”",
    "A continuous film shows the numbered bottle filling at the sink. Ray seals it there.",
    "The seal number matches the diver’s underwater film from riverbed to lab bag.",
    "The mill stops for a month. On payday a crowd brings you the empty envelopes.",
  ),
  tip(
    "The waiting room",
    "Vic Lane",
    "Vic took cash to move people up the housing list.",
    "“That was bus fare. I took a whole street to see the new estate.”",
    "Each payment matches a manual change of rank under Vic’s login. One receipt reads FIRST.",
    "The transit office has a group ticket for the exact sum. The numbered queue never changes.",
    "Vic’s desk goes in the skip. People camp outside the office to keep their place.",
  ),
];
export const substantiated = (s: Life, id: number) =>
  roll(s.seed, "newsroom:truth:" + id) < 0.5;
export function connection(s: Life, id: number) {
  return (
    [
      "",
      s.sea && "Your time at sea gets you the survey for free.",
      s.civic || s.parliament
        ? "You know how much can happen after the microphones go off."
        : "",
      s.belief && "You know the sound of loose change in a collection tin.",
      s.spy && "You know which desk keeps the unmarked files.",
      s.rich &&
        "You recognise the kind of dinner where they pass a cheque across the soup.",
      s.con && "You know what a good disguise costs.",
    ][id] || ""
  );
}
