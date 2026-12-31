# Years Between

**[Play Years Between](https://ktr6789.github.io/Life-Sim/)** on a phone or desktop. Your journal stays in that browser on that device. The web game and the standalone file have separate saves.

Start at birth or skip to 18. Build relationships, choose a career and follow the consequences of your decisions through retirement. From age 12, try a knockout basketball cup under **Things to do → 3x3 basketball**. [Playing guide](docs/playing.md)

On your phone, open **Settings → Check for updates** and tap **Update available** when the download finishes. If an older copy has no button, close all game tabs and installed windows and reopen online.

## Run locally

Use Node 24. Run `npm ci` once and `npm run dev` to start. Run `npm run check` for simulation tests, the production build and Chrome tests.

See [development and deployment](docs/development.md), [playtest routes](docs/playtests.md) and the [documentation index](docs/INDEX.md).

## Project documentation

Picking up where you left off? Start with **[HANDOFF.md](HANDOFF.md)**.

| File | What you'll find |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Claude entry point and shared-workspace guidance |
| [AGENTS.md](AGENTS.md) | Development instructions and coding conventions |
| [GAME_DESIGN.md](GAME_DESIGN.md) | Game vision, mechanics and design principles |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Current implementation and proposed system boundaries |
| [ROADMAP.md](ROADMAP.md) | Planned features, milestones and how to check each one is complete |
| [DECISIONS.md](DECISIONS.md) | Confirmed decisions, their rationale and open questions |
| [HANDOFF.md](HANDOFF.md) | Current progress and where to resume |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Bugs, limitations, technical debt and risks to test |

See [art and publishing](HANDOFF.md#art-and-publishing) for the current asset sources. Ship the full production output, including `licenses.txt`.
