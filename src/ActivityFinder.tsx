import { chefNote } from "./chef/state";
import { oddNote } from "./odd/state";
import { type CSSProperties, type ReactNode, useState, useRef } from "react";
import {
  Heart,
  HeartPulse,
  House,
  Landmark,
  Medal,
  MoonStar,
  Palette,
  Route,
  TentTree,
  VenetianMask,
  type LucideIcon,
} from "lucide-react";
import type { Life } from "./life";
import { trainingYears, raceMemory } from "./running";
import { parseCode } from "./challenges";
import { penNote } from "./pen/story";
import { ActivityProgress } from "./ActivityProgress";
import { footballStory } from "./football";
import { awaitingFestival } from "./film";
import { activeAmbition } from "./ambitions";
import { enrolled } from "./student";
import { projects } from "./quest/projects";
import { museNote } from "./songs/story";
import { causes } from "./good/state";
import { nightNote } from "./nights/story";
import { labNotice } from "./lab/state";
import { tvNote } from "./tv/state";
import { ruleNote } from "./rule";
import { medicNote } from "./medic/state";
import { summerNote } from "./summers/story";
import { orbitNote } from "./orbit/story";
import { post, ship } from "./sea/state";
import { pitchNote } from "./pitch/story";

// Which part of life each activity belongs to, with its colour and icon.
const groups: Record<string, string[]> = {
  "Love and friends": ["heart", "mates", "interests", "groupDinner", "shelter"],
  "Home and family": ["kids", "athome", "roof:home", "birth:family", "late"],
  "Look after yourself": ["health", "mind"],
  Sport: [
    "fiveK",
    "run",
    "football",
    "pitch:home",
    "basketball",
    "boxing",
    "terrace",
  ],
  "Make something": [
    "quest:home",
    "game",
    "film",
    "acting",
    "books",
    "pen:home",
    "music",
    "muse:home",
    "band",
    "social",
    "gossip",
  ],
  "Get away": ["holiday", "same:home", "trip", "trail", "abroad", "drift"],
  "Out in the world": [
    "teach:home",
    "chef:home",
    "odd:home",
    "lab:home",
    "medic:home",
    "tv:home",
    "newsroom:home",
    "eye:home",
    "market:home",
    "spy:home",
    "good:home",
    "rich:home",
    "sea:home",
    "haul:home",
    "orbit:home",
    "land:home",
    "student",
    "faith",
    "news",
    "publicLife",
    "politics",
    "rule:home",
    "rescue",
    "loft",
    "incident",
    "rebuild",
    "clinic",
    "launch",
    "ambition",
  ],
  "After dark": [
    "night",
    "nights:home",
    "afterdark",
    "substances",
    "gamble",
    "habit",
  ],
  "Outside the law": [
    "crime",
    "mask:home",
    "crime:office",
    "crime:run",
    "prison",
  ],
};
const styles: Record<string, [colour: string, icon: LucideIcon]> = {
  "Love and friends": ["#b0356b", Heart],
  "Home and family": ["#3c6a8f", House],
  "Look after yourself": ["#1b7a4b", HeartPulse],
  Sport: ["#b03a48", Medal],
  "Make something": ["#5546b5", Palette],
  "Get away": ["#25719f", TentTree],
  "Out in the world": ["#1c6f80", Landmark],
  "After dark": ["#4a3f8f", MoonStar],
  "Outside the law": ["#4b5563", VenetianMask],
};
// The ones you could spend a whole life on, with a line for anybody who hasn’t tried them.
const paths: Record<string, string> = {
  "sea:home": "Ships, storms, salvage and smuggling",
  "haul:home": "Choose a route and a load each year",
  "orbit:home": "Astronauts, an Antarctic winter and long odds",
  "quest:home": "One big idea, a rival and a prize",
  "good:home": "A soup kitchen, a mask or a clinic",
  "chef:home": "Work the line or open a restaurant",
  "odd:home": "Call bids, keep a light or read fortunes",
  "lab:home": "Follow one question from a shed or a research lab",
  "rule:home": "Plots, coalitions, a cabinet and a way out",
  "medic:home": "Go to medical school or bluff your way onto the ward",
  "newsroom:home": "Chase a lead or run a paper",
  "tv:home": "Fetch the coffee, read the news or report a war",
  "pitch:home": "Goals, knees, a dugout and forty years of Saturdays",
  "teach:home": "Choose a school and follow your pupils",
  "eye:home": "Clients, clues and three suspects",
  "rich:home": "A house, an island and an enemy",
  "market:home": "Bets on prices, clients and a rival",
  "spy:home": "An embassy posting, sources and a mole hunt",
  "nights:home": "Your own rules, and who gets to know",
  "muse:home": "Fame, old songs, other people’s and your own two ears",
  "land:home": "Fields, animals and a feud next door",
  student: "Lectures, housemates and a degree",
  "pen:home": "Long books, and the people who find themselves in them",
  politics: "Join a party and stand for something",
  faith: "A church, a cult, a quiet house or your own",
  "same:home": "One place, every summer, for as long as it lasts",
  abroad: "Pack up and live in another country",
  athome: "Run the house instead of going to work",
  drift: "No lease, no job and no fixed address",
  "mask:home": "Be somebody you aren’t",
  crime: "Small jobs, then bigger ones",
};
const allPaths = "Whole paths";
// What a path is, or how far you’ve got with it.
export function pathNote(s: Life, id: string) {
  const { sea, good } = s;
  if (id === "spy:home" && s.spy)
    return s.spy.end ? "Your old service file" : "Orvela desk · " + s.spy.post;
  if (id === "muse:home" && museNote(s)) return museNote(s);
  if (id === "nights:home") return nightNote(s) ?? (s.nsfw ? paths[id] : null);
  if (id === "chef:home" && s.chef) return chefNote(s);
  if (id === "odd:home" && s.odd) return oddNote(s);
  if (id === "lab:home" && s.lab) return labNotice(s);
  if (id === "rule:home" && ruleNote(s)) return ruleNote(s);
  if (id === "medic:home" && s.medic) return medicNote(s);
  if (id === "tv:home" && s.tv) return tvNote(s);
  if (id === "orbit:home" && orbitNote(s)) return orbitNote(s);
  if (id === "pitch:home" && pitchNote(s)) return pitchNote(s);
  const on = s.quest?.on;
  if (id === "pen:home" && penNote(s)) return penNote(s);
  if (id === "sea:home" && sea)
    return `You’re ${post(sea.rank)} on ${ship(sea)}`;
  if (id === "quest:home" && on)
    return `Step ${Math.min(5, on.step + 1)} of 5 on ${projects[on.kind].subject}`;
  if (id === "same:home" && summerNote(s)) return summerNote(s);
  if (id === "good:home" && good) return `You run ${causes[good.kind][1]}`;
  return takenUp(s).includes(id) ? null : (paths[id] ?? null);
}
const groupOf = (id: string) =>
  Object.keys(groups).find((name) => groups[name].includes(id)) ?? "";
const colour = (group: string) =>
  ({ "--c": styles[group]?.[0] ?? "var(--stage)" }) as CSSProperties;
function Icon({ group }: { group: string }) {
  const Drawn = styles[group]?.[1];
  return Drawn ? <Drawn size={20} aria-hidden="true" /> : null;
}
// The same groups beside your journal, when there’s room.
export function GroupLinks({
  options,
  pick,
}: {
  options: Record<string, string>;
  pick: (group: string) => void;
}) {
  return (
    <>
      <h2>Things to do</h2>
      {Object.keys(groups)
        .filter((name) => groups[name].some((id) => options[id]))
        .map((name) => (
          <button key={name} style={colour(name)} onClick={() => pick(name)}>
            <span className="badge">
              <Icon group={name} />
            </span>
            {name}
          </button>
        ))}
    </>
  );
}
// Things you've already taken up. They come first once there are any.
function takenUp(s: Life) {
  const party = s.politics?.party ?? "none";
  const mine: Record<string, unknown> = {
    politics: party !== "none" || s.politics?.role,
    publicLife: s.civic || s.parliament,
    "roof:home": s.roof?.active,
    kids: Object.keys(s.raising?.kids ?? {}).length,
    crime: s.crime?.jobs && s.crime.left === undefined,
    "crime:office": s.crime?.scheme,
    "mask:home": s.con?.on,
    "land:home": s.land?.on,
    "sea:home": s.sea && !s.sea.end,
    "chef:home": !!s.chef?.active,
    "odd:home": !!s.odd?.trade,
    "lab:home": s.lab && !s.lab.end,
    "rule:home": s.rule,
    "medic:home": s.medic && !s.medic.end,
    "tv:home": s.tv?.post,
    "newsroom:home": s.press && !s.press.end,
    "teach:home": s.teach && !s.teach.end,
    "eye:home": s.eye && !s.eye.end,
    "market:home": s.market && !s.market.end,
    "spy:home": s.spy && !s.spy.end,
    "quest:home": s.quest?.on,
    "good:home": s.good && !s.good.end,
    "rich:home": s.rich && !s.rich.end,
    "nights:home": s.nights && !s.nights.end,
    "haul:home": s.haul && !s.haul.end,
    "orbit:home": s.orbit && !s.orbit.end,
    ambition: activeAmbition(s),
    film: s.studio,
    books: s.books,
    "pen:home": s.pen && s.pen.left === undefined,
    music: s.music,
    "muse:home": s.muse && s.muse.left === undefined,
    social: s.channel,
    game: s.project,
    football: s.football,
    "pitch:home": s.pitch && s.pitch.left === undefined,
    basketball: s.basketball,
    acting: s.acting && s.acting.left === undefined,
    boxing: s.boxing && s.boxing.status !== "retired",
    band: s.band && s.band.split === undefined,
    rescue: s.rescue && !s.rescue.ended,
    gossip: s.gossip && !s.gossip.ended,
    trail: s.trail && !s.trail.signed,
    "same:home": s.summers && !s.summers.gone,
    terrace: s.terrace,
    loft: s.loft && s.loft.ended === undefined,
    habit: s.habits,
    heart: s.loveLife?.way,
    faith: s.belief?.road,
    student: enrolled(s),
    abroad: s.abroad?.length,
    mates: s.friends?.way || (s.friends?.mates.length ?? 0) > 1,
  };
  return Object.keys(mine).filter((id) => mine[id]);
}
const shortcuts = {
  School: [
    "extras",
    "schools",
    "classmates",
    "subjects",
    "study",
    "youth:menu",
  ],
  Work: [
    "working",
    "service",
    "practice",
    "hours",
    "assignment",
    "team",
    "weekend",
    "returnWork",
    "business",
    "empire",
    "jobs",
    "retrain",
    "university",
    "apply",
    "raise",
  ],
  Money: [
    "bank",
    "invest",
    "move",
    "property",
    "rentals",
    "relocate",
    "transport",
    "will",
    "support",
  ],
};
const keywords: Record<string, string> = {
  abroad:
    "abroad emigrate migration visa citizenship language move country overseas passport",
  "birth:family": "family trust inheritance royal debt famous parent crown",
  kids: "children child parent parenting raise bring up foster stepchild family estranged school teenager strict spoil",
  late: "old age elderly care home carer will inheritance funeral obituary letters heist runaway confession last words dementia",
  drift:
    "homeless homelessness street hostel sofa commune cult road hitch van boat off grid land",
  "pen:home":
    "write writer author novel book editor prize ghostwriter family truth fog",
  "play:book": "read story",
  "play:ball": "sport",
  "play:group": "playgroup school",
  holiday: "travel trip holiday scout",
  "same:home":
    "travel trip holiday summer seaside beach chalet camping tent lake hotel tradition family",
  trip: "retirement travel postcard",
  interests: "values hobbies birdwatching sketching",
  groupDinner: "meal friend partner",
  shelter: "adopt cat dog pet",
  boxing: "sport fight gym title coach fitness",
  fiveK: "running race volunteer",
  run: "jog fitness exercise",
  basketball: "sport hoop court junior scholarship coast tour cup",
  acting: "film movie television series audition fame agent",
  football: "soccer league club transfer",
  "pitch:home":
    "soccer football manager coach pundit agent career captain national retire",
  game: "developer release project",
  "muse:home":
    "music song producer label teacher hearing fame farewell tour retire",
  band: "music guitar drums tour album reunion friends",
  books: "write author novel story memoir royalties publishing fantasy mystery",
  film: "movie cinema director video award jury",
  social: "Dayline followers livestream post creator photo",
  music: "tour band song live royalties recording duo album",
  news: "local dispatch hiring economy events shift volunteer regional competition",
  publicLife:
    "politics election mayor council sponsor advert party parliament pension reform",
  rescue: "pet dog cat goat shelter charity volunteer",
  "rule:home":
    "prime minister country cabinet budget coalition election dictator coup leader president power parliament library exile",
  politics:
    "election party minister prime minister parliament leader government law march protest vote scandal",
  gossip: "social media rumour secret post followers news",
  incident: "volunteer justice",
  trail: "walk hike holiday travel path coast lighthouse",
  athome:
    "homemaker housewife househusband stay parent quit resign house garden cooking committee sideline allowance benefits",
  terrace: "football fan supporter club season ticket sport",
  rebuild: "court mentor",
  crime:
    "steal theft burglary fraud drugs gang crew police illegal money laundering boss",
  heart:
    "love dating date single marriage wedding propose romance divorce engaged partner honeymoon counsellor soulmate",
  faith:
    "religion belief church cult sect minister monk nun prophet healer atheist faith spiritual prayer",
  mates:
    "friend friendship enemy enemies feud rival revenge lonely loneliness group pact road trip reunion gossip",
  loft: "pigeon bird race pet animal sport",
  afterdark: "sex shop toys lingerie adult store",
  night: "bar party cheat affair fling hookup open relationship dancing",
  substances: "drink drugs alcohol addiction help recovery",
  gamble: "casino bet poker cards races addiction",
  habit: "sex addiction support recovery",
  "mask:home":
    "con artist swindle fraud impostor fake doctor pilot heir forger forgery art psychic medium guru wellness spy informer double life second family marriage lie identity alias undercover",
  "sea:home":
    "sail sailor ship boat captain trawler fishing cargo freight cruise yacht smuggler stowaway salvage voyage deckhand fleet ocean harbour",
  "rich:home":
    "filthy rich wealth fortune millionaire mansion island yacht private jet plane art collection newspaper staff butler driver foundation offshore prenup will money manager",
  // Only searchable with NSFW content on.
  "nights:home":
    "adult industry sex work stripper strip club dancer escort companion subscription page creator phone line nightclub manager co-operative stage",
  "haul:home":
    "lorry haulage truck trucker van rig fleet ice road flight flying airline captain pilot cargo jet smuggling",
  "chef:home":
    "chef cook restaurant food kitchen dish star sous pastry pots supper club",
  "odd:home":
    "auctioneer undertaker funeral lighthouse keeper fortune teller cards repossession agent bailiff",
  "lab:home":
    "science scientist research laboratory doctorate experiment grant professor fossils seeds sleep weather deep sea",
  "medic:home":
    "doctor medicine medical school surgeon surgery specialist vet hospital gp nurse nursing psychiatry emergency coroner patient diagnosis clinic",
  "orbit:home":
    "astronaut space rocket station cosmonaut nasa mission control launch moon orbit antarctica antarctic winter ice polar south pole scientist penguin pilot",
  "good:home":
    "charity volunteer cause vigilante mask street kitchen philanthropy philanthropist clinic whistleblower protest activist rescue shelter secret helper donation",
  "newsroom:home":
    "journalist journalism press newspaper media dispatch reporter television newsroom editor scoop source libel news",
  "tv:home":
    "television tv presenter newsreader anchor weather breakfast chat show game show host producer runner foreign correspondent war reporter broadcast ratings",
  "teach:home":
    "teacher teaching school education classroom pupil tutor headmaster",
  "eye:home":
    "private detective investigator agency mystery clues cases murder gnome suspects cold case",
  "spy:home":
    "spy espionage intelligence embassy diplomat ambassador secrets agent mole source defection trade",
  "market:home":
    "trading trader stocks shares bet speculate gamble hedge fund clients broker currency crop bubble crash short insider pyramid",
  "quest:home":
    "obsession quest inventor invention scientist experiment explorer caves treasure hunter monster lake giant record breaker collector keys aliens signal fridge jellyfish cards",
  "land:home":
    "farm farmer farming land field cow cattle bull bees honey beekeeper truffle pig ostrich vineyard wine organic commune cooperative smallholding goat poacher pheasant fox drought harvest tractor country countryside mine squat",
  "crime:office": "work fraud skim invoices insider secrets whistleblow boss",
  "crime:run": "fugitive hide escape false name surrender",
  prison: "jail custody sentence visit parole",
  clinic: "law lawyer solicitor volunteer case hearing",
  mind: "stress counselling support grief",
  health: "hearing aids captions access wrist treatment rehab walk pool",
  ambition: "goal festival workshop",
  extras: "pocket money lessons graduation savings",
  schools: "education high school",
  classmates: "project referral",
  student:
    "university campus degree halls housemates tutor lecture essay union protest occupation doctorate phd lecturer academic mature drop out",
  "youth:menu": "growing up school crush hustle rivalry rebellion quiet room",
  hours: "burnout overtime schedule",
  business: "company Tideway cleaning",
  empire:
    "business founder restaurant startup building shop franchise investors yacht",
  practice: "training skills",
  "roof:home":
    "housing housemates rent strike eviction squat fence feud landlord slum party house home renovation residents committee mortgage neighbours",
  working:
    "boss rival trainee colleague climber coast union rep strike quit resign notice feud mutiny corner office walkout burnout sacked unemployed blacklisted",
  service:
    "police army military soldier detective fire firefighter ambulance paramedic uniform rescue deployment pension",
  team: "workplace colleagues mentors coworkers supervisor reference",
  jobs: "hiring application employment interviews vacancies bonus",
  retrain: "college career change finance budget analyst",
  university: "nursing urban planning law lawyer degree tuition loan",
  bank: "savings account deposit interest loan borrowing",
  invest: "fund company shares portfolio",
  property: "flat mortgage home",
  rentals: "landlord tenants studio auction bid",
  relocate: "Wellington move Sydney Newcastle migration citizenship",
  transport: "car van licence driving",
  will: "inheritance estate",
  support: "home help retirement",
};
// Hints are descriptive only. The simulation supplies every playable button.
const later: Record<string, [string, number]> = {
  drift: ["Dropping out", 24],
  terrace: ["Follow Marrow Town", 18],
  late: ["Growing old", 60],
  interests: ["Interests and values", 5],
  acting: ["Acting", 18],
  crime: ["Street life", 14],
  "mask:home": ["The con", 18],
  "land:home": ["On the land", 18],
  "sea:home": ["At sea", 16],
  "newsroom:home": ["Reporter", 18],
  "teach:home": ["A teacher’s life", 18],
  "eye:home": ["Private eye", 18],
  "market:home": ["Playing the markets", 18],
  "spy:home": ["Spies and diplomats", 18],
  "quest:home": ["A life’s work", 16],
  "good:home": ["Doing good", 16],
  heart: ["Love life", 19],
  "nights:home": ["Working nights", 21],
  "haul:home": ["Lorries and planes", 18],
  "chef:home": ["Kitchens", 18],
  "odd:home": ["Odd trades", 18],
  "lab:home": ["Science", 18],
  "medic:home": ["Medicine", 18],
  "tv:home": ["Television", 18],
  "orbit:home": ["The long way up", 18],
  faith: ["Something to believe in", 18],
  mates: ["Friends and enemies", 19],
  student: ["Student life", 18],
  band: ["Band", 16],
  night: ["A night out", 19],
  rescue: ["Animal rescue", 18],
  substances: ["Drink and drugs", 18],
  "roof:home": ["Under one roof", 18],
  working: ["Your working life", 18],
  gossip: ["Anonymous account", 18],
  service: ["Join a uniformed service", 18],
  loft: ["Racing pigeons", 18],
  gamble: ["Gambling", 18],
  extras: ["Family extras", 6],
  schools: ["Compare high schools", 10],
  subjects: ["Choose subjects", 12],
  social: ["Social media", 13],
  basketball: ["3x3 basketball", 12],
  boxing: ["Boxing gym", 16],
  football: ["Play local football", 16],
  "pitch:home": ["Life in football", 18],
  game: ["Work on your game", 18],
  trail: ["The Long Edge", 18],
  "same:home": ["The same two weeks", 18],
  music: ["Music career", 18],
  "muse:home": ["Life in music", 18],
  books: ["Book publishing", 18],
  "pen:home": ["Life in writing", 18],
  film: ["Short films", 18],
  publicLife: ["Public life", 18],
  politics: ["Politics", 18],
  holiday: ["Plan a holiday", 18],
  abroad: ["Somewhere else", 18],
  health: ["Health and routines", 18],
  mind: ["Emotional wellbeing", 18],
  shelter: ["Visit the animal shelter", 18],
  bank: ["Banking", 18],
  invest: ["Investments", 18],
  transport: ["Transport", 18],
  property: ["Buy a flat", 24],
  rentals: ["Rental properties", 24],
  relocate: ["Compare cities", 24],
  business: ["Start a business", 24],
  trip: ["Retirement trip", 70],
};
function unavailable(s: Life) {
  const hints: Record<string, string> = {};
  if (s.age >= 18 && !s.muse && !s.music?.catalogue.length)
    hints["muse:home"] = "Life in music · Release a single first";
  for (const [id, [label, age]] of Object.entries(later))
    if (s.age < age && (id !== "nights:home" || s.nsfw))
      hints[id] = label + " · From age " + age;
  if (s.age >= 18 && !s.pitch && !s.football?.seasons)
    hints["pitch:home"] = "Life in football · Finish a season first";
  if (s.age >= 5) {
    if (!raceMemory(s))
      hints.fiveK =
        "Community 5K · " +
        (s.age < 18
          ? "From age 18 after two years of running or athletics club"
          : trainingYears(s) < 2
            ? "Train in two different years"
            : s.used.includes("run")
              ? "Try again next year"
              : "Needs 20 energy");
    for (const [id, label] of [
      ["run", "Go running"],
      ["game", "Work on your game"],
      ["holiday", "Plan a holiday"],
    ])
      if (!hints[id])
        hints[id] =
          label +
          " · " +
          (s.used.includes(id) ? "Already done this year" : "Needs 20 energy");
  }
  return hints;
}
function suggestion(s: Life) {
  const c = s.challenge;
  if (c && c.won === undefined && !s.memories.includes("challenge:expired")) {
    const goal = parseCode(c.code)!.target;
    return {
      gig: "For your challenge, open Music career and record with a friend.",
      game: "For your challenge, work on your game in three different years.",
      bank: "For your challenge, search for Banking and deposit your savings.",
      school:
        "For your challenge, study after school and focus on one subject from 12.",
    }[goal];
  }
  if (s.mind?.struggling)
    return "Emotional wellbeing offers support even with no energy left.";
  if (s.studio?.cut && !awaitingFestival(s))
    return "Your short film is ready to release.";
  if (s.music?.demo) return "Open Music career to release your demo.";
  return null;
}
export function ActivityFinder({
  life: s,
  options,
  buttons,
  start = "",
  children,
}: {
  life: Life;
  options: Record<string, string>;
  buttons: (keys: string[]) => ReactNode;
  // Show one group first.
  start?: string;
  children?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState(start);
  const [show, toggle] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim().toLowerCase();
  const match = (id: string, label: string, group = "") =>
    term
      .split(/\s+/)
      .every((word) =>
        (
          label +
          " " +
          group +
          " " +
          (id === "nights:home" && !s.nsfw ? "" : (keywords[id] ?? ""))
        )
          .toLowerCase()
          .includes(word),
      );
  const mine = term || only ? [] : takenUp(s).filter((id) => options[id]);
  const sections = Object.entries(
    term
      ? {
          ...groups,
          ...shortcuts,
          "Early years": ["play:book", "play:ball", "play:group"],
        }
      : { ...(mine.length ? { "In your life now": mine } : {}), ...groups },
  )
    .map(([group, keys]) => ({
      group,
      ids: keys.filter(
        (k) =>
          options[k] &&
          (keys === mine || !mine.includes(k)) &&
          match(k, options[k], group),
      ),
    }))
    .filter((row) => row.ids.length);
  const chips = term ? [] : sections.filter((row) => styles[row.group]);
  const whole = Object.keys(paths).filter(
    (id) => options[id] && (id !== "nights:home" || s.nsfw),
  );
  const shown =
    !term && only === allPaths
      ? [{ group: allPaths, ids: whole }]
      : !term && chips.some((row) => row.group === only)
        ? chips.filter((row) => row.group === only)
        : sections;
  const locked = show
    ? Object.entries(unavailable(s)).filter(
        ([id, label]) => !options[id] && match(id, label),
      )
    : [];
  const tip = suggestion(s);
  return (
    <>
      <div className="meter">
        <span>Energy this year</span>
        <b>{s.energy}</b>
        <i style={{ width: s.energy + "%" }} />
      </div>
      <label>
        Find an activity
        <input
          ref={input}
          type="search"
          value={query}
          placeholder="Try music or loans"
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {query && (
        <button
          className="row"
          onClick={() => {
            setQuery("");
            input.current?.focus();
          }}
        >
          Clear search
        </button>
      )}
      {!term && tip && <p className="contact-update">{tip}</p>}
      {!term && s.age < 5 && children}
      {term && (
        <p aria-live="polite">
          {sections.length
            ? sections.reduce((n, row) => n + row.ids.length, 0) + " available"
            : "No available matches"}
        </p>
      )}
      {chips.length > 2 || only ? (
        <div className="chips" role="group" aria-label="Show">
          {whole.length > 2 && (
            <button
              style={colour("")}
              aria-pressed={only === allPaths}
              onClick={() => setOnly(only === allPaths ? "" : allPaths)}
            >
              <Route size={20} aria-hidden="true" />
              {allPaths}
            </button>
          )}
          {(only ? Object.keys(styles) : chips.map((row) => row.group))
            .filter((name) => groups[name].some((id) => options[id]))
            .map((name) => (
              <button
                key={name}
                style={colour(name)}
                aria-pressed={only === name}
                aria-label={"Only " + name}
                title={name}
                onClick={() => setOnly(only === name ? "" : name)}
              >
                <Icon group={name} />
              </button>
            ))}
        </div>
      ) : null}
      {shown.map(({ group, ids }) =>
        ids === mine || group === "In your life now" ? (
          <section key={group} className="mine">
            <h4>{group}</h4>
            {ids.map((id) => (
              <div key={id} style={colour(groupOf(id))}>
                <Icon group={groupOf(id)} />
                {buttons([id])}
              </div>
            ))}
          </section>
        ) : (
          <section key={group} className="group" style={colour(group)}>
            <h4>
              {styles[group] && (
                <span className="badge">
                  <Icon group={group} />
                </span>
              )}
              {group}
            </h4>
            {buttons(ids)}
          </section>
        ),
      )}
      {!term && s.football && <p>{footballStory(s)}</p>}
      {!term && s.age >= 5 && <ActivityProgress life={s} />}
      <label>
        <input
          type="checkbox"
          checked={show}
          onChange={(e) => toggle(e.target.checked)}
        />{" "}
        Show unavailable activities
      </label>
      {locked.length > 0 && (
        <section>
          <h4>Unavailable</h4>
          {locked.map(([id, label]) => (
            <p key={id}>{label}</p>
          ))}
        </section>
      )}
    </>
  );
}
