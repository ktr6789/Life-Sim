# Years Between handoff

**27 December 2026 - M0 in progress**

## Resume

Follow [AGENTS.md](AGENTS.md) for the D134 and D136 workflow. D130 authorises development. D135 prioritises breadth after the initial relationship pass. See [current systems](ARCHITECTURE.md#current-simulation-and-storage).

## Current state and next task

One Sydney life, three or four starting contacts and an optional child, seeded birthday decisions, quiet-year skips, offline play and v3 saves with v1/v2 upgrades. See [playtest routes](docs/playtests.md) for reproductions. Keep gameplay free, text-led, second-person and lightweight. The main attraction is each life. Keep stats off the main screen. During planning, “rd” accepts recommendations except where the owner disagrees.

Job loss and reapplication are playable across all three careers. Use seed 41 at 44 to test a closure. One child, co-parenting after separation and child expenses are playable. See e2e/parenting.pw.ts for the offline route. Temporary rooms, arrears and recovery are playable. See e2e/jobLoss.pw.ts. New life supports one or two parents. People has an optional inbox with four contextual messages. Marriage, a shared studio and divorce now work independently of parenting. Assets covers wills from 65 and home support from 76. At 85 you can leave a letter. Three optional ambitions connect Activities to work, friendships and the final story. Cats and dogs connect the shelter to People, living costs and Life story. Solo and joint adoption are playable after a preparation year. Next prioritise branching lives and sandbox controls from [M2](ROADMAP.md). [Play online](https://ktr6789.github.io/Life-Sim/) or [preview locally](docs/development.md#development-checks). Physical phone installation, screen readers, storage pressure and balance remain unverified. See [known issues](KNOWN_ISSUES.md).

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
