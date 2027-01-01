import type { Life } from "../life";
import { money } from "../relationships/shared";
import { farmer, type Kind } from "./kinds";
import { landless, type End, type Past, type Way } from "./state";

const got: Record<Way, string> = {
  bought: "bought",
  left: "were left",
  married: "married into",
  won: "won",
  squat: "squatted at",
  earned: "earned",
  none: "",
};
const trade: Record<Kind, string> = {
  cattle: "ran cattle",
  bees: "kept bees",
  truffle: "waited for truffles",
  ostrich: "bred ostriches",
  vines: "made wine for people with money",
  coop: "owned everything in common, and argued about it",
  small: "kept a few of everything",
  poach: "were a poacher",
  guns: "were paid to shoot foxes, and shut your eyes",
};
const how: Record<End, string> = {
  sold: "Then you sold it.",
  baron: "You sold it to the person who’d bought all the others.",
  mine: "You sold it to the mine, and it’s a hole.",
  foreclosed: "The bank sold it on the front step.",
  burned: "It burned down, and you were paid for it.",
  charged: "It ended in court.",
  heir: "You handed it on.",
  gave: "You gave it away to whoever had done the work.",
  walked: "One day you walked away from it.",
  evicted: "They put you out.",
  split: "It went when the marriage did.",
  boots: "You still had it when you died.",
  lost: "You were away too long, and lost it.",
};
const span = (p: { from: number; to: number }) =>
  p.to - p.from <= 1 ? "a year" : `${p.to - p.from} years`;
const lines: Record<string, (name: string) => string> = {
  chapel: () => "Your bull was a godparent.",
  "backwards calf": () =>
    "You delivered a calf, backwards, over the telephone.",
  "long road": () => "You walked a herd to where the grass was.",
  rustled: () => "You stole forty cows, and did it well.",
  mattie: (n) => `You saved ${n} with an out-of-date pen.`,
  "mattie lost": (n) => `You couldn’t save ${n}.`,
  "ate the jar": () =>
    "You had a spoonful of the dark honey, and met everybody.",
  "new fungus": () => "There’s a fungus with your name.",
  "pig charge": (n) => `Your orchard was defended by ${n}.`,
  motorway: () => "Your ostriches overtook a hearse.",
  cabaret: () => "Your ostriches went on the stage.",
  "kept the ostriches": () => "You kept them all, when nobody wanted one.",
  bonfire: () => "You sold smoke, in bottles.",
  bride: () => "You told a bride where the track went.",
  tanker: () => "You bottled somebody else’s wine.",
  "goat member": () => "You voted for a goat.",
  "muddy carrots": () => "You put the mud on yourself.",
  "cow spoke": (n) => `${n} the cow spoke to you, once.`,
  "bought own cow": () => "You outbid everybody for your own cow.",
  "egg man": () => "A boy who’d taken your eggs paid you back.",
  pram: () => "You wheeled pheasants down the high street in a pram.",
  bog: () => "You showed four men into a bog.",
  "two salmon": () => "You had a salmon down each trouser leg.",
  none: () => "You told three hundred hunters that you’d never hit one.",
  "shot it": (n) => `You shot ${n}, and never talked about it.`,
  glove: () => "A fox brought back your glove.",
  "gate war": () => "You spent years moving a gate.",
  ditch: (n) => `You pulled ${n} out of a ditch.`,
  "drove on": (n) => `You drove past ${n} in a ditch.`,
  letter: (n) =>
    `You gave ${n} a letter that had been behind an oven for a lifetime.`,
  rope: (n) => `${n} left you a rope.`,
  "gate down": (n) => `You and ${n} took down the gate.`,
  "looked at barn": (n) => `You gave ${n} away, with one look.`,
  "said gate": (n) => `You asked ${n} to say that it had been a gate.`,
  partners: (n) => `${n} went from wages to halves.`,
  "the dam": () => "You were there on the night that the dam went.",
  "stood up": () => "You stood up in the hall, and said no to the mine.",
  "filled it in": () => "You made them fill in the hole.",
  "became baron": () => "You bought out a couple with nine days of hay.",
  "sent hay": () => "You sent a hundred bales to somebody you didn’t know.",
  bath: () => "You rowed a bath through a flood.",
  "saved theirs": (n) => `You let your own barn burn, and saved ${n}’s.`,
  "the hut": () => "You put a stove in the pickers’ hut.",
  "pig shed": () => "You put fourteen people in a pig shed.",
  arthur: () => "You sent a soldier home.",
  tractors: () => "Sixty-one tractors came to stop the bank.",
  "sat with": (n) => `You sat up all night with ${n}.`,
  valley: () => "You owned five farms, and people took their hats off.",
  "lent to bank": () => "You lent money to a banker.",
  "ninth floor": (n) => `${n} farms an office.`,
};
const titles: Record<Kind, string> = {
  cattle: "Cattle farmer",
  bees: "Beekeeper",
  truffle: "Truffle grower",
  ostrich: "Ostrich farmer",
  vines: "Winemaker",
  coop: "Co-operative farmer",
  small: "Smallholder",
  poach: "Poacher",
  guns: "Fox shooter",
};
// What you are when the farm is all you do.
export const landTitle = (s: Life) =>
  s.job === "Unemployed" && s.land?.on ? titles[s.land.on.kind] : undefined;
export function landStories(s: Life) {
  const l = s.land;
  if (!l) return [];
  const out = l.past
    .filter((p) => p.to > p.from || p.how !== "walked")
    .map((p) =>
      landless(p)
        ? `You ${trade[p.kind]}, for ${span(p)}.`
        : `You ${got[p.way]} ${p.name} and ${trade[p.kind]}, for ${span(p)}. It ${p.made >= 0 ? `made you ${money(p.made)}` : `cost you ${money(-p.made)}`}. ${how[p.how]}`,
    );
  if (l.on)
    out.push(
      landless(l.on)
        ? `You’re out most nights. ${farmer(l.on.kind).name}, people say.`
        : `You’re at ${l.on.name}, which you ${got[l.on.way]}.`,
    );
  if (l.seasons >= 3)
    out.push(`You worked ${l.seasons} seasons on other people’s land.`);
  for (const d of l.deeds)
    if (Object.hasOwn(lines, d.key)) {
      const line = lines[d.key](d.name ?? "somebody");
      if (!out.includes(line)) out.push(line);
    }
  return out.slice(0, 16);
}

// For the obituary: the place, and one thing about it.
export function landFacts(s: Life, omit: string[] = []) {
  const l = s.land;
  const real = (l?.past ?? []).filter((p) => p.to - p.from >= 3);
  const last: Past | undefined = real.at(-1);
  if (!l || !last) return [];
  const has = (key: string) => l.deeds.filter((d) => d.key === key).at(-1);
  const heir = has("heir");
  const named = heir?.name && !omit.includes(heir.name) ? heir.name : undefined;
  const main = landless(last)
    ? last.kind === "poach"
      ? "Was never convicted of all of it."
      : "Was the finest shot in nineteen counties, and never hit anything."
    : last.how === "boots"
      ? named
        ? `Farmed ${last.name} to the last morning. ${named} was late for the service after doing the morning chores.`
        : `Farmed ${last.name} to the last morning. The gate’s been left open.`
      : ({
          heir: `Farmed ${last.name}, and then stood at the fence and watched ${named ?? "somebody"} do it differently.`,
          mine: `Farmed ${last.name}, which is now a view.`,
          foreclosed: `Lost ${last.name} to the bank, and never crossed that street again.`,
          burned: `Farmed ${last.name} until the fire, about which the family has nothing to add.`,
          gave: `Gave ${last.name} away, and was right.`,
          baron: `Was the last light on in the valley, at ${last.name}, and sold it.`,
        }[last.how as "heir"] ??
        `Farmed ${last.name} for ${span(last)}, at a ${last.made >= 0 ? "profit, narrowly" : "loss, cheerfully"}.`);
  const extra = has("rope")
    ? "The coffin was lowered on a borrowed rope."
    : has("valley")
      ? "Owned five farms, and was buried in six feet of one."
      : has("saved theirs") || has("tractors")
        ? "Sixty-one tractors followed the hearse, at the speed of the slowest."
        : has("bath")
          ? "Four people came in a bath."
          : has("cow spoke")
            ? "A cow was present, and declined to comment."
            : has("chapel")
              ? "Is survived by a girl whose godfather was a bull."
              : has("drove on")
                ? "There was a pair of tyre marks by the grave, going past."
                : has("sat with")
                  ? `Is buried, by request, near ${has("sat with")!.name}.`
                  : "";
  return [main, extra].filter(Boolean);
}
