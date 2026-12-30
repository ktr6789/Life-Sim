# Life Sim decisions

Find an agreement by ID with `node scripts/graph.mjs lookup D46` or by subject with `node scripts/graph.mjs lookup marriage --decisions`. Keep existing IDs stable. Add new agreements to the relevant guide with the next unused number, date and rationale.

## Confirmed by the owner

- [Principles and the play loop](docs/decisions/core.md) (D01 to D22 and D138)
- [Character creation, family and education](docs/decisions/characters.md) (D23 to D39)
- [Friendship, romance and parenting](docs/decisions/relationships.md) (D40 to D46)
- [Jobs and sports](docs/decisions/careers.md) (D47 to D63)
- [Entertainment, public service and politics](docs/decisions/public-life.md) (D64 to D77)
- [Finance, housing, investment and business](docs/decisions/economy.md) (D78 to D99)
- [Health, justice, geography and events](docs/decisions/world.md) (D100 to D116 and D137)
- [Replay, interface, saves and modes](docs/decisions/interface.md) (D117 to D127)
- [Development and release agreements](docs/decisions/development.md) (D128 to D136)

## Open for review

These are draft defaults. Record an accepted choice in the relevant guide with its date and rationale, then remove that question here.

| Question | Draft default | Trade-off |
| --- | --- | --- |
| How should NSFW start? | Off until enabled in content settings | A discreet first launch requires one extra step for players who want adult storylines |
| Which countries and cities follow the first city? | Curated roster with roughly five major cities per selected country | Each location adds content, balancing and testing work |

The title and exact interface layout are provisional. See [architecture](ARCHITECTURE.md) for implementation choices. Follow D121-D123 for visual direction.
