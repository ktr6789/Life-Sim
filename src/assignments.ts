import type { Choice, Life } from "./life";
import { trainedSkill, trainingLabel } from "./training";

type Assignment = {
  title: string;
  brief: string;
  cover: [string, string];
  teach: [string, string];
};

const assignments: Record<string, Assignment> = {
  "nursing:1": {
    title: "A familiar voice",
    brief: "A new ward opens and families keep calling the wrong desk.",
    cover: [
      "Cover the phones",
      "You spent the evening helping families find their way through the new building.",
    ],
    teach: [
      "Coach the welcome team",
      "You taught volunteers how to guide a visitor from the bus stop to the right lift.",
    ],
  },
  "nursing:2": {
    title: "A first handover",
    brief:
      "A group of students wants to practise speaking up during a busy shift.",
    cover: [
      "Run a practice shift",
      "You played a patient who had lost both hearing aids and a very large hat.",
    ],
    teach: [
      "Prepare student leaders",
      "Your students ran their own rehearsal and left room for the quietest voice.",
    ],
  },
  "nursing:3": {
    title: "The night room",
    brief:
      "The staff room is closing for repairs during the busiest month of the year.",
    cover: [
      "Set up a quiet space",
      "You borrowed a seminar room and found a sofa that fit through the door.",
    ],
    teach: [
      "Guide the shift leads",
      "The team planned overlapping breaks. For the first time in weeks everyone ate a hot dinner.",
    ],
  },
  "planning:1": {
    title: "Two stops too far",
    brief: "The last bus leaves before the market traders can pack up.",
    cover: [
      "Ride the evening route",
      "You rode the bus with a stopwatch and found room for a later departure.",
    ],
    teach: [
      "Teach a travel survey",
      "The interns discovered a whole shift of cleaners walking home after midnight.",
    ],
  },
  "planning:2": {
    title: "One square of shade",
    brief: "A playground has plenty of benches and nowhere cool to sit.",
    cover: [
      "Draw a shade plan",
      "You traced the shade of the old fig tree and shifted the benches.",
    ],
    teach: [
      "Coach local students",
      "The students built a cardboard park and moved a torch around it to track the sun.",
    ],
  },
  "planning:3": {
    title: "Under the railway",
    brief: "A disused tunnel could connect two neighbourhoods.",
    cover: [
      "Lead a site walk",
      "You took both neighbourhoods through the tunnel. They met in the middle with matching picnic baskets.",
    ],
    teach: [
      "Train two facilitators",
      "The new facilitators set up a shared map at each entrance and swapped them at lunch.",
    ],
  },
  "law:1": {
    title: "The unread lease",
    brief: "Forty tenants have a week to sign a lease nobody understands.",
    cover: [
      "Read every page",
      "You read all forty leases. Number thirty-one had someone’s shopping list stapled inside.",
    ],
    teach: [
      "Run a lease night",
      "You taught the tenants to spot a bad clause. They found two you had missed.",
    ],
  },
  "law:2": {
    title: "A will at the kitchen table",
    brief:
      "Three siblings can’t agree on who should have their mother’s piano.",
    cover: [
      "Mediate the evening",
      "You kept everyone talking until midnight. The piano will spend four months a year in each house.",
    ],
    teach: [
      "Coach a new mediator",
      "Your trainee asked who could actually play. Nobody could, and the mood lifted.",
    ],
  },
  "law:3": {
    title: "The river agreement",
    brief:
      "A rowing club, a farm and a ferry all claim the same stretch of river.",
    cover: [
      "Draft the agreement",
      "You drafted a timetable for the river. The ducks were not consulted and did not comply.",
    ],
    teach: [
      "Guide the junior team",
      "The juniors met everyone on the ferry. By the third crossing they had a deal.",
    ],
  },
  "radio:1": {
    title: "A silent studio",
    brief: "A storm has knocked out the studio link before drive time.",
    cover: [
      "Run a phone-in",
      "You hosted drive time from a phone in a parked car.",
    ],
    teach: [
      "Teach field recording",
      "Your trainee captured a whole street counting down to the return of power.",
    ],
  },
  "radio:2": {
    title: "The last ferry",
    brief: "A ferry captain is retiring after forty years on the harbour.",
    cover: [
      "Broadcast from the deck",
      "You rode the final crossing with a microphone tucked inside a woolly sock.",
    ],
    teach: [
      "Coach an interviewer",
      "You taught a reporter to let the silence run. The captain finally admitted who painted the anchor pink.",
    ],
  },
  "radio:3": {
    title: "An hour to fill",
    brief: "The overnight show needs a new format.",
    cover: [
      "Host the pilot",
      "You took calls from bakers as the first loaves came out.",
    ],
    teach: [
      "Train new hosts",
      "Your new hosts handed the microphone to the night shift at the fruit market.",
    ],
  },
  "boats:1": {
    title: "A borrowed sail",
    brief: "A school fleet needs its boats ready for Saturday.",
    cover: [
      "Repair the tillers",
      "You turned a rack of timber offcuts into six matching tillers.",
    ],
    teach: [
      "Run a workshop",
      "The students carved their initials into the tillers they made.",
    ],
  },
  "boats:2": {
    title: "Launch day",
    brief: "Two crews need the same slipway at dawn.",
    cover: [
      "Take the early shift",
      "You launched the first boat under a sky full of stars.",
    ],
    teach: [
      "Train a launch crew",
      "You coached the apprentices through their first launch. Nobody got wet.",
    ],
  },
  "boats:3": {
    title: "An old racing hull",
    brief: "A family wants to save a wooden racer from the scrap heap.",
    cover: [
      "Survey the hull",
      "You found the original builder’s stamp beneath six coats of paint.",
    ],
    teach: [
      "Teach restoration",
      "Your apprentices steamed a new rib to match the old curve.",
    ],
  },
  "marine:1": {
    title: "A low tide window",
    brief: "A rock pool survey has just two hours left.",
    cover: [
      "Count the snails",
      "You counted snails until the sea covered your boots.",
    ],
    teach: [
      "Teach sampling",
      "You showed a class how much life can fit inside a square of string.",
    ],
  },
  "marine:2": {
    title: "A reef goes quiet",
    brief: "A reef recorder has gone silent.",
    cover: [
      "Recover the recorder",
      "You found a tiny octopus living behind the microphone.",
    ],
    teach: [
      "Coach the lab",
      "You helped an intern hear the difference between static and snapping shrimp.",
    ],
  },
  "marine:3": {
    title: "An atlas of kelp",
    brief: "A coastal atlas is missing its final stretch of shoreline.",
    cover: [
      "Map the inlet",
      "You charted a ribbon of kelp along the edge of the inlet.",
    ],
    teach: [
      "Train local divers",
      "You taught divers to photograph the same patch of kelp every summer.",
    ],
  },
  "finance:1": {
    title: "The missing matinee",
    brief:
      "The theatre sold out on Saturday but the weekly figures show an empty house at two.",
    cover: [
      "Trace the ticket sales",
      "You found the matinee receipts filed under the rehearsal date.",
    ],
    teach: [
      "Walk a clerk through the ledger",
      "You showed the box office clerk how to match the ticket stubs to each performance. A whole matinee turned up.",
    ],
  },
  "finance:2": {
    title: "Two opening nights",
    brief:
      "Two galleries have both budgeted for the full cost of a shared exhibition.",
    cover: [
      "Split the shared costs",
      "You sat down with both galleries and found room in the budget for a travelling exhibit.",
    ],
    teach: [
      "Pair the gallery analysts",
      "You helped two analysts draw up a shared exhibition budget. They spotted a double booking for the string quartet.",
    ],
  },
  "finance:3": {
    title: "The last ferry",
    brief:
      "The board wants to know what it costs to keep the island museum open until the last ferry.",
    cover: [
      "Present the evening figures",
      "You took the evening figures to the board. A trial of late openings brought the island shift workers through the doors.",
    ],
    teach: [
      "Rehearse with the managers",
      "You coached the museum managers through their first board presentation. They answered every question about overtime.",
    ],
  },
  "education:1": {
    title: "The evening class",
    brief:
      "A bus route has changed. Half your evening students now arrive after the first exercise.",
    cover: [
      "Run a second session",
      "You repeated the opening exercise after the last bus arrived. Everyone finished the course.",
    ],
    teach: [
      "Train peer tutors",
      "Your peer tutors put a catch-up table by the door. Students started arriving with questions for each other.",
    ],
  },
  "education:2": {
    title: "A classroom without walls",
    brief: "The campus roof is leaking and exams start on Monday.",
    cover: [
      "Book the town hall",
      "You turned a town hall into an exam room before breakfast.",
    ],
    teach: [
      "Coach the staff",
      "You helped the team build take-home assessments. One learner submitted a working model of the roof.",
    ],
  },
  "education:3": {
    title: "Graduation night",
    brief: "The student speakers have lost their rehearsal room.",
    cover: [
      "Host a rehearsal",
      "You opened your office for rehearsals and served tea from a trophy.",
    ],
    teach: [
      "Coach the speakers",
      "You taught nervous speakers to find a friendly face in the crowd. On the night they all looked at you.",
    ],
  },
  "food:1": {
    title: "A bus at opening time",
    brief:
      "A tour bus is coming ten minutes before opening. Your new barista has never handled a queue.",
    cover: [
      "Open early",
      "You opened early and made thirty flat whites before the first regular walked in.",
    ],
    teach: [
      "Coach the barista",
      "You taught the new barista to group orders by milk. By the last latte you were taking instructions from them.",
    ],
  },
  "food:2": {
    title: "The wedding breakfast",
    brief:
      "A couple booked the entire café. Their guests need to make the nine o’clock ferry.",
    cover: [
      "Run breakfast service",
      "You ran breakfast by the ferry timetable. The bride waved her last piece of toast from the deck.",
    ],
    teach: [
      "Train a shift leader",
      "Your shift leader drew a seating chart on the counter in chalk. Every guest made the ferry.",
    ],
  },
  "food:3": {
    title: "Two sites, one kitchen",
    brief:
      "A burst pipe has closed one kitchen. Its neighbours can share theirs if someone coordinates both menus.",
    cover: [
      "Coordinate both cafés",
      "You ran two cafés from one kitchen and delivered the last tray of sandwiches yourself.",
    ],
    teach: [
      "Pair the managers",
      "You showed both managers how to share a prep list. They kept swapping recipes long after the pipe was fixed.",
    ],
  },
  "tech:2": {
    title: "The first ticket sale",
    brief:
      "The theatre is opening online bookings. The junior developer who built the seat map wants to help with launch.",
    cover: [
      "Take the launch shift",
      "You stayed late for the theatre launch. The first seat sold was the one behind a pillar.",
    ],
    teach: [
      "Rehearse the launch",
      "You practised a sold-out show with the junior developer. They spotted two families trying to book the same row.",
    ],
  },
  "tech:3": {
    title: "Moving day for the library",
    brief:
      "The library is switching catalogues overnight. A team of engineers has to account for every book by morning.",
    cover: [
      "Lead the overnight move",
      "You stayed until dawn checking the library catalogue. The first book borrowed was about getting more sleep.",
    ],
    teach: [
      "Coach the team",
      "You asked each engineer to find a childhood favourite in the new catalogue. One missing picture book led them to an entire lost shelf.",
    ],
  },
  "trade:2": {
    title: "Lights for opening night",
    brief:
      "The community hall is reopening. The caretaker needs to learn the stage controls before the dress rehearsal.",
    cover: [
      "Run the rehearsal",
      "You worked the hall’s first rehearsal and gave a very small tree a very large spotlight.",
    ],
    teach: [
      "Train the caretaker",
      "You taught the caretaker to run the lights. Their first sunset earned a round of applause.",
    ],
  },
  "trade:3": {
    title: "A school over summer",
    brief:
      "Three crews are sharing one school site. The principal needs a plan that leaves the holiday club room open.",
    cover: [
      "Rework the schedule",
      "You spent Saturday rearranging the school works. The holiday club sent a thank-you card covered in glitter.",
    ],
    teach: [
      "Guide the crew leaders",
      "You put three crew leaders around a school map with coloured pencils. Their plan kept the holiday club open all summer.",
    ],
  },
};

function result(s: Life, key: string) {
  if (s.memories.includes("assignment:cover:" + key))
    return assignments[key].cover[1];
  if (s.memories.includes("assignment:teach:" + key))
    return assignments[key].teach[1];
}

export function assignmentStories(s: Life) {
  return Object.keys(assignments).flatMap((key) => result(s, key) ?? []);
}

export function assignmentOffer(s: Life, retirementAge: number): Choice | null {
  const key = s.track + ":" + s.rank;
  const task = assignments[key];
  if (
    !task ||
    s.age < 18 ||
    s.age >= retirementAge ||
    s.energy < 20 ||
    result(s, key)
  )
    return null;
  return {
    title: task.title,
    text:
      task.brief +
      " Either job costs 20 energy. You can do one assignment before your next promotion or retirement.",
    options: {
      "assignment:cover": task.cover[0] + " · $600",
      "assignment:teach":
        task.teach[0] + " · " + trainingLabel(s.skill, "assignment:teach"),
      "assignment:defer": "Decide later",
    },
  };
}

export function finishAssignment(s: Life, id: string, retirementAge: number) {
  if (id === "assignment:defer") return true;
  if (!assignmentOffer(s, retirementAge)) return false;
  if (id === "assignment:cover") s.cash += 600;
  else if (id === "assignment:teach") s.skill = trainedSkill(s.skill, id);
  else return false;
  s.energy -= 20;
  const key = s.track + ":" + s.rank;
  s.memories.push(id + ":" + key);
  s.log.push({ age: s.age, text: result(s, key)! });
  return true;
}
