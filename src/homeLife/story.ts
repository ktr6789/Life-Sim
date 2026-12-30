import type { Life } from "../life";
import { married } from "../relationships/romance";
import { money } from "../relationships/shared";
import { posts } from "./plan";
import { atHome, committee, homeYears, rival, sidelines, sizes } from "./state";

export function homeStories(s: Life) {
  const h = s.homeLife;
  const years = homeYears(s);
  if (!h || !years) return [];
  const lines: string[] = [];
  const span = `${years} ${years === 1 ? "year" : "years"}`;
  if (years >= 10)
    lines.push(
      h.never
        ? `You never had a job and were never short of work. You ran a home for ${span}.`
        : `Your life’s work was a home. You ran it for ${span}` +
            (h.spells.length > 1 || (h.spells.length && h.since !== undefined)
              ? ", on and off."
              : "."),
    );
  else lines.push(`You spent ${span} at home, running the house.`);
  if (atHome(s))
    lines.push(
      h.house >= 75
        ? "The door was usually open and there was usually something in the oven."
        : h.house >= 30
          ? "The house was lived in, and it showed."
          : "The house won in the end.",
    );
  if (h.seen.includes("bench"))
    lines.push("The end of the street is named after you.");
  if (h.post)
    lines.push(
      h.post === 3
        ? `You ran ${committee(s)}. Nothing happened without you.`
        : `You were ${posts[h.post].toLowerCase()} of ${committee(s)}.`,
    );
  if (h.seen.includes("rival") && h.heat >= 50)
    lines.push(`You never forgave ${rival(s)}.`);
  if (h.side)
    lines.push(
      h.side.size === sizes.length
        ? `You turned ${sidelines[h.side.kind].name.toLowerCase()} into a shop with your name over the door.`
        : `You kept ${sidelines[h.side.kind].name.toLowerCase()} going from the kitchen table.`,
    );
  if (h.earned >= 10000)
    lines.push(`You made ${money(h.earned)} from work you did at home.`);
  if (h.seen.includes("empty"))
    lines.push(
      "You saw your children out of the door and learned to cook less.",
    );
  for (const key of h.seen)
    if (key.startsWith("widowed:")) {
      const name = key.slice("widowed:".length);
      lines.push(
        `You were with ${name} until they died.` +
          (s.people.peer.name === name && married(s)
            ? " You wore the ring."
            : ""),
      );
    }
  return lines;
}
