import type { Life } from "../life";
import { graduate } from "../student/state";
import type { Root } from "./state";

const labs = ["marine", "academic", "nursing"];
const tools = ["trade", "boats"];
const served = (s: Life) =>
  !!s.service?.past.some((p) => p.to - p.from >= 2 && p.rank > 0) ||
  (s.service !== undefined &&
    s.service.left === undefined &&
    s.track === s.service.branch &&
    s.rank > 0);
// Best first. Everything here is something the life really did.
export function studied(s: Life): Root[] {
  const jobs = [...(s.pastJobs ?? []), { track: s.track, rank: s.rank }];
  const worked = (list: string[]) =>
    jobs.some((j) => list.includes(j.track) && j.rank >= 1);
  const list: Root[] = [];
  if (served(s)) list.push("service");
  if (worked(labs) || (s.quest?.past?.length ?? 0) > 0) list.push("science");
  if (worked(tools)) list.push("trade");
  if (graduate(s) || worked(["tech"])) list.push("study");
  if ((s.sea?.trips ?? 0) >= 4) list.push("sea");
  return list.length ? list : ["nerve"];
}
