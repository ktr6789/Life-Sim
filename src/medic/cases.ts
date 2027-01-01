import type { Life, Choice } from "../life";
import { clamp } from "../relationships/shared";
import { roll } from "../storyMix";
import { chance, note, queue, type Post } from "./state";

// Each tuple is a fixed chart. The seed changes the display order, never the evidence.
type Chart = [
  ward: Post,
  title: string,
  arrival: string,
  privateWord: string,
  exam: string,
  report: string,
  truth: string,
  other: string,
  third: string,
  after: string,
];
export const charts: Chart[] = [
  [
    "gp",
    "The picture house",
    "Three ushers have headaches and feel sick. The audience is fine.",
    "The boss makes them eat in the boiler room. He’s coming to collect them.",
    "No fever. All three feel better out in the car park.",
    "The brigade’s meter goes off beside the flue. Carbon monoxide in the blood.",
    "Carbon monoxide exposure",
    "A stomach bug",
    "Migraine",
    "The owner has to sit through a safety film in his own cinema.",
  ],
  [
    "emergency",
    "A long way in",
    "A passenger limps off the overnight coach, short of breath, with a stitch in the chest.",
    "There was surgery last month. They didn’t want to lose the fare.",
    "One calf is swollen. The pulse is fast.",
    "The chest scan shows a clot in a lung artery.",
    "Pulmonary embolism",
    "Panic",
    "Chest infection",
    "The coach company returns a suitcase and one remarkably detailed complaint.",
  ],
  [
    "surgery",
    "The understudy",
    "A dancer has belly pain and no appetite. Opening night is in six hours.",
    "It began near the navel and moved down to the right. The lead is already off sick.",
    "Local tenderness low on the right and a fever.",
    "Imaging shows a swollen appendix.",
    "Appendicitis",
    "Muscle strain",
    "Food poisoning",
    "A third dancer gets a standing ovation.",
  ],
  [
    "mind",
    "The house auction",
    "A normally thrifty caller hasn’t slept properly for a week. They’ve bought a house.",
    "Actually three houses. They feel magnificent on an hour’s sleep.",
    "Speech races. They believe the banks are competing for their signature.",
    "The team finds no intoxicant or physical trigger. Records show a previous manic episode just like this.",
    "Mania",
    "Ordinary insomnia",
    "Grief",
    "Two sales fall through. The third has a lemon tree.",
  ],
  [
    "court",
    "The glass door",
    "A driver has died in a low-speed collision. The question is what happened first.",
    "A passenger finally admits the driver slumped before the turn.",
    "The injuries from the glass are superficial.",
    "The post-mortem shows a ruptured aorta and old disease at the tear. No fatal impact injury.",
    "Aortic rupture before impact",
    "Head injury",
    "Blood loss from glass",
    "The crossing gets its light back. The flowers stay.",
  ],
  [
    "vet",
    "The lambing book",
    "A farmhand has fever and drenching sweats. The farm wants you to clear the drinking water.",
    "They helped with births on a second farm. Cash work.",
    "The lungs sound clear. Two other workers from the second farm are ill.",
    "The reference laboratory confirms Q fever. Water samples are clear.",
    "Q fever",
    "Waterborne illness",
    "Hay fever",
    "The second farmer suddenly remembers the names of all the casuals.",
  ],
  [
    "luxury",
    "A better colour",
    "A client at a private retreat has bright orange palms. They want their money back.",
    "Six carrot juices a day. The owner calls them liquid sunshine.",
    "The whites of the eyes are white. The colour won’t wash off.",
    "Normal bilirubin. Very high carotene levels.",
    "Carotene staining",
    "Jaundice",
    "Surface dye",
    "Liquid sunshine disappears from the menu. Sunset appears.",
  ],
  [
    "gp",
    "The new glasses",
    "A postie is thirsty, exhausted and reading the wrong house numbers.",
    "They’ve mapped every public toilet on the route.",
    "Weight has fallen despite a good appetite.",
    "Repeated blood glucose results are in the diabetic range.",
    "Diabetes",
    "Eyestrain",
    "A bladder infection alone",
    "The map ends up in every van at the depot.",
  ],
  [
    "emergency",
    "At the lectern",
    "A lecturer suddenly can’t find words. Someone in the front row says they smell drink.",
    "A colleague saw a cup drop from the right hand midway through a sentence.",
    "One side of the face droops. One arm drifts down.",
    "The stroke team sees an artery blocked on imaging. Blood sugar is normal.",
    "Ischaemic stroke",
    "Alcohol alone",
    "Low blood sugar",
    "The front row sends an apology on departmental letterhead.",
  ],
  [
    "surgery",
    "All that gold",
    "A cook has fever, pain high on the right and yellow eyes.",
    "There have been shorter bouts of pain for months. The kitchen is short a cook.",
    "Tender under the right ribs. The pain goes through to the back.",
    "Imaging shows a stone blocking the common bile duct. Blood cultures show infection.",
    "Bile duct infection",
    "An ulcer",
    "Kidney stone",
    "The kitchen discovers a junior cook who can actually make pastry.",
  ],
  [
    "mind",
    "The wrong decade",
    "An older visitor at a reunion is suddenly frightened and seeing people who aren’t there.",
    "Yesterday they did the accounts for the whole reunion. This morning they couldn’t hold a conversation.",
    "Attention comes and goes within minutes. There’s a fever.",
    "The medical team finds an acute infection. Last week’s memory assessment was normal.",
    "Delirium",
    "Gradual dementia alone",
    "A lifelong phobia",
    "The reunion treasurer puts two signatures on every cheque from now on.",
  ],
  [
    "court",
    "A wet sleeve",
    "A swimmer is found dead on the pool deck beside a portable lamp.",
    "The attendant moved the lamp before calling. It was plugged in.",
    "A small contact burn on the palm matches the lamp handle.",
    "The engineer finds live metal at the grip. Video shows collapse before any fall into water.",
    "Electrical injury",
    "Drowning",
    "A fall from the board",
    "The inquest has to adjourn while somebody finds a safe extension cord.",
  ],
  [
    "vet",
    "The pet shop",
    "A clerk has a dry cough, fever and a fierce headache.",
    "The birds in the back room have been dying. Nobody wants the shop closed.",
    "The chest film shows pneumonia. The other sick clerk also handles birds.",
    "The lab confirms the same psittacosis organism in bird and human samples.",
    "Psittacosis",
    "Seasonal allergy",
    "Ordinary flu",
    "There is a long argument about who gets to name the new parrot.",
  ],
  [
    "luxury",
    "The racing heart",
    "A patron can’t stand the heat and is losing weight. Their pulse races even sitting still.",
    "They’re paying a fortune for a slimming powder. They felt like this before buying it.",
    "A fine tremor and a swelling at the front of the neck.",
    "The endocrine team reports excess thyroid hormone from an overactive gland.",
    "Hyperthyroidism",
    "Powder side effects alone",
    "Stage fright",
    "The patron sacks the person paid to congratulate them on the weight loss.",
  ],
  [
    "gp",
    "On the stairs",
    "A cleaner gets breathless climbing one flight. They used to take four at a run.",
    "They’ve been chewing ice by the bag and losing blood for months.",
    "Pale eyelids. No wheeze.",
    "Small red cells, low haemoglobin and depleted iron stores.",
    "Iron deficiency anaemia",
    "Asthma",
    "A chest cold",
    "The cleaner asks who is going to look into the bleeding. A very good question.",
  ],
  [
    "emergency",
    "Half a breath",
    "A tall apprentice gets sudden one-sided chest pain and breathlessness at lunch.",
    "It happened once before. They sat very still until it went away.",
    "Much less air entry on the painful side.",
    "The film shows air outside a partly collapsed lung. No broken ribs.",
    "Pneumothorax",
    "A cracked rib",
    "Indigestion",
    "The sandwich is still on the seat beside the apprentice’s supervisor.",
  ],
  [
    "surgery",
    "The old scar",
    "A tailor has waves of abdominal pain, vomiting and a swollen belly.",
    "No stool or wind for two days. There was an operation years ago.",
    "An old abdominal scar. The belly is distended.",
    "The scan shows dilated loops of small bowel ending in a sharp kink.",
    "Bowel obstruction",
    "Stomach flu",
    "A pulled muscle",
    "The tailor sends the ward a parcel of gowns that close properly.",
  ],
  [
    "mind",
    "The long detour",
    "A tram driver goes miles out of the way to avoid one junction. Sleep is terrible.",
    "They witnessed a fatal crash there last winter. It keeps happening again in dreams.",
    "A brake squeal brings the whole scene back. They’re continually on guard.",
    "The assessment links months of intrusive memories, avoidance and alarm to the crash.",
    "Post-traumatic stress",
    "Jet lag",
    "Mania",
    "The timetable office finds a line on the other side of the river.",
  ],
  [
    "court",
    "Last orders",
    "A pub regular dies after a fall. The publican insists it was the drink.",
    "Someone saw a blow to the head two nights earlier. There was a good day in between.",
    "An older bruise behind one ear. No major new injury.",
    "Examination finds an older subdural bleed compressing the brain. Little alcohol present.",
    "Earlier head injury",
    "Alcohol poisoning",
    "A fresh neck fracture",
    "The inquest wants the tape from Tuesday instead of Thursday.",
  ],
  [
    "vet",
    "After the flood",
    "A stock worker has fever, sore calves and red eyes after a week of clean-up.",
    "They waded through a flooded feed shed. The rats got there first.",
    "The eyes are red without discharge. Kidney function is getting worse.",
    "The lab identifies Leptospira in a blood sample.",
    "Leptospirosis",
    "Hay fever",
    "Simple muscle strain",
    "The compensation form has a box for a bite and none for a flood.",
  ],
  [
    "luxury",
    "Table for one",
    "A critic has bouts of sweating, confusion and hunger. They happen before breakfast.",
    "The critic has been taking notes. Each spell ends soon after eating.",
    "During a spell the blood sugar is low.",
    "The specialist team confirms an insulin-producing pancreatic tumour.",
    "Insulinoma",
    "Panic alone",
    "Food allergy",
    "The hospital breakfast gets half a star. The night porter gets five.",
  ],
];
const urgent = new Set([0, 1, 2, 8, 9, 10, 15, 16, 19]);
export function chartPlan(s: Life): Choice {
  const m = s.medic!,
    f = m.file!,
    c = charts[f.id];
  const options: Record<string, string> = {};
  const serious = urgent.has(f.id);
  const limit = m.fatigue >= 75 ? 1 : 2;
  const left = limit - f.clues.length;
  if (left > 0 && s.energy >= 5)
    [
      "Ask in private",
      "Examine the evidence",
      "Order a lab or specialist report",
    ].forEach((label, i) => {
      if (!f.clues.includes(i) && (i !== 2 || s.cash >= 450))
        options["medic:look:" + i] =
          label + (i === 2 ? " · $450" : "") + " · 5 energy";
    });
  const odds = skill(s);
  const first = Math.floor(roll(s.seed, "medic:order:" + f.id) * 3);
  for (let i = 0; i < 3; i++) {
    const j = (first + i) % 3;
    options["medic:call:" + j] = c[6 + j] + " · " + odds + "% if right";
  }
  options["medic:refer"] = "Hand it over · no credit";
  return {
    title: c[1],
    text: [
      c[2],
      ...f.clues.map((i) => c[3 + i]),
      `Checks left · ${left}. Odds of a good outcome if right. A wrong call can cost ${c[0] === "court" ? "a family the truth" : serious ? "a life" : "the patient time"}.`,
    ].join(" "),
    options,
  };
}
function skill(s: Life) {
  const m = s.medic!,
    f = m.file!;
  return Math.min(
    98,
    Math.max(
      25,
      69 +
        f.clues.length * 7 +
        (charts[f.id][0] === m.post ? 9 : 0) +
        Math.min(10, m.years) -
        Math.floor(m.fatigue / 5) -
        (m.route === "fake" ? 25 : 0),
    ),
  );
}
export function decide(s: Life, key: string) {
  const m = s.medic!,
    f = m.file!,
    c = charts[f.id];
  if (key.startsWith("look:")) {
    const i = Number(key.slice(5));
    f.clues.push(i);
    s.energy -= 5;
    if (i === 2) s.cash -= 450;
    s.choice = chartPlan(s);
    return;
  }
  const right = key === "call:0",
    refer = key === "refer",
    court = c[0] === "court";
  const good = right && chance(s, "result:" + f.id) < skill(s);
  const serious = urgent.has(f.id);
  const lost =
    serious && !refer && !good && chance(s, "loss:" + f.id) < (right ? 8 : 32);
  const result = refer ? "refer" : lost ? "lost" : right ? "right" : "miss";
  m.cases.push({ id: f.id, age: s.age, result });
  delete m.file;
  m.fatigue = clamp(m.fatigue + (refer ? 1 : 7));
  m.trust = clamp(m.trust + (refer ? 0 : good ? 8 : right ? 1 : -9));
  m.board = clamp(m.board + (refer ? -2 : good ? 4 : -4));
  const outcome = refer
    ? "You handed over."
    : good
      ? ""
      : right
        ? court
          ? "Correct, but challenged."
          : lost
            ? "Right call, too late."
            : "Right call, difficult recovery."
        : "You missed it.";
  note(
    s,
    `${c[1]} · ${outcome ? outcome + " " : ""}${c[6]} confirmed. ${lost ? "The patient died. The next appointment stayed in the book." : court && !good && !refer ? "The family demanded a second inquest." : c[9]}`,
    lost ? -15 : good ? 5 : refer ? 0 : -5,
  );
  if (lost) queue(s, "chair", 12);
  if (!right && !refer) queue(s, "error", 1);
  if (good && m.cases.filter((x) => x.result === "right").length === 4)
    queue(s, "pupil", 2);
}
