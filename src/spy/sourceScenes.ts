import type { Scene } from "./scenes";
// Relatives and public records carry these threads even if the source dies or leaves.
export const sourceScenes: Record<string, Scene> = {
  ledger: {
    title: "A line through his name",
    due: true,
    text: ({ p }) =>
      p.sources[0].state === "dead"
        ? "Brinna’s family have two names to clear now. The port still lists her brother as a deserter."
        : "The inquest Brinna wanted has found the ship’s log. Her brother was at his post. The port offers to correct the ledger in pencil.",
    answers: [
      [
        "Insist on ink",
        { heat: 1, source: [0, 1], next: ["stone", 3] },
        "The clerk fetched a pen. A committee will consider a memorial.",
      ],
      [
        "Accept the pencil",
        { heat: -1, source: [0, -1], next: ["stone", 3] },
        "The family photographed the page before anyone could rub it out. They applied for a memorial.",
      ],
    ],
  },
  stone: {
    title: "Room for twelve",
    due: true,
    text: ({ p }) =>
      p.history?.seen.ledger === 0
        ? "The official correction got Brinna’s brother onto the memorial. The cook is still missing."
        : "The committee won’t accept a pencil entry. Brinna’s family want a separate stone for the missing men.",
    answers: [
      [
        "Pay for an extra panel",
        { cash: -700, source: [0, 1], next: ["launch", 15] },
        "The stonecutter left room for every name. The port promised a register for the anniversary.",
      ],
      [
        "Send the original log",
        { heat: 1, next: ["launch", 15] },
        "The committee took the log into storage. It will go on display at the anniversary.",
      ],
    ],
  },
  launch: {
    title: "The harbour register",
    due: true,
    text: ({ p }) =>
      p.sources[0].state === "dead"
        ? "At the unveiling, Brinna’s niece asks why her aunt died. She has a cutting with your office in the background."
        : p.sources[0].state === "safe"
          ? "Brinna has come back for the anniversary. She kept the ticket from the crossing you arranged."
          : "The new register lists Brinna’s brother among the crew. Her niece wants an account of the inquest for the harbour school.",
    answers: [
      [
        "Give the family your papers",
        { mood: 4, heat: 1 },
        "The school put the ship’s log beside a photograph of the crew at breakfast.",
      ],
      [
        "Keep your part private",
        { mood: -2 },
        "The exhibition label said ‘Donor unknown’.",
      ],
    ],
  },
  fees: {
    title: "The private tutor",
    due: true,
    text: ({ p }) =>
      p.sources[1].state === "exposed"
        ? "Vasko’s college has found two employers on his books. His students want to know which one paid their fees."
        : "A receipt from Vasko’s college explains where your $800 went. Four students had their exam fees paid on the same day.",
    answers: [
      [
        "Fund the next four",
        { cash: -800, source: [1, 1], next: ["exam", 2] },
        "You asked for the results when the class finished.",
      ],
      [
        "Ask to see the books",
        { source: [1, -1], next: ["exam", 2] },
        "The bursar promised an audit at the end of the course.",
      ],
    ],
  },
  exam: {
    title: "The last column",
    due: true,
    text: ({ p }) =>
      p.history?.seen.fees === 0
        ? "Three of the four passed. The fourth has written to ask whether failure cancels the arrangement."
        : "The audit shows one student sat the exam twice. The college wants the extra fee back.",
    answers: [
      [
        "Pay for another sitting",
        { cash: -200, source: [1, 1], next: ["chair", 17] },
        "You paid. The class put your receipt in a box to open at their reunion.",
      ],
      [
        "Let the college decide",
        { mood: -1, next: ["chair", 17] },
        "They waived the fee after a vote. The minutes went into the class time capsule.",
      ],
    ],
  },
  chair: {
    title: "The class reunion",
    due: true,
    text: ({ p }) =>
      p.sources[1].state === "dead"
        ? "Vasko’s old class has opened the time capsule. They want a scholarship in his memory. His sister objects to your name on it."
        : "The class opens its time capsule. The student who needed a second sitting now chairs the college board. There’s a motion to name a scholarship after Vasko.",
    answers: [
      [
        "Give anonymously",
        { cash: -1200, mood: 5 },
        "The first award went to a student who was good at accounts and dreadful at exams.",
      ],
      [
        "Send the old receipt",
        { mood: 1 },
        "They framed it above the bursar’s desk.",
      ],
    ],
  },
  press: {
    title: "The last edition",
    due: true,
    text: ({ p }) =>
      p.sources[2].state === "frightened"
        ? "Elset is frightened enough to stop the presses. The list you read aloud is missing one name."
        : "The dock paper has found another missing deckhand. Elset’s original list left him out. The family want a correction.",
    answers: [
      [
        "Read out the extra name",
        { heat: 1, source: [2, 1], next: ["libel", 4] },
        "You read it twice. The owner of the ship filed a complaint.",
      ],
      [
        "Leave it to the paper",
        { source: [2, -1], next: ["libel", 4] },
        "The name appeared on page one. A complaint followed.",
      ],
    ],
  },
  libel: {
    title: "The shipowner’s letter",
    due: true,
    text: ({ p }) =>
      p.history?.seen.press === 0
        ? "Your reading is now evidence. The dock paper wants permission to play the recording at the hearing."
        : "The dock paper faces a libel bill. The editor has sent you a copy of the original list.",
    answers: [
      [
        "Stand by the paper",
        { heat: 1, source: [2, 1], next: ["reprint", 16] },
        "The complaint failed. The printer promised a twentieth anniversary edition.",
      ],
      [
        "Stay out of it",
        { heat: -1, source: [2, -1], next: ["reprint", 16] },
        "The paper settled. The printer saved one copy for a reprint in sixteen years.",
      ],
    ],
  },
  reprint: {
    title: "The ink comes off",
    due: true,
    text: ({ p }) =>
      p.sources[2].state === "dead"
        ? "The reprint has Elset’s portrait on the front. Her family want to know why you let her keep working when she was in danger."
        : p.sources[2].state === "walked"
          ? "The anniversary issue has a blank column where Elset refused to be interviewed about you."
          : "The anniversary issue carries all the names. The editor offers you half a column to explain the delay.",
    answers: [
      [
        "Write about the missing man",
        { mood: 3 },
        "His daughter sent a photograph of him dancing. It took up the other half of the page.",
      ],
      [
        "Decline",
        { mood: -2 },
        "The space went to an advert for waterproof boots.",
      ],
    ],
  },
};
