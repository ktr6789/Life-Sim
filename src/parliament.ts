import type { Life, Choice } from "./life";
import { city } from "./relationships/shared";
import { retirementAge } from "./retirementWork";

const reforms = {
  tuition: "a $600 cut to annual university fees",
  pension: "a $1,200 annual pension supplement",
};
type Reform = keyof typeof reforms;
export type Parliament = {
  age: number;
  place: string;
  share: number;
  party: boolean;
  vote?: Reform | "abstain";
  resigned?: boolean;
};
const back = { "civic:back": "Back to life" };
export const nation = (place: string) =>
  place === "Wellington" ? "New Zealand" : "Australia";
function law(s: Life, reform: Reform) {
  return "law:" + nation(city(s)) + ":" + reform;
}
export function enacted(s: Life, reform: Reform) {
  return s.memories.includes(law(s, reform));
}
function outstanding(s: Life) {
  return (Object.keys(reforms) as Reform[]).filter((r) => !enacted(s, r));
}
export function validParliament(s: Life) {
  const p = s.parliament;
  return (
    p === undefined ||
    (!!p &&
      Number.isInteger(p.age) &&
      p.age >= 22 &&
      p.age <= s.age &&
      ["Sydney", "Newcastle", "Wellington"].includes(p.place) &&
      Number.isInteger(p.share) &&
      p.share >= 0 &&
      p.share <= 100 &&
      typeof p.party === "boolean" &&
      (p.resigned === undefined || typeof p.resigned === "boolean") &&
      (p.vote === undefined ||
        (p.share > 50 &&
          (p.vote === "abstain" || Object.hasOwn(reforms, p.vote)))))
  );
}
export function seated(s: Life) {
  const p = s.parliament;
  return (
    !!p &&
    p.share > 50 &&
    !p.resigned &&
    s.age < p.age + 3 &&
    city(s) === p.place
  );
}
export function pendingVote(s: Life) {
  return seated(s) && !s.parliament?.vote;
}
export function nationalWait(s: Life) {
  return s.parliament ? Math.max(0, s.parliament.age + 3 - s.age) : 0;
}
function completed(s: Life) {
  const c = s.civic;
  return (
    s.memories.includes("served:" + nation(city(s))) ||
    (c &&
      c.share > 50 &&
      !c.resigned &&
      c.project &&
      c.age + 4 <= s.age &&
      nation(c.place) === nation(city(s)))
  );
}
export function nationalOption(s: Life) {
  return (
    (!s.civic || s.age >= s.civic.age + 4) &&
    !s.politics?.role &&
    completed(s) &&
    !nationalWait(s) &&
    outstanding(s).length &&
    (city(s) !== "Wellington" || s.memories.includes("city:citizen"))
  );
}
export function nationalStatus(s: Life) {
  const p = s.parliament;
  if (nationalWait(s) && p)
    return (
      (seated(s) ? "You represent " + p.place + " in parliament. " : "") +
      "Next election at " +
      (p.age + 3) +
      ". "
    );
  if (nationalOption(s))
    return "Your council record qualifies you for parliament. ";
  if (s.civic?.project && !s.civic.resigned && s.age < s.civic.age + 4)
    return "Finish the council term to stand for parliament. ";
  return "";
}
export function nationalPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const choices = outstanding(s);
  if (pendingVote(s)) {
    const party = s.parliament!.party;
    for (const r of party ? choices.slice(0, 1) : choices)
      options["civic:" + r] = "Pass " + reforms[r];
    return {
      title: "A deciding vote",
      text:
        "In " +
        nation(city(s)) +
        " the chamber is split. " +
        (party
          ? "The Common Ground Party has chosen its bill. "
          : "As an independent you can choose which bill to back. ") +
        "You can pass one reform. It stays in effect here after your term.",
      options: {
        ...options,
        "civic:abstain": "Abstain and let the bill fail",
        ...back,
      },
    };
  }
  if (nationalOption(s)) {
    if (s.energy >= 40)
      options["civic:independent"] = "Stand independently · 40 energy";
    if (s.energy >= 20 && s.cash >= 1000)
      options["civic:party"] = "Join Common Ground · $1,000 and 20 energy";
  }
  return {
    title: "Run for parliament",
    campaign: "national",
    text:
      "Stand for a three-year term representing " +
      city(s) +
      ". Local recognition helps. Common Ground gives you a stronger campaign if you support " +
      reforms[choices[0]] +
      ". Independents can choose the bill. You need over half the vote. Moving ends your seat.",
    options: { ...options, ...back },
  };
}
export function nationalAction(s: Life, id: string, recognition: number) {
  const log = (text: string) => s.log.push({ age: s.age, text });
  if (id === "civic:national") {
    s.choice = nationalPlan(s);
    return true;
  }
  if (!Object.hasOwn(nationalPlan(s).options, id)) return false;
  if (id === "civic:party" || id === "civic:independent") {
    const party = id === "civic:party";
    s.energy -= party ? 20 : 40;
    if (party) s.cash -= 1000;
    const share =
      35 + ((s.seed * 11 + s.age * 7) % 17) + recognition + (party ? 6 : 0);
    s.parliament = { age: s.age, place: city(s), share, party };
    const text =
      "You took " +
      share +
      "% of the vote in " +
      city(s) +
      (share > 50
        ? " and won a seat in parliament. Return to Public life for a deciding vote."
        : " and missed out on a seat. You can campaign again in three years.");
    log(text);
    s.choice = { title: "Parliamentary election", text, options: back };
    return true;
  }
  if (!pendingVote(s)) return false;
  const vote = id.slice(6) as Reform | "abstain";
  s.parliament!.vote = vote;
  if (vote === "abstain") log("You abstained. The bill fell one vote short.");
  else {
    s.memories.push(law(s, vote));
    log("Your vote secured " + reforms[vote] + " in " + nation(city(s)) + ".");
  }
  return true;
}
export function parliamentYear(s: Life) {
  const c = s.civic;
  if (
    c?.project &&
    !c.resigned &&
    c.share > 50 &&
    s.age === c.age + 4 &&
    !s.memories.includes("served:" + nation(c.place))
  )
    s.memories.push("served:" + nation(c.place));
  const p = s.parliament;
  if (p && p.share > 50 && !p.resigned && s.age === p.age + 3)
    s.log.push({
      age: s.age,
      text: "Your term in parliament ended. You can stand again in Public life.",
    });
  if (s.age > retirementAge && enacted(s, "pension")) {
    s.cash += 1200;
    s.log.push({
      age: s.age,
      text: "You received the annual $1,200 pension supplement.",
    });
  }
}
export function nationalStory(s: Life) {
  const lines: string[] = [];
  for (const country of ["Australia", "New Zealand"])
    for (const r of Object.keys(reforms) as Reform[])
      if (s.memories.includes("law:" + country + ":" + r))
        lines.push(
          "In parliament you secured " + reforms[r] + " in " + country + ".",
        );
  const p = s.parliament;
  if (p)
    lines.push(
      "Your last parliamentary campaign in " +
        p.place +
        " received " +
        p.share +
        "% as " +
        (p.party ? "a Common Ground candidate." : "an independent."),
    );
  return lines;
}
