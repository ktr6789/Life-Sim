import { traitStory } from "./traits";
import { spoken } from "./persona/pronouns";
import { chefStories } from "./chef/state";
import { oddStories } from "./odd/state";
import { lifestyleStories } from "./lifestyle";
import { rivalStory } from "./business";
import { empireStory } from "./empire/state";
import { terraceStory } from "./terrace";
import { partnerStories } from "./cofounder";
import { productStories } from "./product";
import { careerPath, money, type Life } from "./life";
import { sharedMemories } from "./contactHistory";
import { introductionStory, coParent } from "./relationships/connections";
import { contacts, known, city, parentLabel } from "./relationships/shared";
import { boxingStory } from "./boxing";
import { magazineOutcome } from "./schoolMagazine";
import { raceMemory } from "./running";
import { weekendMemory } from "./weekendWork";
import { actingStory } from "./acting";
import { menuStories } from "./menu";
import { bandStory } from "./band";
import { festivalStories } from "./finance";
import { rescueStory } from "./rescue";
import { nightShowStories } from "./nightShow";
import { gossipStory } from "./gossip";
import { classroomStories } from "./classroom";
import { trailStory } from "./trail";
import { summerStories } from "./summers/story";
import { patientStories } from "./patient";
import { loftStory } from "./loft";
import { cornerStories } from "./planning";
import { houseboatStories } from "./lawStory";
import { specialityStories } from "./speciality";
import { apprenticeStories } from "./apprentice";
import { oldProgramStories } from "./oldProgram";
import { assignmentStories } from "./assignments";
import { retirementStory } from "./retirementWork";
import { clinicStory } from "./clinic";
import { degreeStory } from "./university";
import { classStory } from "./secondary";
import { children } from "./relationships/parenting";
import { grandchildStories } from "./relationships/grandchildren";
import { teenMemories } from "./relationships/teenager";
import { leapMemories } from "./relationships/siblingLeap";
import { supportPlan, estateStory, letterStory } from "./laterLife";
import { ambitionStories } from "./ambitions";
import { petStories } from "./pets";
import { equity } from "./property";
import { investmentStory } from "./invest";
import { courtRecord } from "./basketball";
import { footballStory } from "./football";
import { sideStories } from "./matchday/story";
import { civicStories } from "./publicLife";
import { hearingStory } from "./hearing";
import { bookStory } from "./books";
import { penStories } from "./pen/story";
import { filmStory } from "./film";
import { personalitySummary, satisfaction } from "./personality";
import { challengeSummary } from "./challenges";
import { travelStory } from "./holidays";
import { channelStory } from "./social";
import { neighbourStories } from "./neighbours";
import { musicStory } from "./music";
import { museStories } from "./songs/story";
import { siblingStory } from "./relationships/siblings";
import { crimeStories } from "./crime";
import { birthStories } from "./birthright/state";
import { youthStories } from "./youth/state";
import { dropoutStories, home as homeLabel } from "./dropout/state";
import { habitStories } from "./habits";
import { politicsStories } from "./politics";
import { homeStories } from "./homeLife";
import { serviceStories } from "./service";
import { lateStories } from "./lateLife";
import { workingStories } from "./working";
import { raisedGuests, raisedMemories, raisingStories } from "./raising";
import { heartStories } from "./loveLife";
import { beliefStories } from "./belief";
import {
  history as abroadStories,
  location as abroadLocation,
} from "./abroad/state";
import { roofStories } from "./roof/story";
import { mateStories } from "./friends";
import { studentStories } from "./student";
import { conStories } from "./mask";
import { landStories } from "./land";
import { crossStories } from "./cross/state";
import { seaStories } from "./sea/story";
import { pitchStories } from "./pitch/story";
import { teachStories } from "./teach/story";
import { pressStories } from "./press/story";
import { eyeStories } from "./eye/story";
import { marketStories } from "./market/story";
import { spyStories } from "./spy/state";
import { questStories } from "./quest/story";
import { goodStories } from "./good/state";
import { richStories } from "./rich/story";
import { nightStories } from "./nights/story";
import { haulStories } from "./haul/story";
import { labStories } from "./lab/state";
import { tvStories } from "./tv/state";
import { ruleStories } from "./rule/story";
import { fashionStories } from "./fashion/state";
import { medicStories } from "./medic/state";
import { orbitStories } from "./orbit/story";
import { roomsStories } from "./rooms";
import { loveStories } from "./relationships/affair";
import { toyStories } from "./relationships/afterDark";
import { flirtStories } from "./relationships/flirting";
import { caseStory, recoveryStory } from "./justice";

// Both the screen and download use these public details, never the raw journal.
export function storyDetails(life: Life) {
  const work = [
    ...traitStory(life),
    ...homeStories(life),
    careerPath(life).join(" → "),
    homeLabel(life) +
      " · " +
      (life.cash < 0
        ? money(-life.cash) + " owed"
        : money(life.cash) + " in savings"),
  ];
  const rescued = rescueStory(life);
  if (rescued) work.push(rescued);
  const weekend = weekendMemory(life);
  if (life.basketball) work.push(courtRecord(life));
  const gossiped = gossipStory(life);
  if (gossiped) work.push(gossiped);
  const sport = footballStory(life);
  work.push(...sideStories(life));
  if (life.lineage)
    work.push(
      "Generation " +
        life.lineage.generation +
        " · " +
        life.lineage.memory +
        " Inherited savings " +
        money(life.lineage.inheritance) +
        ".",
    );
  if (life.memories.includes("car:delivery"))
    work.push("You took weekend delivery routes in your own vehicle.");
  if (life.memories.includes("school:award"))
    work.push("Your final school results earned a scholarship.");
  const hearing = hearingStory(life);
  const trailed = trailStory(life);
  if (trailed) work.push(trailed);
  work.push(...summerStories(life));
  if (hearing) work.push(hearing);
  if (life.wellness?.stage === "recovered")
    work.push(
      life.memories.includes("health:help")
        ? "Someone close helped with errands during your recovery."
        : "You finished a recovery plan for your wrist.",
    );
  const bandLine = bandStory(life);
  if (bandLine) work.push(bandLine);
  const record = caseStory(life);
  const followed = terraceStory(life);
  if (followed) work.push(followed);
  work.push(...degreeStory(life));
  const raced = loftStory(life);
  if (raced) work.push(raced);
  const clinic = clinicStory(life);
  if (clinic) work.push(clinic);
  if (life.rentals)
    work.push(
      "You bought " +
        (life.rentals.next - 1) +
        " rental " +
        (life.rentals.next === 2 ? "studio" : "studios") +
        " and collected " +
        money(life.rentals.earned) +
        " in rent after monthly costs.",
    );
  if (life.memories.includes("work:burnout"))
    work.push(
      life.memories.includes("work:recovered")
        ? "You recovered from burnout after changing your pace."
        : "Long hours at work led to burnout.",
    );
  work.push(...recoveryStory(life));
  if (record) work.push(record);
  work.push(...serviceStories(life));
  work.push(
    ...crimeStories(life),
    ...loveStories(life),
    ...flirtStories(life),
    ...toyStories(life),
    ...habitStories(life),
  );
  work.push(...heartStories(life), ...beliefStories(life));
  work.push(...mateStories(life));
  work.push(...studentStories(life));
  work.push(...conStories(life));
  work.push(...landStories(life));
  work.push(...seaStories(life));
  work.push(...eyeStories(life));
  work.push(...teachStories(life));
  work.push(...pressStories(life));
  work.push(...marketStories(life));
  work.push(...spyStories(life));
  work.push(...questStories(life));
  work.push(...goodStories(life));
  work.push(...crossStories(life), ...richStories(life));
  work.push(...nightStories(life));
  work.push(...haulStories(life));
  work.push(...chefStories(life));
  work.push(...oddStories(life));
  work.push(...labStories(life));
  work.push(...fashionStories(life));
  work.push(...medicStories(life));
  work.push(...tvStories(life));
  work.push(...orbitStories(life));
  work.push(...roomsStories(life));
  work.push(...roofStories(life));
  work.push(...dropoutStories(life), ...birthStories(life));
  work.push(...youthStories(life));
  const books = bookStory(life);
  if (books) work.push(books);
  work.push(...penStories(life));
  const films = filmStory(life);
  if (films) work.push(films);
  if (life.personality)
    work.push(
      personalitySummary(life) +
        (life.personality.priority ? satisfaction(life) + "." : ""),
    );
  const challenge = challengeSummary(life);
  if (challenge) work.push(challenge);
  const trips = travelStory(life);
  if (trips) work.push(trips);
  const channel = channelStory(life);
  if (channel) work.push(channel);
  work.push(...musicStory(life), ...museStories(life));
  work.push(...civicStories(life), ...politicsStories(life));
  work.push(...ruleStories(life));
  if (sport) work.push(sport);
  work.push(...pitchStories(life));
  const boxed = boxingStory(life);
  if (boxed) work.push(boxed);
  if (city(life) === "Newcastle")
    work.push("You moved from Sydney to Newcastle.");
  else if (life.memories.includes("city:returned"))
    work.push("You came back to Sydney after living in Newcastle.");
  const acted = actingStory(life);
  if (acted) work.push(acted);
  if (city(life) === "Wellington") work.push("You made a home in Wellington.");
  else if (life.memories.includes("city:backFromNZ"))
    work.push("You returned to Australia after living in Wellington.");
  if (life.memories.includes("city:citizen"))
    work.push("You held both Australian and New Zealand citizenship.");
  const investments = investmentStory(life);
  if (investments) work.push(investments);
  if (life.mortgage !== undefined)
    work.push(
      "Home equity " +
        money(equity(life)) +
        (life.mortgage
          ? " · Mortgage " + money(life.mortgage)
          : " · Owned outright"),
    );
  if (life.memories.includes("unit:sold"))
    work.push("You sold your Wattle Street flat and returned to renting.");
  work.push(...workingStories(life));
  work.push(...lifestyleStories(life));
  if (life.memories.includes("housing:temporary"))
    work.push(
      "You stayed in temporary accommodation while you got back on your feet.",
    );
  work.push(...neighbourStories(life));
  if (weekend) work.push(weekend);
  work.push(...festivalStories(life), ...menuStories(life));
  work.push(...nightShowStories(life));
  work.push(...classroomStories(life));
  work.push(...patientStories(life));
  work.push(...cornerStories(life));
  work.push(...houseboatStories(life));
  work.push(...assignmentStories(life), ...specialityStories(life));
  work.push(...apprenticeStories(life));
  work.push(...oldProgramStories(life));
  work.push(...empireStory(life));
  if (life.business)
    work.push(
      "You ran Tideway, a weekend cleaning business, for " +
        life.business.years +
        " full years" +
        (life.business.staffed ? " with Mina on the final roster" : "") +
        ".",
    );
  if (life.business?.stake)
    work.push(
      "You owned " +
        life.business.stake +
        "% of Tideway. " +
        (life.business.managed
          ? "Rowan ran the business."
          : "You stayed in charge."),
    );
  const renewal = rivalStory(life);
  if (renewal) work.push(renewal);
  work.push(...productStories(life));
  work.push(...partnerStories(life));
  if (life.memories.includes("firm:sold"))
    work.push("You sold your stake in Tideway to Rowan.");
  if (life.memories.includes("firm:closed"))
    work.push("You wound up a cleaning business and settled its accounts.");
  if (life.memories.includes("work:transfer"))
    work.push("You transferred to another branch when your workplace closed.");
  if (life.memories.includes("work:redundant"))
    work.push(
      life.memories.includes("work:rehired")
        ? "After redundancy, you found another job at your former rank."
        : "You left paid employment when your workplace closed.",
    );
  if (life.memories.includes("mentor"))
    work.push(
      "You coached the next school fair organisers. They chose you as a referee for their first jobs.",
    );

  const retirement = retirementStory(life);
  if (retirement) work.push(retirement);
  const support = supportPlan(life);
  if (support) work.push(support.story);
  const letter = letterStory(life);
  if (letter) work.push(letter);
  const estate = estateStory(life);
  if (estate) work.push(estate);
  work.push(...raisingStories(life), ...lateStories(life));
  work.push(...abroadStories(life));

  const people: {
    id: string;
    title: string;
    detail: string;
    memories: string[];
  }[] = contacts
    .filter((id) => known(life, id))
    .map((id) => {
      const parent = id === "mum" || id === "dad";
      const role = parent ? parentLabel(life, id) : "";
      const name = life.people[id].name;
      return {
        id,
        title: parent ? role + " · " + name : name,
        detail: parent
          ? life.age >= life.end && life.people[id].lostAt > life.age
            ? role + " outlived you."
            : "You lost " + role + " at " + life.people[id].lostAt + "."
          : id === "friend"
            ? "You met during your school years."
            : introductionStory(life.connections?.active ?? "original"),
        memories: sharedMemories(life, id),
      };
    });
  for (const r of life.connections?.others ?? []) {
    const memories = [...r.memories];
    if (r.person === coParent(life) && life.memories.includes("mail:rest"))
      memories.push("mail:rest");
    people.push({
      id: "contact:" + r.id,
      title: r.person.name,
      detail: introductionStory(r.id),
      memories: sharedMemories(
        { ...life, people: { ...life.people, peer: r.person }, memories },
        "peer",
      ),
    });
  }
  const classmate = classStory(life);
  if (classmate) people.push(classmate);
  const sibling = siblingStory(life);
  if (sibling)
    people.push({
      ...sibling,
      memories: [...sibling.memories, ...leapMemories(life)],
    });
  for (const child of children(life)) {
    if (child.age < 0) continue;
    const memories = [];
    if (child.stories) memories.push("You shared stories as they grew up.");
    if (child.projects) memories.push("You built things together.");
    memories.push(...teenMemories(life, child));
    memories.push(...raisedMemories(life, child.id));
    if (child.age >= 18) memories.push("At 18 they chose " + child.path + ".");
    if (child.id === "child" && life.memories.includes("promise:kit:kept"))
      memories.push("You helped pay for their first equipment.");
    if (child.id === "child" && life.memories.includes("promise:kit:changed"))
      memories.push("You found second-hand equipment together.");
    if (child.id === "child" && life.memories.includes("promise:kit:missed"))
      memories.push("They asked for space after a forgotten promise.");
    people.push({
      id: child.id,
      title: "Child · " + child.name,
      detail:
        child.adoptedAt !== null
          ? `You adopted ${child.name} at age ${child.adoptedAt}${child.solo ? "" : " with " + coParent(life).name}.`
          : child.solo
            ? `You welcomed ${child.name} at ${child.born} on your own.`
            : `You welcomed ${child.name} at ${child.born} with ${coParent(life).name}.`,
      memories,
    });
  }
  people.push(...raisedGuests(life), ...grandchildStories(life));
  return {
    name: life.name,
    lifespan:
      (life.sandbox ? "Sandbox · " : "") +
      (abroadLocation(life) ?? city(life)) +
      " · " +
      life.age +
      " years",
    school: magazineOutcome(life),
    race: raceMemory(life),
    ambitions: ambitionStories(life),
    pets: petStories(life),
    work,
    people,
  };
}

export const storyVersion = 1;
export function storySnapshot(life: Life): {
  version: number;
  name: string;
  lifespan: string;
  text: string;
  plain?: string;
} {
  const story = storyDetails(life);
  const written = [
    "Years Between",
    story.name,
    story.lifespan,
    "",
    "Work and home",
    ...story.work,
    ...(story.pets.length ? ["", "Pets", ...story.pets] : []),
    ...(story.ambitions.length
      ? ["", "Personal ambitions", ...story.ambitions]
      : []),
    ...(story.race ? ["", "By the bay", story.race] : []),
    ...(story.school ? ["", "Back at school", story.school] : []),
    "",
    "People in your story",
    ...story.people.flatMap((person) => [
      "",
      person.title,
      person.detail,
      ...person.memories.map((line) => "• " + line),
    ]),
    "",
  ].join("\n");
  const text = spoken(life).say(written);
  // A kept story can be read later with NSFW content off, so it carries both versions.
  const plain: string | undefined = life.nsfw
    ? storySnapshot({ ...life, nsfw: false }).text
    : undefined;
  return {
    version: storyVersion,
    name: story.name,
    lifespan: story.lifespan,
    text,
    ...(plain && plain !== text ? { plain } : {}),
  };
}
