import { develop, type Traits } from "./traits";
import { chefAction, chefPlan, chefBirthday } from "./chef";
import { oddAction, oddPlan, oddBirthday } from "./odd";
import {
  canChef,
  onChef,
  chefYear,
  reconcileChef,
  type Chef,
} from "./chef/state";
import { canOdd, onOdd, oddYear, reconcileOdd, type Odd } from "./odd/state";
import {
  canSail,
  seaPlan,
  seaAction,
  reconcileSea,
  seaYear,
  atSea,
  type Sea,
} from "./sea";
import {
  crossAction,
  crossBirthday,
  pathBirthday,
  type Crossed,
} from "./cross";
import type { Look } from "./look/drawing";
import type { Gender } from "./persona/gender";
import { giftAction, timeTogether, type Tastes } from "./persona/tastes";
import {
  canGossip,
  gossipPlan,
  gossipYear,
  postGossip,
  type Gossip,
} from "./gossip";
import {
  birthLabel,
  birthPlan,
  birthYear,
  birthBirthday,
  birthAction,
} from "./birthright";
import type { Birthright } from "./birthright/state";
import { youthAction, youthBirthday } from "./youth";
import { canPlan, menu as youthMenu } from "./youth/plans";
import { youthStories, type Youth } from "./youth/state";
import {
  type Dropout,
  dropoutAction,
  dropoutOptions,
  dropoutPlan,
  dropoutYear,
  landValue,
  notice,
  reconcile,
  reviewOptions,
} from "./dropout";
import {
  canSupport,
  followTerrace,
  terracePlan,
  terraceYear,
  type Terrace,
} from "./terrace";
import { exYear, exBirthday, exAction, type Ex } from "./relationships/exes";
import { canTrail, trailPlan, trailYear, walkTrail, type Trail } from "./trail";
import { babyAction } from "./relationships/pregnancy";
import {
  type Composer,
  type Channel,
  socialAction,
  socialPlan,
  socialYear,
} from "./social";
import {
  type Budget,
  familyBudget,
  extrasPlan,
  spendExtras,
  payGraduation,
} from "./familyBudget";
import {
  type Interest,
  type Personality,
  reflectYear,
  reflect,
  interests,
} from "./personality";
import { leftOut, yearRoll, paces } from "./storyMix";
import { ordinaryYear } from "./ordinary";
import { passingYear } from "./passing";
import {
  owed,
  rememberYear,
  restYear,
  pathTurns,
  takeTurns,
  type Turn,
} from "./turns";
import { lately, vary } from "./wording";
import {
  bigWorth,
  reconcileRooms,
  roomsAction,
  roomsBirthday,
  upkeep,
  type Rooms,
} from "./rooms";
import { schoolYear, playOptions, playTogether, shareGame } from "./childhood";
import { type Music, musicPlan, perform, musicYear } from "./music";
import {
  canMuse,
  museAction,
  museBirthday,
  museYear,
  type Muse,
} from "./songs";
import {
  changeHome,
  neighbourAction,
  neighbourOffer,
  neighbourYear,
  type Neighbour,
} from "./neighbours";
import {
  type Rentals,
  rentPlan,
  rentYear,
  rentalIncome,
  rentalValue,
  manageRental,
  vacancy,
} from "./rentals";
import {
  classAction,
  classPlan,
  comparingSchools,
  schoolPlan,
  schoolProject,
  enrolSchool,
} from "./secondary";
import {
  type Workload,
  canSchedule,
  income,
  schedulePlan,
  setHours,
  workloadYear,
} from "./workload";
import {
  type Degree,
  degreePlan,
  debtPlan,
  degreeDue,
  repayment,
  tuitionYear,
  universityOption,
  attend,
} from "./university";
import {
  type Connections,
  connectionActions,
  browse,
  introductions,
  switchContact,
} from "./relationships/connections";
import {
  jobless,
  lifestyle,
  lifestyleAction,
  lifestyleBirthday,
  lifestyleCost,
  lifestyleLabel,
  lifestylePlan,
  lifestyleYear,
  promotion,
  spending,
  trackRole,
  type Living,
} from "./lifestyle";
import { continueChild, successor, type Lineage } from "./legacy";
import { canLoft, loftPlan, loftYear, runLoft, type Loft } from "./loft";
import { empirePlan, empireAction } from "./empire";
import { empireWorth, type Empire } from "./empire/state";
import { empireYear, settleEstate, familyFirm } from "./empire/year";
import {
  delivery,
  deliver,
  garage,
  garageAction,
  vehicleCost,
  vehicleEquity,
  vehicleYear,
  type Vehicle,
} from "./vehicle";
import {
  addSibling,
  siblingYear,
  siblingActions,
  siblingPlan,
  siblingTime,
  type Sibling,
  type SiblingKind,
} from "./relationships/siblings";
import {
  schoolResults,
  schoolOffers,
  selectSubject,
  subjectPlan,
  award,
  qualificationAge,
  type Report,
} from "./schoolResults";
import {
  careers,
  careerPath,
  studyOption,
  studyDue,
  study,
  coursePlan,
  type Course,
  type PastJob,
} from "./careers";
import { duePromises } from "./relationships/promises";
import {
  boxingPlan,
  boxingYear,
  canBox,
  doBoxing,
  type Boxing,
} from "./boxing";
import type { Sandbox } from "./sandbox";
import {
  type Pet,
  type Paws,
  companion,
  petActions,
  petChoice,
  finishPet,
  petBirthday,
  pawsBirthday,
  petLoss,
} from "./pets";
import {
  ambitionChoice,
  ambitionOptions,
  ambitionYear,
  finishAmbition,
} from "./ambitions";
import {
  supportPlan,
  laterOptions,
  laterChoice,
  laterBirthday,
  finishLater,
} from "./laterLife";
import {
  commitmentChoice,
  establishedCouple,
  finishCommitment,
} from "./relationships/commitment";

import {
  inbox,
  inboxFollowUp,
  readMessage,
  reply,
} from "./relationships/inbox";
import {
  childActions,
  children,
  adoptionActions,
  adoptionPlans,
  finishAdoption,
  careCost,
  childMilestone,
  familyPlans,
  finishFamily,
} from "./relationships/parenting";
import { canRace, raceDay, finishRace, goRunning } from "./running";
import {
  type Business,
  businessEquity,
  businessPlan,
  changeBusiness,
  payrollRisk,
  tradeYear,
} from "./business";
import {
  actingPlan,
  actingYear,
  canAct,
  playPart,
  type Acting,
} from "./acting";
import { weekendOffer, finishWeekend } from "./weekendWork";
import {
  chooseCare,
  healthCost,
  healthPlan,
  healthYear,
  needsCare,
  type Wellness,
} from "./health";
import {
  caseAvailable,
  caseDue,
  casePlan,
  rebuilding,
  rebuild,
  mediationReply,
  loseJob,
  resolveCase,
  type Incident,
} from "./justice";
import {
  away,
  crimeAction,
  crimeActions,
  crimeBirthday,
  crimeDeath,
  crimeMenu,
  crimeYear,
  inside,
  onRun,
  prisonActions,
  prisonPlan,
  runActions,
  streetLife,
  wrongedBirthday,
  type Crime,
  type Shadow,
} from "./crime";
import { investigation } from "./crime/law";
import {
  gamblingPlan,
  substancePlan,
  habitAction,
  habitActions,
  habitBirthday,
  habitPlan,
  habitYear,
  type Habits,
} from "./habits";
import {
  atHome,
  homeAction,
  homeActions,
  homeBirthday,
  homeIncome,
  homePension,
  homeRetirement,
  homeYear,
  homeJob,
  leaveHome,
  openHome,
  type HomeLife,
} from "./homeLife";
import {
  fallen,
  isBranch,
  pension,
  serviceAction,
  serviceBirthday,
  serviceDue,
  serviceOption,
  servicePlan,
  serviceYear,
  type Service,
} from "./service";
import {
  funeral,
  lateAction,
  lateBirthday,
  lateCost,
  lateDeath,
  lateOptions,
  latePlan,
  lateReview,
  lateYear,
  placeCost,
  reconcileLate,
  type Late,
} from "./lateLife";
import {
  raisingAction,
  raisingBirthday,
  raisingLabel,
  raisingPlan,
  raisingYear,
  type Raising,
} from "./raising";
import {
  beliefAction,
  beliefBirthday,
  beliefIncome,
  beliefLabel,
  beliefOptions,
  beliefPlan,
  beliefYear,
  calling,
  communal,
  dropStale,
  reconcileBelief,
  vocation,
  type Belief,
} from "./belief";
import {
  canLove,
  heartAction,
  heartBirthday,
  heartLabel,
  heartPlan,
  heartYear,
  type LoveLife,
} from "./loveLife";
import {
  canMeet,
  mateAction,
  mateBirthday,
  matesLabel,
  matesPlan,
  mateYear,
  type Friends,
} from "./friends";
import {
  canStudy,
  studentAction,
  studentBirthday,
  studentLabel,
  studentPlan,
  studentYear,
  type Student,
} from "./student";
import {
  loveAction,
  loveBirthday,
  loveYear,
  nightPlan,
  type Lovers,
} from "./relationships/affair";
import {
  flirtBirthday,
  flirtYear,
  intimateChoice,
  withoutNight,
  wanted,
  type Sparks,
} from "./relationships/flirting";
import { bedAction, startBed, type Bed } from "./relationships/bedroom";
import {
  canShop,
  shopAction,
  shopPlan,
  type Toy,
} from "./relationships/afterDark";
import {
  awaitingFestival,
  filmPlan,
  filmAction,
  filmYear,
  type Subject,
  type Studio,
} from "./film";
import {
  civicAction,
  civicPlan,
  councilYear,
  pendingBudget,
  type Civic,
  type Policy,
} from "./publicLife";
import {
  canHoop,
  cupPlan,
  playCup,
  paySportsGrant,
  type Basketball,
} from "./basketball";
import { canSign, footballPlan, playFootball, type Football } from "./football";
import { sideAction, sideActions, sideYear, unfinished } from "./matchday";
import type { Sides } from "./matchday/side";
import { relocation, changeCity, localPay } from "./relocation";
import {
  abroadPlan,
  abroadAction,
  abroadBirthday,
  abroadYear,
  atDistance,
  farBirthday,
} from "./abroad";
import { rent as abroadRent, food as abroadFood } from "./abroad/local";
import { statePension as abroadPension } from "./lifestyle/wages";
import {
  current as overseasStay,
  location as abroadLocation,
  type Stay,
} from "./abroad/state";
import {
  branchClosure,
  closureAge,
  exchange,
  holdings,
  investYear,
  trade,
  type Portfolio,
} from "./invest";

import {
  equity,
  advanceLoan,
  changeProperty,
  ownershipCost,
  propertyPlan,
} from "./property";
import { parliamentYear, pendingVote, type Parliament } from "./parliament";
import {
  canEnter,
  lawIncome,
  politicsAction,
  politicsBirthday,
  politicsLabel,
  politicsPlan,
  politicsYear,
  serving,
  type Politics,
} from "./politics";
import {
  canRoof,
  reconcileRoof,
  roofAction,
  roofBirthday,
  roofCost,
  roofPlan,
  roofYear,
  type Roof,
} from "./roof";
import {
  canCon,
  conAction,
  conBirthday,
  conBrush,
  conLabel,
  conPlan,
  conYear,
  reconcileCon,
  type Con,
} from "./mask";
import {
  canFarm,
  inheritLand,
  landAction,
  landBirthday,
  landBrush,
  landEquity,
  landEstate,
  landLabel,
  landPlan,
  landYear,
  farmCost,
  farmDrive,
  fieldsOf,
  joinFarm,
  moveIn,
  reconcileLand,
  type Land,
} from "./land";
import {
  canQuest,
  questAction,
  questPlan,
  questYear,
  type Quest,
} from "./quest";
import {
  canHaul,
  haulAction,
  haulBirthday,
  haulPlan,
  haulYear,
  type Haul,
} from "./haul";
import {
  canPress,
  pressPlan,
  pressYear,
  pressAction,
  pressBirthday,
  type Press,
} from "./press";
import {
  canPitch,
  pitchAction,
  pitchBirthday,
  pitchYear,
  type Pitch,
} from "./pitch";
import {
  canEye,
  eyePlan,
  eyeAction,
  eyeYear,
  eyeBirthday,
  reconcileEye,
  type Eye,
} from "./eye";
import {
  canMarket,
  marketAction,
  marketBirthday,
  marketEstate,
  marketPlan,
  marketWorth,
  marketYear,
  reconcileMarket,
  type Market,
} from "./market";
import {
  canSpy,
  spyAction,
  spyBirthday,
  spyPlan,
  spyYear,
  type Spy,
} from "./spy";
import {
  canGood,
  goodPlan,
  goodAction,
  goodYear,
  reconcileGood,
  type Good,
} from "./good";
import {
  canRich,
  inheritRich,
  reconcileRich,
  richAction,
  richBirthday,
  richEstate,
  richPlan,
  richWorth,
  richYear,
  type Rich,
} from "./rich";
import {
  nightAction,
  nightBirthday,
  nightChoice,
  nightIncome,
  nightLabel,
  nightsMenu,
  nightRites,
  nightWorth,
  nightYear,
  reconcileNights,
  type Nights,
} from "./nights";
import {
  aloft,
  canOrbit,
  comingDown,
  offWorld,
  onStaff,
  orbitAction,
  orbitBirthday,
  orbitDeath,
  orbitLabel,
  orbitPlan,
  orbitYear,
  reconcileOrbit,
  type Orbit,
} from "./orbit";
import { labAction, labPlan } from "./lab";
import { canLab, labYear, type Lab } from "./lab/state";
import { labBirthday } from "./lab/events";
import {
  canRule,
  ruleAction,
  ruleBirthday,
  ruleLabel,
  rulePlan,
  ruleYear,
  settled,
  type Rule,
} from "./rule";
import {
  canFashion,
  fashionAction,
  fashionBirthday,
  fashionPlan,
  fashionYear,
  type Fashion,
} from "./fashion";
import { medicAction, medicPlan } from "./medic";
import {
  canMedic,
  medicYear,
  reconcileMedic,
  onRounds,
  type Medic,
} from "./medic/state";
import { medicBirthday } from "./medic/events";
import { tvAction, tvBirthday, tvPlan } from "./tv";
import { chartYear, type Charts } from "./desk/charts";
import { canTv, onTv, reconcileTv, tvYear, type Tv } from "./tv/state";
import { bookAction, bookPlan, bookYear, type Books } from "./books";
import { canPen, penAction, penBirthday, penYear, type Pen } from "./pen";
import { canVisitClinic, clinicPlan, runClinic } from "./clinic";
import { hasTeam, teamPlan, finishTeam, mentored } from "./team";
import {
  grandchildActions,
  grandchildNews,
  grandchildPlan,
  grandchildYear,
  visitGrandchild,
} from "./relationships/grandchildren";
import {
  teenActions,
  teenNews,
  teenPlan,
  teenReply,
} from "./relationships/teenager";
import {
  specialityAction,
  specialityOffer,
  type Speciality,
} from "./speciality";
import { bandPlan, bandYear, canBand, playBand, type Band } from "./band";
import { addDish, menuOffer, menuYear } from "./menu";
import {
  shunned,
  vouched,
  workAction,
  workBirthday,
  workingLabel,
  workingPlan,
  workingYear,
  type Working,
} from "./working";
import {
  festivalAction,
  festivalOffer,
  festivalYear,
  type Festival,
} from "./finance";
import {
  nightShowAction,
  nightShowOffer,
  nightShowYear,
  type NightShow,
} from "./nightShow";
import {
  canRescue,
  rescuePlan,
  rescueYear,
  runRescue,
  type Rescue,
} from "./rescue";
import {
  canTeach,
  teachAction,
  teachBirthday,
  teachPlan,
  teachYear,
  type Teach,
} from "./teach";
import { classroomAction, classroomOffer, type Classroom } from "./classroom";
import { patientAction, patientOffer, type Patient } from "./patient";
import {
  apprenticeAction,
  apprenticeOffer,
  apprenticeYear,
  type Apprentice,
} from "./apprentice";
import { cornerAction, cornerOffer, cornerYear, type Corner } from "./planning";
import {
  oldProgramAction,
  oldProgramOffer,
  oldProgramYear,
  type OldProgram,
} from "./oldProgram";
import {
  houseboatAction,
  houseboatOffer,
  houseboatYear,
  type Houseboat,
} from "./lawStory";
import { assignmentOffer, finishAssignment } from "./assignments";
import { trainedSkill } from "./training";
import {
  type Mind,
  supportMenu,
  supportAction,
  wellbeingYear,
} from "./wellbeing";
import {
  type Application,
  listings,
  canBrowse,
  applyForRole,
  reference,
} from "./jobs";
import {
  arrangements,
  arrange,
  familyNotice,
} from "./relationships/parentCare";
import { bulletin, respondToNews } from "./news";
import { type Challenge, checkRun } from "./challenges";
import { type Bank, bankYear, banking, bankPlan } from "./bank";
import { type Holiday, holidayPlan, canBook, bookHoliday } from "./holidays";
import {
  canSummer,
  summerAction,
  summerBirthday,
  summerYear,
  type Summers,
} from "./summers";
import { canTravel, planTrip, finishTrip } from "./travel";
import {
  canReturnToWork,
  retirementAge,
  contractFee,
  retirementOffer,
  finishRetirementWork,
  mentorReply,
} from "./retirementWork";
import { magazineRequest, magazineOutcome } from "./schoolMagazine";
import { anniversary, datePlans, finishDate, returnInvitation } from "./dates";
import {
  closeMoney,
  moneyTalk,
  moneyReply,
  moneyYear,
  reservedMoney,
  pendingMoney,
} from "./relationships/sharedMoney";
import { socialOptions, interact } from "./people";
import {
  contacts,
  currentHousing,
  sharesHome,
  city,
  rentIn,
  livingCosts,
  money,
  household,
  familyParents,
  type Household,
  createPeople,
  clamp,
  type People,
} from "./relationships/shared";
import {
  eligible,
  partnerYear,
  partnerCheckIn,
  dinnerInvitation,
} from "./relationships/romance";
import { activityInvitation, closeToPeer } from "./relationships/peer";
import {
  canPlanDinner,
  dinnerPlans,
  finishDinner,
} from "./relationships/groupDinner";
import {
  familyBirthday,
  familyRequest,
  marketCheckIn,
} from "./relationships/parents";
import {
  writingRequest,
  reviewOffer,
  playerFeedback,
} from "./relationships/friendship";

export type Choice = {
  application?: Application;
  hobby?: Interest;
  holiday?: Holiday;
  composer?: Composer;
  musicPage?: number;
  rentalId?: number;
  rentalPage?: number;
  degreeTrack?: Degree["track"];
  subject?: Subject;
  campaign?: "run" | "national" | Policy;
  message?: string;
  title: string;
  text: string;
  options: Record<string, string>;
};
export type Life = {
  traits?: Traits;
  trail?: Trail;
  summers?: Summers;
  birthright?: Birthright;
  youth?: Youth;
  // Spending, tax and slower careers. Lives begun before those rules don’t have it.
  living?: Living;
  roof?: Roof;
  working?: Working;
  dropout?: Dropout;
  terrace?: Terrace;
  late?: Late;
  raising?: Raising;
  sandbox?: Sandbox;
  pets?: Pet[];
  paws?: Paws;
  loft?: Loft;
  business?: Business;
  empire?: Empire;
  mortgage?: number;
  inspection?: "sound" | "leak" | "credit" | "pending";
  rentals?: Rentals;
  movedIn?: number;
  neighbour?: Neighbour;
  // Optional stories this life leaves out. See storyMix.ts.
  missing?: string[];
  portfolio?: Portfolio;
  basketball?: Basketball;
  football?: Football;
  sides?: Sides;
  pitch?: Pitch;
  parliament?: Parliament;
  civic?: Civic;
  politics?: Politics;
  books?: Books;
  pen?: Pen;
  studio?: Studio;
  challenge?: Challenge;
  gossip?: Gossip;
  mind?: Mind;
  bank?: Bank;
  personality?: Personality;
  channel?: Channel;
  music?: Music;
  muse?: Muse;
  incident?: Incident;
  rescue?: Rescue;
  degree?: Degree;
  tuitionDebt?: number;
  workload?: Workload;
  wellness?: Wellness;
  boxing?: Boxing;
  course?: Course;
  festival?: Festival;
  nightShow?: NightShow;
  classroom?: Classroom;
  patient?: Patient;
  corner?: Corner;
  houseboat?: Houseboat;
  specialities?: Speciality[];
  apprentice?: Apprentice;
  oldProgram?: OldProgram;
  crime?: Crime;
  shadow?: Shadow;
  lovers?: Lovers;
  sparks?: Sparks;
  // Detailed loving mode, on top of the NSFW switch.
  frank?: true;
  // How often everyday surprises interrupt a birthday.
  pace?: "quiet" | "busy";
  // The last few birthdays that wanted a decision, by age.
  asked?: number[];
  // Which part of life asked last birthday, so another can go first this time.
  asker?: string;
  toys?: Toy[];
  bed?: Bed;
  loveLife?: LoveLife;
  look?: Look;
  gender?: Gender;
  // Who you fall for. Left out, it’s anyone.
  into?: "f" | "m";
  // Anybody whose gender was settled before this life began.
  genders?: Record<string, Gender>;
  // What you’ve found out that people like and can’t stand.
  tastes?: Tastes;
  belief?: Belief;
  abroad?: Stay[];
  friends?: Friends;
  student?: Student;
  con?: Con;
  land?: Land;
  sea?: Sea;
  crossed?: Crossed;
  quest?: Quest;
  eye?: Eye;
  haul?: Haul;
  teach?: Teach;
  press?: Press;
  market?: Market;
  spy?: Spy;
  good?: Good;
  rich?: Rich;
  // A working life after dark. Shown as private work with NSFW content off.
  nights?: Nights;
  // An astronaut’s life, and the ice.
  orbit?: Orbit;
  chef?: Chef;
  odd?: Odd;
  lab?: Lab;
  rule?: Rule;
  fashion?: Fashion;
  medic?: Medic;
  tv?: Tv;
  // How the things you run have gone, a number a year.
  charts?: Charts;
  rooms?: Rooms;
  habits?: Habits;
  exes?: Ex[];
  homeLife?: HomeLife;
  service?: Service;
  pastJobs?: PastJob[];
  acting?: Acting;
  report?: Report;
  sibling?: Sibling;
  vehicle?: Vehicle;
  band?: Band;
  lineage?: Lineage;
  connections?: Connections;
  seed: number;
  name: string;
  age: number;
  job: string;
  track: string;
  rank: number;
  cash: number;
  pay: number;
  home: string;
  people: People;
  dating: boolean;
  nsfw: boolean;
  used: string[];
  memories: string[];
  helped: boolean;
  skill: number;
  fitness: number;
  mood: number;
  energy: number;
  project: number;
  choice: Choice | null;
  log: {
    age: number;
    text: string;
    // “solo” hides something the player did without their partner.
    private?: boolean | "solo";
    fromAge?: number;
    saved?: number;
  }[];
  end: number;
};
export { money };
export const school: Choice = {
  title: "What comes after school?",
  text: "You have a university offer, a paid apprenticeship and a job at the café near home.",
  options: {
    tech: "Study software engineering",
    trade: "Train as an electrician",
    food: "Work at the café",
    "hearth:stay": "Stay home and run the house",
  },
};
export function start(
  seed: number,
  name: string,
  age: 0 | 18 = 0,
  family: Household = "both",
  sibling?: SiblingKind,
  budget: Budget = "steady",
): Life {
  const s: Life = {
    seed,
    name,
    age,
    job: age === 0 ? "Early years" : "School leaver",
    track: "",
    rank: 0,
    cash: age === 0 ? 0 : 2400,
    pay: 0,
    home: "Family home",
    people: createPeople(seed),
    dating: false,
    nsfw: false,
    used: [],
    memories: age === 0 ? [] : ["fairGame"],
    helped: false,
    skill: 0,
    fitness: 68,
    mood: 80,
    energy: 85,
    project: 0,
    choice: age === 0 ? null : school,
    log: [],
    end: 76 + (seed % 17),
  };
  s.log.push({
    age: 0,
    text: "You were born in Sydney, Australia, on a rainy Sunday morning.",
  });
  const home =
    family === "random"
      ? (["both", "mum", "dad"] as const)[Math.floor(seed / 7) % 3]
      : family;
  if (home !== "both") {
    s.memories.push("home:" + home);
    const who = home === "mum" ? "Mum" : "Dad";
    s.log.push({
      age: 0,
      text: `At home it was you and ${who}. ${s.people[home].name} could get you to sleep by humming along to the washing machine.`,
    });
  }
  if (budget !== "steady") s.memories.push("budget:" + budget);
  if (sibling) addSibling(s, sibling);
  if (age === 0) return s;
  if (sibling === "younger") siblingYear(s, 3);
  s.log.push(
    {
      age: 6,
      text:
        "You met " +
        s.people.friend.name +
        " on the school bus. You shared a seat for the next twelve years.",
    },
    { age: 15, text: "You saved your weekend wages for a second-hand laptop." },
    {
      age: 17,
      text:
        "You and " +
        s.people.friend.name +
        " made a game for the school fair. Three people played it. One came back twice.",
    },
    {
      age: 18,
      text: "You finished school with " + money(s.cash) + " in savings.",
    },
  );
  return s;
}
export { careerPath };
export { retirementAge };
const reviewBonus = 10;
const reviewTarget = (s: Life) => (s.rank + 1) * 20 - (mentored(s) ? 5 : 0);

export function jobSearch(s: Life) {
  if (overseasStay(s)) return null;
  if (
    serving(s) ||
    s.job !== "Unemployed" ||
    !careers[s.track]?.[s.rank] ||
    isBranch(s.track)
  )
    return null;
  const [title, pay] = careers[s.track][s.rank];
  const referrer = reference(s);
  const referral = !!referrer;
  const release = s.incident?.releaseAge;
  const lostAt =
    release && !s.memories.includes("hall:rehired") ? release : closureAge;
  const barred = shunned(s);
  const sailed = atSea(s) || offWorld(s);
  const ready =
    !barred &&
    !sailed &&
    (s.age > (s.crime?.out ?? lostAt) ||
      // A year out of work is enough, whatever age it happens at.
      s.age > (s.working?.out?.since ?? s.age) ||
      s.skill >= 40 ||
      referral ||
      vouched(s));
  const guidance = barred
    ? `Nobody in the trade will hire you before you’re ${s.working!.black}. Try “Out of work” for ways round it.`
    : sailed
      ? `You’ve been ${atSea(s) ? "at sea" : "away"} for most of this year. You can apply after your next birthday.`
      : s.used.includes("apply")
        ? "Another opening is guaranteed next year."
        : ready
          ? referral
            ? `${referrer} can recommend you for the opening.`
            : "You meet the hiring requirements."
          : "You need 40 skill or a friend with 45 trust this year. Next year the opening is guaranteed.";
  return {
    ready,
    referral,
    referrer,
    guidance,
    title,
    pay: s.living ? income(s, localPay(s, pay)) : localPay(s, pay),
  };
}

export function nextRole(s: Life) {
  if (overseasStay(s)) return null;
  if (s.dropout || jobSearch(s) || serving(s) || s.job === homeJob || atHome(s))
    return null;
  if (
    vocation(s) ||
    onStaff(s) ||
    onChef(s) ||
    onOdd(s) ||
    onRounds(s) ||
    onTv(s)
  )
    return null;
  const next = careers[s.track]?.[s.rank + 1];
  if (!next || s.age >= retirementAge || isBranch(s.track)) return null;
  const [title, pay] = next;
  const target = reviewTarget(s);
  return {
    title,
    pay: income(s, localPay(s, pay)),
    qualifyAt:
      (s.track === "tech" || s.track === "trade") && s.age < qualificationAge(s)
        ? qualificationAge(s)
        : null,
    target,
    gap: Math.max(0, target - reviewBonus - s.skill),
  };
}

type Housing = keyof typeof livingCosts | "owned" | "farm" | "big";

export const cost = (s: Life, housing: Housing = currentHousing(s)) =>
  overseasStay(s)
    ? abroadRent(s, overseasStay(s)!)
    : s.age < 18 || communal(s)
      ? 0
      : housing === "owned"
        ? ownershipCost(s, s.mortgage ?? 0) +
          placeCost(s) +
          roofCost(s, housing) +
          farmDrive(s)
        : s.late?.place
          ? placeCost(s)
          : away(s) || s.dropout
            ? 0
            : housing === "farm"
              ? farmCost(s)
              : housing === "big"
                ? upkeep(s)
                : rentIn(s, housing) + roofCost(s, housing) + farmDrive(s);

const otherExpenses = (s: Life) =>
  repayment(s) +
  vehicleCost(s) +
  healthCost(s) +
  careCost(s) +
  (supportPlan(s)?.cost ?? 0) +
  lateCost(s) +
  (companion(s)?.monthly ?? 0);

// What a month leaves after spending an amount on food, clothes and fun.
const left = (s: Life, housing?: Housing) => (spent: number) => {
  // Nobody pays for anything, or gets paid.
  if (communal(s)) return 0;
  const costs = cost(s, housing) + otherExpenses(s) + spent;
  if (overseasStay(s)) return income(s) + pension(s) + rentalIncome(s) - costs;
  return (
    (away(s)
      ? 0
      : income(s) +
        lawIncome(s, income(s)) +
        (nightIncome(s) > 0 ? 0 : jobless(s))) +
    nightIncome(s) +
    homeIncome(s, costs) +
    beliefIncome(s) +
    pension(s) +
    rentalIncome(s) -
    costs
  );
};
export const spendingNow = (s: Life, housing?: Housing) =>
  overseasStay(s)
    ? abroadFood(s, overseasStay(s)!)
    : lifestyleCost(s, left(s, housing));
// A lender assumes you’d cut back if you haven’t picked a level.
const leanSpending = (s: Life) =>
  Math.min(spendingNow(s), s.living?.style ? Infinity : spending(s, "careful"));
const commitments = (s: Life) => otherExpenses(s) + leanSpending(s);
const affordable = (s: Life) => left(s)(leanSpending(s));

export const livingExpenses = (s: Life, housing?: Housing) =>
  cost(s, housing) + otherExpenses(s) + spendingNow(s, housing);

export const monthlyBalance = (s: Life, housing?: Housing) =>
  left(s, housing)(spendingNow(s, housing));

export function housingPreview(s: Life, action: string) {
  if (
    action !== "stay" &&
    action !== "studio" &&
    action !== "together" &&
    action !== "share" &&
    action !== "temporary" &&
    action !== "farm"
  )
    return null;
  // Asking somebody to move in doesn’t move you out.
  if (action === "together" && currentHousing(s) === "farm") return null;
  return monthlyBalance(s, action);
}

const shareTrust = 60;
function canShare(s: Life) {
  return s.helped && s.people.friend.trust >= shareTrust;
}

function housingOptions(s: Life) {
  const options: Partial<Record<Housing, string>> = {};
  const current = currentHousing(s);
  if (current === "owned") return options;
  const land = fieldsOf(s);
  if (land && current !== "farm" && !overseasStay(s))
    options.farm = `Move out to the farmhouse at ${land.name} · ${money(cost(s, "farm"))}/mo`;
  if (current === "farm") {
    if (!sharesHome(s) && establishedCouple(s) && closeToPeer(s))
      options.together = `Ask ${s.people.peer.name} to move in to the farmhouse · free`;
  } else if (
    current !== "together" &&
    establishedCouple(s) &&
    closeToPeer(s) &&
    !s.memories.includes("peer:promise")
  )
    options.together = `Share a studio with ${s.people.peer.name} · ${money(cost(s, "together"))}/mo`;
  if (
    !overseasStay(s) &&
    city(s) === "Sydney" &&
    current !== "share" &&
    canShare(s)
  )
    options.share = `Move in with ${s.people.friend.name} · ${money(cost(s, "share"))}/mo`;
  if (current !== "studio")
    options.studio = `Rent a studio${current === "farm" ? " in town, and drive out" : ""} · ${money(cost(s, "studio"))}/mo`;
  const familyAvailable = familyParents(s).some(
    (id) => s.age < s.people[id].lostAt,
  );
  if (
    !overseasStay(s) &&
    city(s) === "Sydney" &&
    (s.age === 23 || (current !== "stay" && familyAvailable))
  )
    options.stay = `Move with family · ${money(cost(s, "stay"))}/mo`;
  return options;
}

// Compare a full year's costs before charging them, including care after a split.
function shortfall(s: Life, housing?: Housing) {
  return Math.max(
    0,
    -(
      Math.max(0, s.cash) +
      (s.bank?.balance ?? 0) +
      12 * monthlyBalance(s, housing)
    ),
  );
}

export function housingReview(s: Life): Choice | null {
  if (overseasStay(s)) return null;
  if (s.age < 18 || s.age >= s.end || away(s) || communal(s)) return null;
  const gap = shortfall(s);
  if (s.dropout) return gap ? reviewOptions(s, gap) : null;
  if (s.late?.place) return lateReview(s, gap);
  const renewing = s.home === "Temporary room";
  if (!gap && !renewing) return null;
  const trim: Record<string, string> =
    s.living?.style && s.living.style !== "scrape"
      ? { "life:trim": "Cut back to what I can afford" }
      : {};
  if (s.mortgage !== undefined) {
    const plan = propertyPlan(s, commitments(s), gap);
    return { ...plan, options: { ...trim, ...plan.options } };
  }
  const options: Record<string, string> = { ...(gap ? trim : {}) };
  const homes = housingOptions(s);
  for (const key of Object.keys(homes) as Housing[]) {
    if (!shortfall(s, key)) options[key] = homes[key]!;
  }
  if (!renewing || !Object.keys(options).length) {
    const help = shortfall(s, "temporary");
    options.temporary =
      (renewing ? "Renew" : "Take") +
      " a temporary room · " +
      money(cost(s, "temporary")) +
      "/mo" +
      (help ? " · " + money(help) + " in emergency support" : "");
  }
  if (!renewing) options.arrears = "Stay and owe " + money(gap) + " more";
  const farm = ["farm", "big"].includes(currentHousing(s));
  if (farm) delete options.together;
  if (s.age >= 24 && !farm)
    options["drift:budget"] = "Consider living without a lease";
  options.reviewBudget = "Go back and review my budget";
  return {
    title: renewing
      ? "A room for another year?"
      : farm
        ? "Before the bills are due"
        : "Before the rent is due",
    text:
      (renewing ? "Your temporary stay is ending. " : "") +
      (gap ? `You’re ${money(gap)} short for the coming year. ` : "") +
      "Choose housing to advance one year. Moving here costs no energy. Emergency support covers only a temporary room and essential living costs after savings.",
    options,
  };
}
export const rentLoan = 1200;

export function netWorth(s: Life) {
  return (
    s.cash -
    (s.tuitionDebt ?? 0) +
    reservedMoney(s) +
    (s.bank?.balance ?? 0) -
    (s.bank?.debt ?? 0) +
    equity(s) +
    (s.age < s.end ? landValue(s) : 0) +
    rentalValue(s) +
    vehicleEquity(s) +
    holdings(s) +
    marketWorth(s) +
    (s.books?.due ?? 0) +
    (s.studio?.due ?? 0) +
    (s.business ? businessEquity(s.business) : 0) +
    empireWorth(s) +
    landEquity(s) +
    bigWorth(s) +
    richWorth(s) +
    nightWorth(s) +
    (s.homeLife?.tin ?? 0) +
    (rentOutstanding(s) ? rentLoan : 0)
  );
}

export function rentOutstanding(s: Life) {
  return (
    s.memories.includes("lendRent") &&
    !s.memories.includes("takeRepayment") &&
    !s.memories.includes("giftRent")
  );
}

export function housingOutlook(s: Life) {
  if (overseasStay(s)) return null;
  if (s.dropout) return null;
  if (city(s) !== "Sydney") return null;
  if (s.mortgage !== undefined) return null;
  if (s.age >= s.end || ["share", "farm"].includes(currentHousing(s)))
    return null;
  const { name, trust } = s.people.friend;
  if (rentOutstanding(s))
    return `${name} owes you ${money(rentLoan)} for rent, due at 23.`;
  if (s.helped) {
    if (!canShare(s)) {
      const hint =
        s.age === 23
          ? "Catch up in People after moving, then compare homes from 24."
          : "Catch up in People to rebuild trust before moving in together.";
      return `Shared flat with ${name} · ${trust}/${shareTrust} trust. ${hint}`;
    }
    if (s.age < 23)
      return `${name} could offer a room at 23. Keep trust at ${shareTrust} or higher.`;
    return `${name} is open to sharing a flat after you offered the spare room.`;
  }
  if (s.memories.includes("friend:housewarming")) return null;
  if (s.memories.includes("giftRent"))
    return `${name} used your gift for a deposit on a place of their own.`;
  if (s.memories.includes("takeRepayment"))
    return `${name} paid you back and found a place of their own.`;
  return null;
}

function movingOut(s: Life): Choice {
  const options = housingOptions(s);
  const outlook = housingOutlook(s);
  return {
    title: "Moving out",
    text: "Your family is downsizing." + (outlook ? " " + outlook : ""),
    options,
  };
}

function note(s: Life, text: string) {
  s.log.push({ age: s.age, text });
}
// Quiet years share one line. Busy ones share a line every five years.
function recordSavings(s: Life, amount: number) {
  if (!amount) return;
  let at = s.log.length - 1;
  while (at >= 0 && s.log[at].saved === undefined) at--;
  const last = s.log[at];
  const previous =
    last?.age === s.age - 1 &&
    (at === s.log.length - 1 || s.age % 5 !== 1) &&
    last.saved! < 0 === amount < 0
      ? s.log.splice(at, 1)[0]
      : undefined;
  const saved = (previous?.saved ?? 0) + amount;
  s.log.push({
    age: s.age,
    fromAge: previous?.fromAge ?? s.age,
    saved,
    text: vary(
      s,
      saved < 0
        ? [
            `Living costs exceeded your income by ${money(-saved)}.`,
            `You spent ${money(-saved)} more than came in.`,
            `The bills beat you by ${money(-saved)}.`,
            `You went backwards by ${money(-saved)}, one direct debit at a time.`,
          ]
        : [
            "You saved " + money(saved) + " after living costs.",
            `You put away ${money(saved)} once everything was paid.`,
            `There was ${money(saved)} left over, after the bills.`,
            `You came out ${money(saved)} ahead.`,
          ],
      0,
    ),
  });
}
export const projectSteps = 3;
export const gamePayout = (s: Life) =>
  500 + s.skill * 50 + s.people.friend.trust * 10;

function workOnGame(s: Life) {
  s.project++;
  if (s.project < projectSteps) {
    const name = s.people.friend.name;
    note(
      s,
      s.project === 1
        ? `You designed a level with ${name}. By midnight the kitchen table was covered in paper ramps and tiny cardboard cyclists.`
        : `${name} tested your last jump. The cyclist landed on a roof. You left it in as a shortcut.`,
    );
    return;
  }
  const sales = gamePayout(s);
  s.cash += sales;
  if (!s.memories.includes("friend:release")) s.memories.push("friend:release");
  note(
    s,
    `You released a game with ${s.people.friend.name}. Your cut was ${money(sales)}.`,
  );
  s.project = 0;
}
function appoint(s: Life) {
  leaveHome(s);
  const [job, pay] = careers[s.track][s.rank];
  if (s.job === "Unemployed") {
    if (s.incident?.releaseAge && !s.memories.includes("hall:rehired"))
      s.memories.push("hall:rehired");
    else s.memories.push("work:rehired");
  }
  s.job = job;
  s.pay = localPay(s, pay);
  trackRole(s);
  note(
    s,
    (job === "Engineering student"
      ? "You enrolled in engineering and picked up weekend work."
      : "Your new role is " + job + ".") +
      " You take home " +
      money(income(s)) +
      " a month.",
  );
}
// Somebody who didn’t come back still leaves a house, a farm or a flat with a plant in it.
function buried(s: Life, line = orbitDeath(s)!) {
  s.choice = null;
  if (s.dating) closeMoney(s, "estate");
  if (s.bank) {
    s.cash += s.bank.balance - s.bank.debt;
    s.bank.balance = s.bank.debt = 0;
    s.bank.auto = false;
  }
  if (s.homeLife?.tin) {
    s.cash += s.homeLife.tin;
    s.homeLife.tin = 0;
  }
  nightYear(s);
  landEstate(s);
  richEstate(s);
  settleEstate(s);
  marketEstate(s);
  note(s, line);
}
function advance(s: Life, housingConfirmed = false) {
  const was = s.age;
  turnYear(s, housingConfirmed);
  if (s.age === was || s.age >= s.end) return;
  passingYear(s);
  if (!s.choice) ordinaryYear(s);
  rememberYear(s);
}
function turnYear(s: Life, housingConfirmed: boolean) {
  const abroad = overseasStay(s);
  // You have to come down before you can turn a year older.
  const landing = comingDown(s);
  if (landing) {
    s.choice = landing;
    return;
  }
  if (caseDue(s)) {
    s.choice = casePlan(s);
    return;
  }
  if (!abroad && !away(s) && s.empire?.firm?.issue) {
    s.choice = empirePlan(s);
    return;
  }
  // Nobody runs a one-person cleaning round from prison.
  const trading =
    (!abroad && !away(s)) || s.business?.staffed || s.business?.managed;
  if (trading && payrollRisk(s)) {
    s.choice = businessPlan(s);
    return;
  }
  if (!housingConfirmed) {
    const review = housingReview(s);
    if (review) {
      s.choice = review;
      return;
    }
  }
  reflectYear(s);
  s.energy = supportPlan(s)?.energy ?? 85;
  if (s.age < 18) {
    schoolResults(s);
    s.age++;
    sideYear(s);
    siblingYear(s);
    birthYear(s);
    goodYear(s);
    s.used = [];
    if (s.age === 18) {
      payGraduation(s);
      paySportsGrant(s);
      s.job = "School leaver";
      for (const line of youthStories(s)) note(s, line);
      s.choice = schoolOffers(s, school);
      note(s, "You finished school with " + money(s.cash) + " in savings.");
      return;
    }
    const year = schoolYear(s);
    note(s, year.text);
    s.choice =
      year.choice ??
      marketCheckIn(s) ??
      birthBirthday(s) ??
      pathBirthday(s) ??
      youthBirthday(s);
    return;
  }
  const reportingAway = atSea(s) || offWorld(s) || inside(s);
  const net = monthlyBalance(s);
  const style = abroad ? null : lifestyle(s, left(s));
  s.cash += 12 * net;
  s.age++;
  const afterBank = bankYear(s, 12 * net);
  workloadYear(s);
  rentYear(s);
  roofYear(s);
  if (trading) tradeYear(s);
  if (!abroad) empireYear(s);
  haulYear(s);
  teachYear(s);
  if (!reportingAway) pressYear(s);
  crimeYear(s);
  loveYear(s);
  flirtYear(s);
  exYear(s);
  habitYear(s);
  if (!abroad) homeYear(s);
  mediationReply(s);
  vehicleYear(s);
  siblingYear(s);
  bookYear(s);
  penYear(s);
  terraceYear(s);
  pitchYear(s);
  filmYear(s);
  loftYear(s);
  musicYear(s);
  museYear(s);
  socialYear(s);
  advanceLoan(s);
  boxingYear(s);
  tuitionYear(s);
  const invested = investYear(s, afterBank);
  s.people.friend.trust = clamp(s.people.friend.trust - 1);
  bandYear(s);
  partnerYear(s);
  heartYear(s);
  mateYear(s);
  moneyYear(s);
  s.fitness = clamp(s.fitness - 1);
  if (!abroad) councilYear(s);
  trailYear(s);
  if (!abroad) parliamentYear(s);
  actingYear(s);
  if (!abroad) politicsYear(s);
  ruleYear(s);
  gossipYear(s);
  healthYear(s);
  rescueYear(s);
  wellbeingYear(s);
  dropoutYear(s);
  if (!abroad) serviceYear(s);
  birthYear(s);
  raisingYear(s);
  abroadYear(s);
  lateYear(s);
  beliefYear(s);
  lifestyleYear(s, style);
  if (!abroad) studentYear(s);
  conYear(s);
  landYear(s);
  questYear(s);
  eyeYear(s);
  goodYear(s);
  seaYear(s);
  marketYear(s);
  spyYear(s);
  if (!abroad) workingYear(s);
  nightYear(s);
  orbitYear(s);
  chefYear(s);
  oddYear(s);
  labYear(s);
  fashionYear(s);
  medicYear(s);
  tvYear(s);
  richYear(s, netWorth(s));
  chartYear(s);
  sideYear(s);
  s.used = [];
  if (fallen(s)) {
    // Killed on duty. The farm still has to go to somebody.
    landEstate(s);
    richEstate(s);
    marketEstate(s);
    return;
  }
  if (s.age === s.end) {
    landEstate(s);
    richEstate(s);
    settleEstate(s);
    marketEstate(s);
    note(
      s,
      s.memories.includes("fatal:drink")
        ? "You died from alcohol poisoning at " + s.age + "."
        : s.memories.includes("fatal:drugs")
          ? "You died from an overdose at " + s.age + "."
          : (crimeDeath(s) ??
            lateDeath(s) ??
            "You died peacefully in " +
              (abroadLocation(s) ?? city(s)) +
              " at " +
              s.age +
              "."),
    );
    funeral(s);
    nightRites(s);
    return;
  }
  summerYear(s);
  if (
    !abroad &&
    s.age === qualificationAge(s) &&
    !onChef(s) &&
    !onOdd(s) &&
    !onRounds(s) &&
    !onTv(s) &&
    (s.track === "tech" || s.track === "trade") &&
    !away(s) &&
    !atHome(s)
  ) {
    note(
      s,
      s.track === "tech"
        ? "You graduated with a software engineering degree."
        : "You finished your apprenticeship.",
    );
    s.rank = 1;
    appoint(s);
  } else if (s.age === retirementAge) {
    if (s.course) {
      delete s.course;
      note(s, "Your part-time college place ended at retirement.");
    }
    const settled = homeRetirement(s);
    s.job = "Retired";
    s.pay = abroad ? abroadPension(s.pay, 0) : homePension(s);
    note(
      s,
      onRun(s)
        ? "Your pension started. It went into an account you can’t touch."
        : inside(s)
          ? "You turned 65 inside. The pension starts when you get out. Someone in the kitchen put a candle in a bread roll."
          : serving(s)
            ? "Your old job stopped holding your place and sent a clock. The pension starts when you leave parliament."
            : (settled ??
              "You retired. Your monthly retirement income is " +
                money(s.pay) +
                "."),
    );
  } else if (s.age > 28) {
    recordSavings(s, afterBank - invested);
  } else if (!away(s) && !s.dropout && !overseasStay(s) && !communal(s)) {
    const farm = currentHousing(s) === "farm";
    const lines = [
      "You and " +
        s.people.friend.name +
        " watched the sun rise over " +
        (city(s) === "Sydney"
          ? "Coogee"
          : city(s) === "Wellington"
            ? "the harbour"
            : "Nobbys Beach") +
        " after missing the last bus home.",
      s.memories.includes("fairGame")
        ? "You found your old school game on a hard drive. It still runs."
        : "You found your old school shirt. You can still read every signature.",
      farm
        ? "You had people up for Sunday lunch. They kept saying how quiet it was, loudly."
        : "Your neighbours started a Sunday lunch tradition. You brought dessert.",
      farm
        ? "You took the long way home from town, and had the sky to yourself for all of it."
        : "You took the long way home along the harbour.",
      "Your family spent a rainy weekend sorting through old photos.",
      "You got a handwritten birthday card from " + s.people.friend.name + ".",
      "You finally beat " + s.people.friend.name + " at chess.",
      city(s) === "Sydney"
        ? "You spent your birthday swimming at Bronte."
        : city(s) === "Wellington"
          ? "You spent your birthday flying a kite above the harbour."
          : "You spent your birthday swimming at Newcastle Ocean Baths.",
      farm
        ? "You helped somebody down the lane move in. They’d brought a coffee machine, and no boots."
        : "You helped a neighbour move into the flat next door.",
      "You caught up with an old schoolmate on the ferry.",
    ];
    note(s, vary(s, lines));
  }
  if (!abroad) {
    festivalYear(s);
    nightShowYear(s);
    cornerYear(s);
    houseboatYear(s);
    menuYear(s);
    apprenticeYear(s);
    oldProgramYear(s);
    if (s.age > retirementAge) mentorReply(s);
    neighbourYear(s);
  }
  familyBirthday(s);
  if (!abroad) inboxFollowUp(s);
  ambitionYear(s);
  petBirthday(s);
  const milestone = childMilestone(s);
  if (milestone) note(s, milestone);
  const teen = teenNews(s);
  if (teen && !away(s)) note(s, teen);
  grandchildYear(s);
  if (abroad) {
    const wait = packed(s);
    const { love, kids } = homely(s, wait);
    const near = abroad.family === "apart" ? [] : [kids, love];
    s.choice = crimeBirthday(s);
    if (!s.choice && !away(s) && overseasStay(s)) {
      s.choice =
        lateBirthday(s) ??
        (wait ? null : roomsBirthday(s)) ??
        crossBirthday(s) ??
        spyBirthday(s) ??
        abroadBirthday(s, wait) ??
        owed(near) ??
        habitBirthday(s) ??
        takeTurns(s, near);
    }
    return;
  }
  if (s.age === 19)
    note(s, "You met " + s.people.peer.name + " at a friend's housewarming.");
  // Whoever lives in can’t come out for the evening. People write instead.
  const enclosed = communal(s);
  if (enclosed) postbag(s);
  if (s.age === 20 && !s.lineage && !enclosed) {
    const canLend = s.cash >= rentLoan;
    s.choice = {
      title: "A spare key",
      text:
        `${s.people.friend.name} needs somewhere to stay for a few weeks. Your family has a spare room.` +
        (canLend
          ? " A short-term rental is available too. “If you lend me the rent, I can pay you back in three years.”"
          : ""),
      options: {
        host: "Offer the spare room",
        decline: "Help look for another place",
      },
    };
    if (canLend) s.choice.options.lendRent = `Lend ${money(rentLoan)} for rent`;
  }
  if (s.age === 23 && !s.lineage && (!overseasStay(s) || rentOutstanding(s))) {
    s.choice = rentOutstanding(s)
      ? {
          title: "The rent money",
          text: `${s.people.friend.name} ${enclosed ? "writes, and the letter’s been opened, and closed again" : currentHousing(s) === "farm" ? "calls while you’re out in the yard" : "calls just as you start packing"}. “Remember the room you paid for? I’ve saved enough to pay you back.”`,
          options: {
            takeRepayment: `Accept ${money(rentLoan)} back`,
            giftRent: "Make it a gift",
          },
        }
      : enclosed || currentHousing(s) === "farm"
        ? null
        : movingOut(s);
  }
  if (s.age === 25 && !enclosed && !leftOut(s, "schoolFair")) {
    const event = s.memories.includes("fairRun")
      ? "relay"
      : s.memories.includes("fairFood")
        ? "food stall"
        : "games booth";
    s.choice = {
      title: "Back at the fair",
      text: `${s.people.friend.name} passed your name on to your old school. They remember the ${event} and want to pay you to run it again this weekend.`,
      options: {
        returnFair: "Run the event · earn $500",
        passFair: "Keep the weekend free",
      },
    };
  }
  if (s.age === 30 && !enclosed && !leftOut(s, "gamesNight"))
    s.choice = {
      title: "One more play",
      text: s.memories.includes("fairGame")
        ? `${s.people.friend.name} found a local games night. Want to revive your school project together?`
        : `${s.people.friend.name} found a local games night. Want to enter something together?`,
      options: { build: "Work on the game", rest: "Just go along for fun" },
    };
  if (s.age === 48 && !enclosed && s.memories.includes("returnFair"))
    s.choice = {
      title: "A familiar name",
      text: "A teacher remembers you running the fair when she was a pupil. Her class wants to take it over. Can you teach them how?",
      options: {
        mentor: "Coach the new organisers",
        advise: "Send them your old plans",
      },
    };
  if (s.age === 70 && !enclosed && !leftOut(s, "timeCapsule"))
    s.choice = {
      title: "The time capsule",
      text: s.memories.includes("mentor")
        ? "The kids you coached have dug up the school time capsule. They want you there when they open it."
        : `${s.people.friend.name} sends a photo of a rusty tin. Your old school is opening its time capsule on Friday.`,
      options: {
        reunion: `Go back with ${s.people.friend.name}`,
        letter: "Write to the next class instead",
      },
    };
  if (s.age === 73 && !leftOut(s, "timeCapsule")) s.choice = magazineRequest(s);
  if (s.age === 75) {
    const story = magazineOutcome(s);
    if (story) note(s, story);
  }
  if (
    branchClosure(s.seed, s.age) &&
    !s.choice &&
    !jobSearch(s) &&
    !vocation(s) &&
    !atHome(s) &&
    !s.dropout &&
    !isBranch(s.track) &&
    !onStaff(s) &&
    !onChef(s) &&
    !onOdd(s) &&
    !onRounds(s) &&
    !onTv(s) &&
    !serving(s)
  ) {
    s.choice = {
      title: "The last shift",
      text: `Your workplace is closing. Another branch can take you on at the same pay. If you take redundancy, your pay stops and you can apply elsewhere through Work. A year of living expenses costs ${money(12 * livingExpenses(s))}.`,
      options: {
        transfer: "Transfer · keep " + money(income(s)) + " a month",
        redundancy: "Take " + money(6 * s.pay) + " and leave",
      },
    };
  }
  if (!s.choice && caseDue(s)) s.choice = casePlan(s);
  // A house with a gate keeps out most of what happens to other people.
  if (communal(s)) {
    s.choice ??=
      investigation(s) ??
      (s.age >= s.end - 2 || s.late?.due.length ? lateBirthday(s) : null) ??
      roomsBirthday(s) ??
      beliefBirthday(s);
    return;
  }
  s.choice = crimeBirthday(s);
  const wait = packed(s);
  // Invitations and second thoughts keep. They’ll still be there after a rest.
  const rest = restYear(s);
  const { love, kids, mates, work, street, living, late } = homely(s, wait);
  if (!s.choice && !away(s))
    s.choice =
      // The last scenes can’t wait for another year.
      (s.age >= s.end - 2 ? lateBirthday(s) : null) ??
      birthBirthday(s) ??
      ruleBirthday(s) ??
      politicsBirthday(s) ??
      serviceBirthday(s) ??
      dated(s) ??
      (overlooked(s) ? raisingBirthday(s, "fresh") : null) ??
      // A course and a home that both want the year take turns at going first.
      (s.roof?.active && yearRoll(s, "home:campus") < 0.4
        ? roofBirthday(s)
        : null) ??
      studentBirthday(s, wait) ??
      conBirthday(s, wait) ??
      landBirthday(s, wait) ??
      pathTurns(s, [
        ["eye", () => eyeBirthday(s)],
        ["haul", () => haulBirthday(s)],
        ["teach", () => teachBirthday(s)],
        ["chef", () => chefBirthday(s)],
        ["odd", () => oddBirthday(s)],
        ["lab", () => labBirthday(s)],
        ["fashion", () => fashionBirthday(s)],
        ["medic", () => medicBirthday(s)],
        ["tv", () => tvBirthday(s)],
        ["newsroom", () => pressBirthday(s)],
        ["same", () => summerBirthday(s)],
        ["market", () => marketBirthday(s)],
        ["spy", () => spyBirthday(s)],
        ["sea|quest|good|cross", () => pathBirthday(s)],
        ["pen", () => penBirthday(s)],
        ["rich", () => richBirthday(s)],
        ["nights", () => nightBirthday(s)],
        ["orbit", () => orbitBirthday(s)],
        ["pitch", () => pitchBirthday(s)],
      ]) ??
      (wait ? null : roomsBirthday(s)) ??
      (s.roof?.active ? roofBirthday(s) : null) ??
      museBirthday(s) ??
      loveBirthday(s) ??
      (rest ? null : (flirtBirthday(s) ?? exBirthday(s))) ??
      pawsBirthday(s) ??
      closeToHome(s, love, kids, mates) ??
      beliefBirthday(s) ??
      habitBirthday(s) ??
      homeBirthday(s) ??
      lateBirthday(s, "owed") ??
      laterBirthday(s) ??
      (wait ? null : youthBirthday(s)) ??
      familyRequest(s) ??
      writingRequest(s) ??
      partnerCheckIn(s) ??
      (wait || rest
        ? null
        : (returnInvitation(s) ??
          dinnerInvitation(s) ??
          activityInvitation(s))) ??
      (rest ? null : (reviewOffer(s) ?? playerFeedback(s))) ??
      owed([work]) ??
      lifestyleBirthday(s, "owed") ??
      (wait ? null : (wrongedBirthday(s) ?? notice(s))) ??
      // Everything above is owed to you, or can’t wait. What’s left takes turns.
      takeTurns(s, [love, kids, mates, work, street, living, late]) ??
      (wait || rest ? null : (calling(s) ?? conBrush(s) ?? landBrush(s)));
  // Letters still get through.
  if (!s.choice && inside(s))
    s.choice = owed([love, mates]) ?? takeTurns(s, [love, mates]);
}
// What reaches you in a house with a gate, for the years when somebody would have asked you out.
function postbag(s: Life) {
  const { name } = s.people.friend;
  if (s.age === 20 && !s.lineage)
    note(
      s,
      `${name} wrote to ask if your family’s spare room was free. The letter took five weeks to reach you. By then ${name} had found a sofa.`,
    );
  if (s.age === 25 && !leftOut(s, "schoolFair"))
    note(
      s,
      "Your old school wrote to ask if you’d run the fair again. You weren’t let out that weekend, so you sent them your plans, and a jar of something.",
    );
  if (s.age === 30 && !leftOut(s, "gamesNight"))
    note(
      s,
      `${name} wrote about a games night in town. They’d kept you a chair, and put in a photograph of it, with your name on, and nobody in it.`,
    );
  if (s.age === 48 && s.memories.includes("returnFair"))
    note(
      s,
      "A teacher wrote to say that her class was taking over the fair, and what would you do about rain? You wrote back four pages about rain.",
    );
  if (s.age === 70 && !leftOut(s, "timeCapsule"))
    note(
      s,
      `They’ve opened the time capsule at your old school. ${name} posted you the thing that you’d put in it. You keep it on the shelf, next to the regulation candle.`,
    );
}
// A child at home who’s heard nothing from you in four years. A path can fill every birthday, and it’ll keep.
// They only grow up once, so they go first this year, and whatever was promised is still there next year.
const overlooked = (s: Life) =>
  s.seed !== 42 &&
  s.missing !== undefined &&
  !!s.raising &&
  children(s).some(
    (c) => c.age < 18 && Math.min(c.age, s.age - (s.raising?.last ?? 0)) >= 4,
  );
// The parts of a life that share one place in the year. A full year holds back the ones you haven’t taken up.
const homely = (s: Life, wait: boolean) =>
  ({
    love: {
      last: s.loveLife?.last,
      mine: !!s.loveLife?.way,
      close: (s.dating ? 4 : 0) + (s.loveLife?.way ? 4 : 0),
      ask: (pass) => heartBirthday(s, wait, pass),
    },
    kids: {
      last: s.raising?.last,
      close: !s.raising
        ? 0
        : children(s).some((c) => c.age >= 0 && c.age < 18)
          ? 12
          : children(s).length,
      ask: (pass) => raisingBirthday(s, pass),
    },
    mates: {
      last: s.friends?.last,
      mine: !!s.friends?.way,
      close: s.friends?.way ? 5 : 2,
      ask: (pass) => mateBirthday(s, wait, pass),
    },
    work: {
      last: s.working?.last,
      mine: !!s.working?.way,
      close: s.working?.way ? 4 : 0,
      ask: (pass) => workBirthday(s, pass),
    },
    street: {
      last: s.roof?.seen.at(-1)?.age,
      ask: (pass) =>
        pass === "owed" || s.roof?.active ? null : roofBirthday(s, pass),
    },
    late: { last: s.late?.last, ask: (pass) => lateBirthday(s, pass) },
    living: { last: s.age - 1, ask: (pass) => lifestyleBirthday(s, pass) },
  }) satisfies Record<string, Turn>;
// Scenes that belong to one birthday, and a partner who won’t wait for another. If a path took the
// place, they’d be lost. Whatever the path had will keep.
const dated = (s: Life) =>
  s.missing === undefined || s.seed === 42
    ? null
    : (partnerCheckIn(s) ??
      farBirthday(s) ??
      familyRequest(s) ??
      writingRequest(s) ??
      laterBirthday(s));
// What love, children and friends have already promised. They take turns at going first.
function closeToHome(s: Life, love: Turn, kids: Turn, mates: Turn) {
  const far = s.missing && s.seed !== 42 ? farBirthday(s) : null;
  if (far) return far;
  const turns = [love, kids];
  if (yearRoll(s, "home:first") < 0.5) turns.reverse();
  turns.splice(Math.floor(yearRoll(s, "home:friends") * 3), 0, mates);
  return owed(turns);
}
// A seat, a uniform, a crew or a company fills the year. Invitations that keep wait for a gap about half the time.
const packed = (s: Life) =>
  (serving(s) ||
    (isBranch(s.track) && s.pay > 0) ||
    (s.crime?.rank ?? 0) > 0 ||
    (!!s.empire?.firm && !s.empire.firm.heir)) &&
  yearRoll(s, "packed") < 0.5;
// A season you’ve started and can still get to. It has to be finished before your birthday.
export const heldUp = (s: Life) =>
  s.choice || (!s.sides && !s.football && !s.basketball)
    ? null
    : unfinished(s, actions(s));
export function canSkipYears(s: Life) {
  if (heldUp(s)) return false;
  if (away(s)) return !s.choice && s.age < s.end - 1;
  if (aloft(s)) return false;
  return (
    (!s.challenge ||
      s.challenge.won !== undefined ||
      s.memories.includes("challenge:expired")) &&
    !studyDue(s) &&
    !vacancy(s) &&
    !degreeDue(s) &&
    s.workload?.hours !== 50 &&
    !s.mind?.struggling &&
    !s.mind?.waiting &&
    !needsCare(s) &&
    !caseDue(s) &&
    !s.memories.includes("repair:waiting") &&
    !pendingVote(s) &&
    !pendingBudget(s) &&
    !s.business &&
    !s.empire?.firm &&
    !jobSearch(s) &&
    !serviceDue(s) &&
    !s.choice &&
    !s.memories.includes("peer:promise") &&
    !duePromises(s).length &&
    s.age >= 28 &&
    s.age < 70 &&
    s.age < s.end - 1
  );
}

export function act(prev: Life, id: string): Life {
  if (prev.challenge && id === "skipSchool") return prev;
  const next = applyAction(prev, id);
  if (next !== prev && next.dropout) reconcile(next);
  if (next !== prev && next.late) reconcileLate(next);
  if (next !== prev && next.belief) {
    reconcileBelief(next);
    dropStale(next);
  }
  if (next !== prev && next.con) reconcileCon(next);
  if (next !== prev && next.sea?.charged) reconcileSea(next);
  if (next !== prev && next.eye?.charged) reconcileEye(next);
  if (next !== prev && next.good?.charged) reconcileGood(next);
  if (next !== prev && next.market?.charged) reconcileMarket(next);
  if (next !== prev && next.land) reconcileLand(next);
  if (next !== prev && next.rich) reconcileRich(prev, next, id);
  if (next !== prev && next.nights && id !== "toggle") reconcileNights(next);
  if (next !== prev && next.orbit) reconcileOrbit(next);
  if (next !== prev && next.chef) reconcileChef(next);
  if (next !== prev && next.odd) reconcileOdd(next);
  if (next !== prev && next.medic) reconcileMedic(next);
  if (next !== prev && next.tv) reconcileTv(next);
  if (next !== prev) reconcileRooms(prev, next);
  // After the land, because a farm changes where you live.
  if (next !== prev && next.roof) reconcileRoof(next);
  if (next !== prev && next.challenge && id !== "toggle") checkRun(next);
  if (next !== prev && prev.traits) develop(prev, next, id);
  return next;
}
function applyAction(prev: Life, id: string): Life {
  if (id === "continueChild")
    return inheritRich(
      prev,
      inheritLand(
        prev,
        familyFirm(prev, continueChild(prev, start), successor(prev)?.id),
        successor(prev)?.id,
      ),
    );
  if (id === "skipSchool" && prev.age === 0) {
    const next = start(
      prev.seed,
      prev.name,
      18,
      household(prev),
      prev.sibling?.kind,
      familyBudget(prev),
    );
    return {
      ...next,
      ...(prev.look ? { look: prev.look } : {}),
      ...(prev.gender ? { gender: prev.gender } : {}),
      ...(prev.into ? { into: prev.into } : {}),
      ...(prev.sandbox
        ? {
            sandbox: prev.sandbox,
            cash: prev.cash + next.cash,
          }
        : {}),
      fitness: prev.fitness,
      skill: prev.skill,
      ...(prev.sibling ? { sibling: prev.sibling } : {}),
      ...(prev.birthright ? { birthright: prev.birthright } : {}),
      ...(prev.living ? { living: prev.living } : {}),
      ...(prev.missing ? { missing: prev.missing } : {}),
      people: prev.people,
      mood: prev.mood,
      log: [...prev.log, ...next.log.filter((entry) => entry.age > 0)],
      nsfw: prev.nsfw,
      ...(prev.frank ? { frank: true as const } : {}),
      ...(prev.pace ? { pace: prev.pace } : {}),
    };
  }
  if (id === "toggle")
    return nightChoice({
      ...prev,
      nsfw: !prev.nsfw,
      choice: intimateChoice(prev.choice) ? null : withoutNight(prev.choice),
    });
  if (id.startsWith("pace:")) {
    const pace = id.slice(5);
    if (!Object.hasOwn(paces, pace)) return prev;
    const next = { ...prev };
    delete next.pace;
    if (pace !== "normal") next.pace = pace as Life["pace"];
    return next;
  }
  if (id === "frank") {
    if (!prev.nsfw) return prev;
    const next = { ...prev };
    if (prev.frank) delete next.frank;
    else next.frank = true;
    return next;
  }
  if (
    prev.age >= prev.end ||
    (prev.choice && !Object.hasOwn(prev.choice.options, id))
  )
    return prev;
  if ((id === "sex" || id === "wait") && !eligible(prev)) return prev;
  const s = structuredClone(prev);
  if (id === "skipYears" && canSkipYears(s)) {
    const settling = pendingMoney(s);
    do {
      advance(s);
    } while (
      !settling &&
      s.age !== retirementAge &&
      canSkipYears(s) &&
      !anniversary(s) &&
      !childMilestone(s) &&
      !teenNews(s) &&
      !grandchildNews(s) &&
      !familyNotice(s) &&
      !petLoss(s)
    );
    return s;
  }
  if (id === "startSchool" && s.age < 5) {
    while (s.age < 5) advance(s);
    return s;
  }
  if (prev.choice) {
    s.choice = null;
    if (["roof:move", "roof:property", "roof:rentals"].includes(id))
      return applyAction(s, id.slice(5));
    if (id.startsWith("roof:"))
      return roofAction(s, id, id === "roof:back" ? actions(s) : {}) ? s : prev;
    if (id.startsWith("birth:")) return birthAction(s, id) ? s : prev;
    if (id.startsWith("abroad:")) return abroadAction(s, id) ? s : prev;
    if (id.startsWith("youth:")) return youthAction(s, id) ? s : prev;
    if (id.startsWith("life:"))
      return lifestyleAction(s, id, left(s)) ? s : prev;
    if (id.startsWith("drift:"))
      return dropoutAction(s, id, appoint) ? s : prev;
    if (id.startsWith("car:"))
      return garageAction(s, id, affordable(s)) ? s : prev;
    if (id.startsWith("sib:")) return siblingTime(s, id) ? s : prev;
    if (id.startsWith("meet:")) return introductions(s, id) ? s : prev;
    if (id.startsWith("gift:")) return giftAction(s, id) ? s : prev;
    if (id.startsWith("focus:")) return selectSubject(s, id) ? s : prev;
    if (id.startsWith("learn:")) return study(s, id, appoint) ? s : prev;
    if (id.startsWith("box:")) return doBoxing(s, id) ? s : prev;
    if (id.startsWith("hours:")) return setHours(s, id) ? s : prev;
    if (id.startsWith("rent:"))
      return manageRental(s, id, prev.choice) ? s : prev;
    if (id.startsWith("role:")) return playPart(s, id) ? s : prev;
    if (id.startsWith("campus:")) return enrolSchool(s, id) ? s : prev;
    if (id.startsWith("muse:")) return museAction(s, id) ? s : prev;
    if (id.startsWith("band:")) return playBand(s, id) ? s : prev;
    if (id.startsWith("class:")) return schoolProject(s, id) ? s : prev;
    if (id.startsWith("uni:"))
      return attend(s, id, prev.choice.degreeTrack, appoint) ? s : prev;
    if (id.startsWith("den:")) return runRescue(s, id) ? s : prev;
    if (id.startsWith("family:")) return arrange(s, id) ? s : prev;
    if (id.startsWith("hire:"))
      return applyForRole(s, id, prev.choice.application, appoint) ? s : prev;
    if (id.startsWith("anon:")) return postGossip(s, id) ? s : prev;
    if (id.startsWith("news:")) return respondToNews(s, id) ? s : prev;
    if (id.startsWith("trek:")) return walkTrail(s, id) ? s : prev;
    if (id.startsWith("mind:")) return supportAction(s, id) ? s : prev;
    if (id.startsWith("fan:")) return followTerrace(s, id) ? s : prev;
    if (id.startsWith("well:")) return chooseCare(s, id) ? s : prev;
    if (id.startsWith("case:"))
      return resolveCase(s, id, !!prev.choice.options["case:take"]) ? s : prev;
    if (id.startsWith("loft:")) return runLoft(s, id) ? s : prev;
    if (id.startsWith("crime:")) return crimeAction(s, id) ? s : prev;
    if (id.startsWith("baby:"))
      return babyAction(s, id, prev.choice) ? s : prev;
    if (id.startsWith("ex:")) return exAction(s, id) ? s : prev;
    if (id.startsWith("heart:")) return heartAction(s, id) ? s : prev;
    if (id.startsWith("faith:")) return beliefAction(s, id) ? s : prev;
    if (id.startsWith("mate:")) return mateAction(s, id) ? s : prev;
    if (id.startsWith("quad:")) return studentAction(s, id, appoint) ? s : prev;
    if (id.startsWith("mask:")) return conAction(s, id, appoint) ? s : prev;
    if (id.startsWith("rooms:")) return roomsAction(s, id) ? s : prev;
    if (id.startsWith("land:")) return landAction(s, id, appoint) ? s : prev;
    if (id.startsWith("same:")) return summerAction(s, id) ? s : prev;
    if (id.startsWith("cross:")) return crossAction(s, id) ? s : prev;
    if (id.startsWith("sea:")) return seaAction(s, id) ? s : prev;
    if (id.startsWith("haul:")) return haulAction(s, id) ? s : prev;
    if (id.startsWith("teach:")) return teachAction(s, id) ? s : prev;
    if (id.startsWith("chef:")) return chefAction(s, id) ? s : prev;
    if (id.startsWith("odd:")) return oddAction(s, id) ? s : prev;
    if (id.startsWith("lab:")) return labAction(s, id) ? s : prev;
    if (id.startsWith("rule:")) return ruleAction(s, id) ? s : prev;
    if (id.startsWith("fashion:")) return fashionAction(s, id) ? s : prev;
    if (id.startsWith("medic:")) return medicAction(s, id) ? s : prev;
    if (id.startsWith("tv:")) {
      if (!tvAction(s, id)) return prev;
      if (s.tv?.exits.at(-1)?.how === "lost" && s.age === s.end)
        buried(
          s,
          "The programme ended that night without any music. People at home sat and looked at the names, and nobody got up to put the kettle on.",
        );
      return s;
    }
    if (id.startsWith("newsroom:")) {
      if (!pressAction(s, id)) return prev;
      if (s.press?.end === "lost" && s.age === s.end)
        buried(
          s,
          "At the Hotel Minnow in Orra they still take a message if somebody rings for you. The slips fill a drawer.",
        );
      return s;
    }
    if (id.startsWith("pitch:")) return pitchAction(s, id) ? s : prev;
    if (id.startsWith("eye:")) return eyeAction(s, id) ? s : prev;
    if (id.startsWith("market:")) return marketAction(s, id) ? s : prev;
    if (id.startsWith("spy:")) return spyAction(s, id) ? s : prev;
    if (id.startsWith("quest:")) return questAction(s, id, appoint) ? s : prev;
    if (id.startsWith("good:")) return goodAction(s, id) ? s : prev;
    if (id.startsWith("rich:"))
      return richAction(s, id, netWorth(s)) ? s : prev;
    if (id.startsWith("nights:")) return nightAction(s, id, appoint) ? s : prev;
    if (id.startsWith("orbit:")) {
      if (!orbitAction(s, id)) return prev;
      if (orbitDeath(s) && s.age === s.end) buried(s);
      return s;
    }
    if (id === "quadCourse") {
      s.choice = degreePlan(s);
      return s;
    }
    if (id.startsWith("bed:")) return bedAction(s, id) ? s : prev;
    if (id.startsWith("dark:")) return shopAction(s, id) ? s : prev;
    if (id.startsWith("love:")) return loveAction(s, id) ? s : prev;
    if (id.startsWith("habit:")) return habitAction(s, id) ? s : prev;
    if (id.startsWith("hearth:"))
      return homeAction(s, id, { costs: livingExpenses(s), appoint })
        ? s
        : prev;
    if (id.startsWith("late:")) return lateAction(s, id) ? s : prev;
    if (id.startsWith("kid:")) return raisingAction(s, id) ? s : prev;
    if (id.startsWith("svc:")) return serviceAction(s, id) ? s : prev;
    if (id.startsWith("work:")) return workAction(s, id, appoint) ? s : prev;
    if (id.startsWith("repair:")) return rebuild(s, id) ? s : prev;
    if (id.startsWith("pen:")) return penAction(s, id) ? s : prev;
    if (id.startsWith("book:")) return bookAction(s, id) ? s : prev;
    if (id.startsWith("film:"))
      return filmAction(s, id, prev.choice.subject) ? s : prev;
    if (id.startsWith("budget:")) return spendExtras(s, id) ? s : prev;
    if (id.startsWith("feed:"))
      return socialAction(s, id, prev.choice.composer) ? s : prev;
    if (id.startsWith("song:"))
      return perform(s, id, prev.choice.musicPage) ? s : prev;
    if (id.startsWith("civic:"))
      return civicAction(s, id, prev.choice.campaign) ? s : prev;
    if (id.startsWith("pol:"))
      return politicsAction(s, id) ? settled(s, prev) : prev;
    if (id.startsWith("clinic:")) return runClinic(s, id) ? s : prev;
    if (id.startsWith("hoop:")) return playCup(s, id) ? s : prev;
    if (id.startsWith("side:")) return sideAction(s, id) ? s : prev;
    if (id.startsWith("kick:")) return playFootball(s, id) ? s : prev;
    if (id.startsWith("city:"))
      return changeCity(s, id, commitments(s)) ? s : prev;
    if (id.startsWith("trade:")) return trade(s, id) ? s : prev;
    if (id.startsWith("unit:"))
      return changeProperty(s, id, commitments(s), prev.choice) ? s : prev;
    if (id.startsWith("wall:")) return neighbourAction(s, id) ? s : prev;
    if (id.startsWith("corp:")) return empireAction(s, id) ? s : prev;
    if (id.startsWith("firm:"))
      return changeBusiness(s, id, prev.choice) ? s : prev;
    if (id.startsWith("grand:")) return visitGrandchild(s, id) ? s : prev;
    if (id.startsWith("teen:")) return teenReply(s, id) ? s : prev;
    if (id.startsWith("adopt:")) return finishAdoption(s, id) ? s : prev;
    if (id.startsWith("pet:")) return finishPet(s, id) ? s : prev;
    if (id.startsWith("aim:")) return finishAmbition(s, id) ? s : prev;
    if (
      id.startsWith("support:") ||
      id.startsWith("will:") ||
      id.startsWith("farewell:")
    )
      return finishLater(s, id) ? s : prev;
    if (prev.choice.message && id.startsWith("reply:"))
      return reply(s, prev.choice.message, id) ? s : prev;
    if (prev.choice.options.reviewBudget) {
      if (id === "reviewBudget") return s;
      if (!Object.hasOwn(housingReview(s)?.options ?? {}, id)) return prev;
      if (id === "temporary") {
        const help = shortfall(s, "temporary");
        if (fieldsOf(s)) s.land!.on!.town = true;
        const renewing = s.home === "Temporary room";
        s.home = "Temporary room";
        if (!s.memories.includes("housing:temporary"))
          s.memories.push("housing:temporary");
        s.cash += help;
        // Another year in the same room is only news now and then.
        if (!renewing || !lately(s, "temporary room", 4))
          note(
            s,
            vary(
              s,
              [
                "You secured a temporary room for a year.",
                "You’ve got a temporary room. The last person left a coat, and it fits.",
                "It’s another year in a temporary room. You’ve bought a plant, which is a sort of bet.",
                "You signed for a temporary room. The form asks how long for, and there’s only space for a number.",
                "You’ve kept the temporary room on. You know which stair to miss.",
                "They found you a temporary room, with a window that somebody’s painted shut and signed.",
              ],
              0,
            ) +
              (help
                ? ` Emergency support covered ${money(help)} of your living expenses.`
                : ""),
          );
        changeHome(s);
        advance(s, true);
        return s;
      }
      if (id === "arrears") {
        if (!lately(s, "arrears", 3))
          note(
            s,
            vary(
              s,
              [
                `You arranged to pay ${money(shortfall(s))} later. Your balance includes the arrears.`,
                `You’re ${money(shortfall(s))} short, and in arrears. You’ve been given a payment book, with a picture of a sunrise on it.`,
                `The arrears went up by ${money(shortfall(s))}. You’ve got to know the person who rings, and their cat.`,
                `You asked for more time, and were given it, at ${money(shortfall(s))} in arrears.`,
              ],
              0,
            ),
          );
        advance(s, true);
        return s;
      }
    }
    if (id === "transfer") {
      note(
        s,
        "You packed your mug on Friday. On Monday you found a shelf for it at the new branch.",
      );
      s.memories.push("work:transfer");
      return s;
    }
    if (id === "redundancy") {
      const payout = 6 * s.pay;
      s.cash += payout;
      loseJob(s);
      s.memories.push("work:redundant");
      note(
        s,
        `Your workplace closed. You took ${money(payout)} in redundancy pay. Apply through Work when you're ready.`,
      );
      return s;
    }
    if (id.startsWith("child:") || id.startsWith("second:"))
      return finishFamily(s, id) ? s : prev;
    if (id.startsWith("pot:")) return moneyReply(s, id) ? s : prev;
    if (id.startsWith("vows:")) return finishCommitment(s, id) ? s : prev;
    if (id.startsWith("date:")) return finishDate(s, id) ? s : prev;
    if (id.startsWith("race:")) return finishRace(s, id) ? s : prev;
    if (id.startsWith("weekend:")) return finishWeekend(s, id) ? s : prev;
    if (id.startsWith("team:")) return finishTeam(s, id) ? s : prev;
    if (id.startsWith("menu:")) return addDish(s, id) ? s : prev;
    if (id.startsWith("festival:")) return festivalAction(s, id) ? s : prev;
    if (id.startsWith("night:")) return nightShowAction(s, id) ? s : prev;
    if (id.startsWith("lesson:")) return classroomAction(s, id) ? s : prev;
    if (id.startsWith("patient:")) return patientAction(s, id) ? s : prev;
    if (id.startsWith("corner:")) return cornerAction(s, id) ? s : prev;
    if (id.startsWith("houseboat:")) return houseboatAction(s, id) ? s : prev;
    if (id.startsWith("special:")) return specialityAction(s, id) ? s : prev;
    if (id.startsWith("apprentice:")) return apprenticeAction(s, id) ? s : prev;
    if (id.startsWith("program:")) return oldProgramAction(s, id) ? s : prev;
    if (id.startsWith("assignment:"))
      return finishAssignment(s, id, retirementAge) ? s : prev;
    if (id.startsWith("retire:")) return finishRetirementWork(s, id) ? s : prev;
    if (id.startsWith("bank:")) return banking(s, id) ? s : prev;
    if (id.startsWith("self:"))
      return reflect(s, id, prev.choice.hobby) ? s : prev;
    if (id.startsWith("away:"))
      return bookHoliday(s, id, prev.choice.holiday) ? s : prev;
    if (id.startsWith("trip:")) return finishTrip(s, id) ? s : prev;
    if (id.startsWith("dinner:")) return finishDinner(s, id) ? s : prev;
    if (interact(s, id)) return s;
    switch (id) {
      case "map":
        s.skill = clamp(s.skill + 5);
        note(
          s,
          `You drew a winding map. ${s.people.friend.name} buried a biscuit at the X.`,
        );
        break;
      case "race":
        s.fitness = clamp(s.fitness + 5);
        note(
          s,
          `You raced ${s.people.friend.name} around the fig tree until the bell rang.`,
        );
        break;
      case "team":
        s.people.friend.trust = clamp(s.people.friend.trust + 10);
        note(
          s,
          `You and ${s.people.friend.name} ran the busiest stall at the fête.`,
        );
        break;
      case "lead":
        s.skill = clamp(s.skill + 5);
        note(
          s,
          "You learnt to give clear directions after half your helpers went to the wrong oval.",
        );
        break;
      case "coding":
        s.skill = clamp(s.skill + 10);
        note(s, "You made a tiny game about a magpie chasing a cyclist.");
        break;
      case "athletics":
        s.fitness = clamp(s.fitness + 10);
        note(s, "You learnt how to take the baton without looking back.");
        break;
      case "hideClues":
      case "raceAgain":
      case "peelContest": {
        const friend = s.people.friend;
        friend.closeness = clamp(friend.closeness + 8);
        note(
          s,
          id === "hideClues"
            ? `${friend.name} cracked your last clue just as the bell rang. You pinned the medal to a schoolbag with a paperclip.`
            : id === "raceAgain"
              ? `You beat ${friend.name} to the steps. By the time you got your breath back, you'd agreed to a best of three.`
              : `${friend.name} won by half a centimetre. You kept the peel on your ruler until maths class.`,
        );
        break;
      }
      case "passLunch":
        note(
          s,
          `You already had plans. ${s.people.friend.name} waved goodbye and headed back to class.`,
        );
        break;
      case "shifts":
        note(s, "You set your alarm for five and laid out your apron.");
        break;
      case "tutor":
        s.skill = clamp(s.skill + 15);
        note(
          s,
          "You learnt to break a hard task into steps a six-year-old could follow.",
        );
        break;
      case "fairGame":
        s.project++;
        note(
          s,
          "Three people played your magpie game at the fair. One came back twice.",
        );
        break;
      case "fairRun":
        s.fitness = clamp(s.fitness + 10);
        note(
          s,
          "You organised a relay. The teachers beat the seniors by a shoelace.",
        );
        break;
      case "fairFood":
        s.people.friend.trust = clamp(s.people.friend.trust + 10);
        note(
          s,
          `You and ${s.people.friend.name} sold out of toasties before noon.`,
        );
        break;
      case "tech":
      case "food":
      case "trade":
        award(s, id);
        s.track = id;
        appoint(s);
        break;
      case "host":
        s.helped = true;
        s.people.friend.trust = clamp(s.people.friend.trust + 20);
        note(s, "You gave " + s.people.friend.name + " a spare key.");
        break;
      case "lendRent":
        if (s.age !== 20 || s.cash < rentLoan || s.memories.includes(id))
          return prev;
        s.cash -= rentLoan;
        s.memories.push(id);
        note(
          s,
          `You lent ${s.people.friend.name} ${money(rentLoan)} for a short-term rental. The first photo from the new room showed a mattress and a kettle.`,
        );
        break;
      case "takeRepayment":
      case "giftRent":
        if (s.age !== 23 || !rentOutstanding(s)) return prev;
        s.memories.push(id);
        if (id === "takeRepayment") {
          s.cash += rentLoan;
          note(
            s,
            `${s.people.friend.name} paid back ${money(rentLoan)}. The bank transfer was labelled “Mattress and kettle”.`,
          );
        } else {
          s.people.friend.trust = clamp(s.people.friend.trust + 10);
          note(
            s,
            `You told ${s.people.friend.name} to keep the money for a deposit. “You know I still have that kettle?”`,
          );
        }
        if (!overseasStay(s) && !communal(s) && currentHousing(s) !== "farm")
          s.choice = movingOut(s);
        break;
      case "decline":
        s.memories.push("friend:rentalSearch");
        note(
          s,
          "You helped " + s.people.friend.name + " find a short-term rental.",
        );
        break;
      case "cancelMove":
        return s;
      case "farm":
      case "share":
      case "together":
      case "stay":
      case "studio":
        if (prev.choice.options.cancelMove) {
          s.used.push("move");
          s.energy -= 20;
        }
        if (id === "farm") {
          delete s.land!.on!.town;
          moveIn(s);
          note(
            s,
            "You unlocked the farmhouse. It had kept the cold in for you.",
          );
          if (prev.choice.options.reviewBudget) advance(s, true);
          break;
        }
        if (id === "together" && currentHousing(s) === "farm") {
          joinFarm(s);
          break;
        }
        if (fieldsOf(s)) s.land!.on!.town = true;
        if (id === "together" && !s.memories.includes("peer:home"))
          s.memories.push("peer:home");
        s.home =
          id === "stay"
            ? "Family home"
            : id === "together"
              ? "Studio with " + s.people.peer.name
              : id === "share"
                ? "Flat with " + s.people.friend.name
                : "Studio";
        note(
          s,
          vary(
            s,
            {
              studio: [
                "You settled into your new place.",
                "You’ve got a studio. If you stretch you can turn the oven off from bed.",
                "You unpacked in the studio in one evening, and then sat and looked at the one box marked “misc”.",
                "You’ve rented a studio. Everything’s in it, including the noise from the one above.",
              ],
              share: [
                `You settled into your new place.`,
                `You moved in with ${s.people.friend.name}. There are now two of every pan, and no corkscrew.`,
                `You and ${s.people.friend.name} are sharing a flat. You’ve agreed about the heating, out loud.`,
              ],
              stay: [
                "You settled into your new place.",
                "You’ve moved back in with your family. Your room’s still yours. There’s an exercise bike in it.",
                "You’re living at the family home. You’ve been asked, twice, what time you’ll be in.",
              ],
              together: [
                "You settled into your new place.",
                `You and ${s.people.peer.name} have got a studio. You’ve found out how the other one loads a drawer.`,
                `You’ve moved in with ${s.people.peer.name}. One of you has thrown away the other one’s lamp, and it’s being discussed.`,
              ],
            }[id],
            0,
          ) +
            " Monthly living costs are " +
            money(livingExpenses(s)) +
            ".",
        );
        changeHome(s);
        if (prev.choice.options.reviewBudget) advance(s, true);
        break;
      case "returnFair":
        s.cash += 500;
        s.memories.push(id);
        note(
          s,
          "You earned $500 at the fair. The kids made you sign their shirts.",
        );
        break;
      case "passFair":
        s.mood = clamp(s.mood + 10);
        note(s, "You turned down the fair and spent Saturday in your pyjamas.");
        break;
      case "mentor":
        s.memories.push(id);
        s.skill = clamp(s.skill + 10);
        note(
          s,
          "You helped the class plan the fair. They put you down as a referee on their first job applications.",
        );
        break;
      case "advise":
        s.mood = clamp(s.mood + 5);
        note(
          s,
          "You sent the class your notes. They sent back a much better rain plan.",
        );
        break;
      case "reunion":
        s.memories.push(id);
        s.people.friend.trust = clamp(s.people.friend.trust + 15);
        note(
          s,
          `You and ${s.people.friend.name} found your names side by side in the old class roll.`,
        );
        break;
      case "letter":
        s.memories.push(id);
        s.mood = clamp(s.mood + 10);
        note(
          s,
          "You wrote to the next class about the first time you were brave at school.",
        );
        break;
      case "byline":
      case "anonymous":
      case "keepPrivate":
        s.memories.push(id);
        note(
          s,
          id === "byline"
            ? "You checked the spelling of your name twice and sent the proof back."
            : id === "anonymous"
              ? "You asked the editors to leave off your name. They sent a new proof with a blank space below the title."
              : "You declined publication. The editors sent the only copy back to you.",
        );
        break;
      case "build":
        workOnGame(s);
        break;
      case "rest":
        s.mood = clamp(s.mood + 10);
        note(s, "You spent the evening playing other people's games.");
        break;

      case "sex":
        if (s.frank) {
          startBed(s, "peer");
          return s;
        }
        s.log.push({
          age: s.age,
          text:
            "You and " +
            s.people.peer.name +
            " had sex after talking about what you both wanted.",
          private: true,
        });
        break;
      case "wait":
        note(
          s,
          "You stayed up talking with " +
            s.people.peer.name +
            " until sunrise.",
        );
        break;
      default:
        return prev;
    }
    if (id === "map" || id === "race") shareGame(s, id);
    if (s.age < 18) s.memories.push(id);
    if (s.age <= 18) s.choice = marketCheckIn(s);
  } else if (id === "age") {
    if (heldUp(s)) return prev;
    advance(s);
  } else {
    if (!Object.hasOwn(actions(s), id)) return prev;
    if (id === "abroad") {
      s.choice = abroadPlan(s);
      return s;
    }
    if (id === "terrace") {
      s.choice = terracePlan(s);
      return s;
    }
    if (id === "birth:family") {
      s.choice = birthPlan(s);
      return s;
    }
    if (id === "youth:menu") {
      s.choice = youthMenu(s);
      return s;
    }
    if (id === "life:style") {
      s.choice = lifestylePlan(s, left(s));
      return s;
    }
    if (id === "drift") {
      s.choice = dropoutPlan(s);
      return s;
    }
    if (id === "late") {
      s.choice = latePlan(s);
      return s;
    }
    if (id === "kids") {
      s.choice = raisingPlan(s);
      return s;
    }
    if (id.startsWith("play:")) {
      playTogether(s, id);
      return s;
    }
    if (id === "schools" || id === "classmates") {
      s.choice = id === "schools" ? schoolPlan(s) : classPlan(s);
      return s;
    }
    if (id === "trail") {
      s.choice = trailPlan(s);
      return s;
    }
    if (id === "introductions") {
      s.choice = browse(s);
      return s;
    }
    if (id.startsWith("switch:")) return switchContact(s, id) ? s : prev;
    if (id === "transport") {
      s.choice = garage(s, affordable(s));
      return s;
    }
    if (id === "loft") {
      s.choice = loftPlan(s);
      return s;
    }
    if (id === "sibling") {
      s.choice = siblingPlan(s);
      return s;
    }
    if (id === "subjects") {
      s.choice = subjectPlan(s);
      return s;
    }
    if (id === "rentals") {
      s.choice = rentPlan(s);
      return s;
    }
    if (id === "mum:arrange" || id === "dad:arrange") {
      s.choice = arrangements(s, id === "mum:arrange" ? "mum" : "dad");
      return s;
    }
    if (id === "jobs") {
      s.choice = listings(s);
      return s;
    }
    if (id === "hours") {
      s.choice = schedulePlan(s, livingExpenses(s) - pension(s));
      return s;
    }
    if (id === "boxing") {
      s.choice = boxingPlan(s);
      return s;
    }
    if (id === "retrain") {
      s.choice = coursePlan(s);
      return s;
    }
    if (id === "university" || id === "repayTuition") {
      s.choice = id === "university" ? degreePlan(s) : debtPlan(s);
      return s;
    }
    if (id === "acting") {
      s.choice = actingPlan(s);
      return s;
    }
    if (id === "clinic") {
      s.choice = clinicPlan(s);
      return s;
    }
    if (id === "band") {
      s.choice = bandPlan(s);
      return s;
    }
    if (id === "news") {
      s.choice = bulletin(s);
      return s;
    }
    if (id === "rescue") {
      s.choice = rescuePlan(s);
      return s;
    }
    if (id === "mind") {
      s.choice = supportMenu(s);
      return s;
    }
    if (id === "gossip") {
      s.choice = gossipPlan(s);
      return s;
    }
    if (id === "health") {
      s.choice = healthPlan(s);
      return s;
    }
    if (id === "rebuild") {
      s.choice = rebuilding(s);
      return s;
    }
    if (id === "substances") {
      s.choice = substancePlan(s);
      return s;
    }
    if (id === "night" || id === "gamble" || id === "habit") {
      s.choice =
        id === "night"
          ? nightPlan(s)
          : id === "gamble"
            ? gamblingPlan(s)
            : habitPlan(s);
      return s;
    }
    if (id === "faith") {
      s.choice = beliefPlan(s);
      return s;
    }
    if (id === "mates") {
      s.choice = matesPlan(s);
      return s;
    }
    if (id === "student") {
      s.choice = studentPlan(s);
      return s;
    }
    if (id === "afterdark") {
      s.choice = shopPlan(s);
      return s;
    }
    if (id === "heart") {
      s.choice = heartPlan(s);
      return s;
    }
    if (id === "athome") {
      s.choice = openHome(s, livingExpenses(s));
      return s;
    }
    if (id.startsWith("crime:")) {
      s.choice = crimeMenu(s, id);
      return s;
    }
    if (id === "crime" || id === "prison") {
      s.choice = id === "crime" ? streetLife(s) : prisonPlan(s);
      return s;
    }
    if (id === "service") {
      s.choice = servicePlan(s);
      return s;
    }
    if (id === "incident") {
      s.choice = casePlan(s);
      return s;
    }
    if (id === "extras") {
      s.choice = extrasPlan(s);
      return s;
    }
    if (id === "social") {
      s.choice = socialPlan(s);
      return s;
    }
    if (id === "muse:home") return museAction(s, id) ? s : prev;
    if (id === "music") {
      s.choice = musicPlan(s);
      return s;
    }
    if (id === "books") {
      s.choice = bookPlan(s);
      return s;
    }
    if (id === "pen:home") return penAction(s, id) ? s : prev;
    if (id === "film") {
      s.choice = filmPlan(s);
      return s;
    }
    if (id === "publicLife") {
      s.choice = civicPlan(s);
      return s;
    }
    if (id === "politics") {
      s.choice = politicsPlan(s);
      return s;
    }
    if (id === "basketball") {
      s.choice = cupPlan(s);
      return s;
    }
    if (id === "football") {
      s.choice = footballPlan(s);
      return s;
    }
    if (id === "relocate") {
      s.choice = relocation(s, commitments(s));
      return s;
    }
    if (id === "invest") {
      s.choice = exchange(s);
      return s;
    }
    if (id === "property") {
      s.choice = propertyPlan(s, commitments(s));
      return s;
    }
    if (id === "neighbour") {
      s.choice = neighbourOffer(s);
      return s;
    }
    if (id === "empire") {
      s.choice = empirePlan(s);
      return s;
    }
    if (id === "business") {
      s.choice = businessPlan(s);
      return s;
    }
    if (id === "adopt") {
      s.choice = adoptionPlans(s);
      return s;
    }
    if (id === "petTime" || id === "shelter" || id === "rehome") {
      s.choice = petChoice(s, id);
      return s;
    }
    if (id === "ambition" || id === "launch") {
      s.choice = ambitionChoice(s, id);
      return s;
    }
    if (id === "will" || id === "support") {
      s.choice = laterChoice(s, id);
      return s;
    }
    if (id === "moneyTalk") {
      s.choice = moneyTalk(s);
      return s;
    }
    if (id === "propose" || id === "wedding") {
      s.choice = commitmentChoice(s, id);
      return s;
    }
    if (id.startsWith("mail:")) {
      s.choice = readMessage(s, id);
      return s;
    }
    if (
      ["family", "child", "care", "grow", "second", "secondCare"].includes(id)
    ) {
      s.choice = familyPlans(s, id);
      return s;
    }
    if (id === "teen:child" || id === "teen:second") {
      s.choice = teenPlan(s, id === "teen:second" ? "second" : "child");
      return s;
    }
    if (id === "grand:child" || id === "grand:second") {
      s.choice = grandchildPlan(s, id === "grand:second" ? "second" : "child");
      return s;
    }
    if (id === "groupDinner") {
      s.choice = dinnerPlans(s, money);
      return s;
    }
    if (id === "bank") {
      s.choice = bankPlan(s);
      return s;
    }
    if (id === "interests") {
      s.choice = interests(s);
      return s;
    }
    if (id === "same:home") return summerAction(s, id) ? s : prev;
    if (id === "holiday") {
      s.choice = holidayPlan(s);
      return s;
    }
    if (id === "trip") {
      s.choice = planTrip(s, money);
      return s;
    }
    if (id === "returnWork") {
      s.choice = {
        title: "One more job",
        text: retirementOffer(s, careerPath(s).at(-1)!),
        options: {
          "retire:paid": "Take the contract · " + money(contractFee),
          "retire:mentor": "Mentor a newcomer",
          "retire:later": "Decide later",
        },
      };
      return s;
    }
    if (id === "team") {
      s.choice = teamPlan(s);
      return s;
    }
    if (id === "sea:home") {
      s.choice = seaPlan(s);
      return s;
    }
    if (id === "rich:home" && canRich(s, netWorth(s))) {
      s.choice = richPlan(s, netWorth(s));
      return s;
    }
    if (id === "orbit:home") {
      s.choice = orbitPlan(s);
      return s;
    }
    if (id === "nights:home") {
      s.choice = nightsMenu(s);
      return s;
    }
    if (id === "good:home") {
      s.choice = goodPlan(s);
      return s;
    }
    if (id === "haul:home" && canHaul(s)) {
      s.choice = haulPlan(s);
      return s;
    }
    if (id === "teach:home" && canTeach(s)) {
      s.choice = teachPlan(s);
      return s;
    }
    if (id.startsWith("gift:")) return giftAction(s, id) ? s : prev;
    if (id === "chef:home" && canChef(s)) {
      s.choice = chefPlan(s);
      return s;
    }
    if (id === "odd:home" && canOdd(s)) {
      s.choice = oddPlan(s);
      return s;
    }
    if (id === "rule:home" && canRule(s)) {
      s.choice = rulePlan(s);
      return s;
    }
    if (id === "lab:home" && canLab(s)) {
      s.choice = labPlan(s);
      return s;
    }
    if (id === "fashion:home" && canFashion(s)) {
      s.choice = fashionPlan(s);
      return s;
    }
    if (id === "medic:home" && canMedic(s)) {
      s.choice = medicPlan(s);
      return s;
    }
    if (id === "tv:home" && canTv(s)) {
      s.choice = tvPlan(s);
      return s;
    }
    if (id.startsWith("side:")) return sideAction(s, id) ? s : prev;
    if (id === "pitch:home") return pitchAction(s, id) ? s : prev;
    if (id === "newsroom:home" && canPress(s)) {
      s.choice = pressPlan(s);
      return s;
    }
    if (id === "eye:home" && canEye(s)) {
      s.choice = eyePlan(s);
      return s;
    }
    if (id === "spy:home" && canSpy(s)) {
      s.choice = spyPlan(s);
      return s;
    }
    if (id === "market:home" && canMarket(s)) {
      s.choice = marketPlan(s);
      return s;
    }
    if (id === "quest:home") {
      s.choice = questPlan(s);
      return s;
    }
    if (id === "land:home") {
      s.choice = landPlan(s);
      return s;
    }
    if (id === "mask:home") {
      s.choice = conPlan(s);
      return s;
    }
    if (id === "roof:home") {
      s.choice = roofPlan(s, actions(s));
      return s;
    }
    if (id === "working") {
      s.choice = workingPlan(s);
      return s;
    }
    if (id === "menu") {
      s.choice = menuOffer(s);
      return s;
    }
    if (id === "festival") {
      s.choice = festivalOffer(s);
      return s;
    }
    if (id === "nightShow") {
      s.choice = nightShowOffer(s);
      return s;
    }
    if (id === "classroom") {
      s.choice = classroomOffer(s);
      return s;
    }
    if (id === "speciality") {
      s.choice = specialityOffer(s);
      return s;
    }
    if (id === "oldProgram") {
      s.choice = oldProgramOffer(s);
      return s;
    }
    if (id === "apprentice") {
      s.choice = apprenticeOffer(s);
      return s;
    }
    if (id === "patient") {
      s.choice = patientOffer(s);
      return s;
    }
    if (id === "corner") {
      s.choice = cornerOffer(s);
      return s;
    }
    if (id === "houseboat") {
      s.choice = houseboatOffer(s);
      return s;
    }
    if (id === "assignment") {
      s.choice = assignmentOffer(s, retirementAge);
      return s;
    }
    if (id === "weekend") {
      s.choice = weekendOffer(s);
      return s;
    }
    if (id === "fiveK") {
      s.choice = raceDay(s);
      return s;
    }
    if (id === "move") {
      s.choice = {
        title: "Compare homes",
        text: `Your current home costs ${money(cost(s))} a month. Moving takes 20 energy. You can move once a year.${currentHousing(s) === "big" ? " Leaving the big house means selling it, for less than you gave." : ""}`,
        options: { ...housingOptions(s), cancelMove: "Keep my current home" },
      };
      return s;
    }
    if (id === "peer:plan") {
      s.choice = datePlans(s);
      return s;
    }
    // Flirting takes its own, smaller amount of energy.
    if (id !== "peer:breakup" && !id.startsWith("flirt:")) {
      s.used.push(id);
      s.energy -= 20;
    }
    if (interact(s, id)) {
      const who = /^(visit$|friend:)/.test(id)
        ? "friend"
        : /^(peer|mum|dad):/.exec(id)?.[1];
      if (who && id !== "peer:breakup" && !s.choice)
        timeTogether(s, who as "friend");
      return s;
    }
    switch (id) {
      case "study":
        s.skill = trainedSkill(s.skill, id);
        note(
          s,
          vary(
            s,
            [
              "You stayed after class until the tricky bits made sense.",
              "You did the extra worksheet. There was another worksheet on the back.",
              "You read ahead by torchlight and fell asleep on chapter four.",
              "You explained your homework to the kettle. Halfway through you found the mistake.",
              "You asked one more question after the bell. Your teacher sat back down.",
            ],
            0,
          ),
        );
        break;
      case "ask":
        if (s.people.peer.closeness < 40 + (s.seed % 3) * 10 && !wanted(s))
          s.log.push({
            age: s.age,
            text:
              s.people.peer.name +
              " said they weren’t ready for sex. You respected that and watched a movie together.",
            private: true,
          });
        else
          s.choice = {
            title: "A night together",
            text:
              s.people.peer.name +
              " says they’d like to have sex with you. How do you feel?",
            options: { sex: "Have sex", wait: "Just spend time together" },
          };
        break;
      case "apply": {
        const search = jobSearch(s)!;
        if (!search.ready) {
          note(
            s,
            "The job went to someone with more experience. The next intake opens next year.",
          );
          break;
        }
        if (search.referral)
          note(s, `${search.referrer} put in a good word for you.`);
        appoint(s);
        break;
      }
      case "practice":
        s.skill = trainedSkill(s.skill, id);
        note(
          s,
          vary(
            s,
            [
              "You took a short course. Your work skills improved.",
              "You spent six Tuesday nights in a classroom with bad coffee. It helped at work.",
              "You finished an online course on the train. The certificate spelled your name right.",
              "You asked the best person at work to show you how they do it. They were flattered and slow.",
              "You took a weekend workshop and used one thing from it every day after.",
            ],
            0,
          ),
        );
        break;
      case "raise": {
        const outcome = s.sandbox?.promotion ?? "normal";
        if (s.sandbox) s.sandbox.promotion = "normal";
        const review = promotion(s);
        const ready = review
          ? yearRoll(s, "life:review") * 100 < review.odds
          : s.skill + ((s.seed + s.age) % (reviewBonus + 1)) >= reviewTarget(s);
        if (outcome === "pass" || (outcome === "normal" && ready)) {
          s.rank++;
          s.memories = s.memories.filter((key) => key !== "review:pending");
          appoint(s);
        } else {
          note(
            s,
            review
              ? vary(s, [
                  "Your manager said you were “very nearly there” and moved a stapler.",
                  "The job went to someone from outside. You were asked to show them where things are.",
                  "They thanked you for asking and gave you a bigger lanyard.",
                  "Your manager said the timing wasn’t right and looked at a clock to prove it.",
                  "You were told there’d be news by Friday. It didn’t say which one.",
                  "They’ve made you “acting”. There’s no more money in it, and nobody can say what you’re acting.",
                  "Your manager read out your own form to you, slowly, as if it were by somebody else, and sighed at the end.",
                  "They said it was between you and one other person, and then they told you about the other person for half an hour.",
                ])
              : "Your manager suggested more training before the next promotion review.",
          );
          if (
            s.age < 64 &&
            s.people.friend.trust >= 45 &&
            s.memories.includes("friend:interview") &&
            !s.memories.includes("review:pending") &&
            !s.memories.includes("review:answered")
          ) {
            s.memories.push("review:pending");
            note(
              s,
              `You told ${s.people.friend.name} how the review went on the way home.`,
            );
          }
        }
        break;
      }
      case "deliver":
        deliver(s);
        break;
      case "run":
        goRunning(s);
        break;
      case "game":
        workOnGame(s);
        break;
    }
  }
  return s;
}
export function display(entry: Life["log"][number], nsfw: boolean) {
  if (!entry.private || nsfw) return entry.text;
  return entry.private === "solo"
    ? "You kept part of this year to yourself."
    : "You spent a quiet evening together.";
}
// Offers that come with the day job, or make no sense to anyone holding a seat.
const dayJob = [
  "jobs",
  "retrain",
  "menu",
  "festival",
  "nightShow",
  "classroom",
  "patient",
  "corner",
  "houseboat",
  "speciality",
  "apprentice",
  "oldProgram",
  "team",
  "weekend",
  "deliver",
  "returnWork",
  "friend:interview",
];
export function actions(s: Life) {
  const options = available(s);
  if (
    serving(s) ||
    atSea(s) ||
    offWorld(s) ||
    onStaff(s) ||
    onChef(s) ||
    onOdd(s) ||
    onRounds(s) ||
    onTv(s)
  )
    for (const id of dayJob) delete options[id];
  // The Office has your weekdays, and it isn’t the job in your career record.
  if (onStaff(s) || onChef(s) || onOdd(s) || onRounds(s) || onTv(s))
    for (const id of ["hours", "relocate", "empire"])
      // A company you already own still has to be run.
      if (id !== "empire" || !s.empire) delete options[id];
  if (
    atSea(s) ||
    offWorld(s) ||
    onStaff(s) ||
    onChef(s) ||
    onOdd(s) ||
    onRounds(s) ||
    onTv(s)
  )
    for (const id of ["apply", "assignment", "raise", "working", "service"])
      delete options[id];
  return beliefOptions(s, atDistance(s, options));
}
function available(s: Life) {
  const options: Record<string, string> = {};
  if (s.choice || s.age >= s.end) return options;
  if (inside(s))
    return canChef(s)
      ? { ...prisonActions(s), "chef:home": "Kitchens" }
      : prisonActions(s);
  if (canRescue(s)) options.rescue = "Animal rescue";
  if (onRun(s)) return runActions(s);
  // There’s a telephone up there, and nothing else.
  if (aloft(s))
    return {
      "orbit:home": orbitLabel(s),
      bank: "Banking",
      invest: "Investments",
    };
  if (s.age >= 18) options.abroad = "Somewhere else";
  if (canSpy(s)) options["spy:home"] = "Spies and diplomats";
  const abroad = overseasStay(s);
  if (abroad) {
    options.bank = "Banking";
    options.invest = "Investments";
    if (canMarket(s)) options["market:home"] = "Playing the markets";
    options.mind = "Emotional wellbeing";
    if (needsCare(s)) options.health = "Health";
    if (canSchedule(s)) options.hours = "Weekly hours";
    if (abroad.family !== "apart") {
      if (canLove(s)) options.heart = heartLabel(s);
      const kids = raisingLabel(s);
      if (kids) options.kids = kids;
    }
    Object.assign(options, habitActions(s), crimeActions(s));
    return lateOptions(s, options);
  }
  const family = birthLabel(s);
  if (family) options["birth:family"] = family;
  const living = lifestyleLabel(s, left(s));
  if (living) options["life:style"] = living;
  Object.assign(options, crimeActions(s));
  if (canGossip(s)) options.gossip = "Anonymous account";
  if (s.age >= 19) options.night = "A night out";
  if (canShop(s)) options.afterdark = "After Dark, the adult shop";
  if (canLove(s)) options.heart = heartLabel(s);
  const faith = beliefLabel(s);
  if (faith) options.faith = faith;
  if (canRoof(s)) options["roof:home"] = "Under one roof";
  if (canCon(s)) options["mask:home"] = conLabel(s);
  if (canFarm(s)) options["land:home"] = landLabel(s);
  if (canSail(s)) options["sea:home"] = "At sea";
  if (canHaul(s)) options["haul:home"] = "Lorries and planes";
  if (canTeach(s)) options["teach:home"] = "A teacher’s life";
  if (canChef(s)) options["chef:home"] = "Kitchens";
  if (canOdd(s)) options["odd:home"] = "Odd trades";
  if (canLab(s)) options["lab:home"] = "Science";
  if (canFashion(s)) options["fashion:home"] = "Fashion";
  if (canMedic(s)) options["medic:home"] = "Medicine";
  if (canTv(s)) options["tv:home"] = "Television";
  if (canPress(s)) options["newsroom:home"] = "Reporter";
  if (canEye(s)) options["eye:home"] = "Private eye";
  if (canMarket(s)) options["market:home"] = "Playing the markets";
  if (canQuest(s)) options["quest:home"] = "A life’s work";
  if (canGood(s)) options["good:home"] = "Doing good";
  if (canRich(s, netWorth(s))) options["rich:home"] = "Filthy rich";
  const nights = nightLabel(s);
  if (nights) options["nights:home"] = nights;
  if (canOrbit(s)) options["orbit:home"] = orbitLabel(s);
  if (canMeet(s)) options.mates = matesLabel(s);
  if (canStudy(s)) options.student = studentLabel(s);
  Object.assign(options, habitActions(s), homeActions(s));
  for (const id of contacts) Object.assign(options, socialOptions(s, id));
  Object.assign(options, playOptions(s));
  Object.assign(options, childActions(s), childActions(s, "second"));
  const brood = raisingLabel(s);
  if (brood) options.kids = brood;
  for (const child of children(s))
    Object.assign(options, teenActions(s, child));
  Object.assign(
    options,
    grandchildActions(s, "child"),
    grandchildActions(s, "second"),
  );
  if (canTrail(s)) options.trail = "The Long Edge";
  if (canSummer(s)) options["same:home"] = "The same two weeks";
  if (comparingSchools(s)) options.schools = "Compare high schools";
  if (canPlan(s)) options["youth:menu"] = "Growing up";
  const project = classAction(s);
  if (project) options.classmates = project;
  Object.assign(options, connectionActions(s));
  Object.assign(options, adoptionActions(s));
  Object.assign(options, inbox(s));
  Object.assign(options, laterOptions(s));
  Object.assign(options, ambitionOptions(s));
  Object.assign(options, petActions(s));
  if (canBox(s)) options.boxing = "Boxing gym";
  if (s.age >= 18) options.transport = "Transport";
  const route = delivery(s);
  if (route) options.deliver = route;
  Object.assign(options, siblingActions(s));
  if (s.age >= 12 && s.age < 18 && !s.used.includes("subjects"))
    options.subjects = "Choose subjects · free";
  const course = studyOption(s);
  if (course) options.retrain = course;
  const uniform = serviceOption(s);
  if (uniform) options.service = uniform;
  if (canSupport(s)) options.terrace = "Follow Marrow Town";
  if (canBrowse(s)) options.jobs = "Local job board";
  const menu = menuOffer(s);
  if (menu) options.menu = menu.title;
  const festival = festivalOffer(s);
  if (festival) options.festival = festival.title;
  const nightShow = nightShowOffer(s);
  if (nightShow) options.nightShow = nightShow.title;
  const classroom = classroomOffer(s);
  if (classroom) options.classroom = classroom.title;
  const patient = patientOffer(s);
  if (patient) options.patient = patient.title;
  const corner = cornerOffer(s);
  if (corner) options.corner = corner.title;
  const houseboat = houseboatOffer(s);
  if (houseboat) options.houseboat = houseboat.title;
  const speciality = specialityOffer(s);
  if (speciality)
    options.speciality =
      speciality.title +
      (speciality.options["special:finish"] ? " · Specialist job" : " · free");
  const apprentice = apprenticeOffer(s);
  if (apprentice) options.apprentice = apprentice.title;
  const program = oldProgramOffer(s);
  if (program) options.oldProgram = program.title;
  if (hasTeam(s)) options.team = "Workplace team";
  if (canSchedule(s)) options.hours = "Weekly hours";
  const university = universityOption(s);
  if (university) options.university = university;
  if (s.tuitionDebt && s.cash >= s.tuitionDebt)
    options.repayTuition = "Clear tuition debt";
  if (canAct(s)) options.acting = "Acting";
  if (s.age >= 18) options.news = "Local news";
  if (canBand(s)) options.band = "Band";
  if (s.age >= 18) options.mind = "Emotional wellbeing";
  if (canLoft(s)) options.loft = "Racing pigeons";
  if (s.age >= 18) options.health = "Health and routines";
  if (canVisitClinic(s)) options.clinic = "Community legal clinic";
  if (rebuilding(s)) options.rebuild = "Rebuilding after court";
  if (caseAvailable(s))
    options.incident = s.incident
      ? "The missing lift fund"
      : "Community fundraiser";
  if (s.age >= 18) options.books = "Book publishing";
  if (canPen(s)) options["pen:home"] = "Life in writing";
  if (s.age >= 18)
    options.film = awaitingFestival(s)
      ? "Short films · Festival entry"
      : s.studio?.cut
        ? "Release your short"
        : "Short films";
  if (s.age >= 6 && s.age < 18) options.extras = "Family extras";
  if (s.age >= 5) options.interests = "Interests and values";
  if (s.age >= 13) options.social = "Social media";
  if (s.age >= 18) options.music = "Music career";
  if (canMuse(s)) options["muse:home"] = "Life in music";
  if (s.age >= 18)
    options.publicLife = pendingVote(s)
      ? "Public life · Parliament vote"
      : pendingBudget(s)
        ? "Public life · Council grant"
        : "Public life";
  if (canEnter(s)) options.politics = politicsLabel(s);
  if (canRule(s)) options["rule:home"] = ruleLabel(s);
  Object.assign(options, sideActions(s));
  if (canHoop(s)) options.basketball = "3x3 basketball";
  if (canSign(s)) options.football = "Play local football";
  if (canPitch(s)) options["pitch:home"] = "Life in football";
  if (s.age >= 24 && !overseasStay(s)) options.relocate = "Compare cities";
  if (s.age >= 24) options.rentals = "Rental properties";
  if (s.age >= 18) options.bank = "Banking";
  if (s.age >= 18) options.invest = "Investments";
  if (s.age >= 24)
    options.property = s.mortgage === undefined ? "Buy a flat" : "Manage home";
  const neighbour = neighbourOffer(s);
  if (neighbour) options.neighbour = neighbour.title;
  if (s.age >= 18)
    options.business = s.business ? "Manage Tideway" : "Start a business";
  if (s.age >= 18) options.empire = "Business empire";
  if (s.age < 5 || s.energy < 20)
    return lateOptions(s, dropoutOptions(s, options));
  if (s.age > 23 && Object.keys(housingOptions(s)).length)
    options.move = "Compare homes";
  if (s.age < 18 && s.skill < 100) options.study = "Study after class";
  if (s.age >= retirementAge && canReturnToWork(s))
    options.returnWork = "Return to work";
  const working = workingLabel(s);
  if (working) options.working = working;
  if (s.age >= 18 && s.age < retirementAge) {
    const offer = weekendOffer(s);
    if (offer) options.weekend = offer.title;
    if (jobSearch(s)) options.apply = "Apply for work";
    else if (!serving(s) && assignmentOffer(s, retirementAge))
      options.assignment = "Lead an assignment";
    if (s.skill < 100) options.practice = "Take a course";
    const role = nextRole(s);
    if (
      role &&
      !role.qualifyAt &&
      (s.sandbox || (promotion(s)?.canAsk ?? true))
    )
      options.raise = "Ask for a promotion";
  }
  options.run = "Go running";
  if (canRace(s)) options.fiveK = "Join the community 5K";
  if (canPlanDinner(s)) options.groupDinner = "Plan a group dinner";
  if (canBook(s)) options.holiday = "Plan a holiday";
  if (canTravel(s)) options.trip = "Plan a trip with " + s.people.friend.name;
  if (s.age >= 18)
    options.game = `Work on your game (${Math.min(projectSteps, s.project + 1)}/${projectSteps})`;
  for (const key of s.used) delete options[key];
  return lateOptions(s, dropoutOptions(s, options));
}
