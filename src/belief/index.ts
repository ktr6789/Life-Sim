import type { Life } from "../life";
import { answer } from "./events";
import { beliefDo, beliefOpen, beliefTake, enter, found } from "./plan";
import { communal, vocation } from "./state";

export { beliefBirthday, calling, dropStale } from "./events";
export { beliefLabel, beliefPlan } from "./plan";
export {
  beliefIncome,
  communal,
  reconcileBelief,
  validBelief,
  vocation,
  type Belief,
} from "./state";
export { beliefStories } from "./story";
export { beliefYear } from "./year";

export function beliefAction(s: Life, id: string): boolean {
  if (id === "faith:back") return true;
  const [, verb, arg = "", ...rest] = id.split(":");
  if (verb === "ev") return answer(s, arg, rest.join(":"));
  if (!beliefOpen(s)) return false;
  switch (verb) {
    case "do":
      return beliefDo(s, [arg, ...rest].join(":"));
    case "own":
      return found(s, [arg, ...rest]);
    case "poor":
      return enter(s, arg);
    case "take":
      return beliefTake(s, arg);
  }
  return false;
}

// Offers that come with a day job. You’d have to stop first.
const jobs =
  "jobs retrain university assignment team weekend returnWork apply raise hours speciality apprentice menu festival classroom patient nightShow corner houseboat oldProgram deliver friend:interview".split(
    " ",
  );
// Things you can’t do from a shared house with no money and a locked gate.
const outside =
  "move property relocate neighbour business empire rentals athome politics publicLife service drift transport invest adopt introductions night heart terrace trail boxing acting band gossip rescue loft life:style football basketball".split(
    " ",
  );
// Nor can you drop in on people, or be asked out by them. They write.
const dropIns =
  /^(flirt:|friend:|visit$|date$|ask$|groupDinner$|holiday$|trip$|practice$|game$|fiveK$|weekend$|deliver$|sibling$|mail:(wedding|godparent|oldclass)$|afterdark$|(mum|dad):(time|advice)$|peer:(?!breakup$))/;
export function beliefOptions(s: Life, options: Record<string, string>) {
  if (vocation(s)) for (const id of jobs) delete options[id];
  if (communal(s)) {
    for (const id of outside) delete options[id];
    for (const id of Object.keys(options))
      if (dropIns.test(id)) delete options[id];
    if (s.belief!.road === "cloister")
      for (const id of Object.keys(options))
        if (
          /^(date|propose|wedding|switch:|gamble$|substances$|family$)/.test(id)
        )
          delete options[id];
  }
  return options;
}
export const beliefSummary = (s: Life) =>
  !vocation(s)
    ? null
    : communal(s)
      ? "You live in, and nobody here is paid. Open it in Things to do to see what’s next, or to leave."
      : "This is what you do now. Open it in Things to do to see what’s next, or to stop.";
