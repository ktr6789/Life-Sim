import type { Life } from "../life";
import { away } from "../crime/state";
import { clamp } from "../relationships/shared";
import { lately, vary } from "../wording";
import { grade, grow } from "./plan";
import {
  cast,
  cheer,
  depart,
  did,
  first,
  fund,
  gather,
  kids,
  note,
  shift,
  takes,
  takings,
  yearsOn,
  type Road,
} from "./state";

// Quiet years. Each road says something about itself every few of them.
const lines: Record<Road, (s: Life) => string[]> = {
  flock: (s) => [
    "The boiler in the bellhouse failed in the coldest week. Everybody kept their coats on and stood closer together, and nobody’s complained about it since.",
    `${first(cast(s).zeal)} and the treasurer haven’t spoken since the business with the urn. They pass notes through you.`,
    "A family of five came once, sat at the front, sang beautifully and never came back. They’re still talked about.",
    "It was the harvest supper. There were eleven quiches.",
    "The bell needed a new rope. There’s a fund.",
  ],
  cloister: () => [
    "Somebody dropped a spoon in February. It’s what you’ll remember this year by.",
    "It snowed, and stopped, and there were beans.",
    "A novice lasted nine days. He shouted “Thank you” from the road.",
    "You mended the same wall. It’s a good wall, for a wall that falls down.",
    "You went the whole of October without wanting anything. You noticed it in November, and that was that.",
  ],
  stage: () => [
    "You lost your voice in Wagga and did the whole night in a whisper. They’ve asked if it could be the whisper again.",
    "A woman has named her twins after you. Both of them.",
    "You found an old poster of yourself lining a rabbit hutch. The rabbit was in excellent health.",
    "You did a hundred and twelve nights. In your sleep you ask people where it hurts.",
  ],
  group: () => [
    "The beans did well. It was put down to attitude.",
    "Somebody left in the night. Their chair was gone by breakfast, and everybody had moved up one.",
    "You sang for the whole of a Tuesday.",
    "There was a visitor with a clipboard. Everybody was very happy at them until they went.",
  ],
  own: (s) => [
    `Somebody’s written a song about ${s.belief?.creed?.name ?? "it"}. It’s got a key change. You’ve got to stand there during it.`,
    "You heard two strangers on a train disagreeing about what you’d meant. You got off a stop early.",
    "A man came from Finland. He’d walked some of it. He said that you were shorter in person, and seemed glad.",
    "Three of them have started dressing like you. One of them does it better.",
  ],
  against: () => [
    "You were given a mug that says WELL, ACTUALLY. You use it for screws.",
    "You had a card from a bellhouse, wishing you well. You’ve looked at it for the trick.",
    "You were asked to do the reading at a wedding. You did it, and gave no trouble, and one or two people looked disappointed.",
  ],
  quiet: () => [
    "You touched the wall on the way out all year. Nobody’s noticed.",
    "You said thank you to an empty room and then looked behind you.",
    "There was a very good sky in May. You mentioned it to somebody. It didn’t come out right.",
  ],
};

// Runs once each birthday.
export function beliefYear(s: Life) {
  const b = s.belief;
  if (!b || s.age >= s.end) return;
  shift(s, { heat: -2 });
  if (!b.road) return;
  const { friend, peer } = s.people;
  if (away(s)) {
    // It goes on without you, and gets you slightly wrong.
    gather(s, Math.min(-1, -b.crowd * 0.15));
    if (b.crowd < 3 && (b.road === "own" || b.road === "stage"))
      depart(
        s,
        "ruined",
        "The last of them wrote to say that they’d stopped meeting. They’d like to know what to do with the chairs.",
      );
    return;
  }
  switch (b.road) {
    case "flock":
      if (b.rank < 2 && s.cash >= 1000) s.cash -= 400;
      if (b.standing > 45) shift(s, { standing: -2 });
      if (s.mood < 60) cheer(s, 2);
      break;
    case "cloister":
      shift(s, { faith: 1, standing: b.standing < 60 ? 2 : 0 });
      friend.trust = clamp(friend.trust - 1);
      kids(s, -2);
      if (s.mood < 68) cheer(s, 4);
      break;
    case "stage":
    case "own": {
      const { take, creed } = b;
      const come = takings(s);
      const mine = b.full
        ? Math.min(takes[take].cap, come * takes[take].share)
        : 0;
      fund(s, (come - mine) * 12 * (b.road === "own" ? 0.35 : 0.25));
      grow(s, b.road === "own" && b.standing >= 50 ? 0.02 : -0.05);
      shift(s, {
        heat:
          (b.fraud ? 4 : 0) +
          (take === "lots" ? 4 : take === "fair" ? 1 : -1) +
          (creed?.rule === "silence" ? 2 : creed?.rule === "lunch" ? -1 : 0) +
          (creed?.ask === "all" ? 4 : creed?.ask === "tenth" ? 2 : 0) +
          (b.crowd >= 2500 ? 1 : 0) +
          (did(s, "compound") ? 1 : 0),
        standing: b.standing > 60 ? -1 : 0,
      });
      grade(s);
      if (b.crowd < 3 && yearsOn(s) >= 3)
        depart(
          s,
          "ruined",
          b.road === "own"
            ? "You put out the chairs on Thursday, and then you put them away. You’d made far too much soup."
            : "Nobody came. You did half of it anyway, for the caretaker, who’d got a bad neck and still has.",
        );
      break;
    }
    case "group":
      shift(s, { faith: b.rank < 4 ? 2 : -2, heat: b.rank === 4 ? 4 : 0 });
      if (b.rank === 0) {
        if (s.cash >= 1000) s.cash -= 600;
        break;
      }
      friend.trust = clamp(friend.trust - 3);
      if (s.dating && !did(s, "both in")) peer.trust = clamp(peer.trust - 4);
      kids(s, -2, 3);
      if (s.mood < 70) cheer(s, 3);
      break;
    case "against":
      if (b.standing > 30) shift(s, { standing: -2 });
      break;
    case "quiet":
      if (s.mood < 72) cheer(s, 2);
  }
  const spell = b.road === "quiet" ? 6 : 4;
  if (yearsOn(s) % spell === spell - 1) {
    const own = lines[b.road](s);
    const line = vary(s, own);
    if (!lately(s, line, 12)) note(s, line);
  }
}
