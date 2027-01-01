import type { Life } from "./life";
import { canPlanFamily } from "./relationships/parenting";
import { moneyActions } from "./relationships/sharedMoney";
import { commitmentOptions } from "./relationships/commitment";
import { known, type Contact } from "./relationships/shared";
import { friendOptions, interactFriend } from "./relationships/friendship";
import { flirtAction, flirtOptions } from "./relationships/flirting";
import { giftOption } from "./persona/tastes";
import { parentTask } from "./relationships/parentCare";
import { parentOptions, interactParent } from "./relationships/parents";
import { peerOptions, interactPeer } from "./relationships/peer";
import { romanceOptions, interactRomance } from "./relationships/romance";

export function socialOptions(s: Life, id: Contact): Record<string, string> {
  if (!known(s, id) || s.choice || s.age >= s.end) return {};
  let options: Record<string, string>;
  if (id === "peer")
    options = {
      ...(s.energy >= 20 ? peerOptions(s) : {}),
      ...romanceOptions(s),
      ...commitmentOptions(s),
      ...moneyActions(s),
      ...(canPlanFamily(s) ? { family: "Talk about starting a family" } : {}),
    };
  else if (s.energy < 20) options = {};
  else options = id === "friend" ? friendOptions(s) : parentOptions(s, id);
  if (id === "mum" || id === "dad") {
    const task = parentTask(s, id);
    if (task) options[id + ":arrange"] = task;
  }
  Object.assign(options, flirtOptions(s, id), giftOption(s, id));
  for (const key of s.used) delete options[key];
  return options;
}

export function interact(s: Life, command: string): boolean {
  if (command === "visit" || command.startsWith("friend:"))
    return interactFriend(s, command);
  if (command === "date" || command.startsWith("peer:"))
    return interactPeer(s, command) || interactRomance(s, command);
  if (command.startsWith("flirt:")) return flirtAction(s, command);
  if (command.startsWith("mum:") || command.startsWith("dad:"))
    return interactParent(s, command);
  return false;
}
