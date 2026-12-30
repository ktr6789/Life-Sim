import { housingOutlook, type Life } from "./life";
import { careStories } from "./relationships/parentCare";
import { weddingMemories } from "./relationships/friendWedding";
import { reunionMemories } from "./relationships/reunion";
import { moneyMemory } from "./relationships/sharedMoney";
import { offerMemory } from "./relationships/partnerOffer";
import { postcards } from "./travel";
import { datingStart, isEx, partnerTime } from "./relationships/romance";
import { coParent } from "./relationships/connections";
import type { Contact } from "./relationships/shared";

export function promiseReminder(s: Life) {
  if (!s.dating || !s.memories.includes("peer:promise") || s.age >= s.end)
    return null;
  return partnerTime(s)
    ? `You made time for ${s.people.peer.name} this year.`
    : `Before your next birthday, talk to ${s.people.peer.name}, go on a date or share an activity in People. Otherwise your relationship will end.`;
}

export function contactUpdate(s: Life, id: Contact) {
  if (s.age >= s.end) return null;
  if (id === "mum" || id === "dad") {
    if (
      s.memories.includes(id + ":record") &&
      (s.age < 40 || s.choice?.options[id + ":finish"])
    )
      return "Edit the recordings by age 40 for the family reunion.";
    return null;
  }
  if (id === "friend") {
    const reminders = [];
    const housing = housingOutlook(s);
    if (housing) reminders.push(housing);
    if (s.memories.includes("betrayed") && !s.memories.includes("apologised"))
      reminders.push("You shared a private story. You haven't apologised yet.");
    return reminders.join(" ") || null;
  }
  if (s.dating) return promiseReminder(s);
  if (isEx(s)) return "You can still spend time together as friends.";
  if (s.memories.includes("peer:friendsOnly"))
    return "You've agreed to stay friends.";
  if (s.memories.includes("peer:wait"))
    return `${s.people.peer.name} asked to take things slowly. Let them ask you out if they're ready.`;
  return null;
}

const friendStories: Record<string, string> = {
  "promise:shop:kept": "You helped open the print shop.",
  "promise:shop:changed":
    "You arranged delivery for the print shop instead of lifting the presses.",
  "promise:shop:missed": "You missed the opening of the print shop.",
  "promise:shop:paid": "Your friend recommended you for paid work next door.",
  "mail:lead": "You rehearsed an interview after your workplace closed.",
  "mail:library": "You opened a lending library by the ferry stop.",
  "dinner:guest": "Your friends hosted a retirement dinner for you.",
  "dinner:first": "You brought two friends together for dinner.",
  lendRent: "You lent your friend the rent for a temporary room.",
  takeRepayment: "Your friend repaid the rental loan as you packed to move.",
  giftRent: "You turned the loan into a gift towards a deposit.",
  "friend:housewarming":
    "You shared tea in the new kitchen with the old kettle.",
  ...postcards,
  "race:pair": "You crossed the community 5K finish line together.",
  "friend:release": "You released your first game together.",
  "friend:visualCue": "You made the crossing bell visible to players.",
  "friend:playtestCue": "A player helped you test the striped gate.",
  "friend:passCue": "You kept a player's sketch of the crossing.",
  "friend:roster": "You put a washing-up roster on the fridge.",
  "friend:supper": "You took turns cooking and washing up.",
  "friend:leaveDishes": "You left your flatmate with a sink full of dishes.",
  "friend:washUp": "You apologised and cleaned the kitchen.",
  "friend:geocache": "You left a bottle cap medal in a harbour cache.",
  "friend:stairs": "You both claimed victory at the library steps.",
  "friend:market": "A tape measure settled the mandarin rematch.",
  "friend:parkrun": "You passed a water bottle as a relay baton.",
  "friend:toasties": "You finally got to eat the fair toasties hot.",
  "friend:breakfast": "You talked about the spare key over breakfast.",
  "friend:rentalSearch": "You helped find a short-term rental.",
  "friend:unpack": "Your list of rentals bookmarked a detective novel.",
  "friend:arcade": "You built a second level for your magpie game.",
  "friend:interview": "You ran a mock interview together.",
  "friend:rehearseReview":
    "Your friend returned the favour before a promotion review.",
  "playground:trail": "You solved a treasure hunt and won a bottle cap medal.",
  "playground:sprint": "You raced around the playground until you lost count.",
  "playground:snack": "You split a mandarin and tried to peel it in one piece.",
  team: "You ran the school stall together.",
  hideClues: "You got a turn to hide the clues in high school.",
  raceAgain: "You had a rematch by the library steps.",
  peelContest: "You lost the mandarin challenge by half a centimetre.",
  fairFood: "You sold out of toasties at the Year 12 fair.",
  keptSecret: "You kept the notebook private.",
  betrayed: "You shared a story without permission.",
  apologised: "You apologised for sharing the story.",
  "friend:rehearse": "You timed a rehearsal before the library reading.",
  "friend:attend": "You kept your phone away in the front row.",
  "friend:pass": "You wished your friend luck before the library reading.",
  "friend:bookIntro":
    "You introduced your friend at the launch of Last Bus to Bronte.",
  "friend:bookSeat": "You heard your friend read from Last Bus to Bronte.",
  "friend:bookPass":
    "Your friend saved you a signed copy of Last Bus to Bronte.",
  "friend:listen": "You listened to three versions of the same ending.",
  "friend:critique": "You offered editing tips after being asked to listen.",
  "friend:retract": "You apologised for giving unwanted editing advice.",
};

const peerStories: Record<string, string> = {
  "peer:home": "You shared a studio.",
  "vows:engaged": "You got engaged on the walk home.",
  "vows:hall": "You got married in the community hall.",
  "vows:quiet": "You exchanged vows beside the water.",
  "mail:rest": "You got a quiet afternoon while your co-parent took over.",
  "dinner:quiz":
    "Your dinner tradition was a quiz with a ban on sea creatures.",
  "dinner:photos":
    "Your dinner tradition was a photo and a story from each guest.",
  "dinner:toasties":
    "Your dinner tradition was inventing new toastie fillings.",
  "peer:trivia": "Your first trivia team came second.",
  "peer:coast": "You looked for whales on the walk to Bronte.",
  "peer:triviaWin": "You won trivia by one point with a question about squid.",
  "peer:calf": "You spotted a whale calf beside its mother.",
  "peer:hostTrivia": "You hosted a quiz night at the community hall.",
  "peer:whaleCount": "You led a whale count on the headland.",
  "peer:hostTrivia:return": "You tried the baker’s blind tasting at trivia.",
  "peer:whaleCount:return":
    "You recognised the returning whale by its crooked fin.",
  "date:pottery": "You made a matching mug and saucer.",
  "date:picnic": "You watched the ferries over a picnic.",
  "date:stars": "You saw Saturn together at the observatory.",
  "peer:ritual": "You set aside Sunday mornings for breakfast together.",
  "peer:end": "Your relationship ended.",
};

export function sharedMemories(s: Life, id: Contact) {
  if (id === "mum" || id === "dad") {
    const stories = careStories(s, id);
    if (s.memories.includes(id + ":matched"))
      stories.push("Your first $200 in savings was matched.");
    if (s.memories.includes(id + ":boats"))
      stories.push("You raced paper boats down the gutter.");
    if (s.memories.includes(id + ":presentation"))
      stories.push(
        "You rehearsed a school presentation for the kitchen chairs.",
      );
    if (s.memories.includes(id + ":presentation:career"))
      stories.push("You brought the chairs back for career practice.");
    if (s.memories.includes(id + ":cook"))
      stories.push("Only three of your first dumplings stayed shut.");
    if (s.memories.includes(id + ":route"))
      stories.push("You explained your shortcut past the bakery.");
    if (s.memories.includes(id + ":plan"))
      stories.push("You chose the ticket machine as your meeting spot.");
    if (s.memories.includes(id + ":record"))
      stories.push("You recorded family stories from a shoebox of photos.");
    if (s.memories.includes(id + ":finish"))
      stories.push("You played the edited recordings at the reunion.");
    if (s.memories.includes(id + ":recipe"))
      stories.push("You found the lemon slice card in the family recipe tin.");
    if (s.memories.includes(id + ":bake:lunch"))
      stories.push("You swapped half a tray of lemon slice after lunch.");
    if (s.memories.includes(id + ":rematch"))
      stories.push(
        "Your paper boat rematch ended with both boats stuck together.",
      );
    return stories;
  }
  const stories = id === "friend" ? friendStories : peerStories;
  const start = id === "peer" ? datingStart(s) : null;
  const lines = s.memories.flatMap((key) => {
    if (key === "mail:rest" && coParent(s) !== s.people.peer) return [];
    if (
      id === "peer" &&
      key === "peer:end" &&
      s.memories.includes("peer:divorce")
    )
      return ["You divorced."];
    if (start !== null && key === "peer:since:" + start)
      return [`You started dating at age ${start}.`];
    if (id === "peer" && /^anniversary:\d+$/.test(key)) {
      const years = Number(key.split(":")[1]);
      return [
        years === 1
          ? "You recreated your first dinner for your first anniversary."
          : `You celebrated ${years} years together over dinner at home.`,
      ];
    }
    const offer = id === "peer" && (offerMemory(key) ?? moneyMemory(key));
    if (offer) return [offer];
    return Object.hasOwn(stories, key) ? [stories[key]] : [];
  });
  if (id === "friend" && s.helped)
    lines.push("You offered a spare room and handed over a key.");
  if (id === "friend") lines.push(...weddingMemories(s), ...reunionMemories(s));
  return lines;
}
