import { validHistory } from "./scenes";
import type { Life } from "../life";
import { familyParents, money } from "../relationships/shared";
import { roll, leftOut } from "../storyMix";

export const families = {
  old: "Old money",
  royal: "Royalty",
  hard: "Hard up",
  famous: "A famous parent",
};
export type Kind = keyof typeof families;
const outcomes = {
  old: {
    open: "Cousin Kit wants your seat on the trust.",
    cut: "Kit had you cut off.",
    house: "You kept Grebe Hall.",
    sold: "You sold your share of Grebe Hall.",
    lost: "Kit got the house.",
    spent: "You spent the trust in one summer.",
    left: "You walked away from Grebe Hall.",
  },
  royal: {
    open: "You were in line for the throne of Orra.",
    crown: "You took the crown of Orra.",
    exile: "Orra sent you into exile.",
    left: "You gave up your title.",
  },
  hard: {
    open: "You grew up moving between short leases.",
    clear: "You got the family out of debt.",
    left: "You moved on without a forwarding address.",
    written: "The lender wrote off the balance.",
  },
  famous: {
    open: "Your family made the front page.",
    sold: "You sold the family tapes.",
    private: "You kept the tapes out of circulation.",
    archive: "You opened a public archive.",
  },
};
type Status = { [K in Kind]: keyof (typeof outcomes)[K] }[Kind];
export type Birthright = {
  kind: Kind;
  status: Status;
  standing: number;
  balance: number;
  visits: number;
  reckoning: boolean;
  child: boolean;
  teen: boolean;
  decision: "pending" | "yes" | "no";
  settled: boolean;
  history?: Record<string, [age: number, answer: number]>;
};
export const lead = (s: Life) => familyParents(s)[0];
export const note = (s: Life, text: string) => s.log.push({ age: s.age, text });
export const truth = (s: Life) => roll(s.seed, "family-secret") < 0.45;
export function validBirthright(s: Life) {
  const b = s.birthright;
  if (b === undefined) return true;
  const whole = (v: number, max: number) =>
    Number.isInteger(v) && v >= 0 && v <= max;
  return (
    !!b &&
    typeof b === "object" &&
    !Array.isArray(b) &&
    Object.keys(b).length === (Object.hasOwn(b, "history") ? 11 : 10) &&
    typeof b.reckoning === "boolean" &&
    (!b.reckoning || (s.age >= 32 && b.decision !== "pending")) &&
    typeof b.kind === "string" &&
    Object.hasOwn(families, b.kind) &&
    typeof b.status === "string" &&
    Object.hasOwn(outcomes[b.kind], b.status) &&
    validHistory(s, b) &&
    whole(b.standing, 100) &&
    whole(b.visits, s.age) &&
    whole(
      b.balance,
      b.kind === "old" ? 18000000 : b.kind === "hard" ? 120000 : 0,
    ) &&
    (["open", "cut"].includes(b.status) || b.balance === 0) &&
    typeof b.child === "boolean" &&
    (!b.child || s.age >= 8) &&
    typeof b.teen === "boolean" &&
    (!b.teen || s.age >= 14) &&
    typeof b.settled === "boolean" &&
    (!b.settled ||
      (Array.isArray(s.memories) && s.age >= s.people?.[lead(s)]?.lostAt)) &&
    (!b.settled || !["open", "cut"].includes(b.status)) &&
    (b.kind !== "hard" || b.status !== "open" || b.balance >= 1) &&
    (b.kind !== "old" || b.balance % 3000 === 0) &&
    ["pending", "yes", "no"].includes(b.decision) &&
    (b.decision === "pending" || s.age >= 18) &&
    (!["house", "lost", "sold", "crown", "written", "archive"].includes(
      b.status,
    ) ||
      b.settled) &&
    (s.age >= 18 || b.status === "open")
  );
}
function initial(kind: Kind): Birthright {
  return {
    kind,
    status: "open",
    standing: 50,
    balance: kind === "old" ? 18000000 : kind === "hard" ? 48000 : 0,
    visits: 0,
    reckoning: false,
    child: false,
    teen: false,
    decision: "pending",
    settled: false,
    history: {},
  };
}
export function born(s: Life, pick = "random") {
  if (s.age !== 0 || s.birthright) return;
  if (pick === "random") {
    if (
      !s.missing ||
      s.seed === 42 ||
      leftOut(s, "birthright") ||
      roll(s.seed, "rare-family") >= 0.06
    )
      return;
    pick = (Object.keys(families) as Kind[])[
      Math.floor(roll(s.seed, "household-name") * 4)
    ];
  }
  if (!Object.hasOwn(families, pick)) return;
  const b = (s.birthright = initial(pick as Kind));
  const name = s.people[lead(s)].name;
  note(
    s,
    {
      old: "Grebe Hall had thirty rooms. Your cot stood under the only bit of roof that never leaked.",
      royal:
        "You were born into the royal house of Orra. The consulate sent a silver spoon and an invoice for postage.",
      hard:
        name +
        " brought you home to a flat above a tyre shop. The family owed $48,000.",
      famous:
        name +
        " read the evening news. Your first sneeze made the weather bulletin.",
    }[b.kind],
  );
}
export function birthStories(s: Life) {
  const b = s.birthright;
  if (!b) return [];
  const line = (outcomes[b.kind] as Record<string, string>)[b.status];
  const h = b.history;
  const detail = {
    old:
      h?.rent?.[1] === 1
        ? "Kit paid you for guards the tenants never saw."
        : "",
    royal: h?.spare?.[1] === 0 ? "You promised Ivo your place in line." : "",
    hard: h?.book?.[1] === 1 ? "You took over Len’s loan book." : "",
    famous:
      h?.return?.[1] === 0
        ? "You wrote the comeback under someone else’s name."
        : "",
  }[b.kind];
  const choice =
    b.decision === "pending"
      ? ""
      : (b.decision === "yes"
          ? {
              old: "You hid the rent ledger.",
              royal: "You accepted a palace introduction.",
              hard: "You took on the family bills.",
              famous: "You gave the papers a family exclusive.",
            }
          : {
              old: "You handed over the rent ledger.",
              royal: "You refused a palace match.",
              hard: "You kept separate accounts.",
              famous: "You turned down the papers.",
            })[b.kind];
  return [
    [
      families[b.kind] + ".",
      detail,
      choice,
      line,
      b.visits ? "Years working with the family · " + b.visits + "." : "",
      b.balance
        ? money(b.balance) +
          (b.kind === "hard" ? " still owed by the family." : " left in trust.")
        : "",
    ]
      .filter(Boolean)
      .join(" "),
  ];
}
// The child inherits a connection, never another copy of the parent’s cash or debts.
export function inheritHouse(parent: Life, next: Life, beneficiary?: string) {
  const b = parent.birthright;
  if (!b || parent === next) return next;
  if (b.status === "house" || b.status === "crown" || b.status === "archive") {
    if (beneficiary === "will:sibling" && parent.sibling) {
      note(
        next,
        parent.sibling.name +
          " took over the family responsibilities under the will.",
      );
      return next;
    }
    const heir = (next.birthright = initial(b.kind));
    heir.balance = 0;
    heir.settled = true;
    heir.status = b.status;
    note(
      next,
      "The family passed on a responsibility. " + birthStories(next)[0],
    );
  }
  return next;
}
