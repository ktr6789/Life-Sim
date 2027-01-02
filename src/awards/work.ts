import { careers } from "../careers";
import { isBranch } from "../service/state";
import { solved, tram } from "../eye/state";
import {
  common,
  has,
  jobsHeld,
  rare,
  secret,
  times,
  top,
  type AwardGroup,
} from "./shared";

export const work: AwardGroup = {
  id: "work",
  name: "Nine to five",
  art: "briefcase",
  awards: [
    common(
      "thirty",
      "Your own mug",
      "Spend thirty years in ordinary jobs.",
      "coffee",
      (s) => (s.working?.served ?? 0) >= 30,
    ),
    common(
      "between",
      "Between things",
      "Be out of work for three years altogether.",
      "couch",
      (s) => (s.working?.idle ?? 0) >= 3,
    ),
    rare(
      "ladder",
      "Top of the ladder",
      "Reach the highest rank in an ordinary career.",
      "arrow-fat-up",
      (s) => jobsHeld(s).some((j) => j.rank >= careers[j.track].length - 1),
    ),
    rare(
      "great",
      "The backs of things",
      "Finish the great work of your career and keep the credit.",
      "hammer",
      (s) => has(s.working?.deeds, "great:won", "great:shared"),
    ),
    rare(
      "mutiny",
      "Gone by nine o’clock",
      "Lead a mutiny at work and win.",
      "megaphone",
      (s) => has(s.working?.deeds, "mutiny:won"),
    ),
    rare(
      "walkout",
      "The bit about the biscuits",
      "Walk out of a job in front of everybody.",
      "microphone-stage",
      (s) => has(s.working?.deeds, "walkout:full"),
    ),
    secret(
      top(
        "nothing",
        "Employee of the decade",
        "Do nothing at work for ten years and never be caught.",
        "bed",
        (s) => has(s.working?.deeds, "nothing:won", "nothing:told"),
      ),
    ),
    rare(
      "medals",
      "Medals in a sock",
      "Earn three medals in uniform.",
      "shield-star",
      (s) => (s.service?.medals ?? 0) >= 3,
    ),
    rare(
      "pension",
      "Twenty years in boots",
      "Leave a uniformed service with a full pension.",
      "boot",
      (s) => s.service?.past.some((p) => p.how === "pension"),
    ),
    top(
      "command",
      "Everybody stands up",
      "Reach the very top of a uniformed service.",
      "star",
      (s) =>
        (isBranch(s.track) && s.rank >= 5) ||
        s.service?.past.some((p) => p.rank >= 5),
    ),
    secret(
      top(
        "fallen",
        "The last call",
        "Give your life in the line of duty.",
        "flower",
        (s) => s.service?.how === "died",
      ),
    ),
  ],
};
export const callings: AwardGroup = {
  id: "callings",
  name: "Callings",
  art: "stethoscope",
  awards: [
    common(
      "recognised",
      "You taught me that",
      "Teach a pupil, then meet them again years later.",
      "chalkboard-teacher",
      (s) => s.teach?.history.some((e) => e.again !== undefined),
    ),
    common(
      "head",
      "The big desk",
      "Become a head teacher.",
      "books",
      (s) => s.teach?.head !== undefined,
    ),
    top(
      "star",
      "A star on the door",
      "Win a star for your cooking.",
      "chef-hat",
      (s) => s.chef?.star || s.chef?.exits.includes("star"),
    ),
    rare(
      "goodhands",
      "Good hands",
      "Get ten diagnoses right as a doctor.",
      "stethoscope",
      (s) =>
        (s.medic?.cases.filter((c) => c.result === "right").length ?? 0) >= 10,
    ),
    top(
      "restored",
      "Back on the register",
      "Be struck off as a doctor, then win your name back.",
      "heartbeat",
      (s) => s.medic?.restored !== undefined,
    ),
    top(
      "northmedal",
      "Too big for the mantelpiece",
      "Win the North Medal for your research.",
      "microscope",
      (s) => s.lab?.end === "prize",
    ),
    rare(
      "everywhere",
      "On the bus and on the driver",
      "Design something nobody asked for until everybody wanted it.",
      "scissors",
      (s) => s.fashion?.deeds.some((d) => d.key === "set"),
    ),
    top(
      "ownname",
      "Allowed to sign for it",
      "Sell your own name, then buy it back.",
      "pen-nib",
      (s) => s.fashion?.sold?.back !== undefined,
    ),
    secret(
      rare(
        "genuine",
        "A genuine fake",
        "End up making forgeries of your own coats.",
        "mask-happy",
        (s) => s.fashion?.exits.some((e) => e.how === "fakes"),
      ),
    ),
    common(
      "correction",
      "We regret the error",
      "Print a correction to your own story.",
      "newspaper",
      (s) => s.press?.corrected,
    ),
    rare(
      "nib",
      "The Brass Nib",
      "Win the Brass Nib for your reporting.",
      "pen-nib",
      (s) => s.press?.seen.includes("award"),
    ),
    top(
      "source",
      "Not a name",
      "Go to prison to protect a source.",
      "lock-key",
      (s) => s.press?.source === "safe",
    ),
    rare(
      "casebook",
      "Above the locksmith’s",
      "Name the right person in five cases.",
      "magnifying-glass",
      (s) => s.eye && solved(s.eye) >= 5,
    ),
    top(
      "lasttram",
      "The last tram",
      "Solve the cold case of the last tram.",
      "train",
      (s) => s.eye && tram(s.eye),
    ),
    rare(
      "lamp",
      "Before the timer",
      "Keep the lighthouse until it no longer needs you.",
      "lightbulb",
      (s) => s.odd?.exits.includes("timer"),
    ),
    secret(
      top(
        "coop",
        "Argumentative shares",
        "Turn your workplace over to everybody who works in it.",
        "handshake",
        (s) => times(s.nights?.deeds, "coop"),
      ),
    ),
    rare(
      "desk",
      "Good evening",
      "Read the evening news on television.",
      "megaphone",
      (s) => s.tv?.jobs.includes("anchor"),
    ),
    top(
      "fixer",
      "Everybody home",
      "Get your fixer out of a war.",
      "globe-hemisphere-east",
      (s) => Object.values(s.tv?.fixers ?? {}).some((f) => f.fate === "here"),
    ),
    top(
      "cellar",
      "Proof of life",
      "Come home after being held captive.",
      "lock-key",
      (s) => (s.tv?.held ?? 0) > 0 && !s.tv?.trip,
    ),
  ],
};
