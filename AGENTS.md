# Working on Life Sim

Read [HANDOFF.md](HANDOFF.md) once at the start of a chat. Check `git status -sb` before editing. If local HEAD is stale, follow the [comparison procedure](docs/development.md#read-only-git) before treating listed changes as new work. Preserve user edits.

Prefer normal local Git commands. Request elevated approval when the sandbox blocks Git writes. If local Git remains unavailable, use the GitHub connector as a fallback for authorised operations and follow the [read-only Git procedure](docs/development.md#read-only-git). Verify local HEAD, the index and working files against GitHub main after syncing.

## Know the vision first

The player can live any life they want: criminal, politician, sports star, homemaker, sex addict, tycoon or someone with a quiet job (D138). The tone runs from funny to dark. Ambition, relationships and everyday life matter equally, and the game never scores a life's morality.

Before choosing or building anything, read [GAME_DESIGN.md](GAME_DESIGN.md), the design guide for your area in `docs/design/` and its decisions in `docs/decisions/`. The roadmap and handoff only describe progress. They don't explain what the game is meant to become. Then check your plan:

- Does it build a path someone could follow for years, with ways in, up, down and out? Prefer that to another one-off story with two choices and a letter later.
- Do people act for their own reasons, including saying no, lying, leaving or turning up uninvited?
- Can it go badly wrong and stay playable? Does it change work, money, home or relationships?
- Does it follow from what the player did, with room for luck?

Sensitive material stays within the agreed limits: non-graphic crime (D105), adults-only, non-explicit sex behind the NSFW switch (D128, D131) and no NSFW involving minors.

## Who works on what

Two people work on this game, often with their own agents. Before choosing a task, find out which one you are helping. The owner is `ktr6789` on GitHub. If it isn't clear, ask.

| Area | Who | Main files |
| --- | --- | --- |
| Crime, justice and politics | Owner | `src/crime/`, `src/justice.ts`, `src/publicLife.ts`, `src/parliament.ts` |
| Careers, study, business, money, housing, relationships and family | Owner | `src/careers.ts`, `src/speciality.ts`, `src/university.ts`, `src/business.ts`, `src/property.ts`, `src/rentals.ts`, `src/invest.ts`, `src/relationships/` |
| Sport, music, books, film, social media, holidays and pets | Contributor | `src/basketball.ts`, `src/football.ts`, `src/running.ts`, `src/music.ts`, `src/books.ts`, `src/film.ts`, `src/social.ts`, `src/holidays.ts`, `src/pets.ts` |
| Shared code | Either, with small edits | `src/life.ts`, `src/main.tsx`, `src/save.ts`, `src/story.ts` |
| Everything else | Agree first | Health, news, school and new systems |

- Stay in your person's area, even when the roadmap or handoff suggests work elsewhere. If a task needs the other area, stop and ask your person to agree it with the other one.
- In shared files, only add the lines that connect your feature. Leave reformatting and restructuring for a separate agreed change.
- An optional story that turns up on its own needs an entry in `src/storyMix.ts` and a `leftOut` check where it is first offered. Each life then includes some stories and leaves out others (D137). Situations inside a larger path, such as crime or an affair, can use a per-life roll like `arises` in `src/crime/state.ts` instead.
- **Contributors:** fetch, then branch from the latest `origin/main` as `contributor/<feature>`. Run `npm run check`, push the branch and open a pull request to `main`. Never push to `main` or merge your own pull request. Merging publishes the game, so the owner merges contributor work.
- Check open pull requests before starting so nobody builds the same thing twice. Merge the latest `main` into your branch before asking for review.
- Contributors leave `HANDOFF.md` alone and put their summary in the pull request. The owner's agent updates the handoff after merging.

The owner can change this split by editing the table.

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
