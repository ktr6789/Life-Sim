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

D130 authorises development. New lives begin at birth (D23), with skippable early milestones (D33) and an optional fixed recap to 18. School decisions at 5, 9, 12, 15 and 17 affect later opportunities. Try athletics, bakery shifts and the relay, then return to the fair at 25 and mentor at 48. The time capsule at 70 remembers that choice. The separate spare-room story runs at 20 and 23. Optional adult content defaults off and requires an eligible partner after meeting a peer at 19.

From 28 through 69, skipping quiet years repeats the ordinary birthday rules and stops at choices or retirement (D16). Adjacent savings entries share a range. Slot v3 upgrades both v1 and v2 snapshots automatically. Use an isolated browser to try childhood without replacing a life.

Open People at birth to meet both parents. At age 8 try a night market outing with the cautious parent. In a separate life, compare keeping and sharing your friend's secret before offering the spare room. See `src/people.ts`, `src/PeoplePanel.tsx`, [simulation cases](tests/people.test.ts) and [offline keyboard checks](e2e/people.pw.ts). Contact IDs, financial limits, parent lifespans and effect sizes are prototype choices. The four contacts do not cover the full D34 and D40–D46 designs.

At 38 the closer parent calls about a shoebox of photos (seed breaks ties). Offer to record the stories and skip to 40 for the reunion deadline. Finish the edit to hear that parent's voice in a later journal memory via People after their death. Labelling photos instead creates no obligation. The existing v3 choice and memories fields store the request and outcome. Earlier saves past the birthday do not get a retroactive request. In `src/life.ts#advance`, fixed choices take priority over `src/people.ts#familyRequest`. Keep their ages distinct until a queue is needed.

At 34, `writingRequest` in `src/people.ts` only fires if a heart-to-heart revealed the notebook before that birthday. Keep the secret for a private rehearsal and a later heart-to-heart callback. After betrayal, an apology and at least 60 trust restore that invitation. Otherwise the friend asks for support in the audience. Declining costs nothing. Trust drops each adult birthday, so keep visiting. These are prototype values. Existing v3 choices and memories suffice. No retroactive event.

At 36, a friend whose no-recording request you honoured at 34 calls to read a draft. Listening builds trust, unsolicited editing hurts it and declining is neutral. Neither attending nor listening replaces an apology. Saves made before attendance was recorded cannot trigger this call from old journal text. Heart-to-hearts recall a new writing outcome once, then cycle through three responses based on current trust. One replaceable `friend:topic:` marker in v3 memories keeps the sequence across reloads.

The parent you asked about the night market checks in on your next birthday. At 8, negotiate with the cautious parent. At 9, resolve the school stall first, then choose Decide again and talk through the route home. Trust reaches 75 from a starting 60, enough to go independently that year. Cooking builds closeness instead. Getting caught leads to a safety conversation, but an unseen trip stays private. Earlier saves without a pending market memory do not reconstruct past outings.

To try the friend invitation, mark out a race track at 5, open People, choose your school friend and catch up. Race together. At 13, with trust at least 45, the friend asks for a rematch. A treasure hunt or snack on the first primary-school catch-up changes the invitation. Declining is neutral. High-school catch-ups offer game testing or baton practice based on your club. Old saves without a recorded catch-up can still earn an invitation by catching up before 12.

## Next task and checks

The tracked `context.graph.json` links the confirmed deployment and relationship priorities to code. Query `@github-pages` or `@relationship-priority` in Context Graph. The generated `.context-graph/` cache stays ignored.

Try People > School friend at 18. The fair unlocks a relay, toasties or game development. Hosting at 20 adds breakfast. These outings require trust of 45 and share the yearly visit with the quick catch-up. The latter stays available at low trust and rotates through four stories by seed and age. Heart-to-hearts and apologies remain separate. See `tests/people.test.ts` and the offline reload after breakfast in `e2e/lifetime.pw.ts`.

At 19, open People and get to know the acquaintance from the housewarming, then team up for trivia or walk the coastal track. At 40 closeness they can invite you back once. The spare key takes priority at 20, so expect the invitation at 21 on this path. Joining costs 20 energy and uses the annual peer activity. Declining is neutral. Neither answer changes dating status. See `e2e/lifetime.pw.ts` for the offline trivia path.

Dating now varies by life. Try seeds 42 (immediate interest), 43 (friendship only) and 44 (prefers getting closer first) via `tests/romance.test.ts`. For 44, ask at 19, then chat and play trivia. The peer can ask you out after the spare-key choice. Declining leaves the platonic invitation available later. Existing partners remain partners. Ending a relationship costs no energy, requires confirmation and leaves an ex who can remain a friend. Reconciliation is not implemented.

After starting a relationship, use Plan a date on a later birthday. You can still use the quick date instead. Try pottery at 20 after the spare-key decision. At the next available birthday your partner brings back the mug. See `src/dates.ts` and `e2e/romance.pw.ts` for prices, preferences and offline resumes.

If you start dating at 19 and spend no further time together, the age-23 housing decision goes first. At 24 the partner asks to reconnect. Establish a recurring Sunday breakfast, promise to make time this year or discuss ending the relationship. A missed promise leads to separation. See the journal reminder and `tests/romance.test.ts` for the annual and skip paths.

Open People and choose a contact. Shared memories appears after a recorded experience. Try a school treasure hunt at 5 or the family recordings at 38. Reminders sit outside the collapsible list. The journal and contact panel share one partner deadline message. Only explicitly mapped memories appear.

Check layout and installation on a physical phone. Next proposed relationship task under D42 is to add an everyday favour between school friends with a later chance to return the help. Portable save export and safe restore remain on the [M1 roadmap](ROADMAP.md).

Automated coverage includes 50 seeded lives, repeated birthdays versus skips, a Chrome offline life from birth to 84 with no partner, starting again, v1 and v2 upgrades, recovery and 320 px keyboard checks with 200% text. See [the lifetime test](e2e/lifetime.pw.ts) and [known issues](KNOWN_ISSUES.md). Physical device installation, screen readers, storage pressure and balance remain unverified.

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
