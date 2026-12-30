import { leftOut } from "../storyMix";
import type { Life, Choice } from "../life";
import { establishedCouple, partnerRole } from "./commitment";
import { clamp, currentHousing, money } from "./shared";

// Only the player's half leaves cash. A pending jar is worth exactly one share.
const share = 120;
const half = money(share);
const jar = "peer:money:jar";
const separate = "peer:money:separate";
const memories: Record<string, string> = {
  [jar]: `You each put ${half} in the ibis jar for two portraits next birthday.`,
  [separate]:
    "You kept your money separate and agreed to surprise each other for free next birthday.",
  "peer:money:prints": `The jar paid for two portraits of the same ibis, ${half} each. In yours it wears a bow tie. In theirs it’s eating one.`,
  "peer:money:cards":
    "You kept your money separate. For your free surprises you both drew tiny portraits of each other on the backs of your library cards.",
  "peer:money:split": `You each took back ${half} from the ibis jar.`,
  "peer:money:clear":
    "You’d kept your money separate. There was nothing to divide.",
  "peer:money:estate": `The ibis jar returned ${half} to your estate. Your partner kept their half.`,
  "peer:money:loss": `You kept your ${half}. The other half of the ibis jar went to your partner’s estate.`,
};
export function moneyMemory(key: string) {
  return Object.hasOwn(memories, key) ? memories[key] : null;
}
const isMoney = (key: string) => key.startsWith("peer:money:");
export function pendingMoney(s: Life) {
  return s.memories.find((k) => k === jar || k === separate);
}
export const reservedMoney = (s: Life) =>
  s.memories.includes(jar) ? share : 0;

export function validMoney(s: Life) {
  function valid(keys: string[], active: boolean) {
    const entries = keys.filter(isMoney);
    if (!entries.length) return true;
    const [key] = entries;
    if (entries.length !== 1 || !moneyMemory(key) || s.age < 20) return false;
    return (
      (key !== jar && key !== separate) ||
      (active && establishedCouple(s) && s.age < s.end)
    );
  }
  return (
    valid(s.memories, true) &&
    (s.connections?.others.every((r) => valid(r.memories, false)) ?? true)
  );
}
export function moneyActions(s: Life): Record<string, string> {
  if (leftOut(s, "coupleMoney")) return {};
  if (!s.dating) return {};
  if (pendingMoney(s)) return { moneyTalk: "Change your money plan" };
  if (
    s.memories.some(isMoney) ||
    !establishedCouple(s) ||
    (!partnerRole(s) && currentHousing(s) !== "together")
  )
    return {};
  return { moneyTalk: "Talk about money" };
}
export function moneyTalk(s: Life): Choice {
  const { name, trust } = s.people.peer;
  const plan = pendingMoney(s);
  const options: Record<string, string> = {};
  const reason =
    trust < 40
      ? `${name} says, “I’d like to keep our money separate for now.”`
      : s.cash < share
        ? `You need ${half} for your half.`
        : "";
  if (!reason && plan !== jar)
    options["pot:jar"] = `Start an ibis jar · ${half} each now`;
  if (plan !== separate) options["pot:separate"] = "Keep money separate · free";
  if (plan) options["pot:stop"] = "Stop the plan for free";
  options["pot:back"] = "Leave things as they are";
  return {
    title: "Talk about money",
    text: [
      plan && moneyMemory(plan),
      `${name} sends a sketch of the ibis outside the chip shop. “What if we each had one?”`,
      `Next birthday a local artist can draw two portraits for ${money(share * 2)} from the jar (+8 closeness). Or keep your money separate and swap homemade surprises (+4 trust).`,
      "Once per couple. Bills stay the same. Change or stop free before then. If the plan ends early, each half goes back to its owner or their estate.",
      plan !== jar && reason,
    ]
      .filter(Boolean)
      .join(" "),
    options,
  };
}
export function moneyReply(s: Life, id: string) {
  if (!moneyActions(s).moneyTalk || !Object.hasOwn(moneyTalk(s).options, id))
    return false;
  if (id === "pot:back") return true;
  const refund = reservedMoney(s);
  s.cash += refund;
  s.memories = s.memories.filter((k) => !isMoney(k));
  const key = id === "pot:jar" ? jar : id === "pot:separate" ? separate : null;
  if (key) s.memories.push(key);
  s.cash -= reservedMoney(s);
  const text = [
    refund && memories["peer:money:split"],
    key ? memories[key] : "You put the plan aside.",
  ]
    .filter(Boolean)
    .join(" ");
  s.log.push({ age: s.age, text });
  return true;
}
function finish(s: Life, plan: string, key: string) {
  s.memories[s.memories.indexOf(plan)] = key;
  s.log.push({ age: s.age, text: memories[key] });
}
export function closeMoney(s: Life, reason: "split" | "loss" | "estate") {
  const plan = pendingMoney(s);
  if (!plan) return;
  s.cash += reservedMoney(s);
  finish(s, plan, plan === jar ? "peer:money:" + reason : "peer:money:clear");
}
export function moneyYear(s: Life) {
  const plan = pendingMoney(s);
  if (!plan) return;
  if (s.age === s.end) return closeMoney(s, "estate");
  if (!s.dating) return closeMoney(s, "loss");
  const peer = s.people.peer;
  if (plan === jar) {
    peer.closeness = clamp(peer.closeness + 8);
    finish(s, plan, "peer:money:prints");
  } else {
    peer.trust = clamp(peer.trust + 4);
    finish(s, plan, "peer:money:cards");
  }
}
