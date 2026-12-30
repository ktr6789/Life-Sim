# Simulation, activities and birthdays

| Context Graph topic | Entry points | Responsibility |
| --- | --- | --- |
| @activities | [ActivityProgress.tsx](../../src/ActivityProgress.tsx), [travel.ts](../../src/travel.ts), [groupDinner.ts](../../src/relationships/groupDinner.ts) | Dinner checks affordability on opening and confirmation. Its yearly marker leaves visits, dates and partner time unchanged. The second meal records the tradition independently of later choices. At retirement that tradition unlocks one hosted meal. The guest memory closes the invitation and supplies the recap. [holidays.ts](../../src/holidays.ts) checks the annual booking, companions, vehicle condition and funds at confirmation. Scouting and child activities reuse relocation and career memories. Retirement travel rechecks the fare and energy when a choice is confirmed. The route memory supplies the postcard for Activities, People and Life story. The panel reads training progress and game payouts from the simulation. The panel remains informative when actions have been spent. |
| @investing | [bank.ts](../../src/bank.ts) | Housing previews include available deposits. bankYear draws shortfalls, credits interest and settles debt before automatic saving and investing. On the final birthday it moves the net account balance into estate cash. |
| @activities | [personality.ts](../../src/personality.ts) | The seed, childhood memories and optional hobby counts shape preferences. Introductions read sharedInterest. reflectYear checks the chosen priority against annual actions after housing approval and before reset. |
| @activities | [social.ts](../../src/social.ts) | Private and public posts share an annual limit. Only public posts count toward recognition and the channel summary. socialYear uses the prepaid clip count and the channel topic. |
| @activities | [music.ts](../../src/music.ts) | Tracks the demo, live bookings and duo breaks. Each recording keeps its own rights and advance balance. musicYear settles five birthdays of royalties per recording. |
| @activities | [books.ts](../../src/books.ts) | An optional draft and catalogue hold one edition per genre. Only public entries from prior years inspire memoirs. Editions determine screen rights, recognition and payments. validBooks checks royalty totals against contracts. bookYear settles due royalties once. |
| @activities | [film.ts](../../src/film.ts) | Optional studio data keeps one draft, release totals, the last public title and one outstanding payment. filmYear settles that payment once. The annual release limit prevents overlapping royalties. |
| @school-results | [familyBudget.ts](../../src/familyBudget.ts) | Family extras use annual spending flags and dated deposit memories. The 18th birthday releases savings before the school offer. A missing tier defaults to $100 per year. |
| @school-results | [schoolResults.ts](../../src/schoolResults.ts) | The optional v3 report accrues subject, campus and study marks before birthday actions reset. [secondary.ts](../../src/secondary.ts) uses campus and class memories to track admissions, a project partner, competition, a reunion and a hiring reference. School offers show awards and confirm them only on the matching career choice. qualificationAge drives both the Work forecast and actual graduation. Starting at 18 skips the report. |
| @health | [wellbeing.ts](../../src/wellbeing.ts) | wellbeingYear checks losses, working hours, arrears and activities before the yearly reset. Waiting appointments resolve once. Persistent distress affects mood separately from immediate grief and burnout. |
| @health | [hearing.ts](../../src/hearing.ts) | Optional hearing state under wellness holds the assessment date, personal support and employer track. hearingYear handles energy separately from wrist symptoms. hearingPending pauses skips when a new choice is available. |
| @health | [health.ts](../../src/health.ts) | Optional wellness state stores one routine and the care stage. healthCost feeds housing previews and actual spending. healthYear applies changes after the completed budget year. needsCare pauses quiet-year skips at symptom onset and after assessment. |
| @justice | [justice.ts](../../src/justice.ts) | Optional v3 incident state separates confirmation, reporting, hearing and custody. caseDue pauses skips and checks again before charging another year when a birthday decision took priority. Custody and redundancy use the same job loss and job search rules. A workshop reference applies until the first rehire after release. A pending mediation reply pauses skips and resolves in the journal without replacing birthday decisions. |
| @public-life | [parliament.ts](../../src/parliament.ts) | Completed council service and enacted reforms are country-specific memories. The last campaign tracks a three-year election cycle, seat and vote. A pending vote stops skips. University fees and annual pension supplements consult enacted in the current country. |
| @public-life | [publicLife.ts](../../src/publicLife.ts) | Optional v3 civic data stores the last result, pledge, grant and resignation. A pending campaign carries its stage on the choice. Seed, age, region, recognition and campaign choices determine the vote. councilYear applies local benefits. Leaving ends a term. |
| @football | [football.ts](../../src/football.ts) | Optional v3 football data stores the current six fixtures and career totals. One fixture function uses seed, age and match index for selection, goals, scores and injury. Finish season repeats the balanced action. Practice and fees apply once. Each new season records four standings rows. A separate draw resolves the other fixture so tactics cannot reroll it. Older contracts without a table can qualify through goals. |
| @running | [running.ts](../../src/running.ts) | Tracks training and one community 5K in existing memories. The confirmed event consumes the annual run. The finish time is stored so later fitness changes cannot alter the retrospective. |

## Pets

[pets.ts](../../src/pets.ts) validates an optional pets array on v3 saves. The adoption age identifies a companion. Records cannot overlap. The final record supplies current care expenses until rehoming or loss. The story uses all records. Older lives without pets need no migration.

## Personal ambitions

[ambitions.ts](../../src/ambitions.ts) checks existing game, dinner, race, assignment and retirement memories for eligibility. Only the chosen goal, completed event and public follow-up need their own v3 memories. ActivityProgress reads the same requirements that gate launch.

## Later life

[laterLife.ts](../../src/laterLife.ts) keeps the current support plan and will in v3 memories. The plan affects livingExpenses and the next birthday’s energy. estateStory uses the final balance without changing it and feeds both story formats.

## Commands and birthdays

- `src/life.ts` exposes `start`, `act` and `actions`. A new life starts at birth. Only the age-18 shortcut uses the fixed recap. `advance` handles one birthday, including when a skip repeats it. A skip commits once and stops for a decision or retirement. Adults settle 12 months at the previous rate before birthdays. The prototype uses whole Australian dollars and yearly steps.

- `src/childhood.ts` records age-specific home games and playgroup visits in memories. At five, visits affect closeness and familiar games can earn trust. It supplies milestones and choices through 17, sets the school stage and credits bakery wages on birthdays 16 and 17. `act` applies decisions and records selected IDs in `memories`. Later offers check those IDs, never the wording in the journal. Both ways of progressing an adult game project use `workOnGame`. Its first recorded release adds `friend:release`. The last birthday check, `playerFeedback`, waits until no earlier decision is pending and stops once any reply has been recorded.

- Quiet savings entries carry `fromAge`, ending `age` and cumulative `saved`. Only adjacent summaries merge. An intervening story or action starts a new range. Cash changes in the yearly settlement, never when rendering the range.
