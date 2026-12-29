import Dexie from "dexie";
import { validPets } from "./pets";
import { start, type Life } from "./life";
import { contacts, createPeople } from "./relationships/shared";
import { storySnapshot, storyVersion } from "./story";
const db = new Dexie("years-between");
db.version(1).stores({ slots: "id" });
db.version(2).stores({ stories: "++id" });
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
type Slot = {
  id: number;
  version: number;
  revision: number;
  current: Life;
  backup: Life;
};
const slots = db.table<Slot, number>("slots");
const version = 3;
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
        ["tech", "trade", "food"].includes(s.track)) &&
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
    life.rank > 3 ||
    !Number.isInteger(life.end) ||
    life.end < 18 ||
    !life.used.every((key) => typeof key === "string") ||
    (life.choice && Array.isArray(life.choice.options))
  )
    throw invalid;
  return life;
}

export async function resume() {
  return db.transaction("rw", slots, async () => {
    const row = await slots.get(1);
    if (!row) {
      const current = start(42, "Arun Das");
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
      return { slot: row, message: "" };
    const backup = upgrade(row.backup, row.version);
    let playable: Life;
    let message = "";
    if (valid(current)) playable = current;
    else if (valid(backup)) {
      playable = {
        ...backup,
        nsfw: false,
        choice: backup.choice?.options.sex ? null : backup.choice,
      };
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
) {
  return db.transaction("rw", slots, stories, async () => {
    const row = await slots.get(1);
    if (!row || row.revision !== slot.revision)
      throw Error("Another tab changed this life. Reload to continue.");
    if (archiveFinished && row.current.age >= row.current.end)
      await stories.add(storySnapshot(row.current));
    const next = {
      ...slot,
      current,
      backup: slot.current,
      revision: slot.revision + 1,
    };
    await slots.put(next);
    return next;
  });
}
