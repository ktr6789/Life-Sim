# Find project information

Start with [current work](../HANDOFF.md) and [milestones](../ROADMAP.md). For a feature, run `node scripts/graph.mjs lookup "pop the question"`. Results give file and line, section heading and matching graph topics. Follow up with `node scripts/graph.mjs context '@romance'` for source symbols. Topic matches are suggestions, not evidence a feature shipped.

Use `--design`, `--architecture` or `--decisions` to narrow results and `--budget 800` to change the 2,000 byte output limit. Lookup reads headings and text locally on demand. No installation or generated files required. For an unfamiliar phrase try a shorter synonym.

## Sources

- [Game design by subject](../GAME_DESIGN.md) covers the intended experience.
- [Decisions](../DECISIONS.md) indexes agreements by stable ID. Use `lookup D46` for the full decision and rationale. A general search previews the decision only.
- [Current architecture](../ARCHITECTURE.md) maps features to code. [Proposals](proposals.md) describe future systems.
- [Playing](playing.md) and [playtests](playtests.md) cover controls and reproducible journeys.
- [The look](design/look.md) says how screens should look and the research behind it.
- [Art credits](art-credits.md) says who made every picture, icon and typeface, and whether AI was used.
- [Development](development.md), [skills](skills.md) and [known issues](../KNOWN_ISSUES.md) cover engineering and verification.

## Common searches

- [Dating, marriage and divorce](design/relationships.md) · @romance
- [Childhood and parenthood](design/family.md) · @parents
- [School](design/education.md) · @friendship
- [Basketball and football](architecture/simulation.md) · @basketball and @football
- [Medicine and the case files](../src/medic/index.ts) · [Playing guide](playing.md)
- [Employment and promotion](design/careers.md) · @careers
- [Rent and housemates](design/housing.md) · @housing
- [Saving and recovery](design/replay.md) · @backups
- [Phone updates](development.md) · @github-pages

Add new Markdown under docs and link it from the index or a linked guide. Run `node scripts/graph.mjs docs-check` to check local document links and decision IDs. Keep the README for getting started. Update detailed guides only when the guidance changes.
