# Years Between handoff

**27 December 2026 - M0 in progress**

## Fresh chat

Check `git status --short --branch` before editing. [GitHub main](https://github.com/ktr6789/Life-Sim) holds the published source. This Windows session started clean at 83629d9 with read-only Git metadata. Commits made through the GitHub app do not advance local HEAD or origin/main. Compare local files against current remote main before publishing, preserve any new edits and avoid forced updates. [AGENTS.md](AGENTS.md) routes tasks to the relevant project guides. [README.md](README.md) indexes the documents and run commands.

Play at [Years Between](https://ktr6789.github.io/Life-Sim/). [Actions](https://github.com/ktr6789/Life-Sim/actions/workflows/game.yml) checks pull requests and main, then publishes successful main builds. Run `npm test`, `npm run build` and `npm run test:ui` in order. Chrome tests use the Pages subpath. If the shell cannot tear down a test server, start Vite preview on 127.0.0.1 port 4173 with `--base /Life-Sim/` before the tests and close it afterwards.

- Use [DECISIONS.md](DECISIONS.md) for agreed direction and open questions, [GAME_DESIGN.md](GAME_DESIGN.md) for detailed design and [ROADMAP.md](ROADMAP.md) for milestone scope. These summarise the planning rounds. Planned systems are not necessarily playable.
- The owner prefers simple text-led second-person play, minimal art, small avatars, a bottom menu, stats off the main screen, modest memory use and no paywalls. Keep one life compelling. During planning, “rd” accepts the recommendations in the answered round, with any stated exceptions.
- Start at `src/life.ts#act` for commands and `src/life.ts#advance` for yearly settlement. School events are in `src/childhood.ts`, persistence in `src/save.ts`, screens in `src/main.tsx` and styling in `src/style.css`. See [current architecture](ARCHITECTURE.md#current-simulation-and-storage). Run the build before browser tests.
- To resume the original browser save, use `npm run preview -- --host 127.0.0.1 --port 4180 --strictPort` after building if the preview is not already running. Other ports have separate storage. Test new lives in an isolated browser context.
- For a fresh local preview, `npm run build` also generates `dist/Years-Between.html` via `scripts/offline.mjs`. Open the file directly in Chrome. It has separate storage. The earlier port 4182 link timed out in the user's browser even though a request from inside the server process succeeded. Verify links from the user's browser before sharing.

## Current prototype

D130 authorises development, D133 prioritises relationships. The prototype has four stable contacts. The full D34 and D40-D46 designs remain in progress. For the rules see [architecture](ARCHITECTURE.md#current-simulation-and-storage). Query `@relationship-priority` or `@github-pages` in Context Graph. Keep the generated cache ignored.

| Try this | Expected outcome | Where to look |
| --- | --- | --- |
| Start at birth, skip to 5, draw a map or race and catch up before 12 | At 13 a trusted friend recalls your first activity. Try the fair at 17 and 25, mentor at 48 and revisit the time capsule at 70. | [Lifetime test](e2e/lifetime.pw.ts) |
| At 8 ask the cautious parent to join the market trip | After the school decision at 9, discuss the route to earn independence. Unseen outings stay private. At 38 the closer parent requests a recording. Keep the promise at 40 and revisit it after their death. | [Family and friends](tests/people.test.ts) |
| Have a heart-to-heart before 34 | Keeping the notebook private unlocks rehearsal. Betrayal requires an apology and 60 trust for rehearsal. Respect the alternative invitation to receive a call at 36. | [People](src/people.ts) |
| Skip to 18 and work at the café. Help your friend prepare for an interview, then ask for promotion without training | After a failed review a trusted friend can return the favour. Practising helps without guaranteeing promotion. Compare seeds 42 and 46. | [Favour tests](tests/favours.test.ts) |
| At 19 chat with the new acquaintance and play trivia | A platonic invitation waits behind the spare-key decision at 20. Hosting your school friend can lead to shared housing at 23. Open People for recorded memories and reminders. | [Contact history](src/contactHistory.ts) |
| Ask the new acquaintance out | Seed 42 accepts, 43 wants friendship, 44 needs closeness first and can initiate later. Adult content defaults off. Plan a date on a later birthday for a return invitation. Three quiet years can trigger a check-in. A missed promise ends the relationship. Exes can be friends but reconciliation is not implemented. | [Romance tests](tests/romance.test.ts) and [offline paths](e2e/romance.pw.ts) |

From 28 to 69 skipping follows the ordinary birthday rules and stops at choices or retirement. A promise to reconnect disables skipping until resolved. V3 upgrades v1 and v2 snapshots. Older saves without the relevant memories do not invent missed events.

## Next task and checks

Next proposed step under D42 is a conversation with a friend about an unresolved disagreement. Keep it optional and test how a refusal affects later contact. Run the public action and offline browser tests before publishing. Portable save export and safe restore remain on the [M1 roadmap](ROADMAP.md).

Automated coverage includes 50 seeded lives, repeated birthdays versus skips, a Chrome offline life from birth to 84 with no partner, starting again, v1 and v2 upgrades, recovery and 320 px keyboard checks with 200% text. See [the lifetime test](e2e/lifetime.pw.ts) and [known issues](KNOWN_ISSUES.md). Physical device installation, screen readers, storage pressure and balance remain unverified.

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
