# Life Sim known issues

## Prototype limitations

There is one active save with a previous snapshot and upgrades from v1 and v2 to v3. Clearing site data loses both snapshots, all checkpoints, branches and archived stories. Portable backups include only the active life. Portable backups support v3 game exports up to 5 MB. The checksum detects accidental changes, but anyone can edit and regenerate a file. Restore only trusted backups. Phone file pickers still need physical testing. Filtering hides private text in the interface. It does not encrypt or erase the underlying journal. The age-18 shortcut uses the same fixed recap as v1. Other starts share the same school setting and several quiet stretches in adulthood. Verify actual phone installation, storage pressure, screen reader use and long-session pacing before release.

New lives can have one or two parents. Existing saves default to both. Their names, strictness and years of death are seeded. Existing late-life saves gain family records without rewriting the old journal. The starting cast includes a school friend and one potential partner. Players can raise two children with the same co-parent. Solo adoption supports one child. Wider social circles, independent schedules and fully two-way feelings are still planned. A quiet-year skip records bereavements in the journal without a separate pause.

## Reproduced and fixed

| ID | Reproduction and expected result | Resolution |
| --- | --- | --- |
| YB-01 | In the original prototype, use seed 42, trade, host, stay, then work on your game at 25 and 26. Choose build at 30. The third step added progress but failed to release the game. | Both routes now settle the release on step three. The [simulation regression](tests/life.test.ts) declines the new fair offer at 25 before following those steps. |
| YB-02 | In the school prototype at 320 × 640 with 200% text, start a life with 30 W characters in the name. The journal shrank to 60 px, making decisions hard to read. | The header truncates the name, Profile shows it in full and navigation reflows. The [phone regression](e2e/school.pw.ts) checks usable journal space and reachable controls. |
| YB-03 | Serving the initial build below `/Life-Sim/` left the journal blank. Absolute asset URLs and worker registration pointed to the domain root. | Relative assets and a scoped worker now pass the [offline check](e2e/offline.pw.ts) under the project path. |
| YB-04 | Opening the night market decision by keyboard removed the focused contact action while leaving the dialog open. | A new panel in an open dialog moves focus to Close. The [family flow](e2e/people.pw.ts) covers this and restoring focus to a selected contact. |
| YB-05 | Updating within the HTTP cache lifetime could install old HTML alongside the new script. | Install requests bypass the HTTP cache. The [two-release test](e2e/offline.pw.ts) verifies the version after applying the update and reloading offline. |
| YB-06 | A malformed archive record with missing text crashed Finished lives and hid healthy stories. | [Archive checks](e2e/offline.pw.ts) cover invalid text, an unsupported version and a malformed name alongside a valid summary. The unreadable records remain untouched. |
| YB-07 | Apply a release in one of two open tabs. The second tab still ran old code but lost its update button. | A replacement worker keeps the button available for a manual reload. The [two-tab test](e2e/offline.pw.ts) checks the version and pending decision offline. |

## Risks to test during development

- Change NSFW to off during an adult storyline. Reload, open the inbox, inspect earlier entries and finish the life. Show neutral alternatives, preserve decisions and never strand a pending choice.
- Check age and eligibility at event selection and resolution, including rewinds, custom starts and memories. Adult-only content must stay unavailable if anyone involved was under 18 at the event.
- Check a celebrity rumour across the press, a confidant and an uninvolved NPC. Public speculation must not give everyone knowledge of a private fact.

These are predictions from the draft design. Use them to plan tests and record actual failures separately.

| Risk | Check | Expected result |
| --- | --- | --- |
| Long play requires repetitive inputs | Play the same start quickly, normally and in depth. Record active time and decisions that changed later options | A rushed run can finish within 15 minutes. A typical run lasts 30-60 minutes. An involved run can sustain 2+ hours through meaningful choices |
| Sport slows ordinary lives | Compare an 80-year spectator life with a player and manager career on a phone. Measure peak memory, save size and season skip time | Background leagues stay affordable. Set measured limits before adding more leagues |
| Sporting history changes with detail | Compare season skip with match-by-match advancement using identical decisions and seed. Buy a previously distant club, save and reload | Tables, awards, known results and transfers agree. Previously untracked metrics stay unavailable |
| Unused occupations slow ordinary lives | Replay a fixed life with extra ineligible jobs and events. Compare load time, turn time, peak memory and save size separately | Unused jobs do not add per-job updates or duplicate definitions in saves. Profile loading costs separately |
| Every absence creates the same relationship penalty | Replay a posting with different prior agreements, partner preferences and family events, holding luck fixed | Both a stable relationship and a strained one are possible, with reasons tied to the circumstances |
| NPC history overwhelms a phone | Track peak memory, save size and turn duration over a long life with many acquaintances on a target phone | Long-lost contacts keep consistent histories and play stays responsive. Set budgets after profiling. |
| A reload duplicates progress | Double-tap advance and refresh during a mid-year decision | The same choice resumes and income accrues once for elapsed time |
| Skipping changes outcomes | Compare a year with twelve monthly steps under the same seed, dates, choices and routines | Both stop at the same decisions and produce matching progress and costs |
| Co-owned property passes to the wrong person | Leave a half-owned home and a named keepsake to a friend, then end without playing an heir | The co-owner retains their share. The estate accounts for debt and records the keepsake once |
| Money is counted twice | Transfer savings, buy an asset partly on credit, repay principal and sell after an increase in value | Transfers and principal payments alone leave net worth unchanged. Interest costs and appreciation each count once |
| A skip bypasses a shortfall | Skip a year with rent becoming unaffordable midyear, then reload at the pause | The player can respond before a major consequence and the month settles once |
| A follow-up refers to someone unavailable | Remove a friend's ability to host before the spare-key callback | The offer cancels or uses a valid fallback |
| Reopening a screen changes an outcome | Replay identical commands with and without a reload, holding seed and versions fixed | Final state and journal match |
| An update strands a save | Interrupt a migration or simulate full storage | The previous valid save remains recoverable |
| Difficulty switching awards an unearned badge | Lower difficulty during a challenge requiring continuous Challenging, restore it before completion and reload | Only achievements whose requirements were met unlock. Other earned badges remain |
| History cleanup damages a branch | Create two branches and a named checkpoint, exhaust storage during autosave and retry after cleanup | Named progress and both branches remain loadable. Failed writes never display success |
| A long life feels repetitive | Compare different priorities from the same start and ask players about memorable choices | Players can explain different consequences and name someone they remember |
| Another life changes a replay | Save before a reunion, encounter more story variants in another life, then replay the first save with identical choices | The original journal, participants and outcomes match. A fresh life may favour different wording |
| An ending assumes a family | Finish without a partner or children | The recap reflects actual choices and offers a fresh start without an heir prompt |
| Choices become inaccessible on a phone | Try a 320 px viewport, 200% text zoom, keyboard navigation and a screen reader | All options and costs remain readable and reachable |

## Recording a defect

Add an ID, status, affected version, reproduction steps, expected and observed results, and any workaround. Include the seed and command sequence for simulation bugs. When fixed, link the regression check and record what was verified.
