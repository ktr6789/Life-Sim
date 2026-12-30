import { away } from "./crime/state";
import type { Life } from "./life";
import { city, money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";

export type Hearing = {
  assessed: boolean;
  appointment?: number;
  support?: "captions" | "aids";
  writtenAt?: string;
};
const rental = 25;
export function validHearing(s: Life) {
  const h = s.wellness?.hearing;
  if (h === undefined) return true;
  if (!h || s.age < 50 || typeof h.assessed !== "boolean") return false;
  if (!h.assessed)
    return (
      h.support === undefined &&
      h.writtenAt === undefined &&
      (h.appointment === undefined ||
        (Number.isInteger(h.appointment) &&
          h.appointment > s.age &&
          h.appointment <= s.age + 2))
    );
  return (
    h.appointment === undefined &&
    (h.support === undefined ||
      h.support === "captions" ||
      h.support === "aids") &&
    (h.writtenAt === undefined || typeof h.writtenAt === "string")
  );
}
export const hearingCost = (s: Life) =>
  s.wellness?.hearing?.support === "aids" ? rental : 0;
function needsNotes(s: Life, h: Hearing) {
  return s.age < retirementAge && s.pay > 0 && h.writtenAt !== s.track;
}
function effort(s: Life, h: Hearing) {
  return (h.support ? 0 : 10) + (needsNotes(s, h) ? 10 : 0);
}
export function hearingPending(s: Life) {
  const h = s.wellness?.hearing;
  return !!h && !h.appointment && effort(s, h) > 0;
}
export function hearingSummary(s: Life) {
  const h = s.wellness?.hearing;
  if (!h) return "";
  const cost = effort(s, h);
  return (
    (h.appointment
      ? "Your free hearing assessment is booked for age " + h.appointment + "."
      : h.assessed
        ? "Your assessment confirmed hearing loss."
        : "Following conversations in busy rooms takes extra effort.") +
    (h.support === "captions"
      ? " You use live captions and choose quieter tables."
      : h.support === "aids"
        ? " You rent hearing aids."
        : "") +
    (h.writtenAt === s.track && s.age < retirementAge && s.pay > 0
      ? " Your team sends written briefings."
      : "") +
    (cost
      ? " Without additional support, conversations take " +
        cost +
        " energy each birthday."
      : "")
  );
}
function date(s: Life) {
  return s.age + (city(s) === "Newcastle" ? 2 : 1);
}
export function hearingOptions(s: Life, fee: number) {
  const h = s.wellness?.hearing;
  const choices: Record<string, string> = {};
  if (!h) return choices;
  if (!h.assessed) {
    if (!h.appointment)
      choices["well:hearingWait"] = "Free hearing assessment at age " + date(s);
    if (s.cash >= fee)
      choices["well:hearingNow"] = "Hearing assessment today · " + money(fee);
  } else {
    if (h.support !== "captions")
      choices["well:captions"] =
        h.support === "aids"
          ? "Return hearing aids and use live captions · free"
          : "Use live captions and quieter tables · free";
    if (h.support !== "aids" && s.cash >= rental)
      choices["well:aids"] = "Rent hearing aids · " + money(rental) + "/mo";
    if (needsNotes(s, h))
      choices["well:notes"] = "Arrange written briefings at work · free";
  }
  return choices;
}
export function hearingAction(s: Life, id: string, fee: number) {
  const h = s.wellness?.hearing;
  if (!h) return false;
  switch (id) {
    case "well:hearingWait":
      h.appointment = date(s);
      break;
    case "well:hearingNow":
      s.cash -= fee;
      h.assessed = true;
      delete h.appointment;
      break;
    case "well:captions":
      h.support = "captions";
      break;
    case "well:aids":
      h.support = "aids";
      break;
    case "well:notes":
      h.writtenAt = s.track;
      break;
    default:
      return false;
  }
  return true;
}
export function hearingYear(s: Life) {
  if (
    !s.wellness?.hearing &&
    s.seed % 4 === 3 &&
    s.age === 50 + (s.seed % 11)
  ) {
    const w = (s.wellness ??= { stage: "well", routine: "none" });
    w.hearing = { assessed: false };
    s.log.push({
      age: s.age,
      text:
        "At dinner you caught the punchline but missed the rest of the story." +
        (away(s)
          ? ""
          : " Open Health and routines to arrange a hearing assessment."),
    });
  }
  const h = s.wellness?.hearing;
  if (!h) return;
  if (h.appointment === s.age) {
    h.assessed = true;
    delete h.appointment;
    s.log.push({
      age: s.age,
      text: "Your hearing assessment confirmed hearing loss. Explore communication support in Health and routines.",
    });
  }
  s.energy = Math.max(0, s.energy - effort(s, h));
}
export function hearingStory(s: Life) {
  const h = s.wellness?.hearing;
  if (!h?.assessed) return "";
  return (
    "You navigated hearing loss." +
    (h.support === "captions"
      ? " You used live captions."
      : h.support === "aids"
        ? " You used hearing aids."
        : "") +
    (h.writtenAt ? " You arranged written briefings at work." : "")
  );
}
