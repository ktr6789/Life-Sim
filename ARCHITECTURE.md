# Life Sim architecture

**Prototype implemented.** React and Vite render a TypeScript simulation. The UI sends actions to src/life.ts and displays the new state after src/save.ts commits a revision in IndexedDB via Dexie. The active slot retains a previous snapshot. Named checkpoints and autosaving branches live in a separate local table. A stale tab must reload. Seeded outcomes depend on game state, independent of the clock. The production build caches the app shell with a service worker. Other boundaries below remain proposals.

## Current simulation and storage

Use the topic for the rule you are changing. The simulation imports each module directly. Relationship modules use type-only imports of `Life` and never call the UI or storage.

- [Medicine](src/medic/index.ts) owns the optional medical record, placements and case files. [Post changes](src/medic/state.ts) keep ordinary pay and job titles in sync. [Birthday calls](src/medic/events.ts) retain promised replies across retirement.
- [Simulation, activities and birthdays](docs/architecture/simulation.md) @activities, @running
- [Parents, friends and partners](docs/architecture/relationships.md) @relationship-modules, @parents, @friendship, @peer, @romance
- [Work and housing](docs/architecture/work-housing.md) @housing, @careers
- [Interface, journal and life stories](docs/architecture/interface.md) @journal, @life-story, @people-panel
- [Saves, backups and offline support](docs/architecture/saves.md) @backups, @github-pages

See [proposed architecture](docs/proposals.md) for future systems.
