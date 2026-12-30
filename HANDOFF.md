# Years Between handoff

**30 December 2026 · M0 playable prototype**

## Resume

Read [AGENTS.md](AGENTS.md) and check `git status -sb` before editing. Check the current branch against GitHub main, especially when another contributor has been working. Preserve local changes. [Development](docs/development.md) covers setup, tests, Git recovery and deployment. D130 authorises development. [D134–D136](docs/decisions/development.md) cover focused checks, breadth across systems and solo work. Publish only within the owner’s authorisation for the task.

Keep gameplay free, text-led, second-person and lightweight. Each life should stand on its own. Keep stats off the main screen. Explain consequential choices with a concrete example for the owner, who is learning to code. During planning, “rd” accepts recommendations except where the owner disagrees.

## Current state and next task

The latest checkpoint adds **Activities → 3x3 basketball** from age 12. Practice builds fitness and trust. Junior winners get one study grant at 18. Adults can enter city cups and qualify for the Coast Tour. News, recognition and Life story reflect results. [Simulation](src/basketball.ts) · [Focused tests](tests/basketball.test.ts) · [Offline test](e2e/basketball.pw.ts) · [Manual route](docs/playtests.md)

**Proposed next task, pending owner direction.** Explore a legal career linking part-time study, paid work and community cases. No law degree or legal career has been implemented. Check the latest branch before starting. Begin with [university](src/university.ts), [careers](src/careers.ts) and [career design](docs/design/careers.md). Keep the existing tuition, admissions, promotion and career-change rules shared where they apply. The [roadmap](ROADMAP.md) separates playable features from future scope.

## Where to look

- [Playing guide](docs/playing.md) and [playtest routes](docs/playtests.md) cover controls and reproducible journeys. [Play online](https://ktr6789.github.io/Life-Sim/) or [preview locally](docs/development.md#development-checks).
- [Architecture](ARCHITECTURE.md#current-simulation-and-storage) maps the seeded simulation, offline interface and v3 saves with v1/v2 upgrades. Keep old saves readable. New optional fields need validation and a save/resume test.
- Recent family and work systems include two children with separate care and inheritance, sibling continuity across generations, workplace mentoring and references. Books can become films. Council service opens parliamentary campaigns, and reforms affect fees and pensions. Hearing support links regional care, workplace access and costs.
- [Known issues](KNOWN_ISSUES.md) tracks limitations. Physical phone installation, screen readers, storage pressure and long-term balance still need hands-on verification. Check GitHub Actions for the exact commit and Settings for the deployed version.

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
