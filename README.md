# Years Between

New lives start at birth in Sydney. Tap **Age +1** for each birthday, **Start school at 5** to jump to the first playground decision, or **Skip to 18** at birth to use the original school recap. Choose a club at 12 and see what it leads to at the Year 12 fair. The school menu changes to Work at 18.

Open the character profile for stats. From age 28, **Skip quiet years** advances to a decision or retirement, applying the same income, bills and relationship changes as individual birthdays. After 70, use Age +1. Settings contains the optional adult content switch and **New life**, which replaces the current journal.

## Run locally

For a quick Windows preview, double-click **Years-Between.html** in the `dist` folder after `npm run build`. It opens directly in Chrome, including offline. Keep using the same file location and browser profile. This standalone copy has its own local save and cannot open your localhost save. Use the web preview below for installation or an existing browser life.

Use Node 24 and run `npm ci` on first checkout. Run `npm run dev` for development. For offline play run `npm run build` followed by `npm run preview` and open the printed localhost address online once. Keep using the same browser, hostname and port to access the same life. Clearing site data deletes the save.

Run `npm test` for simulation checks. After building, run `npm run test:ui` with Google Chrome installed for the browser checks. Close old preview tabs and reopen online to pick up a new offline build. Existing version 1 saves upgrade on load. Older builds cannot open the upgraded save.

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
