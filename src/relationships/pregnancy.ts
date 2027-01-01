import type { Life } from "../life";
import { away } from "../crime/state";
import { roll, yearRoll } from "../storyMix";
import { childInfo, nameChild } from "./parenting";
import { coParent } from "./connections";
import { endRelationship } from "./romance";
import { carries, genderOf } from "../persona/gender";
import { clamp } from "./shared";

type Source = "fling" | "affair" | "partner" | "wronged";
function room(s: Life) {
  const first = childInfo(s);
  return (
    s.age >= 19 &&
    s.age < 46 &&
    s.age + 1 < s.end &&
    !away(s) &&
    !s.memories.some((k) => k.startsWith("adopt:since:")) &&
    (!first || (first.age >= 2 && !childInfo(s, "second")))
  );
}
// Whose body it would be. “Either” when this life hasn’t said.
function bearer(s: Life, source: Source) {
  const peer = s.people.peer.name;
  if (source === "wronged")
    return s.gender && genderOf(s, peer) === "m" ? "nobody" : "them";
  if (source === "fling" && s.into && s.into === s.gender) return "nobody";
  return (
    carries(
      s,
      source === "partner"
        ? peer
        : source === "affair"
          ? s.lovers?.affair?.name
          : undefined,
    ) ?? "either"
  );
}
function chance(s: Life, source: Source) {
  if (
    !room(s) ||
    s.used.includes("baby:check") ||
    bearer(s, source) === "nobody"
  )
    return 0;
  return roll(s.seed, "family:surprise:" + source) < 0.65
    ? source === "partner"
      ? 10
      : 18
    : 0;
}
export function warning(s: Life, source: Source) {
  const odds = chance(s, source);
  return odds ? ` · ${odds}% chance of pregnancy` : "";
}
export function surprise(s: Life, source: Source, who?: string) {
  const odds = chance(s, source);
  if (!odds) return;
  s.used.push("baby:check");
  if (yearRoll(s, "baby:" + source) * 100 >= odds) return;
  const peer = s.people.peer;
  const outside = source === "fling" || source === "affair";
  const name =
    source === "fling"
      ? (who ?? "the person from the bar")
      : source === "affair"
        ? s.lovers!.affair!.name
        : peer.name;
  const whose = bearer(s, source);
  const carrying =
    whose === "you" ||
    (whose === "either" && roll(s.seed, "carrying:" + source) < 0.5);
  const doubt =
    source === "wronged" ||
    (s.dating && outside && carrying) ||
    (!outside && !!s.lovers?.affair);
  const first = childInfo(s);
  const betrayal = outside && s.dating && !s.lovers?.open;
  if (betrayal) {
    peer.trust = clamp(peer.trust - 25);
    s.lovers!.risk = 0;
  }
  const willing =
    s.dating &&
    peer.trust >= 35 &&
    (!first || (!first.solo && coParent(s) === peer)) &&
    yearRoll(s, "family:stay") < (betrayal ? 0.25 : 0.8);
  const options: Record<string, string> = {};
  if (willing)
    options["baby:share"] = `Raise the baby with ${peer.name} · $350/mo`;
  options["baby:solo"] =
    "Keep and raise the baby alone · $550/mo" + (s.dating ? " · separate" : "");
  options["baby:end"] = carrying
    ? "End the pregnancy"
    : "Discuss ending the pregnancy · 60% they agree";
  options["baby:adopt"] = "Agree on an adoptive family";
  if (doubt)
    options["baby:test"] =
      "Ask for a paternity test · 50% the other person is the father";
  s.choice = {
    title: "Two lines",
    text: [
      carrying
        ? `You’re pregnant. You tell ${name}.`
        : `${source === "fling" && !who ? "The person from the bar" : name} is pregnant. They send you a photo of the test.`,
      doubt ? "The dates overlap. Neither of you knows who the father is." : "",
      s.dating
        ? `${peer.name} ${willing ? "clears a shelf for baby clothes." : "won’t raise this child. “I can’t promise you that.”"}`
        : "You agree you won’t be a couple.",
      "Care costs start next birthday.",
    ]
      .filter(Boolean)
      .join(" "),
    options,
  };
  if (!carrying) s.used.push("baby:other");
}
export function babyAction(
  s: Life,
  id: string,
  previous: NonNullable<Life["choice"]>,
) {
  if (!room(s) || !s.used.includes("baby:check")) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (
    id === "baby:test" ||
    (id === "baby:end" &&
      s.used.includes("baby:other") &&
      yearRoll(s, "baby:agree") >= 0.6)
  ) {
    const options = { ...previous.options };
    delete options[id];
    const text =
      id === "baby:test"
        ? yearRoll(s, "baby:father") < 0.5
          ? "The other person is the father. You read the result twice."
          : "The test rules out the other person."
        : "They want to continue the pregnancy. You put the phone down and make tea.";
    note(text);
    s.choice = { ...previous, text, options };
    return true;
  }
  if (id === "baby:end" || id === "baby:adopt") {
    note(
      id === "baby:end"
        ? "The pregnancy ended. You kept the afternoon free."
        : "You chose a family for the baby. They sent a photo of the room with the cot in it.",
    );
    return true;
  }
  const solo = id === "baby:solo";
  if (!solo && id !== "baby:share") return false;
  const who = childInfo(s) ? "second" : "child";
  if (solo && s.dating)
    endRelationship(
      s,
      `${s.people.peer.name} moved out. You took their number off the hospital form.`,
    );
  s.memories.push(who + ":arrival:" + (s.age + 1));
  nameChild(s, who);
  if (solo) s.memories.push(who + ":alone");
  else if (s.connections) s.connections.parent = s.connections.active;
  note(
    `You’re expecting ${childInfo(s, who)!.name} next year. ${solo ? "You learnt to fold the pram one-handed." : "You each bought the same tiny socks."}`,
  );
  return true;
}
