# Life Sim known issues

## Confirmed defects

None recorded. The project is in design review and there is no runnable build. No gameplay or device tests have run.

## Risks to test during development

These are predictions from the draft design. Use them to plan tests and record actual failures separately.

| Risk | Check | Expected result |
| --- | --- | --- |
| NPC history overwhelms a phone | Track peak memory, save size and turn duration over a long life with many acquaintances on a target phone | Long-lost contacts keep consistent histories and play stays responsive. Set budgets after profiling. |
| A reload duplicates progress | Double-tap advance and refresh during a mid-year decision | The same choice resumes and income accrues once for elapsed time |
| Skipping changes outcomes | Compare a year with twelve monthly steps under the same seed, dates, choices and routines | Both stop at the same decisions and produce matching progress and costs |
| A follow-up refers to someone unavailable | Remove a friend's ability to host before the spare-key callback | The offer cancels or uses a valid fallback |
| Reopening a screen changes an outcome | Replay identical commands with and without a reload, holding seed and versions fixed | Final state and journal match |
| An update strands a save | Interrupt a migration or simulate full storage | The previous valid save remains recoverable |
| A long life feels repetitive | Compare different priorities from the same start and ask players about memorable choices | Players can explain different consequences and name someone they remember |
| An ending assumes a family | Finish without a partner or children | The recap reflects actual choices and offers a fresh start without an heir prompt |
| Choices become inaccessible on a phone | Try a 320 px viewport, 200% text zoom, keyboard navigation and a screen reader | All options and costs remain readable and reachable |

## Recording a defect

Add an ID, status, affected version, reproduction steps, expected and observed results, and any workaround. Include the seed and command sequence for simulation bugs. When fixed, link the regression check and record what was verified.
