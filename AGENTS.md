# Working on Life Sim

Start with [HANDOFF.md](HANDOFF.md) to see the current phase and next task. Check the working tree for changes before editing. Read only the documents needed for the task.

| Question | Read |
| --- | --- |
| What has the owner agreed to, and why? | [DECISIONS.md](DECISIONS.md) |
| What should a life feel like? | [GAME_DESIGN.md](GAME_DESIGN.md) |
| Which features belong in this milestone? | [ROADMAP.md](ROADMAP.md) |
| Where do rules, content, UI and saves belong? | [ARCHITECTURE.md](ARCHITECTURE.md) |
| What might break, and how can we check? | [KNOWN_ISSUES.md](KNOWN_ISSUES.md) |

## Project skills

- [Accessibility](skills/accessibility/SKILL.md) for keyboard, screen reader and enlarged-text reviews.
- [Performance](skills/performance/SKILL.md) for measurement and diagnosis of mobile loading and runtime issues.

For the first prototype the approved public test boundaries are simulation actions (rules and replay), save and resume (durability) and browser interactions (visible flow and keyboard use). Each covers a separate concern. Use these for TDD without a new approval cycle for routine tests.

Read the matching guide when a task calls for it. Resolve its references relative to the guide's folder.

- [Save Systems](skills/save-systems/SKILL.md) for save slots, autosave, recovery and version migrations. Adapt the examples to the web app.
- [Game Balance Analysis](skills/game-balance-analysis/SKILL.md) for numerical design, economy tuning and probability checks.
- [Grilling](skills/grilling/SKILL.md) when the owner asks to stress-test a proposal. Check existing decisions before asking questions.
- [Improve Codebase Architecture](skills/improve-codebase-architecture/SKILL.md) for reviewing existing modules and their dependencies.
- [Test-Driven Development](skills/tdd/SKILL.md) for implementing one observable behaviour at a time with a failing test first.
- [Systematic Debugging](skills/systematic-debugging/SKILL.md) for reproducing failures and isolating their causes before fixing them.
- [Frontend Design](skills/frontend-design/SKILL.md) for designing and refining the mobile web interface.

For companion guides named by architecture or TDD, read `skills/improve-codebase-architecture/references/<name>/guide.md`. For debugging's `superpowers:<name>` references, read `skills/systematic-debugging/references/<name>/guide.md`. Use the existing project decisions and glossary if available.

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

- When a decision changes, update its entry and rationale. Mark replaced decisions as superseded and reconcile affected documents.
- When progress changes, replace the handoff with the current state, next action and verification gaps. Link to detail instead of accumulating session logs.
- Record reproducible defects separately from design risks. Update the roadmap when scope or milestone status changes. Leave unaffected files alone.
