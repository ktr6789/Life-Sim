# Saves, backups and offline support

| Context Graph topic | Entry points | Responsibility |
| --- | --- | --- |
| @github-pages | [Worker](../../scripts/worker.js), [useUpdates](../../src/main.tsx) | Phone updates, offline installation and reloading older tabs. |
| @backups | [Backups.tsx](../../src/Backups.tsx), [save.ts](../../src/save.ts) | Download only the current v3 life. Check the SHA-256 checksum and validate the snapshot before preview. Explicit confirmation uses the same revision-checked commit as gameplay. |

- [achievements.ts](../../src/achievements.ts) checks the current life on resume and merges badges on save and branch changes. Optional slot records keep first unlock ages separately per mode. Paths and portable backups contain only the life. [AchievementShelf.tsx](../../src/AchievementShelf.tsx) receives only visible badges from badges().
- Dexie schema 3 adds the paths table for [Checkpoints and branches](../../src/Checkpoints.tsx). A checkpoint stays fixed. Branch changes commit with the active slot. Switching checks the revision, saves the outgoing life and opens the incoming snapshot atomically. A new life or portable restore detaches from the active branch. Local copies are separate from exported backups and finished stories.
- [sandbox.ts](../../src/sandbox.ts) creates a marked copy through the same transaction as a checkpoint branch. Saves without sandbox data stay standard. Ordinary commits cannot change mode. Portable restores and new lives detach the previous branch.
- Continuing as an adult child creates a fresh v3 life with optional `lineage` metadata for generation, entry age, inheritance and a shared memory. The same replacement transaction as New life detaches branches and optionally archives the previous summary. The new journal contains no entries copied from the parent.
- The active slot still uses the original slots table. Slot payload v3 adds `people`. `src/save.ts` upgrades both v1 and v2 snapshots, keeping names, friend trust, peer closeness and pending choices. It seeds missing family history and adds the original fair memory only for v1. A damaged current snapshot uses a valid backup with private content off. Unsupported versions or two invalid snapshots leave storage untouched. See `e2e/fixtures/` and `e2e/upgrade.pw.ts`.

- Vite generates relative asset paths for the root and the Pages project subdirectory. The worker resolves its shell against the registration scope and bypasses the HTTP cache during installation so the HTML and scripts belong to the same release. When one tab activates a replacement worker, other controlled tabs offer a manual reload. A first install leaves the current page alone. The separately generated standalone file embeds assets and notices and skips worker registration.
