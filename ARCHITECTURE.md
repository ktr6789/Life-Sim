# Life Sim architecture

**Prototype implemented.** React and Vite render a TypeScript simulation. The UI sends actions to src/life.ts and displays the new state after src/save.ts commits a revision in IndexedDB via Dexie. One slot retains a previous snapshot. A stale tab must reload. Seeded outcomes depend on game state, independent of the clock. The production build caches the app shell with a service worker. Other boundaries below remain proposals.

## Current simulation and storage

Use the topic for the rule you are changing. The simulation imports each module directly. Relationship modules use type-only imports of `Life` and never call the UI or storage.

| Context Graph topic | Entry points | Responsibility |
| --- | --- | --- |
| @relationship-modules | [people.ts](src/people.ts), [shared.ts](src/relationships/shared.ts) | Route actions, filter used options, initialise contacts and cap stats |
| @parents | [parents.ts](src/relationships/parents.ts) | Permissions, school and career advice, reunion promises, a paper boat rematch at 45 and bereavement. One recipe tin belongs to the family. The selected parent gains a memory and a surviving parent can share a follow-up lunch. |
| @friendship | [friendship.ts](src/relationships/friendship.ts) | School friend, visits, writing and favours. The rental search unlocks a book outing using the regular visit limit. Only the hosting path sets helped. The age-43 book launch uses the library reply and subsequent advice history. The most recent writing memory selects a follow-up conversation, so an apology after the launch still matters. |
| @peer | [peer.ts](src/relationships/peer.ts) | Housewarming acquaintance, activities and invitations |
| @romance | [romance.ts](src/relationships/romance.ts), [dates.ts](src/dates.ts) | Dating interest, dates, check-ins and breakups |
| @backups | [Backups.tsx](src/Backups.tsx), [save.ts](src/save.ts) | Download only the current v3 life. Check the SHA-256 checksum and validate the snapshot before preview. Explicit confirmation uses the same revision-checked commit as gameplay. |
| @housing | [life.ts](src/life.ts), [main.tsx](src/main.tsx) | rentOutstanding reads the age-20 loan and settlement memories independently of the host flag. Both replies at 23 lead to movingOut in the same year. housingOutlook shares canShare with the housing choices and supplies guidance in Assets and People. housingOptions supplies that decision and later comparisons. Only the optional choice includes cancelMove. Confirming that choice spends the annual move and 20 energy. Assets and annual cash updates use monthlyBalance. |
| @careers | [life.ts](src/life.ts), [main.tsx](src/main.tsx), [weekendWork.ts](src/weekendWork.ts), [assignments.ts](src/assignments.ts), [training.ts](src/training.ts), [retirementWork.ts](src/retirementWork.ts) | Each promoted role has one assignment keyed by track and rank. Its outcome supplies both the journal and Life story. A post-retirement contract or mentoring memory preserves rank and pension. The annual advance handles the mentor reply once. Study, courses and teaching share the same capped calculation for previews and rewards. Work reads nextRole from the same career table, skill target and yearly bonus range used by the simulation. The age-15 memory selects a weekend offer. A single completion memory supplies the journal and Life story. |
| @journal | [JournalSearch.tsx](src/JournalSearch.tsx), [main.tsx](src/main.tsx) | Search uses the displayed journal lines and numeric age ranges. Closing the dialog moves focus to the selected heading or paragraph. |
| @activities | [ActivityProgress.tsx](src/ActivityProgress.tsx), [travel.ts](src/travel.ts), [groupDinner.ts](src/relationships/groupDinner.ts) | Dinner checks affordability on opening and confirmation. Its yearly marker leaves visits, dates and partner time unchanged. The second meal records the tradition independently of later choices. At retirement that tradition unlocks one hosted meal. The guest memory closes the invitation and supplies the recap. Travel rechecks the fare and energy when a choice is confirmed. The route memory supplies the postcard for Activities, People and Life story. The panel reads training progress and game payouts from the simulation. The panel remains informative when actions have been spent. |
| @running | [running.ts](src/running.ts) | Tracks training and one community 5K in existing memories. The confirmed event consumes the annual run. The finish time is stored so later fitness changes cannot alter the retrospective. |
| @life-story | [LifeStory.tsx](src/LifeStory.tsx), [life.ts](src/life.ts) | The retrospective reads career ranks and the same public memories as People. The journal and retrospective share magazineOutcome from [schoolMagazine.ts](src/schoolMagazine.ts). The [story formatter](src/story.ts) supplies the same public text for downloads and the [finished lives archive](src/FinishedLives.tsx). Dexie schema 2 adds a stories table with generated IDs. finishedStories checks the version, ID and text fields on read and counts incompatible records without modifying them. Starting a new life with archiving checked inserts a versioned summary and rotates the active slot in one revision-checked transaction. Neither the playable v3 format nor exported backups include archived stories. |
| @people-panel | [PeoplePanel.tsx](src/PeoplePanel.tsx), [contactHistory.ts](src/contactHistory.ts) | Contact views, memories and reminders. The list reads socialOptions for the recipe tin and first housing outing hints, so blocked actions stay hidden. |

### Commands and birthdays

- `src/life.ts` exposes `start`, `act` and `actions`. A new life starts at birth. Only the age-18 shortcut uses the fixed recap. `advance` handles one birthday, including when a skip repeats it. A skip commits once and stops for a decision or retirement. Adults settle 12 months at the previous rate before birthdays. The prototype uses whole Australian dollars and yearly steps.

- `src/childhood.ts` supplies milestones and choices through 17, sets the school stage and credits bakery wages on birthdays 16 and 17. `act` applies decisions and records selected IDs in `memories`. Later offers check those IDs, never the wording in the journal. Both ways of progressing an adult game project use `workOnGame`. Its first recorded release adds `friend:release`. The last birthday check, `playerFeedback`, waits until no earlier decision is pending and stops once any reply has been recorded.

- Quiet savings entries carry `fromAge`, ending `age` and cumulative `saved`. Only adjacent summaries merge. An intervening story or action starts a new range. Cash changes in the yearly settlement, never when rendering the range.

`src/people.ts` routes per-contact actions. `act` validates choices and applies energy and yearly limits. Commands, contact IDs and save payloads retain their original keys. Check `advance` for event priority before adding a birthday request.

### Parents and school friends

The night market uses one pending `market:<parent>:<outcome>` entry in v3 memories because the household allows one outing request per year. On the next birthday, `advance` gives school and career decisions priority. If one is pending, `act` offers the parent conversation after that decision, including at 18. Otherwise the birthday offers it immediately. `marketCheckIn` consumes the entry when it creates the choice. The choice itself then survives reloads. The route, cooking and meeting spot replies each store their action ID once. Adult lunches use a separate :lunch suffix to mark each story as told without removing the shared memory. After a loss, one marker per parent (for example mum:remember:boats) tracks the last story recalled.

- During school, `visit` spends energy once and opens an activity choice. The first catch-up before age 12 stores one `playground:<activity>` memory. At 13, `schoolYear` uses it to offer lunch when trust is at least 45. Lunch resolves like other school decisions before an outstanding market check-in.

- currentHousing in relationships/shared.ts identifies flatmates for People, housing offers and bills. A single optional chores conversation stores its reply in memories. kitchenMemory reads that history only while sharing a flat, giving an apology priority over the original disagreement. Adult visits resolve immediately. The `outings` list in `src/relationships/friendship.ts` defines extra options from the fair, spare key and rental loan settlement. `socialOptions` checks the existing `used` list for any outing or quick visit to enforce a single annual visit across both the panel and simulation. Quick visits give 12 trust and 8 closeness. Outings give 6 trust, 12 closeness and 5 points in the relevant stat. These values are provisional.

The interview favour links People and Work. A trusted adult school friend can receive interview help once. A later failed promotion review before age 64 can queue `review:pending`. A promotion clears it. On a free birthday before retirement, `reviewOffer` checks trust again. Accepting costs 20 energy and adds 10 skill. Either answer closes the offer. The normal promotion rule still decides the next review.

### Adult friendship and romance

The housewarming peer has one annual activity separate from conversation, dating and school friend visits. In v3, the first `peer:trivia` or `peer:coast` memory selects a return invitation. `closeToPeer` supplies the same threshold for friendship and invitations. On adult birthdays, `activityInvitation` runs after fixed events, family and writing requests. Either reply records `peer:invited` to prevent repeats. Joining records the activity in `used` because choice replies bypass the usual action cost. Only joining adds a win or calf sighting. This unlocks a group activity from age 24 for close friends who are not dating each other. The group activity uses the regular outing for that year. Chat and the next matching outing each have a separate follow-up. Both first outings are recorded in order and repeatOuting keeps one story position per activity.

The adult peer uses a provisional seeded dating preference. In `src/relationships/romance.ts`, `datingInterest` is only applied to a new relationship. The existing v3 `dating` flag stays authoritative for couples. The memories `peer:wait`, `peer:friendsOnly` and `peer:end` distinguish waiting for the peer to initiate, a firm refusal and an ex. A later dinner invitation precedes the platonic invitation without consuming it. Breakup confirmation uses the saved choice and bypasses energy and yearly action costs.

`partnerYear` checks the outgoing year's activities before `used` is cleared. Talking, a peer outing or a date resets distance. Three quiet years make a check-in due. Fixed events, family and writing requests have priority. A standing breakfast prevents passive drift. A one-year promise disables skipping until the birthday settles it. Both kinds of breakup use `endRelationship`. No new save fields are required.

`src/dates.ts` owns planned date content, affordability, preferences and one return invitation. Opening or cancelling the planner costs nothing. Confirming spends the existing `date` action. The first plan ID and `date:answered` live in v3 memories. On a free birthday the return invitation follows family and writing stories and precedes peer activities. An ex never issues a date invitation. A new couple records peer:since:AGE in memories. Anniversary dinners use the annual date and record anniversary:YEARS without consuming the first planned outing invitation. Both memories survive a breakup. The quiet-year loop checks anniversary after each birthday. The journal offers the planner only while peer:plan is available. Skipping again always advances at least one year.

### Display, saves and offline support

`src/contactHistory.ts` builds contact-specific memories and current reminders from existing simulation facts. Only explicitly mapped, non-private memories are displayed. These are highlights, not a second stored journal. The journal and People panel use the same partner deadline reminder.

- The IndexedDB schema stays at 1. Slot payload v3 adds `people`. `src/save.ts` upgrades both v1 and v2 snapshots, keeping names, friend trust, peer closeness and pending choices. It seeds missing family history and adds the original fair memory only for v1. A damaged current snapshot uses a valid backup with private content off. Unsupported versions or two invalid snapshots leave storage untouched. See `e2e/fixtures/` and `e2e/upgrade.pw.ts`.

- Vite generates relative asset paths for the root and the Pages project subdirectory. The worker resolves its shell against the registration scope and bypasses the HTTP cache during installation so the HTML and scripts belong to the same release. When one tab activates a replacement worker, other controlled tabs offer a manual reload. A first install leaves the current page alone. The separately generated standalone file embeds assets and notices and skips worker registration.

## Proposed boundaries

| Area | Responsibility | Candidate technology |
| --- | --- | --- |
| Simulation | Validate commands, advance time, resolve people, stories and money | Standalone TypeScript |
| Content | Define story conditions, choices, effects, regions and balance values | Versioned, validated JSON |
| Application | Load state, dispatch commands, commit changes and recover saves | TypeScript, IndexedDB through Dexie |
| Interface | Render committed state, explain choices and collect input | React, TypeScript, Vite |
| Installation | Cache the app and content for offline use | Web app manifest and service worker |
| Verification | Check rules, replay lives and exercise phone-sized browser journeys | Vitest, property tests and Playwright |

## What happens when the player advances

1. Validate the command ID, save ID and expected revision. Reject duplicates and stale submissions before charging time or money.
2. Advance through due changes in chronological order up to the requested date or stopping condition. Apply each cost and gain once. Update people in a stable order, process deaths and recheck who can participate in each event.
3. Resolve obligations before optional stories. On interruption, save the current date, remaining target, phase, position and options so a reload resumes at that choice.
4. Commit the revision, journal entries, consequences and random generator state together. Show success after the write succeeds. Preserve the previous playable snapshot on failure.

## Proposed career model

Describe ordinary jobs with entry requirements, rank changes, schedules, pay, skill weights and relevant event types. Use shared rules for progression, absence, stress and household reactions. Store each worker's current role and notable history. Keep unused job definitions out of individual saves.

On a change such as a posting or flood, consider affected people and relevant events. Avoid advancing every possible occupation or department on every turn. Represent distant institutions through summaries. Test a new career with existing rules before adding specialised logic.

## Proposed sports simulation

Keep the player's team and active competition detailed. Resolve less relevant competitions through compact results or regional summaries. Use the same result for the scoreboard, table, records and career history. Separate viewing choices from simulation inputs. Watching a replay must never reroll a fixture.

When a player joins or buys a distant club, expand around known results, transfers, finances and named people. Leave untracked historical metrics unavailable. Retain season totals and meaningful events without saving every touch. Profile the approach before choosing league counts or retention limits.

## Proposed money handling

Use one transaction record for each immediate purchase and one settlement per due month. Advance through due months even on a year skip. Preserve the settlement position across interruptions. Track currency and ownership. Use exact integer amounts large enough for uncapped fortunes and specify rounding for conversion and interest. Keep display conversion separate from actual exchange.

Treat transfers between owned accounts as internal movements. Split principal from interest. Derive balances and lifetime summaries from the same transactions so a sale never counts prior appreciation twice.

## Proposed story selection

Find relevant connections when facts change or a gathering occurs. Check current eligibility and pending obligations before surfacing a choice. Keep objective records separate from each person's knowledge and interpretation.

At creation, capture a compact snapshot of previously seen story variants as part of the life’s starting data. Use it to favour fresh presentations of equivalent situations. Keep eligibility, consequences and outcome randomness independent of this preference. Save selected variant IDs with journal entries. Replays and rewinds use the original snapshot even after other lives change local history.

## Proposed save and difficulty handling

Keep current progress, recovery copies and optional rewind history separate. Start with a transactional current revision and a previous valid revision. Rotate only automatic copies. Limit automatic history by measured bytes, preserve named checkpoints and account for any branch references before reclaiming space. Profile a long life before deciding whether to share unchanged history between branches.

If a write fails, retain the committed revision, warn that new progress is unsaved and offer recovery, export and retry. Validate versioned life and profile imports before applying them. A local recovery copy cannot restore cleared site data. Offer portable backups independently of later cloud sync.

Store mode, difficulty changes and eligibility flags with each branch. Evaluate achievement conditions against the relevant history, including custom overrides. Keep recovery from a failed write distinct from a requested rewind. Offline permanent consequences is a gameplay rule, not a guarantee against external backup restoration.

## Data and replay

- Represent career eligibility through shared facts such as qualifications, skills and relevant history. A former athlete applying to law school uses the same admission rules as any other applicant.
- Keep compact records of known people, significant relationships and lasting changes. Update major milestones as time advances. Keep regional trends in aggregate and measure memory before increasing the simulated population.

- Use stable IDs to connect people, relationships, households, commitments, accounts, stories and journal entries. Store money in integer minor units.
- Keep separate seeded random streams for world generation, people, stories and outcomes. Rendering and reopening a screen consume no gameplay randomness.
- For matching simulation and content versions, replaying the same starting data, seed and commands should reproduce the same state and journal.
- Version saves and content. Validate imports in a new slot. Preserve the original if migration fails. Check interrupted updates and storage failures before relying on offline play.

See [setup and test commands](README.md), [verification risks](KNOWN_ISSUES.md) and [proposed milestone checks](ROADMAP.md).
