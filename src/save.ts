import Dexie from "dexie";
import { start, type Life } from "./life";
const db = new Dexie("years-between");
db.version(1).stores({ slots: "id" });
type Slot = {
  id: number;
  version: number;
  revision: number;
  current: Life;
  backup: Life;
};
const slots = db.table<Slot, number>("slots");
const version = 2;
// Every v1 life began with the same school fair in its prologue.
function upgradeV1(s: Life): Life {
  return { ...s, memories: ["fairGame"] };
}
function valid(s: Life) {
  if (!s || typeof s !== "object") return false;
  const baseline = start(42, "Arun");
  return (
    Object.entries(baseline).every(
      ([k, v]) => typeof s[k as keyof Life] === typeof v,
    ) &&
    Array.isArray(s.used) &&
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
    if (row.version !== version && row.version !== 1)
      throw Error("Unsupported save version. Your save has been left intact.");
    const legacy = row.version === 1;
    const current = legacy ? upgradeV1(row.current) : row.current;
    const backup = legacy ? upgradeV1(row.backup) : row.backup;
    const recovered = !valid(current) || (legacy && current.age < 18);
    if (!legacy && !recovered) return { slot: row, message: "" };
    const usableBackup = valid(backup) && (!legacy || backup.age >= 18);
    if (recovered && !usableBackup)
      throw Error(
        "Unable to read either save. Your data has been left intact.",
      );
    const slot = {
      ...row,
      version,
      backup: usableBackup ? backup : current,
      current: recovered
        ? {
            ...backup,
            nsfw: false,
            choice: backup.choice?.options.sex ? null : backup.choice,
          }
        : current,
      revision: row.revision + 1,
    };
    await slots.put(slot);
    return { slot, message: recovered ? "Recovered your previous save." : "" };
  });
}
export async function commit(slot: Slot, current: Life) {
  return db.transaction("rw", slots, async () => {
    if ((await slots.get(1))?.revision !== slot.revision)
      throw Error("Another tab changed this life. Reload to continue.");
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
