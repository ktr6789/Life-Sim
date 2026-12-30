import type { Choice, Life } from "./life";
import { clamp } from "./relationships/shared";

const schools = [
  {
    id: "local",
    name: "Fig Lane High",
    subject: "food",
    focus: "Hospitality",
    teacher: "Mr Patel",
    project: "a pop-up canteen",
    detail:
      "You rewrote the menu in chalk each time the wind blew the paper away.",
  },
  {
    id: "design",
    name: "Harbour Works",
    subject: "trade",
    focus: "Design and technology",
    teacher: "Ms Wood",
    project: "a folding footbridge",
    detail:
      "The first model folded beautifully. Unfortunately it did so while the judges were watching.",
  },
  {
    id: "selective",
    name: "Tern Point",
    subject: "tech",
    focus: "Computing",
    teacher: "Dr Leung",
    project: "a talking bus map",
    detail:
      "For a whole morning the map announced every stop in the voice of a pirate.",
  },
] as const;
export function campus(s: Life) {
  return schools.find((c) => s.memories.includes("campus:" + c.id));
}
export function comparingSchools(s: Life) {
  return (s.age === 10 || s.age === 11) && !campus(s);
}
export function schoolPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  for (const c of schools)
    if (c.id !== "selective" || s.skill >= 10)
      options["campus:" + c.id] = c.name + " · " + c.focus;
  return {
    title: "Choose a high school",
    text:
      "Pick a programme before age 12 to meet a project team and gain two extra marks a year in its subject. Tern Point requires 10 skills. You have " +
      s.skill +
      ". Studying after class helps. Keep the usual school route by leaving this open.",
    options: { ...options, "campus:later": "Decide later" },
  };
}
export function enrolSchool(s: Life, id: string) {
  if (!comparingSchools(s) || !Object.hasOwn(schoolPlan(s).options, id))
    return false;
  if (id === "campus:later") return true;
  s.memories.push(id);
  const c = campus(s)!;
  s.log.push({
    age: s.age,
    text:
      "You accepted a place at " +
      c.name +
      ". At 12, open School to meet your class.",
  });
  return true;
}
export function classmate(s: Life) {
  return ["Inez", "Theo", "Anika"][s.seed % 3];
}
function rival(s: Life) {
  return (
    s.memories.includes("class:compete") && !s.memories.includes("class:repair")
  );
}
export function classReference(s: Life) {
  if (s.age >= 18 && s.memories.includes("class:won") && !rival(s))
    return classmate(s);
}
export function classAction(s: Life) {
  if (classPlan(s))
    return s.age < 18 ? "Class project" : "Visit your old class";
}
export function classPlan(s: Life): Choice | null {
  const c = campus(s);
  if (
    !c ||
    s.age < 12 ||
    s.age >= s.end ||
    s.energy < 20 ||
    s.used.includes("classmates")
  )
    return null;
  const name = classmate(s);
  const has = (action: string) => s.memories.includes("class:" + action);
  const options: Record<string, string> = {};
  let text = "";
  if (s.age >= 18) {
    if (!has("enter") || has("reunion")) return null;
    text =
      name +
      " found the old project folder. The new class wants to know what really happened on judging day.";
    options["class:reunion"] = "Visit the class with " + name;
  } else {
    text =
      c.teacher +
      " has asked you and " +
      name +
      " to design " +
      c.project +
      ". The interschool showcase opens at 14. Share credit and practise to win together.";
    if (!has("share") && !has("compete")) {
      options["class:share"] = "Share the project with " + name;
      options["class:compete"] = "Compete for the lead · +5 skills";
    } else if (!has("enter")) {
      if (rival(s)) options["class:repair"] = "Apologise and share the lead";
      if (!has("practise"))
        options["class:practise"] =
          "Rehearse with " + c.teacher + " · +5 skills";
      if (s.age >= 14) options["class:enter"] = "Enter the showcase";
    }
  }
  if (!Object.keys(options).length) return null;
  return {
    title: c.name + " · " + name,
    text: text + " Each activity takes 20 energy.",
    options: { ...options, "class:later": "Maybe later" },
  };
}
export function schoolProject(s: Life, id: string) {
  if (!Object.hasOwn(classPlan(s)?.options ?? {}, id)) return false;
  if (id === "class:later") return true;
  const c = campus(s)!;
  const name = classmate(s);
  let text = "";
  switch (id) {
    case "class:share":
      text =
        "You and " +
        name +
        " split the work on " +
        c.project +
        ". Both names went on the cover.";
      break;
    case "class:compete":
      text =
        "You persuaded " +
        c.teacher +
        " to let you lead. " +
        name +
        " slid their drawings back into their bag.";
      s.skill = clamp(s.skill + 5);
      break;
    case "class:repair":
      text =
        "You apologised for taking over. " +
        name +
        " opened the folder and showed you the missing piece.";
      break;
    case "class:practise":
      text = c.teacher + " ran a practice session. " + c.detail;
      s.skill = clamp(s.skill + 5);
      break;
    case "class:enter": {
      const won = s.memories.includes("class:practise") && !rival(s);
      if (won) s.memories.push("class:won");
      text = won
        ? "You and " +
          name +
          " took first place with " +
          c.project +
          ". " +
          name +
          " promised to put in a good word whenever you needed work."
        : rival(s)
          ? "The judges asked who drew the plans. You realised you had never asked " +
            name +
            " how they worked."
          : "Your presentation ran over time. " +
            name +
            " made a paper medal for each of you.";
      s.mood = clamp(s.mood + (won ? 10 : 2));
      break;
    }
    case "class:reunion":
      text =
        "You and " +
        name +
        " went back to " +
        c.name +
        ". " +
        (rival(s)
          ? "You gave them the floor. Their drawings finally made it onto the projector."
          : "The new class had built a better version. You both asked for a copy of the plans.");
      s.mood = clamp(s.mood + 5);
      break;
    default:
      return false;
  }
  s.energy -= 20;
  s.used.push("classmates");
  s.memories.push(id);
  s.log.push({ age: s.age, text });
  return true;
}
export function classStory(s: Life) {
  const c = campus(s);
  if (!c || s.age < 12) return null;
  const memories: string[] = [];
  if (s.memories.includes("class:practise")) memories.push(c.detail);
  if (s.memories.includes("class:repair"))
    memories.push("You made up after competing for the lead.");
  if (s.memories.includes("class:won"))
    memories.push("You took first place together.");
  if (s.memories.includes("class:reunion"))
    memories.push("You visited the next class together.");
  return {
    id: "classmate",
    title: "Classmate · " + classmate(s),
    detail:
      c.name +
      " · " +
      c.teacher +
      " set your class a project to design " +
      c.project +
      ".",
    memories,
  };
}
