# Years Between handoff

**26 December 2026 - M0 in progress**

## Fresh chat

Open this same working directory. Check `git status --short` before editing. The prototype and planning changes were local and uncommitted at handoff. A fresh clone may lack them. Preserve existing edits. [AGENTS.md](AGENTS.md) routes tasks to the relevant project guides. [README.md](README.md) indexes the documents and run commands.

- Use [DECISIONS.md](DECISIONS.md) for agreed direction and open questions, [GAME_DESIGN.md](GAME_DESIGN.md) for detailed design and [ROADMAP.md](ROADMAP.md) for milestone scope. These summarise the planning rounds. Planned systems are not necessarily playable.
- The owner prefers simple text-led second-person play, minimal art, small avatars, a bottom menu, stats off the main screen, modest memory use and no paywalls. Keep one life compelling. During planning, “rd” accepts the recommendations in the answered round, with any stated exceptions.
- Start at `src/life.ts#act` for commands and `src/life.ts#advance` for yearly settlement. School events are in `src/childhood.ts`, persistence in `src/save.ts`, screens in `src/main.tsx` and styling in `src/style.css`. See [current architecture](ARCHITECTURE.md#current-simulation-and-storage). Run the build before browser tests.
- To resume the original browser save, use `npm run preview -- --host 127.0.0.1 --port 4180 --strictPort` after building if the preview is not already running. Other ports have separate storage. Test new lives in an isolated browser context.
- For a fresh local preview, `npm run build` also generates `dist/Years-Between.html` via `scripts/offline.mjs`. Open the file directly in Chrome. It has separate storage. The earlier port 4182 link timed out in the user's browser even though a request from inside the server process succeeded. Verify links from the user's browser before sharing.

## Current prototype

D130 authorises development. New lives begin at birth (D23), with skippable early milestones (D33) and an optional fixed recap to 18. School decisions at 5, 9, 12, 15 and 17 affect later opportunities. Try athletics, bakery shifts and the relay, then return to the fair at 25 and mentor at 48. The time capsule at 70 remembers that choice. The separate spare-room story runs at 20 and 23. Optional adult content defaults off and requires an eligible partner after meeting a peer at 19.

From 28 through 69, skipping quiet years repeats the ordinary birthday rules and stops at choices or retirement (D16). Adjacent savings entries share a range. Slot v2 upgrades the current and previous v1 snapshots automatically. The original preview port can hold an existing life. Use an isolated browser to try childhood without replacing it.

## Next task and checks

Review the provisional layout and offline installation on a physical phone. The next proposed coding task is portable save export and safe restore for [M1](ROADMAP.md). Decide how a player can preview and cancel a restore without losing their current life. Start with `src/save.ts#resume` and `src/save.ts#commit`. With Context Graph installed, run `node "$env:USERPROFILE\.agents\skills\context-graph\scripts\graph.cjs" . context "src/save.ts#resume" --depth 1 --limit 10 --budget 2000` in PowerShell. Keep the generated cache local.

Automated coverage includes 50 seeded lives, repeated birthdays versus skips, a Chrome offline life from birth to 84 with no partner, starting again, v1 migration and recovery, and 320 px keyboard checks with 200% text. See [the lifetime test](e2e/lifetime.pw.ts) and [known issues](KNOWN_ISSUES.md). Physical device installation, screen readers, storage pressure and balance remain unverified.

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
