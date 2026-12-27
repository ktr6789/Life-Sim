# Years Between handoff

**27 December 2026 - M0 in progress**

## Resume

Read [AGENTS.md](AGENTS.md) once. Check `git status -sb` and preserve user edits. Prefer local Git commands and request elevated approval for blocked writes to `.git`. Use the GitHub connector only as a fallback if local Git remains unavailable. If HEAD is behind, follow the [comparison procedure](README.md#read-only-git). Check [GitHub main](https://github.com/ktr6789/Life-Sim) before publishing.

D130 authorises development. D133 prioritises relationships. D134 sets the [efficient workflow](AGENTS.md#efficient-development-d134). Consult the relevant Context Graph topic first. The relationship router now delegates to five modules under `src/relationships/`. [Architecture](ARCHITECTURE.md#current-simulation-and-storage) maps topics to files. Use `@efficient-development` for tooling and `@github-pages` for deployment.

## Current state and next task

One Sydney life, four contacts, seeded birthday decisions, quiet-year skips, offline play and v3 saves with v1/v2 upgrades. See [playtest routes](README.md#playtest-routes) for reproductions. Keep gameplay free, text-led, second-person and lightweight. The main attraction is each life. Keep stats off the main screen. During planning, “rd” accepts recommendations except where the owner disagrees.

The age 13 invitation unlocks one of three adult outings if accepted. All seven adult friend outings now record a memory on first play and have a return story. Earlier saves start tracking from the next outing. See @friendship and the README playtest routes. Settings shows the build version and lets you check for updates or apply a waiting download. Next verify Update available on an installed phone across two releases. See README and the @github-pages topic. Portable save export remains on the [M1 roadmap](ROADMAP.md).

Run `npm run check` once per code checkpoint. Verify [Actions](https://github.com/ktr6789/Life-Sim/actions/workflows/game.yml) for the pushed SHA. [Play online](https://ktr6789.github.io/Life-Sim/) or use [local preview instructions](README.md#development-checks). Physical phone installation, screen readers, storage pressure and balance remain unverified. See [known issues](KNOWN_ISSUES.md).

## Art and publishing

The owner prefers human-made assets with clear commercial rights. Avoid generated illustrations. The avatar in `Face()` and the app icon in `public/book.svg` are AI-authored SVG placeholders. Review them for replacement with documented human-made assets before publishing. The eight interface icons come from [Lucide](https://lucide.dev/license) via `lucide-react`, including work derived from Feather. Keep the ISC and MIT notices with distributed copies. The production build emits `licenses.txt` and caches it offline. Record the artist, source, licence and any attribution for future artwork.
