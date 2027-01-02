# Replay, interface, saves and modes

## Round 12 accepted on 26 December 2026

| ID | Decision | Design consequence |
| --- | --- | --- |
| D117 | Keep permanent achievements across lives with rarity tiers, unusual feats and cosmetic rewards only. Hidden achievements have no hints, even optionally. | Keep gameplay free and available from the start. No permanent player levels or stat bonuses. |
| D118 | Offer permanent challenges, custom rules, versioned share codes and optional daily or weekly selections. | Past challenges remain playable offline. Avoid expiry, streaks and penalties for breaks. |
| D119 | Archive lives, personal records and cumulative statistics locally, with optional exports and mode filters. | Default to compact summaries. Use category results, narrative assessments and personalised titles without a universal life score. |
| D120 | Default to independent fresh worlds. Preserve optional descendant play and consider unrelated lives in an existing world later if feasible. | Complete the individual retrospective first. No inherited progression is required. |

## Round 13 recorded on 26 December 2026

| ID | Decision | Design consequence |
| --- | --- | --- |
| D121 | Reject all three generated concepts. Aim for a playful, simple, original text-led game with a small cartoon face and minimal artwork. | No generated portraits, illustrated location headers, large event pictures or permanent stat grid. Keep only the left concept's bottom navigation as a possible reference. |
| D122 | Use second person for the main timeline and decisions. Give the chronological story most of the screen. | The timeline is the main year-by-year text the player reads. Use tappable names and keep details accessible. |
| D123 | Support light and dark appearances and basic accessibility. Deprioritise animation and extensive customisation. | Keep feedback quick and sound effects optional. Plan for no soundtrack. Any later music needs separate review and a suitable licence. |

## Round 13 layout to try, pending visual review

For Q704–709, try a small modular cartoon face opening profile stats, sparse text highlights, continuous scrolling and a central Age button with time options. Keep help contextual. These are provisional until the owner sees the interface. Second-person narration is settled.

## Round 14 accepted on 26 December 2026

| ID | Decision | Design consequence |
| --- | --- | --- |
| D124 | Support multiple local lives as storage permits, automatic saves after meaningful actions, rotating recovery copies and versioned exports of lives or whole profiles. | No promised unlimited capacity. Preserve the last valid save, surface failures and offer manual transfers without an account. Cloud sync is optional later. |
| D125 | Support available yearly checkpoints, selected decision points, named manual checkpoints and independent branches under D94. | Bound automatic history by measured storage use. Permanent consequences allows crash recovery but disables voluntary rollback and branching. |
| D126 | Offer Relaxed, Standard (default), Realistic, Challenging and Custom. Keep permanent consequences independent. | Record changes and respect fixed challenges. Reserve selected achievements for specified difficulty conditions. Separate sandbox records and retain the no-hints rule for secrets. |
| D127 | Support optional sensitive-content filters and progressively expand free sandbox editing. | Offer a separate sandbox copy of an existing life. Defer community data packs until the core game is stable. |

## New look accepted on 31 December 2026

| ID | Decision | Design consequence |
| --- | --- | --- |
| D139 | Give the game its own look, clearly apart from other life games. The colour changes with each part of a life. This replaces the central Age button, the four-green palette and the ban on stats beside the journal in D121 to D123. | Show an opening screen, four tabs above one wide birthday button, coloured groups of activities, and stats beside the journal when the screen is sideways. Keep the game text-led, with one small face. |
| D140 | Prefer art made by people, under a free licence. Use AI art only when no good human art exists. Always say which is which. | Record every piece in [art credits](../art-credits.md) and in Settings → Art credits before it ships. |
| D141 | Tap a person to see bars for closeness, trust, love and lust. Love is red. Lust is black and only appears for an adult you’ve flirted with, never a relative. Two adults don’t need to be dating to sleep together. | Flirting and seducing show their odds, can fail and stop for good at a clear no. The People list stays as it was. Lust, seducing and nights together need the NSFW switch. D128 and D131 still limit the wording. |
| D142 | Five quick presses of the NSFW switch reveal Detailed loving mode, after an age check. Nights together become three moments you choose, with toys from a shop. | Scenes are frank and sensual but not pornographic, in words only, between two adults. Either can stop, and a no ends that idea without a penalty. This loosens “non-explicit” in D128 and D131 for this mode alone. GitHub’s rules set the ceiling until the game moves. |
| D143 | Settings has **How much happens**: Quiet years, Normal or Something every year. Birthdays had filled up as paths were added, so Normal is calmer than before. | About 49%, 73% and 83% of adult birthdays ask for a decision. Follow-ups to your own choices always arrive. Paths you’ve chosen only slow down in Quiet years. This is the frequency control in D114. Since 1 January 2027, love, children, work, friends and the street share one unprompted scene a year ([turns](../../src/turns.ts)). Whoever has waited longest goes first, partners and children count for more, and a year rests more often after a run of full ones. In scripted lives with a family, 56% and 77% of birthdays now ask on Quiet years and Normal, down from 69% and 89%, and Something every year stays near 92%. With one path as well it’s 59% and 84%, and with three, 69% and 88%, because chosen paths keep their own pace. A child at home who’s had no scene for four years goes before a path. A year that asks nothing gets a line about ordinary life. |
| D144 | Dark mode is the default. | A new player, or anyone who has never picked an appearance, sees dark. A saved choice of light or matching the device is kept in Settings → Appearance. |
| D145 | Make the game feel alive. Work, People, Money and Things to do each fill the window in a colour of their own. Activities, menus and people have pictures drawn by people. Tap a person to read who they are, and tap Energy, Mood, Skills or Fitness to see what moves it. This replaces “The People list stays as it was” in D141 and eases “deprioritise animation” in D123. | Lay an option out as a name, a detail and coloured tags for money, energy and odds. The words, their order and what a screen reader hears stay the same. Menus get pictures. Decisions in a story don’t, because a picture would hint at an answer. Movement is short, follows something the player did, and is off for anyone whose device asks for less. Sound comes later, off until chosen. See [the plan](../design/play.md#a-screen-that-feels-alive). |
| D146 | Choose female, male or non-binary for a new life, and who you’ll fall for. Everyone has a gender, and the text calls them she or he. | Styles of hair follow the choice, with the rest one switch away. Stories are still written with “they”. [pronouns.ts](../../src/persona/pronouns.ts) changes it on screen and leaves groups, strangers and non-binary people alone. Pregnancy depends on the couple. Saves from before this keep working, and their people get a gender from their name. |
| D147 | No orange against green. Use a plain charcoal or paper background, one colour for each screen or stage of life, and an ink or white main button. | This replaces the yellow button, the rust and brown screens, and the green tint behind everything. Yellow is left for energy and small marks. |
| D148 | Add a few short sounds, off until chosen. | A press, a page for a birthday, coins, good news and bad news, all made by a person and in the public domain. [sound.ts](../../src/look/sound.ts) decides which plays. There’s no music, as D123 says. |
| D149 | Sounds are on by default, and a wide screen starts in portrait. Settings switches either. | This changes the default in D148. A phone held sideways still uses landscape, because one column doesn’t fit. |
| D150 | Every career and big activity should feel like a game inside the game, with its own screens, live figures, things to manage and goals. The broad stats open into what they’re made of. | The owner’s direction on 2 January 2027, with the exact form left open. Starting something big adds its own button beside Work, People, Money and Things to do. Build the shared screen first, then move paths onto it a few at a time. |
| D151 | Build each screen from a few quiet shades of one hue, the way Settings does. Use panels for whole groups, very large headings and numbers, and one light block for the next thing to press. | The owner wanted more contrast and pop, then found the first version looked AI-made and a yellow accent “gross”. Hues may differ between screens but never mix on one. This changes the colours of activity groups, names and tags in D145 and D147. [The look](../design/look.md) has the research, measurements and rules. |
