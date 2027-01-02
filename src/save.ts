import { validChef } from "./chef/state";
import { validOdd } from "./odd/state";
import { validChallenge, createRun } from "./challenges";
import { collect, type Unlock } from "./achievements";
import Dexie from "dexie";
import { sandboxCopy, outcomes } from "./sandbox";
import { validPets } from "./pets";
import { validBusiness } from "./business";
import { validEmpire } from "./empire/state";
import { validTerrace } from "./terrace";
import { validProperty } from "./property";
import { validNeighbour } from "./neighbours";
import { mixStories, validMix } from "./storyMix";
import { validTraits } from "./traits";
import { validAsked, validAsker } from "./turns";
import { validPortfolio } from "./invest";
import { validBasketball } from "./basketball";
import { validBoxing } from "./boxing";
import { validFootball } from "./football";
import { validSides } from "./matchday/side";
import { validParliament } from "./parliament";
import { validCivic } from "./publicLife";
import { validBooks } from "./books";
import { validPen } from "./pen/state";
import { validStudio } from "./film";
import { validMind } from "./wellbeing";
import { validActing } from "./acting";
import { validMoney } from "./relationships/sharedMoney";
import { validBand } from "./band";
import { validBank } from "./bank";
import { validRescue } from "./rescue";
import { validPersonality } from "./personality";
import { validGossip } from "./gossip";
import { validChannel } from "./social";
import { validTrail } from "./trail";
import { validSummers } from "./summers/state";
import { validMusic } from "./music";
import { validMuse } from "./songs/state";
import { validLoft } from "./loft";
import { validIncident } from "./justice";
import { validCrime } from "./crime";
import { validLiving } from "./lifestyle/state";
import { validRoof } from "./roof/state";
import { validWorking } from "./working/state";
import { validBirthright } from "./birthright/state";
import { validYouth } from "./youth";
import { validDropout } from "./dropout/state";
import { validExes } from "./relationships/exes";
import { validHabits } from "./habits";
import { validPolitics } from "./politics";
import { validHome } from "./homeLife";
import { validService } from "./service";
import { validLate } from "./lateLife";
import { validRaising } from "./raising";
import { validLoveLife } from "./loveLife";
import { validLook } from "./look/drawing";
import { validGender } from "./persona/gender";
import { validTastes } from "./persona/tastes";
import { validBelief } from "./belief";
import { validAbroad } from "./abroad/state";
import { validFriends } from "./friends";
import { validStudent } from "./student";
import { validCon } from "./mask";
import { validLand } from "./land";
import { validCrossed } from "./cross/state";
import { validSea } from "./sea/validate";
import { validPitch } from "./pitch/state";
import { validTeach } from "./teach/state";
import { validPress } from "./press/state";
import { validEye } from "./eye/state";
import { validMarket } from "./market/state";
import { validSpy } from "./spy/state";
import { validQuest } from "./quest/state";
import { validGood } from "./good/validate";
import { validRich } from "./rich/validate";
import { nightChoice } from "./nights";
import { validNights } from "./nights/validate";
import { validHaul } from "./haul/state";
import { validLab } from "./lab/validate";
import { validCharts } from "./desk/charts";
import { validTv } from "./tv/validate";
import { validRule } from "./rule/validate";
import { validFashion } from "./fashion/validate";
import { validMedic } from "./medic/validate";
import { validOrbit } from "./orbit/validate";
import { validRooms } from "./rooms";
import { validLovers } from "./relationships/affair";
import { validToys } from "./relationships/afterDark";
import { validBed } from "./relationships/bedroom";
import { intimateChoice, validSparks } from "./relationships/flirting";
import { validWellness } from "./health";
import { validReport } from "./schoolResults";
import { validLineage } from "./legacy";
import { validTeenagers } from "./relationships/teenager";
import { validUniversity } from "./university";
import { validWorkload } from "./workload";
import { validRentals } from "./rentals";
import { validConnections } from "./relationships/connections";
import { validVehicle } from "./vehicle";
import { validSibling } from "./relationships/siblings";
import { validFestival } from "./finance";
import { validNightShow } from "./nightShow";
import { validClassroom } from "./classroom";
import { validPatient } from "./patient";
import { validCorner } from "./planning";
import { validHouseboat } from "./lawStory";
import { validSpecialities } from "./speciality";
import { validApprentice } from "./apprentice";
import { validOldProgram } from "./oldProgram";
import { careers, validCareer } from "./careers";
import { start, type Life } from "./life";
import { contacts, createPeople } from "./relationships/shared";
import { storySnapshot, storyVersion } from "./story";
const db = new Dexie("years-between");
db.version(1).stores({ slots: "id" });
db.version(2).stores({ stories: "++id" });
db.version(3).stores({ paths: "++id" });
type Snapshot = ReturnType<typeof storySnapshot>;
const stories = db.table<Snapshot & { id: number }, number, Snapshot>(
  "stories",
);

export async function finishedStories() {
  const rows = await stories.orderBy("id").reverse().toArray();
  // Leave damaged records and newer formats intact for recovery or an update.
  const readable = rows.filter(
    (row) =>
      row?.version === storyVersion &&
      Number.isSafeInteger(row.id) &&
      row.id > 0 &&
      [row.name, row.lifespan, row.text].every(
        (field) => typeof field === "string" && field.trim().length > 0,
      ),
  );
  return { readable, unreadable: rows.length - readable.length };
}

export function deleteStory(id: number) {
  return stories.delete(id);
}
export type Slot = {
  unlocks?: Unlock[];
  branch?: { id: number; label: string };
  id: number;
  version: number;
  revision: number;
  current: Life;
  backup: Life;
};
const slots = db.table<Slot, number>("slots");
const version = 3;
type Path = {
  version: number;
  label: string;
  kind: "checkpoint" | "branch";
  current: Life;
};
const paths = db.table<Path & { id: number }, number, Path>("paths");
type OldLife = Omit<Life, "people"> & {
  friend: string;
  partner: string;
  trust: number;
  love: number;
};
function upgrade(snapshot: Life | OldLife, from: number): Life | null {
  if (!snapshot || typeof snapshot !== "object") return null;
  if (from === version) return "people" in snapshot ? snapshot : null;
  if (
    "people" in snapshot ||
    !Number.isInteger(snapshot.seed) ||
    (from === 1 && snapshot.age < 18)
  )
    return null;
  const { friend, partner, trust, love, ...s } = snapshot;
  const people = createPeople(s.seed);
  people.friend.name = friend;
  people.friend.trust = trust;
  people.peer.name = partner;
  people.peer.closeness = love;
  // Every v1 life began with the same school fair in its prologue.
  return { ...s, memories: from === 1 ? ["fairGame"] : s.memories, people };
}
function valid(s: Life | null): s is Life {
  if (!s || typeof s !== "object") return false;
  const baseline = start(42, "Arun");
  return (
    Object.entries(baseline).every(
      ([k, v]) => typeof s[k as keyof Life] === typeof v,
    ) &&
    Array.isArray(s.used) &&
    validPets(s) &&
    validBusiness(s) &&
    validEmpire(s) &&
    validTerrace(s) &&
    validProperty(s) &&
    validNeighbour(s) &&
    validMix(s) &&
    validTraits(s) &&
    validAsked(s) &&
    validAsker(s) &&
    validBoxing(s) &&
    validPortfolio(s) &&
    validBasketball(s) &&
    validSides(s) &&
    validActing(s) &&
    validFootball(s) &&
    validParliament(s) &&
    validCivic(s) &&
    validBooks(s) &&
    validPen(s) &&
    validStudio(s) &&
    validChallenge(s) &&
    validBand(s) &&
    validMind(s) &&
    validRescue(s) &&
    validBank(s) &&
    validGossip(s) &&
    validPersonality(s) &&
    validTrail(s) &&
    validSummers(s) &&
    validChannel(s) &&
    validLoft(s) &&
    validMusic(s) &&
    validMuse(s) &&
    validIncident(s) &&
    validCrime(s) &&
    validLovers(s) &&
    validSparks(s) &&
    validToys(s) &&
    validBed(s) &&
    (s.pace === undefined || s.pace === "quiet" || s.pace === "busy") &&
    validLoveLife(s) &&
    validLook(s) &&
    validGender(s) &&
    validTastes(s) &&
    validBelief(s) &&
    validAbroad(s) &&
    validFriends(s) &&
    validStudent(s) &&
    validCon(s) &&
    validLand(s) &&
    validCrossed(s) &&
    validSea(s) &&
    validTeach(s) &&
    validPress(s) &&
    validPitch(s) &&
    validEye(s) &&
    validMarket(s) &&
    validSpy(s) &&
    validQuest(s) &&
    validGood(s) &&
    validRich(s) &&
    validNights(s) &&
    validHaul(s) &&
    validOrbit(s) &&
    validChef(s) &&
    validOdd(s) &&
    validLab(s) &&
    validRule(s) &&
    validFashion(s) &&
    validMedic(s) &&
    validTv(s) &&
    validCharts(s) &&
    validRooms(s) &&
    validHabits(s) &&
    validBirthright(s) &&
    validYouth(s) &&
    validLiving(s) &&
    validRoof(s) &&
    validWorking(s) &&
    validDropout(s) &&
    validPolitics(s) &&
    validHome(s) &&
    validService(s) &&
    validLate(s) &&
    validWellness(s) &&
    validReport(s) &&
    validLineage(s) &&
    validUniversity(s) &&
    validWorkload(s) &&
    validRentals(s) &&
    validConnections(s) &&
    validExes(s) &&
    validVehicle(s) &&
    validSibling(s) &&
    validCareer(s) &&
    validFestival(s) &&
    validNightShow(s) &&
    validClassroom(s) &&
    validPatient(s) &&
    validCorner(s) &&
    validHouseboat(s) &&
    validSpecialities(s) &&
    validApprentice(s) &&
    validOldProgram(s) &&
    (s.sandbox === undefined ||
      (s.sandbox && outcomes.includes(s.sandbox.promotion))) &&
    contacts.every((id) => {
      const person = s.people?.[id];
      return (
        typeof person?.name === "string" &&
        person.name.length > 0 &&
        [person.trust, person.closeness].every(
          (n) => Number.isInteger(n) && n >= 0 && n <= 100,
        ) &&
        (id === "friend" ||
          id === "peer" ||
          (typeof s.people[id].strict === "boolean" &&
            Number.isInteger(s.people[id].lostAt)))
      );
    }) &&
    Array.isArray(s.memories) &&
    s.memories.every((id) => typeof id === "string") &&
    validTeenagers(s) &&
    validRaising(s) &&
    validMoney(s) &&
    Array.isArray(s.log) &&
    s.log.length > 0 &&
    s.log.every(
      (x) =>
        typeof x?.text === "string" &&
        Number.isInteger(x.age) &&
        x.age >= 0 &&
        x.age <= s.age &&
        ((x.saved === undefined && x.fromAge === undefined) ||
          (Number.isSafeInteger(x.saved) &&
            Number.isInteger(x.fromAge) &&
            x.fromAge !== undefined &&
            x.fromAge >= 0 &&
            x.fromAge <= x.age)),
    ) &&
    Number.isInteger(s.age) &&
    s.age >= 0 &&
    s.age <= s.end &&
    (s.age < 18
      ? s.track === "" && !s.dating && s.pay === 0
      : (s.age === 18 && s.track === "" && !!s.choice?.options?.tech) ||
        Object.hasOwn(careers, s.track)) &&
    (s.choice === null ||
      (typeof s.choice.title === "string" &&
        typeof s.choice.text === "string" &&
        s.choice.options &&
        Object.keys(s.choice.options).length > 0 &&
        Object.values(s.choice.options).every((x) => typeof x === "string")))
  );
}
// The checksum detects accidental file changes. It doesn't authenticate the sender.
async function checksum(text: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

export async function exportBackup(current: Life) {
  const payload = JSON.stringify({ version, current });
  return JSON.stringify({
    game: "Years Between",
    payload,
    checksum: await checksum(payload),
  });
}

export async function readBackup(file: File): Promise<Life> {
  const invalid = new Error(
    "This backup is damaged or isn't a Years Between backup.",
  );
  if (file.size > 5 * 1024 * 1024) throw Error("Backup exceeds 5 MB.");
  let data;
  try {
    const envelope = JSON.parse(await file.text());
    if (
      envelope.game !== "Years Between" ||
      typeof envelope.payload !== "string" ||
      envelope.checksum !== (await checksum(envelope.payload))
    )
      throw invalid;
    data = JSON.parse(envelope.payload);
  } catch {
    throw invalid;
  }
  if (data?.version !== version)
    throw Error("Unsupported backup version. Check for game updates.");
  const life = data.current as Life;
  if (
    !valid(life) ||
    !life.name.trim() ||
    !Number.isSafeInteger(life.seed) ||
    !Number.isInteger(life.rank) ||
    life.rank < 0 ||
    life.rank >= (careers[life.track]?.length ?? 4) ||
    !Number.isInteger(life.end) ||
    life.end < 18 ||
    !life.used.every((key) => typeof key === "string") ||
    (life.choice && Array.isArray(life.choice.options))
  )
    throw invalid;
  return life;
}

export async function resume(): Promise<{ slot: Slot; message: string }> {
  return db.transaction("rw", slots, async () => {
    const row = await slots.get(1);
    if (!row) {
      const current = {
        ...mixStories(start(42, "Arun Das")),
        look: {
          hair: "short5",
          skin: "d08b5b",
          dye: "2c1b18",
          beard: "none",
          lens: "none",
        } as const,
      };
      const initial = {
        id: 1,
        revision: 1,
        version,
        current,
        backup: current,
      };
      await slots.add(initial);
      return { slot: initial, message: "" };
    }
    if (![1, 2, version].includes(row.version))
      throw Error("Unsupported save version. Your save has been left intact.");
    const current = upgrade(row.current, row.version);
    if (row.version === version && valid(current))
      return {
        slot: { ...row, unlocks: collect(row.unlocks, current) },
        message: "",
      };
    const backup = upgrade(row.backup, row.version);
    let playable: Life;
    let message = "";
    if (valid(current)) playable = current;
    else if (valid(backup)) {
      playable = nightChoice({
        ...backup,
        nsfw: false,
        choice: backup.choice?.options.sex ? null : backup.choice,
      });
      message = "Recovered your previous save.";
    } else
      throw Error(
        "Unable to read either save. Your data has been left intact.",
      );
    const slot = {
      ...row,
      version,
      backup: valid(backup) ? backup : playable,
      current: playable,
      unlocks: collect(row.unlocks, playable),
      revision: row.revision + 1,
    };
    await slots.put(slot);
    return { slot, message };
  });
}
export async function commit(
  slot: Slot,
  current: Life,
  archiveFinished = false,
  replace = false,
) {
  return db.transaction("rw", slots, stories, paths, async () => {
    const row = await active(slot);
    if (!replace && !!row.current.sandbox !== !!current.sandbox)
      throw Error("A sandbox must be opened as a separate copy.");
    if (archiveFinished && row.current.age >= row.current.end)
      await stories.add(storySnapshot(row.current));
    const next = {
      ...slot,
      current,
      backup: slot.current,
      unlocks: collect(collect(row.unlocks, row.current), current),
      revision: slot.revision + 1,
    };
    if (replace) delete next.branch;
    if (next.branch) await saveBranch(next);
    await slots.put(next);
    return next;
  });
}

async function active(slot: Slot) {
  const row = await slots.get(1);
  if (!row || row.revision !== slot.revision)
    throw Error("Another tab changed this life. Reload to continue.");
  return row;
}

function labelFor(value: string) {
  const label = value.trim();
  if (!label || label.length > 50)
    throw Error("Use a name between 1 and 50 characters.");
  return label;
}

function readablePath(row: Path) {
  return (
    row?.version === version &&
    (row.kind === "branch" || row.kind === "checkpoint") &&
    typeof row.label === "string" &&
    !!row.label.trim() &&
    valid(row.current)
  );
}

export async function listPaths() {
  const rows = await paths.orderBy("id").reverse().toArray();
  const items = rows
    .filter(readablePath)
    .map(({ id, label, kind, current }) => ({
      id,
      label,
      kind,
      description: `${current.sandbox ? "Sandbox · " : ""}${current.name} · Age ${current.age} · ${current.choice ? "Decision pending" : current.job}`,
    }));
  return { items, unreadable: rows.length - items.length };
}

export async function checkpoint(slot: Slot, label: string) {
  return db.transaction("rw", slots, paths, async () => {
    const row = await active(slot);
    await paths.add({
      version,
      kind: "checkpoint",
      label: labelFor(label),
      current: row.current,
    });
  });
}

async function saveBranch(row: Slot) {
  if (!row.branch) return;
  const path = await paths.get(row.branch.id);
  if (!path || path.kind !== "branch" || path.version !== version)
    throw Error("This branch is unavailable. Reload before continuing.");
  await paths.update(row.branch.id, { current: row.current });
}

export async function openPath(
  slot: Slot,
  id: number | "sandbox" | { challenge: string },
  label?: string,
) {
  return db.transaction("rw", slots, paths, async () => {
    const row = await active(slot);
    const path =
      typeof id === "object"
        ? {
            kind: "checkpoint" as const,
            version,
            id: 0,
            label: "Challenge",
            current: createRun(id.challenge, start),
          }
        : id === "sandbox"
          ? {
              kind: "checkpoint" as const,
              version,
              id: 0,
              label: "Sandbox",
              current: sandboxCopy(row.current),
            }
          : await paths.get(id);
    if (!path || !readablePath(path) || row.branch?.id === id)
      throw Error("This saved life is unavailable. Reopen the list.");
    if (row.branch) await saveBranch(row);
    else
      await paths.add({
        version,
        kind: "branch",
        label: row.current.name,
        current: row.current,
      });
    // A branch must never enable private content that is off in this session.
    let current = path.current;
    if (!row.current.nsfw) {
      current.nsfw = false;
      if (intimateChoice(current.choice)) current.choice = null;
      current = nightChoice(current);
    }
    let branch = { id: path.id, label: path.label };
    if (path.kind === "checkpoint") {
      const name = labelFor(label ?? "");
      const branchId = await paths.add({
        version,
        kind: "branch",
        label: name,
        current,
      });
      branch = { id: branchId, label: name };
    }
    const next: Slot = {
      ...row,
      branch,
      unlocks: collect(collect(row.unlocks, row.current), current),
      current,
      backup: current,
      revision: row.revision + 1,
    };
    await slots.put(next);
    return next;
  });
}

export async function removePath(slot: Slot, id: number) {
  return db.transaction("rw", slots, paths, async () => {
    const row = await active(slot);
    const path = await paths.get(id);
    if (row.branch?.id === id || !path || !readablePath(path))
      throw Error("This saved life cannot be removed.");
    await paths.delete(id);
  });
}
