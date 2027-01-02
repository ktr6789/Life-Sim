import {
  common,
  followers,
  has,
  over,
  rare,
  secret,
  sentence,
  climbed,
  top,
  yearsOn,
  type AwardGroup,
} from "./shared";

export const crime: AwardGroup = {
  id: "crime",
  name: "Crime and lies",
  art: "face-mask",
  awards: [
    common(
      "tenyears",
      "Counting the bricks",
      "Be sentenced to ten years in prison altogether.",
      "lock-key",
      (s) => sentence(s) >= 10,
    ),
    common(
      "amends",
      "Paid it back",
      "Make amends to somebody you stole from.",
      "hand-coins",
      (s) => s.crime?.seen.includes("amends"),
    ),
    top(
      "boss",
      "Everybody’s very polite",
      "Work your way up to running the crew.",
      "crown",
      (s) => s.crime?.seen.includes("boss") && !s.crime.seen.includes("heir"),
    ),
    top(
      "newname",
      "Turned out to be a Capricorn",
      "Go on the run and win your freedom for good.",
      "steering-wheel",
      (s) => s.crime?.seen.includes("free"),
    ),
    top(
      "nocomment",
      "No comment",
      "Commit ten crimes and die without a conviction.",
      "face-mask",
      (s) =>
        over(s) &&
        (s.crime?.jobs ?? 0) >= 10 &&
        !s.crime!.record.length &&
        !s.crime!.case,
    ),
    rare(
      "neverknew",
      "Nobody ever knew",
      "Finish a con without being found out.",
      "mask-happy",
      (s) => s.con?.past.some((p) => p.how === "free" && p.taken > 0),
    ),
    top(
      "became",
      "The lie came true",
      "Become for real what you’d been pretending to be.",
      "mask-sad",
      (s) => s.con?.past.some((p) => p.how === "became"),
    ),
    secret(
      top(
        "bridge",
        "One careful owner",
        "Sell a government a bridge that isn’t there.",
        "buildings",
        (s) => has(s.con?.deeds, "bridge"),
      ),
    ),
    rare(
      "mole",
      "One of the four",
      "Find the mole in the secret service.",
      "detective",
      (s) => s.spy?.hunt === "right",
    ),
    top(
      "spychief",
      "No such person",
      "Become head of the secret service.",
      "globe-hemisphere-east",
      (s) => s.spy?.post === "head of the service",
    ),
    secret(
      rare(
        "defector",
        "The other side of the street",
        "Spy for both sides, then defect.",
        "suitcase-rolling",
        (s) => s.spy?.end === "defected",
      ),
    ),
    secret(
      top(
        "buspass",
        "Off-peak only",
        "Pull off a robbery with a bus pass in your pocket.",
        "ticket",
        (s) => has(s.late?.deeds, "job:won"),
      ),
    ),
  ],
};
export const power: AwardGroup = {
  id: "power",
  name: "Power and belief",
  art: "bank",
  awards: [
    common(
      "seat",
      "Order, order",
      "Win a seat in parliament.",
      "bank",
      (s) => s.parliament !== undefined || (s.politics?.best ?? 0) >= 1,
    ),
    rare(
      "lawmaker",
      "Written down",
      "Pass five laws that are still standing.",
      "scroll",
      (s) => (s.politics?.laws.filter((l) => !l.gone).length ?? 0) >= 5,
    ),
    top(
      "leader",
      "The door with the number on it",
      "Become prime minister.",
      "microphone-stage",
      (s) => s.politics?.best === 4,
    ),
    top(
      "giveback",
      "After you",
      "Rule as a strongman, then hand the power back.",
      "key",
      (s) => s.rule?.past.some((r) => r.how === "handed"),
    ),
    rare(
      "ownside",
      "Full confidence",
      "Be brought down by your own side.",
      "handshake",
      (s) => s.rule?.past.some((r) => r.how === "knifed"),
    ),
    rare(
      "ownlibrary",
      "A quiet room with your name on it",
      "Open your own library after running the country.",
      "books",
      (s) => s.rule?.deeds.some((d) => d.key === "library"),
    ),
    secret(
      top(
        "balcony",
        "Off the balcony",
        "Be overthrown by your own guard.",
        "crown",
        (s) => s.rule?.past.some((r) => r.how === "coup"),
      ),
    ),
    secret(
      rare(
        "tyrant",
        "There was a statue",
        "Take every power the country will let you have.",
        "sword",
        (s) => s.politics?.grip === 3,
      ),
    ),
    rare(
      "silence",
      "Ten quiet years",
      "Spend ten years in the Quiet House.",
      "potted-plant",
      (s) => yearsOn(s, "cloister") >= 10,
    ),
    top(
      "firstkeeper",
      "And waved",
      "Become First Keeper of the Ninth Bell.",
      "church",
      (s) => climbed(s, "flock") === 4,
    ),
    top(
      "founder",
      "Hats optional",
      "Found a movement with a thousand followers.",
      "users-three",
      (s) => followers(s) >= 1000,
    ),
    top(
      "shoes",
      "Everybody gets their shoes back",
      "Bring the Bright Field to an end.",
      "sneaker-move",
      (s) => has(s.belief?.deeds, "witness", "opened gates"),
    ),
    secret(
      top(
        "heretic",
        "Heretic, technically",
        "Be expelled from a religion you founded.",
        "ghost",
        (s) => has(s.belief?.deeds, "expelled by own"),
      ),
    ),
    secret(
      top("ninthbell", "It was in F", "Ring the ninth bell.", "clock", (s) =>
        has(s.belief?.deeds, "rang nine"),
      ),
    ),
    rare(
      "glynis",
      "Left with Glynis",
      "Build a cause that carries on without you.",
      "hand-heart",
      (s) => s.good?.end === "handed",
    ),
    top(
      "statue",
      "The pigeons like it",
      "Do enough good to have a statue put up.",
      "star",
      (s) => s.good?.end === "saint",
    ),
  ],
};
