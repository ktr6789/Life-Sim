# Working on Life Sim

Read [HANDOFF.md](HANDOFF.md) once at the start of a chat. Check `git status -sb` before editing. If local HEAD is stale, follow the [comparison procedure](docs/development.md#read-only-git) before treating listed changes as new work. Preserve user edits.

Prefer normal local Git commands. Request elevated approval when the sandbox blocks Git writes. If local Git remains unavailable, use the GitHub connector as a fallback for authorised operations and follow the [read-only Git procedure](docs/development.md#read-only-git). Verify local HEAD, the index and working files against GitHub main after syncing.

## Efficient development (D134)

Work solo unless the owner asks for delegation. Follow D135 by prioritising playable systems and connections across the current milestone. Group related work into one testable release. Respect narrow requests.

1. Use the **Context Graph** skill. When unfamiliar with a feature, run `node scripts/graph.mjs lookup "feature"` or use [the index](docs/INDEX.md). For known topics go directly to `node scripts/graph.mjs context '@topic'`. Check callers with `impact "file#symbol"` and search action IDs. Use targeted source searches if unavailable.
2. Read only what answers an open question. Reuse unchanged context. Apply [specialist skills](docs/skills.md) when requested or materially useful. Avoid overlapping guides for routine changes.
3. Test each behaviour through simulation actions, save and resume, or browser interactions. These boundaries are approved for TDD. Start with a failing focused test and rebuild before browser tests.
4. At the batch boundary, review the diff, run `npm run check` once for code and `node scripts/graph.mjs docs-check` for documentation. After fixes rerun affected checks. When publishing is authorised, push one focused commit per checkpoint and verify Actions and Pages for that SHA. Keep CI intact.

## Working agreements

- Follow the owner's latest direction. Keep proposals labelled until accepted. During design review, work on the plan and documentation. Begin development when the owner asks.
- Keep every life satisfying on its own. All gameplay is free. Use original stories, artwork and interface design.
- Explain consequential choices in plain language. When the owner is learning, walk through a concrete example and leave room for them to implement it.
- Keep edits focused. Respect existing work and use the project's established commands once they exist. Never claim checks passed without running them.

## Coding conventions for development

- Give a rule one implementation. Keep simulation logic independent of screens, storage and wall-clock time. Use stable IDs for people, events and saves.
- Make random outcomes reproducible. For a simulation fix, add a small regression case with the failing seed or starting state, commands and expected outcome.
- Check save compatibility when changing persisted data. For interface changes, check narrow screens, keyboard focus and enlarged text.

## Keeping context current

Update only guidance made inaccurate or incomplete by the batch. Routine interactions may need no documentation changes.

- README covers getting started. Architecture covers boundaries and responsibilities. Design covers intended gameplay. Roadmap covers milestone changes.
- At meaningful checkpoints replace stale handoff details with current state, next task and verification gaps. Keep reproducible defects separate from design risks.
- Record owner-confirmed architectural decisions and reasons in the relevant [decision guide](DECISIONS.md). Preserve IDs and mark superseded choices. Run `node scripts/graph.mjs remember topic-slug "Decision and reason" "file#symbol"`. Review conflicts. Refresh graph links for changed entry points. Keep proposals, logs and private data out of graph memory and keep the cache local.
