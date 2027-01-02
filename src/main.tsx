/// <reference types="vite/client" />
import { location as abroadLocation } from "./abroad/state";
import { localBudget } from "./abroad/local";
import { contacts, known } from "./relationships/shared";
import { Credits } from "./look/Credits";
import { LookPicker } from "./look/LookPicker";
import { NewLife } from "./look/NewLife";
import { SettingsPanel } from "./look/SettingsPanel";
import { genders } from "./persona/gender";
import { spoken } from "./persona/pronouns";
import { Person } from "./look/Person";
import { Changes } from "./look/Changes";
import { Face, looks } from "./look/Face";
import { Glyph, glyphOf } from "./look/Glyph";
import { momentAt, moments } from "./look/moments";
import { Label, Prose } from "./look/Label";
import { Line, MoneyTop } from "./look/Ledger";
import { menuPicture } from "./look/menuPictures";
import { isStat, Meters, StatPanel } from "./look/StatPanel";
import { rebate } from "./traits";
import { Details } from "./traits/Details";
import { Tips } from "./look/Tips";
import { startTips } from "./look/tipList";
import { TitleScreen } from "./look/TitleScreen";
import { kindsOf, namesIn, pattern, Words } from "./look/Words";
import {
  applyLayout,
  applyTheme,
  findFrank,
  fiveTaps,
  frankFound,
  showTitle,
  titleSeen,
} from "./look/appearance";
import { stageOf } from "./look/stage";
import { hear, play as sound } from "./look/sound";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import { ChallengeLibrary } from "./ChallengeLibrary";
import { challengeSummary } from "./challenges";
import { DeskScreen } from "./desk/DeskScreen";
import { openDesks, settle, take } from "./desk";
import { Achievements, AwardNotice, type Won } from "./AchievementShelf";
import { earnedBadges, newlyEarned } from "./achievements";
import { businessEquity, ownership } from "./business";
import { empireWorth } from "./empire/state";
import { rentalIncome } from "./rentals";
import { repayment } from "./university";
import { campus } from "./secondary";
import { away, inside, onRun } from "./crime";
import { home as homeLabel } from "./dropout/state";
import { landTitle } from "./land";
import { lawIncome, officeTitle, serving } from "./politics";
import { atHome, homeIncome, homeSummary } from "./homeLife";
import { beliefIncome, beliefSummary, vocation } from "./belief";
import { pension, serviceSummary } from "./service";
import { grossPay, income, workSummary } from "./workload";
import { jobless, promotionAdvice } from "./lifestyle";
import {
  Settings,
  BriefcaseBusiness,
  UsersRound,
  Wallet,
  Compass,
  X,
  ArrowRight,
  BookOpen,
  Search,
} from "lucide-react";
import {
  act,
  actions,
  canSkipYears,
  netWorth,
  cost,
  housingPreview,
  housingReview,
  housingOutlook,
  rentLoan,
  monthlyBalance,
  livingExpenses,
  display,
  money,
  nextRole,
  jobSearch,
  heldUp,
  retirementAge,
  careerPath,
  type Life,
} from "./life";
import { SportScreen, sportOf, wayOut } from "./matchday/SportScreen";
import { menuStories } from "./menu";
import { festivalSummary } from "./finance";
import { nightShowSummary } from "./nightShow";
import { classroomSummary } from "./classroom";
import { patientSummary } from "./patient";
import { cornerSummary } from "./planning";
import { houseboatSummary } from "./lawStory";
import { specialitySummary } from "./speciality";
import { apprenticeSummary } from "./apprentice";
import { oldProgramSummary } from "./oldProgram";
import { Checkpoints } from "./Checkpoints";
import { SandboxPanel } from "./SandboxPanel";
import { resume, commit } from "./save";
import { trainingLabel } from "./training";
import { weekendOffer } from "./weekendWork";
import { equity } from "./property";
import { neighbourSummary } from "./neighbours";
import { mindSummary } from "./wellbeing";
import { bankSummary } from "./bank";
import { holdings } from "./invest";
import { vehicleCost } from "./vehicle";
import { personalitySummary, satisfaction } from "./personality";
import { budgetSummary } from "./familyBudget";
import { summary as schoolSummary } from "./schoolResults";
import { healthCost, healthSummary, needsCare } from "./health";
import { city } from "./relationships/shared";
import { retirementStory } from "./retirementWork";
import { PeoplePanel } from "./PeoplePanel";
import { LifeStory, StoryDownload } from "./LifeStory";
import { successor } from "./legacy";
import { FinishedLives } from "./FinishedLives";
import { Backups } from "./Backups";
import { ActivityFinder, GroupLinks, pathNote } from "./ActivityFinder";
import { JournalSearch, type JournalYear } from "./JournalSearch";
import { anniversary } from "./dates";
import { careCost as monthlyCareCost } from "./relationships/parenting";
import { companion } from "./pets";
import { familyNotice } from "./relationships/parentCare";
import { beneficiary, supportPlan } from "./laterLife";
import { richWorth } from "./rich";
import { nightIncome } from "./nights";
import { promiseReminder } from "./contactHistory";
import { duePromises } from "./relationships/promises";
import "./style.css";

function useUpdates() {
  const [waiting, setWaiting] = useState<ServiceWorker>();
  const [reloadReady, setReloadReady] = useState(false);
  const [status, report] = useState("");
  const supported =
    import.meta.env.PROD &&
    location.protocol !== "file:" &&
    "serviceWorker" in navigator;
  async function checkNow() {
    if (!navigator.onLine)
      return report("You're offline. Try again when connected.");
    report("Checking…");
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration)
        return report("Updates unavailable. Reopen the game online.");
      await registration.update();
      if (registration.waiting) setWaiting(registration.waiting);
      else
        report(
          registration.active && registration.installing
            ? "Downloading…"
            : "You're up to date.",
        );
    } catch {
      report("Couldn't check for updates. Try again.");
    }
  }
  useEffect(() => {
    if (!supported) return;
    const workers = navigator.serviceWorker;
    // A first install also claims the page. Only a replacement makes it stale.
    let controlled = !!workers.controller;
    function controllerChanged() {
      if (controlled && workers.controller) setReloadReady(true);
      controlled = !!workers.controller;
    }
    workers.addEventListener("controllerchange", controllerChanged);
    workers
      .register("./sw.js")
      .then((registration) => {
        function observe() {
          const worker =
            (registration.active && registration.installing) ??
            registration.waiting;
          if (!worker || !registration.active) return;
          const check = () => {
            if (worker.state === "installed" && registration.active)
              setWaiting(worker);
            if (worker.state === "redundant") {
              report("Update failed. Try again.");
              setWaiting((current) =>
                current === worker ? undefined : current,
              );
            }
            if (worker.state === "activated") {
              report("Reload to use the new version.");
              setWaiting(undefined);
            }
          };
          worker.addEventListener("statechange", check);
          check();
        }
        observe();
        registration.addEventListener("updatefound", observe);
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden && navigator.onLine)
            registration.update().catch(() => {});
        });
      })
      .catch((error) => console.warn("Offline mode unavailable", error));
    return () =>
      workers.removeEventListener("controllerchange", controllerChanged);
  }, []);
  function applyUpdate() {
    if (reloadReady) return location.reload();
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => location.reload(),
      { once: true },
    );
    waiting?.postMessage("apply-update");
  }
  const update = (waiting || reloadReady) && (
    <button onClick={applyUpdate}>Update available</button>
  );
  const settings = supported && (
    <div role="status">
      {update || (
        <>
          <button
            className="row"
            disabled={status === "Checking…"}
            onClick={checkNow}
          >
            Check for updates
          </button>
          <small>{status}</small>
        </>
      )}
    </div>
  );
  return { update, settings };
}

function balanceLabel(amount: number) {
  return amount < 0
    ? money(-amount) + " short each month"
    : money(amount) + " left each month";
}

function actionPreview(s: Life, id: string) {
  if (id === "lendRent") return money(s.cash - rentLoan) + " left in savings";
  if (id === "takeRepayment") return money(s.cash + rentLoan) + " in savings";
  if (id === "giftRent")
    return (
      money(s.cash) +
      " in savings" +
      (s.people.friend.trust < 100 ? " · Build trust" : "")
    );
  if (id === "study" || id === "practice")
    return trainingLabel(s.skill, id) + " · 20 energy";
  const balance = housingPreview(s, id);
  return balance === null ? null : balanceLabel(balance);
}

const taxPaid = (s: Life) => (s.living ? grossPay(s) - income(s) : 0);

function WorkOutlook({ life }: { life: Life }) {
  if (abroadLocation(life))
    return <p>{localBudget(life)} Find work in Somewhere else.</p>;
  if (life.dropout)
    return <p>Open Dropping out in Things to do to return to town.</p>;
  if (life.age >= retirementAge) {
    const story = retirementStory(life);
    return (
      <>
        <p>{careerPath(life).join(" → ")}</p>
        {story && <p>{story}</p>}
        {!story && life.energy < 20 && life.age < life.end && (
          <p>Return to work once you have 20 energy.</p>
        )}
      </>
    );
  }
  if (atHome(life)) return <p>{homeSummary(life)}</p>;
  if (vocation(life)) return <p>{beliefSummary(life)}</p>;
  const search = jobSearch(life);
  if (search)
    return (
      <section className="contact-update">
        <strong>
          {search.title} · <b className="sum up">{money(search.pay)}</b> a month
        </strong>
        <p>{search.guidance}</p>
        <p>
          Applying takes 20 energy. A year without work costs{" "}
          {money(12 * livingExpenses(life))} in living expenses.
        </p>
      </section>
    );
  const uniform = serviceSummary(life);
  if (uniform)
    return (
      <section className="contact-update">
        <p>{uniform}</p>
      </section>
    );
  const role = nextRole(life);
  if (!role) return <p>You reached the top role in this career.</p>;
  const reviewed = life.used.includes("raise");
  return (
    <section className="contact-update">
      <strong>Next role · {role.title}</strong>
      <div>
        <b className="sum up">{money(role.pay)}</b> per month
      </div>
      {role.qualifyAt ? (
        <p>You qualify automatically at {role.qualifyAt}.</p>
      ) : reviewed && life.age + 1 === retirementAge ? (
        <p>That was your last review before retirement.</p>
      ) : (
        <>
          {reviewed && <div>Next review at {life.age + 1}.</div>}
          <p>
            {life.sandbox && life.sandbox.promotion !== "normal"
              ? "Sandbox · Next review will " +
                (life.sandbox.promotion === "pass" ? "succeed." : "fail.")
              : life.living
                ? promotionAdvice(life)
                : role.gap > 0
                  ? `You need ${role.gap} more skill ${role.gap === 1 ? "point" : "points"} for a chance at promotion.`
                  : life.skill >= role.target
                    ? "Your skills meet the target for promotion."
                    : `You have a chance. Reach ${role.target} skills to be sure.`}
          </p>
        </>
      )}
    </section>
  );
}

function Hero({
  title,
  facts,
}: {
  title: string;
  facts: [value: string, label: string][];
}) {
  return (
    <section className="hero">
      <strong>{title}</strong>
      <p className="facts">
        {facts.map(([value, label]) => (
          <span className="fact" key={label}>
            {label === "per month" ? (
              <>
                <b className="sum up">{value}</b>{" "}
                <span className="fact-name">{label}</span>
              </>
            ) : (
              <>
                <span className="fact-name">{label}</span>{" "}
                <b className={/^\$/.test(value) ? "sum" : undefined}>{value}</b>
              </>
            )}
          </span>
        ))}
      </p>
    </section>
  );
}
// Each of these takes the whole window, in a colour of its own.
const screens: Record<string, string> = {
  Work: "work",
  Desk: "desk",
  School: "work",
  People: "people",
  Money: "money",
  "Things to do": "todo",
  Settings: "settings",
  "New life": "birth",
  "Your look": "birth",
};
const covers: Record<string, string> = {
  Work: "briefcase",
  School: "graduation-cap",
  People: "users-three",
  Money: "wallet",
  "Things to do": "compass",
  Settings: "gear",
  "New life": "baby-carriage",
  "Your look": "smiley",
};

function App() {
  const updates = useUpdates();
  const [slot, set] = useState<Awaited<ReturnType<typeof resume>>["slot"]>();
  const [message, notify] = useState("");
  const [panel, show] = useState("");
  const [group, setGroup] = useState("");
  const [title, setTitle] = useState(showTitle);
  const [deskId, setDesk] = useState("");
  const [deskNews, setDeskNews] = useState<string[]>([]);
  // A decision that came up at your desk goes back there when it’s made.
  const atDesk = useRef(false);
  const open = (next: string, activities = "") => {
    atDesk.current = next === "Desk";
    setDeskNews([]);
    setGroup(activities);
    show(next);
    // Whatever it was about, you’ve moved on.
    if (next) notify("");
  };
  const modal = useRef<HTMLDialogElement>(null),
    closeButton = useRef<HTMLButtonElement>(null),
    journal = useRef<HTMLElement>(null),
    destination = useRef(""),
    ageButton = useRef<HTMLButtonElement>(null),
    nextDecision = useRef<HTMLButtonElement>(null),
    seasonCard = useRef<HTMLElement>(null),
    restoreFocus = useRef(false),
    busy = useRef(false),
    saving = useRef<Promise<void>>(undefined);
  const [won, setWon] = useState<Won>();
  useEffect(() => {
    const press = (e: MouseEvent) => {
      if (
        (e.target as Element).closest?.(
          "button, summary, input[type=checkbox], input[type=radio]",
        )
      )
        void sound("press");
    };
    document.addEventListener("click", press);
    return () => document.removeEventListener("click", press);
  }, []);
  useEffect(() => {
    resume()
      .then((r) => {
        set(r.slot);
        notify(r.message);
      })
      .catch((e) => notify("Local storage unavailable. " + e.message));
  }, []);
  useEffect(() => {
    if (title) return;
    if (panel && modal.current?.open) {
      modal.current.scrollTop = 0;
      closeButton.current?.focus();
    } else if (panel) modal.current?.showModal();
    else {
      modal.current?.close();
      if (destination.current && journal.current) {
        const latest = destination.current === "latest";
        const target = latest
          ? (nextDecision.current ?? journal.current)
          : document.getElementById(destination.current);
        destination.current = "";
        target?.focus({ preventScroll: true });
        if (latest) journal.current.scrollTop = journal.current.scrollHeight;
        else target?.scrollIntoView({ block: "start" });
      }
    }
  }, [panel, title]);
  useEffect(() => {
    const colour = slot && stageOf(slot.current.age).colour;
    if (colour)
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", colour);
    const j = journal.current;
    if (j) j.scrollTop = j.scrollHeight;
    if (restoreFocus.current) {
      (nextDecision.current ?? ageButton.current)?.focus({
        preventScroll: true,
      });
      restoreFocus.current = false;
    }
  }, [slot, title]);
  // Turning the phone changes the height, so stay with the latest year.
  useEffect(() => {
    const latest = () => {
      const j = journal.current;
      if (j) j.scrollTop = j.scrollHeight;
    };
    const sideways = matchMedia("(orientation: landscape)");
    sideways.addEventListener("change", latest);
    return () => sideways.removeEventListener("change", latest);
  }, []);
  const fresh = slot?.revision === 1;
  if (title)
    return (
      <TitleScreen
        life={slot?.current}
        fresh={fresh}
        message={message}
        go={(next) => {
          // A first life comes with tips.
          if (fresh) startTips();
          titleSeen();
          setTitle(false);
          open(next);
        }}
      />
    );
  if (!slot) return <p role="status">{message || "Opening your journal…"}</p>;
  const s = slot.current,
    child = s.age < 18,
    early = s.age < 5,
    ended = s.age >= s.end,
    heir = ended ? successor(s) : null,
    { say, about } = spoken(s),
    c = s.choice?.options["weekend:teach"]
      ? (weekendOffer(s) ?? s.choice)
      : s.choice;
  const options = actions(s);
  const desks = openDesks(s, options);
  const desk = desks.find((d) => d.id === deskId) ?? desks[0];
  // A press during a save is ignored, but whoever pressed can still wait for that save.
  function play(id: string, next: Life = act(s, id), keepStory = false) {
    if (busy.current) return saving.current;
    if (desk && atDesk.current) next = settle(desk, next);
    return (saving.current = record(id, next, keepStory));
  }
  // Takes the same steps you’d take through the menus, in one press.
  function playDesk(steps: string[]) {
    const next = take(s, steps);
    if (next) void play(steps.at(-1)!, next);
  }
  async function record(id: string, next: Life, keepStory: boolean) {
    if (!slot || busy.current || next === s) return;
    busy.current = true;
    try {
      const saved = await commit(
        slot,
        next,
        id === "new" && keepStory,
        id === "new" || id === "restore",
      );
      restoreFocus.current =
        panel === "Decision" ||
        ["startSchool", "skipSchool", "new", "skipYears", "restore"].includes(
          id,
        );
      set(saved);
      const list = newlyEarned(slot.unlocks, saved.unlocks, !!next.sandbox);
      if (list.length) setWon({ key: Date.now(), list });
      // A match makes its own sounds when the ball lands, so nothing gives the result away.
      if (
        !/^(kick|side:\w+):(do|rest|play|next|skip|finish)|^hoop:(shoot|pass|drive)/.test(
          id,
        )
      )
        hear(s, next);
      notify("");
      if (atDesk.current && openDesks(next, actions(next)).includes(desk!)) {
        setDeskNews(
          next.log
            .slice(s.log.length)
            .filter((e) => !e.private)
            .map((e) => e.text),
        );
        show(next.choice ? "Decision" : "Desk");
      } else if (id !== "toggle" && id !== "frank" && !id.startsWith("pace:"))
        open(
          (panel === "People" ||
            id === "move" ||
            id === "terrace" ||
            id.startsWith("fan:") ||
            id === "property" ||
            id === "loft" ||
            id.startsWith("loft:") ||
            id === "neighbour" ||
            id.startsWith("unit:") ||
            id === "relocate" ||
            id === "rentals" ||
            id.startsWith("rent:") ||
            id.startsWith("city:") ||
            id === "basketball" ||
            id.startsWith("hoop:") ||
            id.startsWith("side:") ||
            id === "football" ||
            id === "publicLife" ||
            id === "books" ||
            id.startsWith("pen:") ||
            id === "film" ||
            id === "extras" ||
            id === "social" ||
            id.startsWith("feed:") ||
            id === "music" ||
            id.startsWith("song:") ||
            id === "incident" ||
            id === "crime" ||
            id.startsWith("birth:") ||
            id.startsWith("life:") ||
            id === "drift" ||
            id.startsWith("drift:") ||
            id === "prison" ||
            id.startsWith("crime:") ||
            id === "late" ||
            id === "kids" ||
            id.startsWith("kid:") ||
            id.startsWith("late:") ||
            id === "working" ||
            id.startsWith("roof:") ||
            id.startsWith("mask:") ||
            id.startsWith("land:") ||
            id.startsWith("same:") ||
            id.startsWith("cross:") ||
            id.startsWith("sea:") ||
            id.startsWith("teach:") ||
            id.startsWith("chef:") ||
            id.startsWith("odd:") ||
            id.startsWith("lab:") ||
            id.startsWith("rule:") ||
            id.startsWith("fashion:") ||
            id.startsWith("medic:") ||
            id.startsWith("tv:") ||
            id.startsWith("newsroom:") ||
            id.startsWith("pitch:") ||
            id.startsWith("eye:") ||
            id.startsWith("market:") ||
            id.startsWith("spy:") ||
            id.startsWith("quest:") ||
            id.startsWith("good:") ||
            id.startsWith("rich:") ||
            id.startsWith("nights:") ||
            id.startsWith("haul:") ||
            id.startsWith("orbit:") ||
            id.startsWith("rooms:") ||
            id === "afterdark" ||
            id === "sex" ||
            id.startsWith("bed:") ||
            id.startsWith("flirt:") ||
            id.startsWith("work:") ||
            id === "service" ||
            id.startsWith("svc:") ||
            id === "night" ||
            id === "heart" ||
            id.startsWith("heart:") ||
            id === "faith" ||
            id.startsWith("faith:") ||
            id === "mates" ||
            id.startsWith("mate:") ||
            id === "student" ||
            id.startsWith("quad") ||
            id === "substances" ||
            id === "gamble" ||
            id === "habit" ||
            id === "athome" ||
            id.startsWith("hearth:") ||
            id.startsWith("love:") ||
            id === "gossip" ||
            id.startsWith("anon:") ||
            id === "rebuild" ||
            id === "clinic" ||
            id === "trail" ||
            id.startsWith("trek:") ||
            id === "news" ||
            id.startsWith("news:") ||
            id === "mind" ||
            id === "health" ||
            id === "transport" ||
            id === "jobs" ||
            id.startsWith("hire:") ||
            id === "retrain" ||
            id === "boxing" ||
            id.startsWith("box:") ||
            id === "hours" ||
            id === "acting" ||
            id.startsWith("role:") ||
            id === "university" ||
            id === "repayTuition" ||
            id.startsWith("uni:") ||
            id === "subjects" ||
            id === "band" ||
            id.startsWith("band:") ||
            id.startsWith("muse:") ||
            id === "schools" ||
            id === "rescue" ||
            id.startsWith("den:") ||
            id === "classmates" ||
            id === "youth:menu" ||
            id.startsWith("case:") ||
            id.startsWith("film:") ||
            id.startsWith("civic:") ||
            id === "politics" ||
            id.startsWith("pol:") ||
            id.startsWith("kick:") ||
            id === "invest" ||
            id.startsWith("trade:") ||
            id.startsWith("meet:") ||
            id === "shelter" ||
            id === "will" ||
            id === "ambition" ||
            id === "launch" ||
            id === "support" ||
            id === "peer:plan" ||
            id === "fiveK" ||
            id === "returnWork" ||
            id.endsWith(":arrange") ||
            id === "bank" ||
            id.startsWith("bank:") ||
            id === "interests" ||
            id.startsWith("self:") ||
            id === "abroad" ||
            id.startsWith("abroad:") ||
            id === "holiday" ||
            id.startsWith("away:") ||
            id === "trip" ||
            id === "groupDinner" ||
            id === "team" ||
            id === "festival" ||
            id === "nightShow" ||
            id === "menu" ||
            id === "classroom" ||
            id === "patient" ||
            id === "corner" ||
            id === "houseboat" ||
            id === "speciality" ||
            id === "apprentice" ||
            id === "oldProgram" ||
            id === "assignment" ||
            id === "business" ||
            id === "empire" ||
            id.startsWith("firm:") ||
            id === "weekend") &&
            next.choice
            ? "Decision"
            : "",
        );
    } catch (e) {
      notify(
        "Change not saved. " +
          (e instanceof Error ? e.message : "Check available storage."),
      );
    } finally {
      busy.current = false;
    }
  }
  const earned = earnedBadges(slot.unlocks, !!s.sandbox);
  const highSchool = campus(s);
  const mailCount = Object.keys(options).filter((id) =>
    id.startsWith("mail:"),
  ).length;
  const careCost = monthlyCareCost(s);
  const monthlyIncome =
    income(s) +
    homeIncome(s, livingExpenses(s)) +
    beliefIncome(s) +
    nightIncome(s);
  const pet = companion(s);
  const support = supportPlan(s);
  const milestone = options["peer:plan"] ? anniversary(s) : null;
  const reminder = promiseReminder(s);
  const news = c || ended || away(s) ? null : familyNotice(s);
  const housing = panel === "Money" && housingOutlook(s);
  const nextDoor = neighbourSummary(s);
  const review = panel === "Money" && !s.choice && housingReview(s);
  function buttons(keys: string[], labels = options, scope = "") {
    const available = keys.filter((k) => labels[k]);
    // Under a decision, “them” is whoever the decision is about.
    const who =
      c && labels === c.options ? about(c.title + " " + c.text) : null;
    return available.length ? (
      available.map((k) => {
        const hint = actionPreview(s, k) ?? pathNote(s, k);
        const bonus = rebate(s, k);
        const preview = bonus
          ? (hint ?? "20 energy") + " · " + bonus.text
          : hint;
        const label = say(labels[k], who);
        const icon =
          labels === c?.options ? menuPicture(k, labels[k]) : glyphOf(k);
        return (
          <button
            className={icon ? "row pictured" : "row"}
            key={k}
            onClick={() => play(k)}
            aria-label={label}
            aria-describedby={
              preview === null ? undefined : "preview-" + scope + k
            }
          >
            <Glyph name={icon} />
            <span>
              <Label text={label} />
              {preview !== null && (
                <small id={"preview-" + scope + k}>
                  <Label text={preview} />
                </small>
              )}
            </span>
            <ArrowRight size={17} />
          </button>
        );
      })
    ) : (
      <p>
        {ended
          ? "This life has ended."
          : c
            ? "Resolve your decision first."
            : s.energy < 20
              ? "Rest until next year."
              : "No more actions this year."}
      </p>
    );
  }
  const decision = () => open("Decision");
  const held = ended ? null : heldUp(s);
  const toPlay =
    held && `${held.left} ${held.left === 1 ? "match" : "matches"} to go`;
  // Shakes its head, and says why.
  function refuse() {
    if (!held) return;
    notify(`Finish your ${held.name} before you turn ${s.age + 1}. ${toPlay}.`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of [ageButton.current, seasonCard.current])
      el?.animate(
        [0, -7, 7, -5, 5, -2, 0].map((x) => ({
          transform: `translateX(${x}px)`,
        })),
        { duration: 420, easing: "ease-out" },
      );
  }
  // Closing a sports page puts it down, so the rest of your year stays open.
  function shut() {
    const out = panel === "Decision" ? wayOut(c) : undefined;
    if (out) void play(out);
    else open("");
  }
  function openedPath(next: NonNullable<typeof slot>) {
    restoreFocus.current = true;
    set(next);
    notify("");
    open("");
  }
  const festival = festivalSummary(s);
  const nightShow = nightShowSummary(s);
  const classroom = classroomSummary(s);
  const patient = patientSummary(s);
  const corner = cornerSummary(s);
  const houseboat = houseboatSummary(s);
  const speciality = specialitySummary(s);
  const apprentice = apprenticeSummary(s);
  const program = oldProgramSummary(s);
  const history = new Map<string, JournalYear>();
  for (const entry of s.log) {
    const { age, fromAge } = entry;
    const heading =
      fromAge !== undefined && fromAge < age
        ? `Ages ${fromAge}–${age}`
        : age
          ? "Age " + age
          : "Birth";
    if (!history.has(heading))
      history.set(heading, { start: fromAge ?? age, end: age, lines: [] });
    const { lines } = history.get(heading)!;
    const line = say(display(entry, s.nsfw));
    // Several hidden things in one year only need saying once.
    if (!entry.private || s.nsfw || !lines.includes(line)) lines.push(line);
  }
  const stage = stageOf(s.age);
  const names = pattern(namesIn(s));
  const kinds = kindsOf(s);
  const closest = contacts
    .filter((id) => {
      const who = s.people[id];
      return known(s, id) && !("lostAt" in who && s.age >= who.lostAt);
    })
    .sort((a, b) => s.people[b].closeness - s.people[a].closeness)
    .slice(0, 4);
  return (
    <div className="app" style={{ "--h": stage.hue } as CSSProperties}>
      <header>
        <h1 className="hidden">Years Between</h1>
        <button className="profile" onClick={() => open("Profile")}>
          <Person life={s} />
          <span>
            <strong>
              {s.sandbox ? "Sandbox · " : ""}
              {s.name}
            </strong>
            <small>
              <span className="hidden">{s.age} · </span>
              {abroadLocation(s) ?? city(s)} ·{" "}
              {ended
                ? "Deceased"
                : inside(s)
                  ? "In prison"
                  : onRun(s)
                    ? "On the run"
                    : (officeTitle(s) ?? landTitle(s) ?? s.job)}
            </small>
          </span>
        </button>
        <div className="tools">
          <button
            aria-label="Search journal"
            onClick={() => open("Search journal")}
          >
            <Search size={22} />
          </button>
          <button aria-label="Settings" onClick={() => open("Settings")}>
            <Settings size={22} />
          </button>
        </div>
        <button
          className={s.cash < 0 ? "balance owed" : "balance"}
          onClick={() => open("Money")}
        >
          {money(onRun(s) ? s.crime!.stash : s.cash)}
        </button>
        {!ended && (
          <div className="meters">
            <Meters life={s} pick={open} />
          </div>
        )}
        <span className="numeral" aria-hidden="true" key={s.age}>
          {s.age}
        </span>
      </header>
      <Changes life={s} />
      {!panel && <AwardNotice won={won} />}
      {updates.update && panel !== "Settings" && (
        <aside role="status">{updates.update}</aside>
      )}
      {message && !panel && <aside role="alert">{message}</aside>}
      <main ref={journal} tabIndex={0} aria-label="Life journal">
        {[...history].map(([heading, { lines, start, end }], index) => {
          const kind = start === end ? momentAt(s, end) : undefined;
          return (
            <article
              key={heading}
              data-moment={kind}
              style={
                kind
                  ? ({
                      "--moment": `var(--${moments[kind][1]})`,
                    } as CSSProperties)
                  : undefined
              }
              className={
                index && index === history.size - 1 ? "now" : undefined
              }
            >
              <h2
                id={"year-" + index}
                tabIndex={-1}
                className={heading.startsWith("Age ") ? undefined : "range"}
              >
                {heading.startsWith("Age ") ? (
                  <>
                    <span className="hidden">Age </span>
                    {heading.slice(4)}
                  </>
                ) : (
                  heading
                )}
                {kind && (
                  <>
                    {heading !== kind && (
                      <span className="hidden">, {kind}</span>
                    )}
                    <Glyph name={moments[kind][0]} />
                  </>
                )}
              </h2>
              {lines.map((line, i) => (
                <p key={i} id={"entry-" + index + "-" + i} tabIndex={-1}>
                  <Words text={line} find={names} kinds={kinds} />
                </p>
              ))}
            </article>
          );
        })}
        {early && (
          <section className="early">
            <p>
              Play in <b>Things to do</b>, tap <b>Turn {s.age + 1}</b> for your
              next birthday, or jump ahead.
            </p>
            <button ref={nextDecision} onClick={() => play("startSchool")}>
              Start school at 5 <ArrowRight size={17} />
            </button>
            {s.age === 0 && !s.challenge && (
              <button onClick={() => play("skipSchool")}>Skip to 18</button>
            )}
          </section>
        )}
        {c && (
          <section className="decision">
            <strong>{say(c.title)}</strong>
            <button ref={nextDecision} onClick={decision}>
              {child || s.track ? "Decide" : "Choose your path"}{" "}
              <ArrowRight size={17} />
            </button>
          </section>
        )}
        {held && (
          <section className="decision" ref={seasonCard}>
            <strong>
              {held.club} · {toPlay}
            </strong>
            <button ref={nextDecision} onClick={() => play(held.id)}>
              Play on <ArrowRight size={17} />
            </button>
          </section>
        )}
        {news && (
          <section className="decision">
            <strong>{say(news.text)}</strong>
            <button onClick={() => play(news.action)}>
              {news.label} <ArrowRight size={17} />
            </button>
          </section>
        )}
        {!early && <Tips life={s} />}
        {reminder && <p role="status">{reminder}</p>}
        {!ended && duePromises(s).length > 0 && (
          <p role="status">
            A promise is due. Check People before your next birthday.
          </p>
        )}
        {canSkipYears(s) && (
          <div className="skip">
            <button onClick={() => play("skipYears")}>
              Skip quiet years <ArrowRight size={17} />
            </button>
            <small>
              Stop at your next decision, family news, anniversary or
              retirement.
            </small>
          </div>
        )}
        {options.prison && (
          <section className="decision">
            <strong>In prison until {s.crime!.inside!.until}</strong>
            <button ref={nextDecision} onClick={() => play("prison")}>
              Prison life <ArrowRight size={17} />
            </button>
          </section>
        )}
        {options["crime:run"] && (
          <section className="decision">
            <strong>On the run as {s.crime!.run!.name}</strong>
            <button ref={nextDecision} onClick={() => play("crime:run")}>
              Life on the run <ArrowRight size={17} />
            </button>
          </section>
        )}
        {milestone && (
          <section className="decision">
            <strong>
              {milestone.years} {milestone.years === 1 ? "year" : "years"} with{" "}
              {s.people.peer.name}
            </strong>
            <button ref={nextDecision} onClick={() => play("peer:plan")}>
              Plan anniversary <ArrowRight size={17} />
            </button>
          </section>
        )}
        {ended && (
          <p>
            You reached {s.age} with {money(s.cash)} in savings. Your journal is
            here to revisit until you start again.
          </p>
        )}
      </main>
      <nav>
        <div className="tabs">
          {ended ? (
            <button onClick={() => open("Life story")}>
              <BookOpen />
              Life story
            </button>
          ) : (
            <button
              onClick={() =>
                c && !s.track ? decision() : open(child ? "School" : "Work")
              }
            >
              {child ? <BookOpen /> : <BriefcaseBusiness />}
              {child ? "School" : "Work"}
            </button>
          )}
          {desk && (
            <button className="to-desk" onClick={() => open("Desk")}>
              <Glyph name={desk.art} />
              {desk.tab}
            </button>
          )}
          <button
            onClick={() => open("People")}
            className="people-button"
            aria-description={
              mailCount ? `${mailCount} pending in Inbox` : undefined
            }
          >
            <UsersRound />
            {mailCount > 0 && (
              <span className="mail-count" aria-hidden="true">
                {mailCount}
              </span>
            )}
            People
          </button>
          <button className="to-money" onClick={() => open("Money")}>
            <Wallet />
            Money
          </button>
          <button className="to-do" onClick={() => open("Things to do")}>
            <Compass />
            Things to do
          </button>
        </div>
        <button
          className={held ? "age held" : "age"}
          ref={ageButton}
          onClick={() =>
            ended
              ? open("New life")
              : c
                ? decision()
                : held
                  ? refuse()
                  : play("age")
          }
        >
          {ended ? "New life" : `Turn ${s.age + 1}`}
        </button>
      </nav>
      <section className="more" aria-label="Shortcuts">
        {!ended && !c && s.age >= 5 && (
          <GroupLinks
            options={options}
            pick={(name) => open("Things to do", name)}
          />
        )}
        {closest.length > 0 && (
          <>
            <h2>Closest to you</h2>
            {closest.map((id) => (
              <button key={id} onClick={() => open("People", id)}>
                <Face
                  life={s}
                  name={s.people[id].name}
                  {...looks(s, id)}
                  warmth={s.people[id].closeness}
                />
                <span>{s.people[id].name}</span>
                <span className="close-bar" aria-hidden="true">
                  <i style={{ width: s.people[id].closeness + "%" }} />
                </span>
              </button>
            ))}
          </>
        )}
      </section>
      <dialog
        ref={modal}
        style={
          panel === "Desk" && desk?.hue
            ? ({ "--h": desk.hue } as CSSProperties)
            : undefined
        }
        className={screens[panel] ? "screen " + screens[panel] : undefined}
        aria-labelledby="title"
        onCancel={(e) => {
          e.preventDefault();
          shut();
        }}
        onClick={(e) => {
          if (e.target === modal.current) shut();
        }}
      >
        <section className={panel === "Decision" ? "sheet deciding" : "sheet"}>
          <div className="top">
            {screens[panel] && (
              <Glyph name={panel === "Desk" ? desk?.art : covers[panel]} />
            )}
            <h3 id="title">
              {panel === "Decision"
                ? c && say(c.title)
                : panel === "Desk"
                  ? desk?.title(s)
                  : panel}
            </h3>
            <button ref={closeButton} aria-label="Close" onClick={shut}>
              <X />
            </button>
          </div>
          {message && panel && <aside role="alert">{message}</aside>}
          {panel && <AwardNotice won={won} />}
          {isStat(panel) && (
            <StatPanel
              open={open}
              life={s}
              stat={panel}
              options={options}
              buttons={buttons}
            />
          )}
          {panel === "Everything about you" && s.traits && (
            <Details
              traits={s.traits}
              options={options}
              buttons={buttons}
              open={open}
            />
          )}
          {panel === "Search journal" && (
            <JournalSearch
              life={s}
              history={history}
              jump={(target) => {
                destination.current = target;
                open("");
              }}
            />
          )}
          {panel === "Decision" && c && sportOf(c) && (
            <SportScreen
              life={s}
              choice={c}
              play={(id) => void play(id)}
              buttons={(keys) => buttons(keys, c.options)}
            />
          )}
          {panel === "Decision" && c && !sportOf(c) && (
            <>
              <Prose text={say(c.text)} />
              {buttons(Object.keys(c.options), c.options)}
            </>
          )}
          {panel === "Settings" && (
            <SettingsPanel
              life={s}
              ended={ended}
              updates={updates.settings}
              open={open}
              play={(id) => void play(id)}
              nsfw={async () => {
                // Counted even if it’s ignored. The question waits for the save.
                const found = fiveTaps();
                await play("toggle");
                if (found) open("Detailed loving mode");
              }}
              frank={
                s.nsfw && (s.frank || frankFound())
                  ? () => void play("frank")
                  : undefined
              }
            />
          )}
          {panel === "Detailed loving mode" && (
            <>
              <p>
                You found it. Nights together get longer, franker and up to you,
                one moment at a time. It’s all in words.
              </p>
              <p>This is for adults. Are you 18 or over?</p>
              <button
                className="row"
                onClick={async () => {
                  findFrank();
                  const on = s.nsfw ? s : act(s, "toggle");
                  await play("frank", on.frank ? on : act(on, "frank"));
                  open("Settings");
                }}
              >
                I’m 18 or over. Turn it on <ArrowRight />
              </button>
              <button className="row" onClick={() => open("Settings")}>
                No, go back <ArrowRight />
              </button>
            </>
          )}
          {panel === "Art credits" && <Credits />}
          {panel === "How to play" && (
            <>
              <p>
                You live one year at a time. Do what you want this year, then
                press the big yellow button for your next birthday.
              </p>
              <p>
                Most things take energy, which comes back every birthday. Some
                years somebody asks you to decide something first.
              </p>
              <p>
                There’s no right way to live. Work, People, Money and Things to
                do hold everything you can try.
              </p>
              {!ended && (
                <button
                  className="row"
                  onClick={() => {
                    startTips();
                    open("");
                  }}
                >
                  Show me tips as I play <ArrowRight />
                </button>
              )}
            </>
          )}
          {panel === "Your look" && (
            <LookPicker
              life={s}
              save={(look, gender) =>
                void play("look", { ...s, look, ...(gender ? { gender } : {}) })
              }
            />
          )}
          {panel === "Sandbox" && !ended && (
            <SandboxPanel
              slot={slot}
              opened={openedPath}
              apply={(life) => play("editSandbox", life)}
            />
          )}
          {panel === "Checkpoints and branches" && (
            <Checkpoints slot={slot} opened={openedPath} />
          )}
          {panel === "Finished lives" && <FinishedLives nsfw={s.nsfw} />}
          {panel === "Challenges" && (
            <ChallengeLibrary slot={slot} opened={openedPath} />
          )}
          {panel === "Achievements" && (
            <Achievements records={slot.unlocks} sandbox={!!s.sandbox} />
          )}
          {panel === "Backups" && (
            <Backups life={s} restore={(next) => play("restore", next)} />
          )}
          {panel === "New life" && (
            <NewLife
              before={s}
              submit={fresh ? "Start this life" : "Replace and start again"}
              begin={(life, form) =>
                void play("new", life, form.has("keepStory"))
              }
            >
              {(ended || !fresh) && (
                <section className="card">
                  {ended && <StoryDownload life={s} />}
                  {!fresh && (
                    <p>
                      {slot.branch
                        ? `Your branch “${slot.branch.label}” will stay in Checkpoints and branches.`
                        : `This replaces ${s.name}’s life and journal.`}
                    </p>
                  )}
                  {ended && (
                    <>
                      <label>
                        <input
                          type="checkbox"
                          name="keepStory"
                          defaultChecked
                        />{" "}
                        Keep this life story on this device
                      </label>
                      <p>
                        Find the summary in Settings → Finished lives. It
                        includes names and savings and leaves out private
                        journal entries.
                      </p>
                    </>
                  )}
                </section>
              )}
            </NewLife>
          )}
          {panel === "Life story" && ended && (
            <>
              <LifeStory life={s} />
              {heir && (
                <button onClick={() => open("Next generation")}>
                  Continue as {heir.name}
                </button>
              )}
            </>
          )}
          {panel === "Next generation" && heir && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void play(
                  "new",
                  act(s, "continueChild"),
                  new FormData(e.currentTarget).has("keepStory"),
                );
              }}
            >
              <p>
                {heir.name} is {heir.age}. At 18 they chose {heir.path}.
              </p>
              <p>
                They start with $2,400 of their own and{" "}
                {money(heir.inheritance)} in inherited savings. Property,
                investments and debts stay behind.
              </p>
              <p>
                {slot.branch
                  ? "Your branch stays in Checkpoints and branches."
                  : "This replaces " + s.name + "’s life and journal."}{" "}
                {s.sandbox && "The new life stays in sandbox mode."}
              </p>
              <label>
                <input type="checkbox" name="keepStory" defaultChecked /> Keep
                this life story on this device
              </label>
              <p>
                Settings → Finished lives keeps a summary with names and
                savings. Private journal entries are excluded.
              </p>
              <button type="submit">Begin as {heir.name}</button>
              <button type="button" onClick={() => open("Life story")}>
                Back to life story
              </button>
            </form>
          )}
          {panel === "Profile" && (
            <>
              <strong>
                {s.name}, {s.age}
              </strong>
              {s.gender && (
                <p className="sketch">
                  {genders[s.gender]}
                  {s.into && s.age >= 16
                    ? " · Falls for " + (s.into === "f" ? "women" : "men")
                    : ""}
                </p>
              )}
              <div className="bonds">
                <Meters life={s} pick={open} />
              </div>
              <button className="row" onClick={() => open("Your look")}>
                Change your look <ArrowRight size={17} />
              </button>
              {s.challenge && (
                <button className="row" onClick={() => open("Challenges")}>
                  {challengeSummary(s)}
                </button>
              )}
              {s.age >= 5 && (
                <>
                  <p>
                    {personalitySummary(s)}
                    {s.personality?.priority ? satisfaction(s) : ""}
                  </p>
                  {options.interests && buttons(["interests"])}
                </>
              )}
              {s.age >= 18 && s.report && (
                <p>School results · {schoolSummary(s)}</p>
              )}
              {s.age >= 18 && <p>{healthSummary(s)}</p>}
              {options.health && buttons(["health"])}
              {s.age >= 18 && <p>{mindSummary(s)}</p>}
              {options.mind && buttons(["mind"])}
              {!!earned.length && (
                <button className="row" onClick={() => open("Achievements")}>
                  ★ {earned.at(-1)?.title} · {earned.length} earned
                </button>
              )}
            </>
          )}
          {panel === "Money" && (
            <>
              <MoneyTop
                life={s}
                monthly={child ? null : monthlyIncome}
                spent={child ? 0 : monthlyIncome - monthlyBalance(s)}
              />
              <Line>
                {s.cash < 0
                  ? "Amount owed · " + money(-s.cash)
                  : "Savings · " + money(s.cash)}
              </Line>
              {child ? (
                <>
                  <p>Your family covers living costs until you turn 18.</p>
                  {s.age >= 6 && (
                    <>
                      <p>{budgetSummary(s)}</p>
                      {options.extras && buttons(["extras"])}
                    </>
                  )}
                </>
              ) : (
                <>
                  <Line>
                    {homeLabel(s)} · {money(cost(s))} monthly costs
                  </Line>
                  {careCost > 0 && (
                    <Line>Child expenses · {money(careCost)} per month</Line>
                  )}
                  <Line>Income · {money(monthlyIncome)} per month</Line>
                  {taxPaid(s) > 0 && (
                    <Line>
                      Tax already taken out · {money(taxPaid(s))} per month
                    </Line>
                  )}
                  {!abroadLocation(s) && jobless(s) > 0 && !nightIncome(s) && (
                    <Line>
                      Support while you look for work · {money(jobless(s))} per
                      month
                    </Line>
                  )}
                  {options["life:style"] && buttons(["life:style"])}
                  {pension(s) > 0 && (
                    <Line>Service pension · {money(pension(s))} per month</Line>
                  )}
                  {!abroadLocation(s) && lawIncome(s, income(s)) !== 0 && (
                    <Line>
                      Laws you passed · {money(lawIncome(s, income(s)))} per
                      month
                    </Line>
                  )}
                  {!!s.rentals?.units.length && (
                    <Line>
                      Net rental income · {money(rentalIncome(s))} per month
                    </Line>
                  )}
                  {!!s.tuitionDebt && (
                    <>
                      <Line>
                        Tuition debt · {money(s.tuitionDebt)} ·{" "}
                        {money(repayment(s))} per month
                      </Line>
                      {options.repayTuition && buttons(["repayTuition"])}
                    </>
                  )}
                  {healthCost(s) > 0 && (
                    <Line>
                      Health and routines · {money(healthCost(s))} per month
                    </Line>
                  )}
                  {pet && (
                    <Line>
                      Care for {pet.name} · {money(pet.monthly)} per month
                    </Line>
                  )}
                  {support && !ended && (
                    <Line>
                      Home support · {money(support.cost)} per month ·{" "}
                      {support.energy} energy next birthday
                    </Line>
                  )}
                  {abroadLocation(s) && <p>{localBudget(s)}</p>}
                  {(abroadLocation(s) ||
                    s.pay > 0 ||
                    jobSearch(s) ||
                    serving(s) ||
                    atHome(s) ||
                    vocation(s) ||
                    nightIncome(s) > 0) && (
                    <p className="contact-update">
                      {balanceLabel(monthlyBalance(s))}
                      <br />
                      Annual savings · {money(monthlyBalance(s) * 12)}
                    </p>
                  )}
                  {review && (
                    <p className="contact-update">
                      Your next birthday will pause for housing. {review.text}
                    </p>
                  )}
                  {housing && <p className="contact-update">{housing}</p>}
                  {nextDoor && <p>{nextDoor}</p>}
                  {options.neighbour && buttons(["neighbour"])}
                  {options.move && buttons(["move"])}
                  {s.mortgage !== undefined && (
                    <>
                      <Line>Home equity · {money(equity(s))}</Line>
                      <Line>Mortgage · {money(s.mortgage)}</Line>
                    </>
                  )}
                  {options.property && buttons(["property"])}
                  {options.rentals && buttons(["rentals"])}
                  {options.relocate && buttons(["relocate"])}
                  {s.vehicle && (
                    <Line>Vehicle · {money(vehicleCost(s))} per month</Line>
                  )}
                  {options.transport && buttons(["transport"])}
                  <Line>Net worth · {money(netWorth(s))}</Line>
                  {!!s.crime?.stash && (
                    <Line>Hidden money · {money(s.crime.stash)}</Line>
                  )}
                  {s.bank && <p>{bankSummary(s.bank)}</p>}
                  {options.bank && buttons(["bank"])}
                  {s.empire && (
                    <Line>
                      Company stake and luxuries · {money(empireWorth(s))}
                    </Line>
                  )}
                  {!!richWorth(s) && (
                    <Line>
                      Houses, boats and the rest · {money(richWorth(s))}
                    </Line>
                  )}
                  {!!s.market?.pot && (
                    <Line>Trading account · {money(s.market.pot)}</Line>
                  )}
                  {s.business && (
                    <Line>
                      Business assets · {money(businessEquity(s.business))}
                      {ownership(s.business) < 100 &&
                        " · " + ownership(s.business) + "% ownership"}
                    </Line>
                  )}
                  {s.portfolio && (
                    <Line>
                      Portfolio · {money(holdings(s))}
                      {s.portfolio.auto ? " · Auto-investing" : ""}
                    </Line>
                  )}
                  {options.invest && buttons(["invest"])}
                  {options.support && buttons(["support"])}
                  {beneficiary(s) && (
                    <Line>Named in your will · {beneficiary(s)}</Line>
                  )}
                  {options.will && buttons(["will"])}
                </>
              )}
            </>
          )}
          {panel === "School" &&
            (early ? (
              <>
                <p>You'll meet your first school friend at 5.</p>
                {buttons(["startSchool"], { startSchool: "Start school at 5" })}
              </>
            ) : (
              <>
                <Hero title={s.job} facts={[[`${s.skill}/100`, "Skills"]]} />
                <p>
                  {s.age < 12
                    ? "High school starts at 12."
                    : "You finish school at 18."}
                </p>
                {s.age >= 12 && <p>{schoolSummary(s)}</p>}
                {highSchool && (
                  <p>
                    {highSchool.name} · {highSchool.focus}
                  </p>
                )}
                {buttons([
                  "schools",
                  "classmates",
                  "youth:menu",
                  "study",
                  "subjects",
                  "extras",
                ])}
              </>
            ))}
          {panel === "Desk" && desk && (
            <DeskScreen
              key={desk.id}
              life={s}
              desks={desks}
              desk={desk}
              pick={(id) => {
                setDesk(id);
                setDeskNews([]);
              }}
              play={playDesk}
              decide={() => show("Decision")}
              say={(text) => say(text)}
              news={deskNews}
            />
          )}
          {panel === "Work" && (
            <>
              <Hero
                title={officeTitle(s) ?? landTitle(s) ?? s.job}
                facts={[
                  [money(monthlyIncome), "per month"],
                  [`${s.skill}/100`, "Skills"],
                ]}
              />
              <WorkOutlook life={s} />
              {options.athome && buttons(["athome"])}
              {abroadLocation(s) ? (
                buttons(["abroad"])
              ) : (
                <>
                  {menuStories(s).map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {festival && <p>{festival}</p>}
                  {nightShow && <p>{nightShow}</p>}
                  {classroom && <p>{classroom}</p>}
                  {patient && <p>{patient}</p>}
                  {corner && <p>{corner}</p>}
                  {houseboat && <p>{houseboat}</p>}
                  {speciality && <p>{speciality}</p>}
                  {apprentice && <p>{apprentice}</p>}
                  {program && <p>{program}</p>}
                </>
              )}
              {s.workload && !s.dropout && s.age < retirementAge && (
                <p>{workSummary(s)}</p>
              )}
              {needsCare(s) && buttons(["health"])}
              {s.age < retirementAge &&
                buttons([
                  "apply",
                  "working",
                  "service",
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
                  "assignment",
                  "team",
                  "practice",
                  "jobs",
                  "retrain",
                  "hours",
                  "university",
                  "deliver",
                  "raise",
                  "weekend",
                ])}
              {options.returnWork && buttons(["returnWork"])}
              {options.business && (
                <>
                  <p>Weekend business · Free to review</p>
                  {buttons(["business"])}
                  {buttons(["empire"])}
                </>
              )}
            </>
          )}
          {panel === "Things to do" &&
            (ended || c ? (
              buttons([])
            ) : (
              <ActivityFinder
                key={group}
                life={s}
                options={options}
                buttons={buttons}
                start={group}
              >
                <>
                  <p>
                    Play once a year for 20 energy. Repeat a home game twice to
                    share it with a friend at school. Playgroup opens at 3.
                  </p>
                  {options["play:book"] ? (
                    buttons(["play:book", "play:ball", "play:group"])
                  ) : (
                    <p>
                      {s.used.includes("play")
                        ? "You’ve played together this year."
                        : "You need 20 energy to play."}
                    </p>
                  )}
                </>
              </ActivityFinder>
            ))}
          {panel === "People" && (
            <PeoplePanel key={group} life={s} buttons={buttons} start={group} />
          )}
          {["School", "Work", "People", "Things to do"].includes(panel) &&
            !(
              panel === "Work" &&
              s.age >= retirementAge &&
              !options.returnWork
            ) &&
            (!early || panel === "People") &&
            !ended && (
              <small>{s.energy} energy left · 20 per action unless shown</small>
            )}
        </section>
      </dialog>
    </div>
  );
}
applyTheme();
applyLayout();
createRoot(document.getElementById("root")!).render(<App />);
