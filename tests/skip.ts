import { act, type Life } from "../src/life";
import { familyNotice } from "../src/relationships/parentCare";
// Skips to the next decision or milestone, continuing past parents' news.
export function skipPastFamilyNews(s: Life) {
  let next = act(s, "skipYears");
  while (!next.choice && next.age !== 65 && familyNotice(next))
    next = act(next, "skipYears");
  return next;
}
