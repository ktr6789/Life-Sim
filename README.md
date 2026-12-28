# Years Between

**[Play Years Between](https://ktr6789.github.io/Life-Sim/)** on a phone or desktop. Your journal stays in that browser on that device. The web game and the standalone file have separate saves.

New lives start at birth in Sydney. Tap **Age +1** for each birthday, **Start school at 5** to jump to the first playground decision, or **Skip to 18** at birth to use the original school recap. Choose a club at 12 and see what it leads to at the Year 12 fair. At 23, compare the amount left each month under each housing offer. Assets shows monthly and yearly savings before optional purchases. From 24, open **Assets → Compare homes** when another home is available and you have 20 energy. Keep your current home for free or spend 20 energy to move once a year. You can return to family while either parent is alive or share with a trusted school friend you hosted. The school menu changes to Work at 18. Check your next role, monthly pay and training needs there. Apprentices and engineering students qualify at 22. You can ask for one promotion review per year until retirement.

After earning a promotion, open **Work → Lead an assignment**. Spend 20 energy to earn $600 or teach a colleague for up to 10 skill points. You can decide later for free. Each assignment stays available until you complete it, move up again or retire. Check Life story to see how it went.

Open the character profile for stats. From age 28, **Skip quiet years** advances to a decision, a relationship anniversary or retirement, applying the same income, bills and relationship changes as individual birthdays. After 70, use Age +1. Settings contains the optional adult content switch and **New life**, which replaces the current journal.

To move a playable life, choose **Settings → Backups → Download backup**. Keep the JSON file private. It includes hidden journal entries in plain text. On the other device, back up any life you want to keep, then use **Choose backup file** in Backups. Check the name, age, pending decision and content setting before selecting **Replace and restore**. Close the panel to cancel. Use only trusted, unedited files.

Look in **People** for a first outing linked to how you helped your school friend at 20. The hint appears when you can take the outing and clears once you do.

After losing a parent, open **People**, choose that parent and select **Open the family recipe tin**. It costs 20 energy once per life. Visit the surviving parent for lunch to share what you baked. If you skipped past both losses, choose either parent to open the tin on your own.

From age 19, try **Activities → Plan a group dinner** once a year. Host for 40 energy or pay $180 and spend 20 energy to eat out. Your school friend and the person you met at the housewarming start a tradition at the second meal. Try a third dinner to see what they bring. Group dinners leave one-on-one plans and partner promises separate. From 65, once you have a tradition, choose **Let them host** for a free retirement dinner. It costs 20 energy and counts as your dinner for the year. Your friends keep the invitation open if you decide to host yourself.

From age 70, resolve the time capsule and open **Activities → Plan a trip**. Your friend has two free ferry passes for Manly. The overnight train to Melbourne costs $800 for two. Both trips cost 20 energy. Travel once or choose **Decide later** for free.

From 65, open **Work → Return to work**. Take a one-time $1,200 contract or mentor a newcomer for a mood boost. Both cost 20 energy and leave retirement income unchanged. You can decide later for free. Mentoring adds a message on your next birthday if you live to see it.

From 18 until retirement, open **Work** to revisit the bakery or primary school you helped at 15. Earn $500 or teach someone for up to 10 skill points. School study, courses and teaching show how many points you can gain before the 100-point limit. Either choice costs 20 energy once. You can decide later. Starting directly at 18 skips this invitation.

Open **Activities** to check your fitness, training and race result. From 18, choose **Activities → Join the community 5K** after school relay training or two years of running. Run for a time, finish with a trusted friend or volunteer. Each choice uses the annual run and 20 energy. The result appears in Life story.

Try **Activities → Work on your game** across three years. The progress bar tracks completed steps. When you can release, the preview shows your share at your current skill and friendship trust. A release pays you immediately. On the next free birthday after your first recorded release, a player asks for a visual signal at a railway crossing. Your reply appears in Shared memories.

Under **People → Partner → Plan a date**, celebrate one year together or a multiple of five years. Use **Plan anniversary** in the journal or skip again to pass. Dinner at home costs no cash and uses the annual date and 20 energy. Relationships that started in older versions have no recorded anniversary.

Tap the book beside **Years Between** to search the journal. Enter an age to find its year or the period covering it, or enter a phrase to find the first matching line in each period. Results show the newest years first. Choose **Latest entry** to return to the present. Hidden text stays out of search.

After your life ends, **Life story** replaces Work. Revisit your career, home and memories with each person before replacing the save. Select **Download life story** here or on the New life confirmation screen to keep a plain text copy. It includes names and savings, excludes private journal entries and cannot restore a save. When starting over after death, leave **Keep this life story on this device** checked to archive that same text. Find it under **Settings → Finished lives**. Search by name, career or memory, download a story again or delete it with confirmation. Stories stay in this browser and are separate from playable backups. Clearing site data removes them. If a story cannot be read, the archive shows a warning and keeps that record on the device. Other stories remain available. Replacing an unfinished life or restoring a backup does not archive a story.

Open **People** and pick someone to see how they feel and what you can do together. Ask a parent for help with school, then ask that same parent for career advice as an adult. Look in Shared memories for both rehearsals. Choose **Spend time together** with a parent at ages 5–17 to race paper boats. At 45 you can race again for 20 energy or ask for a photo for free. From ages 8 to 17 you can also ask to go to the night market. If you share a flat, choose **Talk about chores** with your school friend. Your agreement changes catch-ups at home. Leaving the dishes can lead to an apology. Each adult outing with your school friend adds one entry to Shared memories. Try it another year for a follow-up story. A school friend may share a secret. Your response can affect whether you have somewhere to stay later.

## Run locally

For a quick Windows preview, double-click **Years-Between.html** in the `dist` folder after `npm run build`. It opens directly in Chrome, including offline. Keep using the same file location and browser profile. This standalone copy has its own local save and cannot open your localhost save. Use the web preview below for installation or an existing browser life.

Use Node 24 and run `npm ci` on first checkout. Run `npm run dev` for development. For offline play run `npm run build` followed by `npm run preview` and open the printed localhost address online once. Keep using the same browser, hostname and port to access the same life. Clearing site data deletes the save.

Run `npm test` for simulation checks. After building, run `npm run test:ui` with Google Chrome installed for the browser checks. Check Settings for the version (0.1 plus the GitHub workflow run number, or 0.1.0-local for local builds). Open or return to the game online, or select **Check for updates** in Settings. If offline, reconnect and try again. Tap **Update available** above the journal to reload once the download finishes. If you have the game open in two tabs, tap it in each. The second tab can reload the downloaded version offline. For older copies without this button, close all game tabs and installed windows after the download and reopen. Existing version 1 and 2 saves upgrade on load. Older builds cannot open the upgraded save.

## Development checks

Follow [AGENTS.md](AGENTS.md). Run `npm run check` at a code checkpoint for simulation, production build and two-worker Chrome tests. The browser runner starts a private preview on a free loopback port under `/Life-Sim/` and closes it on completion. To resume the original local save use `npm run preview -- --host 127.0.0.1 --port 4180 --strictPort` after building. Test new lives in an isolated browser.

### Context Graph

Use `node scripts/graph.mjs context @friendship` or `npm run --silent graph -- impact "src/people.ts#interact"`. The launcher looks for the installed skill in `~/.agents/skills` and `~/.codex/skills`. For another install set `CONTEXT_GRAPH_CLI` to its `scripts/graph.cjs`. Gameplay and CI do not require this optional tool.

Start with a [topic](ARCHITECTURE.md#current-simulation-and-storage) and open matching lines. Results default to 2,000 bytes of graph output, excluding diagnostics. Use `--budget 800` for a smaller query or `--depth 2` for indirect callers. For a chain use `path "first ID" "second ID"`. Use `--fresh` only to diagnose a stale cache. Check action strings, CSS and JSON fixtures directly when the graph cannot resolve them.

### Read-only Git

Prefer normal Git when available. For a stale checkout where Git cannot update its metadata, run `npm run --silent changes` and compare the printed commit to current GitHub main. If they match, review the listed paths against that commit. If the baseline is missing or the remote moved, reconcile the local files with current main first. Never assume a local edit was published just because the index is stale.

When publication is authorised, use a single GitHub tree and commit with the verified remote parent and a non-forced update guarded by the expected branch SHA. After verifying the remote commit and its tree, run `npm run changes -- --record COMMIT_SHA TREE_SHA` with both full IDs. Only the exact matching working tree can be recorded. The ignored local snapshot compares regular files and their Git blob IDs. It cannot sync Git, check the network, or detect permission-only changes. Review `git status -sb` as well.

## Deployment

[GitHub Actions](https://github.com/ktr6789/Life-Sim/actions/workflows/game.yml) runs installation, simulation tests, a production build and Chrome tests on pull requests and pushes to `main`. Only a successful main build publishes `dist` to GitHub Pages. Keep the Pages source set to GitHub Actions. Browser tests serve the production build under `/Life-Sim/` to catch broken relative paths and offline reloads.

## Playtest routes

| Try this | Expected outcome | Where to look |
| --- | --- | --- |
| Start at birth, skip to 5, draw a map or race and catch up before 12 | At 13 a trusted friend recalls your first activity. Accept the invitation to unlock geocaching, a library race or a mandarin contest with a trusted friend from 18. Try the fair at 17 and 25, mentor at 48 and revisit the time capsule at 70. At 73 decide whether the school magazine can publish your story. Check the journal at 75 and the finished Life story. | [Lifetime test](e2e/lifetime.pw.ts) |
| At 8 ask the cautious parent to join the market trip | After the school decision at 9, discuss the route to earn independence. Check Shared memories, then visit that parent for lunch at 18 to hear about the bakery. Cooking and agreeing on a meeting spot lead to different lunch stories. Unseen outings stay private. At 38 the closer parent requests a recording. Keep the promise at 40 and revisit the recording after their death. Return in later years to recall different moments with that parent. | [Family and friends](tests/people.test.ts) |
| Have a heart-to-heart before 34 | Keeping the notebook private unlocks rehearsal. Betrayal requires an apology and 60 trust for rehearsal. Respect the alternative invitation to receive a call at 36. | [People](src/relationships/friendship.ts) |
| Answer the library invitation at 34 | At 43, introduce your friend at the launch of Last Bus to Bronte if you rehearsed, listened or apologised for editing. Otherwise attend as a guest. Either costs 20 energy. Send congratulations for free. Try a heart-to-heart afterwards. | [People](src/relationships/friendship.ts) |
| Skip to 18 and work at the café. Help your friend prepare for an interview, then ask for promotion without training | After a failed review a trusted friend can return the favour. Practising helps without guaranteeing promotion. Compare seeds 42 and 46. | [Favour tests](tests/favours.test.ts) |
| At 19 chat with the new acquaintance and play trivia | A platonic invitation waits behind the spare-key decision at 20. Hosting your school friend can lead to shared housing at 23. Open People for recorded memories and reminders. | [Contact history](src/contactHistory.ts) |
| Help look for another place at 20 | From 21 with 45 trust, try **People → School friend → Sort through old books**. Return another year to find out who took the pearls. This costs your usual visit and 20 energy. | [Friendship](src/relationships/friendship.ts) |
| Lend $1,200 for rent at 20 | Check the balance preview and open People to see the outstanding loan. At 23, accept repayment or make a gift for trust, then choose housing. From 24, visit their new place with 45 trust. Only hosting unlocks the shared flat. Check Assets or People for the 60 trust requirement and catch up to rebuild trust. | [Housing](src/life.ts) |
| Accept the return invitation for trivia or whale watching | From age 24, open People with that close friend while you are not dating each other. Host trivia or lead a whale count once for 20 energy in place of the usual outing. Chat afterwards for news of the group. In another year, play trivia again for the blind tasting or return to the coast to recognise a whale. | [Adult friendships](src/relationships/peer.ts) |
| Ask the new acquaintance out | Seed 42 accepts, 43 wants friendship, 44 needs closeness first and can initiate later. Adult content defaults off. Plan a date on a later birthday for a return invitation. Three quiet years can trigger a check-in. A missed promise ends the relationship. Exes can be friends but reconciliation is not implemented. | [Romance tests](tests/romance.test.ts) and [offline paths](e2e/romance.pw.ts) |

## Project documentation

Picking up where you left off? Start with **[HANDOFF.md](HANDOFF.md)**.

| File | What you'll find |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Development instructions and coding conventions |
| [GAME_DESIGN.md](GAME_DESIGN.md) | Game vision, mechanics and design principles |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Current implementation and proposed system boundaries |
| [ROADMAP.md](ROADMAP.md) | Planned features, milestones and how to check each one is complete |
| [DECISIONS.md](DECISIONS.md) | Confirmed decisions, their rationale and open questions |
| [HANDOFF.md](HANDOFF.md) | Current progress and where to resume |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Bugs, limitations, technical debt and risks to test |

See [art and publishing](HANDOFF.md#art-and-publishing) for the current asset sources. Ship the full production output, including `licenses.txt`.
