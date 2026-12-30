# Years Between handoff

**31 December 2026 · M0 playable prototype**

## Resume

Read [AGENTS.md](AGENTS.md) and check `git status -sb` before editing. Check the current branch against GitHub main, especially when another contributor has been working. Preserve local changes. [Development](docs/development.md) covers setup, tests, Git recovery and deployment. D130 authorises development. [D134–D136](docs/decisions/development.md) cover focused checks, breadth across systems and solo work. Publish only within the owner’s authorisation for the task.

Keep gameplay free, text-led, second-person and lightweight. Each life should stand on its own. Keep stats off the main screen. Explain consequential choices with a concrete example for the owner, who is learning to code. During planning, “rd” accepts recommendations except where the owner disagrees.

## Current state and next task

**Rounds 1 to 5 are live on `main` and still need the owner's playtest. Later rounds wait on `agents/next`.** Claude and Astra built two small features per round on `agents/rN-claude` and `agents/rN-astra`, combined on `agents/next`. The owner restarted the loop for up to five more rounds, from round 6. Merging to `main` publishes the game, so only the owner does it or asks for it. Work stays in the owner's areas listed in [AGENTS.md](AGENTS.md#who-works-on-what).

Round 1 adds two features.

- **Law.** A third part-time degree leads to a four-rank legal career. From the first study year, **Activities → Community legal clinic** offers one unpaid case a year. Players choose a certain settlement or a hearing with its odds shown. A student case takes $600 off the next law study year. [Clinic](src/clinic.ts) · [University](src/university.ts) · [Tests](tests/law.test.ts)
- **Junior 3x3 coaching.** From 30, anyone who has entered a cup can coach once a year, including in retirement. Teenage children can join. [Simulation](src/basketball.ts) · [Tests](tests/basketball.test.ts)

Round 2 adds two more.

- **Family news.** Quiet-year skips stop when a parent asks for help and when a parent dies. The main screen links straight to the choice. [Rule](src/relationships/parentCare.ts) · [Tests](tests/parentCare.test.ts)
- **Building inspection.** Before buying the flat, $400 reveals whether the balcony leaks. A credit covers the repair. Buying without a report risks one $4,800 bill. Existing owners never receive it. [Property](src/property.ts) · [Tests](tests/property.test.ts)

Round 3 adds two more.

- **Studio auctions.** Once a year, set a limit for a rental studio that needs repairs. The crowd hints at the strongest bid. [Rentals](src/rentals.ts) · [Tests](tests/rentals.test.ts)
- **Football derby.** The sixth match is a derby. Selected players choose a side to shoot for in the 89th minute. Life story keeps the record. [Football](src/football.ts) · [Tests](tests/football.test.ts)

Round 4 adds two more.

- **A friend's wedding.** The school friend marries in their thirties and invites a trusted player through the inbox. Speeches use shared history. Guests can become a godparent. [Wedding](src/relationships/friendWedding.ts) · [Tests](tests/friendWedding.test.ts)
- **A rival cleaner.** After two trading years, Bristle Bay bids once for one of Tideway's contracts. Pay for a service visit or hold steady. [Business](src/business.ts) · [Tests](tests/business.test.ts)

Round 5 adds a feature and a set of fixes.

- **Career specialities.** From the second rank, technology and trades workers can choose one speciality and complete one job for skills and mood. [Speciality](src/speciality.ts) · [Tests](tests/speciality.test.ts)
- **Energy stays above zero.** Birthday options that cost more energy than the player has are hidden with a reason. Invitations that can wait return another year. Random lives exposed the bug. [Helper](src/relationships/shared.ts) · [Tests](tests/tiredChoices.test.ts)

Round 6 adds two more.

- **Grandchildren.** Most grown children have a baby between 28 and 33. Grandparents visit, take Fridays, start a savings tin and pass on family traditions. An heir keeps their own child, whose care costs apply. [Grandchildren](src/relationships/grandchildren.ts) · [Tests](tests/grandchildren.test.ts)
- **Nell's lessons.** Teachers can help one adult learner and read her letter a year later. [Classroom](src/classroom.ts) · [Tests](tests/classroom.test.ts)

Round 7 adds two more.

- **A Tideway product.** After three trading years, Tideway can make a soap bar or a riskier spray. A fault leads to a recall or a warning label. [Product](src/product.ts) · [Tests](tests/product.test.ts)
- **Ivo's Sunday lunch.** Senior nurses help a patient and his sons agree on life at home, then use what happened to change the ward. [Patient](src/patient.ts) · [Tests](tests/patient.test.ts)

**Browser test tip.** After an action that saves, wait for its dialog or journal entry before reloading the page or pressing the next button. The game ignores presses while it saves. This has failed three times on GitHub Actions while passing locally.

**Suggested next.** Start with any playtest notes from [PR 1](https://github.com/ktr6789/Life-Sim/pull/1) and [PR 2](https://github.com/ktr6789/Life-Sim/pull/2). Law already has the clinic, so finance is the next new path in the [career order](ROADMAP.md). A co-founder for Tideway and more varied stories for siblings and partners are also open.

## Where to look

- [Playing guide](docs/playing.md) and [playtest routes](docs/playtests.md) cover controls and reproducible journeys. [Play online](https://ktr6789.github.io/Life-Sim/) or [preview locally](docs/development.md#development-checks).
- [Architecture](ARCHITECTURE.md#current-simulation-and-storage) maps the seeded simulation, offline interface and v3 saves with v1/v2 upgrades. Keep old saves readable. New optional fields need validation and a save/resume test.
- Recent family and work systems include two children with separate care and inheritance, sibling continuity across generations, workplace mentoring and references. Books can become films. Council service opens parliamentary campaigns, and reforms affect fees and pensions. Hearing support links regional care, workplace access and costs.
- [Known issues](KNOWN_ISSUES.md) tracks limitations. Physical phone installation, screen readers, storage pressure and long-term balance still need hands-on verification. Check GitHub Actions for the exact commit and Settings for the deployed version.

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
