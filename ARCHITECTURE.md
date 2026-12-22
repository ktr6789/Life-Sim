# Life Sim architecture

**Proposal only.** The repository has no application yet. The confirmed target is an installable, mobile-friendly web game. The following design comes from sections 6–7 of review draft 0.2.

## Proposed boundaries

| Area | Responsibility | Candidate technology |
| --- | --- | --- |
| Simulation | Validate commands, advance time, resolve people, stories and money | Standalone TypeScript |
| Content | Define story conditions, choices, effects, regions and balance values | Versioned, validated JSON |
| Application | Load state, dispatch commands, commit changes and recover saves | TypeScript, IndexedDB through Dexie |
| Interface | Render committed state, explain choices and collect input | React, TypeScript, Vite |
| Installation | Cache the app and content for offline use | Web app manifest and service worker |
| Verification | Check rules, replay lives and exercise phone-sized browser journeys | Vitest, property tests and Playwright |

## What happens when the player advances

1. Validate the command ID, save ID and expected revision. Reject duplicates and stale submissions before charging time or money.
2. Advance through due changes in chronological order up to the requested date or stopping condition. Apply each cost and gain once. Update people in a stable order, process deaths and recheck who can participate in each event.
3. Resolve obligations before optional stories. On interruption, save the current date, remaining target, phase, position and options so a reload resumes at that choice.
4. Commit the revision, journal entries, consequences and random generator state together. Show success after the write succeeds. Preserve the previous playable snapshot on failure.

## Data and replay

- Represent career eligibility through shared facts such as qualifications, skills and relevant history. A former athlete applying to law school uses the same admission rules as any other applicant.
- Keep compact records of known people, significant relationships and lasting changes. Update major milestones as time advances. Keep regional trends in aggregate and measure memory before increasing the simulated population.

- Use stable IDs to connect people, relationships, households, commitments, accounts, stories and journal entries. Store money in integer minor units.
- Keep separate seeded random streams for world generation, people, stories and outcomes. Rendering and reopening a screen consume no gameplay randomness.
- For matching simulation and content versions, replaying the same seed and commands should reproduce the same state and journal.
- Version saves and content. Validate imports in a new slot. Preserve the original if migration fails. Check interrupted updates and storage failures before relying on offline play.

See [verification risks](KNOWN_ISSUES.md) and [proposed milestone checks](ROADMAP.md). Add actual setup and test commands when the implementation exists.
