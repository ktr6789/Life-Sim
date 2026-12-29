# Interface, journal and life stories

| Context Graph topic | Entry points | Responsibility |
| --- | --- | --- |
| @journal | [JournalSearch.tsx](../../src/JournalSearch.tsx), [main.tsx](../../src/main.tsx) | Search uses the displayed journal lines and numeric age ranges. Closing the dialog moves focus to the selected heading or paragraph. |
| @life-story | [LifeStory.tsx](../../src/LifeStory.tsx), [life.ts](../../src/life.ts) | The retrospective reads career ranks and the same public memories as People. The journal and retrospective share magazineOutcome from [schoolMagazine.ts](../../src/schoolMagazine.ts). The [story formatter](../../src/story.ts) supplies the same public text for downloads and the [finished lives archive](../../src/FinishedLives.tsx). Dexie schema 2 adds a stories table with generated IDs. finishedStories checks the version, ID and text fields on read and counts incompatible records without modifying them. Starting a new life with archiving checked inserts a versioned summary and rotates the active slot in one revision-checked transaction. Neither the playable v3 format nor exported backups include archived stories. |
| @people-panel | [PeoplePanel.tsx](../../src/PeoplePanel.tsx), [contactHistory.ts](../../src/contactHistory.ts) | Contact views, memories and reminders. The list reads socialOptions for the recipe tin and first housing outing hints, so blocked actions stay hidden. |

`src/contactHistory.ts` builds contact-specific memories and current reminders from existing simulation facts. Only explicitly mapped, non-private memories are displayed. These are highlights, not a second stored journal. The journal and People panel use the same partner deadline reminder.
