# Years Between handoff

**1 January 2027 · M0 playable prototype**

## Resume

Read [AGENTS.md](AGENTS.md) and check `git status -sb` before editing. Check the current branch against GitHub main, especially when another contributor has been working. Preserve local changes. [Development](docs/development.md) covers setup, tests, Git recovery and deployment. D130 authorises development. [D134–D136](docs/decisions/development.md) cover focused checks, breadth across systems and solo work. Publish only within the owner’s authorisation for the task.

Keep gameplay free, text-led, second-person and lightweight. Each life should stand on its own. Keep stats off the main screen. Explain consequential choices with a concrete example for the owner, who is learning to code. During planning, “rd” accepts recommendations except where the owner disagrees.

## Current state and next task

**Everything below is live on `main` once its pull request merges, and still needs the owner's playtest.** Claude and Astra build small features in parallel on two reusable branches, `agents/claude` and `agents/astra`, which stay on this computer. They combine them on `agents/next`, the only agent branch on GitHub. Reuse these branches and avoid making one per feature. On 31 December 2026 the owner authorised them to merge their own `agents/next` pull requests into `main` when GitHub's check is green, and to keep working without fixed rounds. Merging publishes the game. Contributor pull requests still wait for the owner. Work stays in the owner's areas listed in [AGENTS.md](AGENTS.md#who-works-on-what).

Round 1 adds two features.

- **Law.** A third part-time degree leads to a four-rank legal career. From the first study year, **Things to do → Community legal clinic** offers one unpaid case a year. Players choose a certain settlement or a hearing with its odds shown. A student case takes $600 off the next law study year. [Clinic](src/clinic.ts) · [University](src/university.ts) · [Tests](tests/law.test.ts)
- **Junior 3x3 coaching.** From 30, anyone who has entered a cup can coach once a year, including in retirement. Teenage children can join. [Simulation](src/basketball.ts) · [Tests](tests/basketball.test.ts)

Round 2 adds two more.

- **Family news.** Quiet-year skips stop when a parent asks for help and when a parent dies. The main screen links straight to the choice. [Rule](src/relationships/parentCare.ts) · [Tests](tests/parentCare.test.ts)
- **Building inspection.** Before buying the flat, $400 reveals whether the balcony leaks. A credit covers the repair. Buying without a report risks one $4,800 bill. Existing owners never receive it. [Property](src/property.ts) · [Tests](tests/property.test.ts)

Round 3 adds two more.

- **Studio auctions.** Once a year, set a limit for a rental studio that needs repairs. The crowd hints at the strongest bid. [Rentals](src/rentals.ts) · [Tests](tests/rentals.test.ts)
- **Football derby.** The sixth match is a derby. Selected players choose a side to shoot for in the 89th minute. Life story keeps the record. [Football](src/football.ts) · [Tests](tests/football.test.ts)

Round 4 adds two more.

- **A friend's wedding.** The school friend marries in their thirties and invites a trusted player through the inbox. Speeches use shared history. Guests can become a godparent. [Wedding](src/relationships/friendWedding.ts) · [Tests](tests/friendWedding.test.ts)
- **A rival cleaner.** After two trading years, Bristle Bay bids once for one of Tideway's contracts. Pay for a service visit or hold steady. [Business](src/business.ts) · [Tests](tests/business.test.ts)

Round 5 adds a feature and a set of fixes.

- **Career specialities.** From the second rank, technology and trades workers can choose one speciality and complete one job for skills and mood. [Speciality](src/speciality.ts) · [Tests](tests/speciality.test.ts)
- **Energy stays above zero.** Birthday options that cost more energy than the player has are hidden with a reason. Invitations that can wait return another year. Random lives exposed the bug. [Helper](src/relationships/shared.ts) · [Tests](tests/tiredChoices.test.ts)

Round 6 adds two more.

- **Grandchildren.** Most grown children have a baby between 28 and 33. Grandparents visit, take Fridays, start a savings tin and pass on family traditions. An heir keeps their own child, whose care costs apply. [Grandchildren](src/relationships/grandchildren.ts) · [Tests](tests/grandchildren.test.ts)
- **Nell's lessons.** Teachers can help one adult learner and read her letter a year later. [Classroom](src/classroom.ts) · [Tests](tests/classroom.test.ts)

Round 7 adds two more.

- **A Tideway product.** After three trading years, Tideway can make a soap bar or a riskier spray. A fault leads to a recall or a warning label. [Product](src/product.ts) · [Tests](tests/product.test.ts)
- **Ivo's Sunday lunch.** Senior nurses help a patient and his sons agree on life at home, then use what happened to change the ward. [Patient](src/patient.ts) · [Tests](tests/patient.test.ts)

The next batch adds three more.

- **Finance career.** Part-time college leads to Kite Ledger. Budget analysts fund late coaches or a second stage for a festival and hear the result two years later. [Finance](src/finance.ts) · [Tests](tests/finance.test.ts)
- **A sibling's big plan.** In your thirties or early forties a close sibling asks for help with a risky idea. Loans can go bad and be forgiven. [Sibling plan](src/relationships/siblingLeap.ts) · [Tests](tests/siblingLeap.test.ts)
- **A partner's job offer.** A partner can be offered a job far away. With low trust they go even if asked to stay. [Job offer](src/relationships/partnerOffer.ts) · [Tests](tests/partnerOffer.test.ts)

The next batch adds seven.

- **A teenager’s choice.** At 15 each child asks about leaving the choir or relay team. Your answer returns at 17 and 21. [Teenager](src/relationships/teenager.ts) · [Tests](tests/teenager.test.ts)
- **Dishes from your life.** Promoted café workers add one dish a year, including family recipes and the school fair toastie. The third earns a booklet and $500. [Menu](src/menu.ts) · [Tests](tests/menu.test.ts)
- **Mina as a partner.** After two trading years with Mina hired, she can buy 30% of Tideway at its current value. If you leave, she keeps it going. [Partner](src/cofounder.ts) · [Tests](tests/cofounder.test.ts)
- **Couples and money.** Save together for two ibis portraits or keep money separate. Each person gets their share back if you separate. [Shared money](src/relationships/sharedMoney.ts) · [Tests](tests/sharedMoney.test.ts)
- **Marnie the apprentice.** Trades supervisors teach her, deal with a seventh hole in a ceiling and hear from her years later. [Apprentice](src/apprentice.ts) · [Tests](tests/apprentice.test.ts)
- **The sofa on Quill Street.** Senior planners decide what happens to a sofa on council land. [Planning](src/planning.ts) · [Tests](tests/planning.test.ts)
- **Magda’s cuckoo clock.** A neighbour appears after two years in one home and remembers your answer. Any new code that moves the player must call `changeHome`. [Neighbours](src/neighbours.ts) · [Tests](tests/neighbours.test.ts)

The latest batch gives each life its own mix of stories and adds four more.

- **A different mix each life.** New lives and heirs leave out some optional stories, chosen from the seed and saved at the start. Stories the last life left out become more likely. Saves without a list and challenge runs keep every story. New optional stories need an entry and a `leftOut` check (D137). [Story mix](src/storyMix.ts) · [Tests](tests/storyMix.test.ts)
- **The spare label.** Engineers look after an old lost-property program for a ferry wharf. [Old program](src/oldProgram.ts) · [Tests](tests/oldProgram.test.ts)
- **Seven days aboard Patience.** Solicitors help two relatives share a houseboat. [Law story](src/lawStory.ts) · [Tests](tests/lawStory.test.ts)
- **A school reunion.** From 43 to 50 the school friend writes, and the evening recalls what you did at school. [Reunion](src/relationships/reunion.ts) · [Tests](tests/reunion.test.ts)
- **The two o’clock slot.** Radio producers take an overnight show with one loyal listener. [Night show](src/nightShow.ts) · [Tests](tests/nightShow.test.ts)

The first batch under D138 builds a whole path.

- **A life of crime.** **Things to do → Street life** runs from shoplifting to leading a crew, with odds, police interest, trials, real prison years, parole, betrayal and ways out. Which situations arrive differs between lives. Use `arises` for new ones. [Crime](src/crime/index.ts) · [Tests](tests/crime.test.ts)

- **Affairs and addiction.** **A night out** covers affairs, discovery, open relationships and leaving for someone else. Partners cheat or leave for their own reasons. **Gambling** and compulsive sex can take hold, and gambling debt leads to the crime boss. [Affairs](src/relationships/affair.ts) · [Habits](src/habits.ts) · [Tests](tests/messy.test.ts)
- **Politics.** **Things to do → Politics** runs from a branch meeting to prime minister, with parties, elections, laws, scandals from the player’s real history, emergency powers and life after office. A devoted lifelong politician becomes prime minister in roughly half of lives. The older council and independent parliament routes still work, and joining a party keeps a seat already won. [Politics](src/politics/index.ts) · [Tests](tests/politics.test.ts)
- **Messy families.** Flings, affairs and relationships can lead to a pregnancy, with doubt about the father. Divorce splits money, home and childcare. Exes come back, marry your friend or sleep on your sofa. Drink and drugs join gambling as habits. [Pregnancy](src/relationships/pregnancy.ts) · [Divorce](src/relationships/divorce.ts) · [Exes](src/relationships/exes.ts) · [Tests](tests/familyTies.test.ts)
- **Crime, part two.** Anyone can be a victim or witness, tracked in `s.shadow` so it never makes them an offender. Players can escape and live on the run, commit crimes at work or blow the whistle, and bring adult children into the crew or leave it to an heir. `away(s)` means in prison or on the run. [Victims](src/crime/victim.ts) · [On the run](src/crime/run.ts) · [Office](src/crime/office.ts) · [Family](src/crime/family.ts) · [Tests](tests/crimeTwo.test.ts)
- **Business empire.** **Work → Business empire** starts, buys or spins off a firm, then hires, borrows, takes investors, buys rivals and lists. Most firms fail. About 8% of devoted owners reach $10 million. Tideway is unchanged. [Empire](src/empire/index.ts) · [Tests](tests/empire.test.ts) · [Balance script](scripts/empire-balance.ts)
- **A life at home.** At 18, or from **Work → Stay at home instead**, players can run a house as a full life, with money terms, skills, neighbours, sidelines, benefits, a later return to work and events that differ between lives. Winning office ends a spell at home. [Home life](src/homeLife/index.ts) · [Tests](tests/homeLife.test.ts)
- **Dropping out.** From 24, **Things to do → Dropping out** offers life without a home, on the road, in a commune or on a bush block. Regular rent and work stop, debts carry on, and each path has its own way back. A firm must be sold or closed first. [Dropping out](src/dropout/index.ts) · [Tests](tests/dropout.test.ts)
- **Life in uniform.** **Work → Join a uniformed service** covers police, army, fire and ambulance, with training, six ranks, postings with stated risks, special units, corruption, command decisions, injury, death on duty and life afterwards. Dropping out, keeping house, winning office or running ends the service. [Service](src/service/index.ts) · [Tests](tests/service.test.ts)
- **Born into it.** About 3% of random lives start in old money, royalty, debt or a famous family, and players can pick one when they start a life. Choices run from childhood to the will. Each family has 16 seeded scenes besides the main decisions, and a life sees about 10 to 15. [Birthright](src/birthright/index.ts) · [Tests](tests/birthright.test.ts)
- **Pacing.** `vary` in [wording](src/wording.ts) picks the line a life has gone longest without, and `lately` checks the recent journal. Use both for anything that repeats. `packed` holds back open invitations in years already full of office, uniform, crime or a firm. [Tests](tests/oneLife.test.ts)
- **The last third.** From 60, **Things to do → Growing old** covers what kind of old person to be, one last big idea, wills as leverage, carers, care homes, memory loss and an ending the player shapes. The funeral and obituary draw on what the life really did. Add a line in `src/lateLife/funeral.ts` for each new path. [Late life](src/lateLife/index.ts) · [Tests](tests/lateLife.test.ts)
- **Money that matters.** New lives carry `s.living`, with tax, lower starting pay, slower promotions and **Money → How you live**, from Scraping by to Extravagant. Lives without the field keep the old rules exactly. Tune with [the balance script](scripts/money-balance.ts). In 100 lives of each kind, median net worth at 65 is about $45,000 for a passive café worker, $675,000 for an ordinary worker and $1.2 million for a driven professional. [Lifestyle](src/lifestyle/index.ts) · [Tests](tests/lifestyle.test.ts)
- **Raising them.** Choose what kind of parent to be, and find out who each child becomes. Children have a seeded nature and a saved history in `s.raising`, which later life, crime, the obituary and continuing as a child all read. Fostered children and stepchildren are guests there, so they cost nothing and inherit nothing. [Raising](src/raising/index.ts) · [Tests](tests/raising.test.ts)
- **A love life.** From 19, open **Things to do → Love life**. Choose how to love, meet 12 more people and go through the good, dull and terrible years of a long relationship. Partners have a seeded nature, wish, secret and limit, saved in `s.loveLife`. Controlling partners are always written seriously, and leaving is always free. Love and raising children take turns at going first on a birthday. [Love life](src/loveLife/index.ts) · [Tests](tests/loveLife.test.ts)
- **Growing up.** Childhood has 55 scenes, five reputations and plans such as a tuckshop, a rivalry or a quiet room for school. They come back in adult life, the obituary and Life story. Saved in `s.youth`. [Youth](src/youth/index.ts) · [Tests](tests/youth.test.ts)
- **Eight pastimes from the contributor (#15–#22).** Acting, boxing, a band, an animal rescue, an anonymous gossip account, the Long Edge walk, supporting Marrow Town and racing pigeons. Each is one file in `src/` with its own tests, and `src/luck.ts` gives them independent rolls. Seven share `src/ties.ts`, where whoever is closest reacts. When merging, the owner’s side moved them into existing Things to do groups, capped the strain at home at one pastime a year, fixed band text for members who had left and added [obituary lines](src/lateLife/pastimes.ts). These remain the contributor’s area.
- **A working life.** From 18, **Work → Your working life** gives every ordinary job a boss, rival, friend and sometimes a trainee, eight ways to work and seven things to go after. Being out of work or blacklisted has its own menu. Saved in `s.working`. Scenes sit in `src/working/trades/` by career, and `edge()` moves promotion odds. [Working](src/working/index.ts) · [Tests](tests/working.test.ts)
- **Something to believe in.** From 18, join a bellhouse, live in the Quiet House, heal people on stage, follow the Bright Field, start a movement or argue against all of it. Living in replaces your job, home and savings until you leave. Saved in `s.belief`; `communal` means you live in and `vocation` means it is your work. [Belief](src/belief/index.ts) · [Tests](tests/belief.test.ts)
- **Somewhere else.** From 18, move to one of several invented places for work, study, love, debts or retirement. Visas, language, local work and the people left behind carry on each year. Saved in `s.abroad`; `current` in `src/abroad/state.ts` means they live there now, and local systems must check it. You can’t emigrate while a movement needs you, or join one abroad. [Abroad](src/abroad/index.ts) · [Tests](tests/abroad.test.ts)
- **Friends and enemies.** From 19, keep a circle of up to six friends who live their own lives, choose what kind of friend to be, and settle things with enemies. Friends fade slowly while you live abroad or in a movement. Saved in `s.friends`. [Friends](src/friends/index.ts) · [Tests](tests/friends.test.ts)
- **A new look (D139).** The game opens on a title screen and changes colour as you age. Four tabs sit above one wide **Turn 25** button, Things to do has coloured groups, and a sideways or desktop screen adds stats, shortcuts and close friends beside the journal. Tap your face to change it. Settings has light and dark. How to play is a short placeholder for a tutorial. Colours come from `--stage` in [style.css](src/style.css) and [stage.ts](src/look/stage.ts). New activities need a group in [ActivityFinder](src/ActivityFinder.tsx). Browser tests skip the title through `years-title`. [Look](src/look/drawing.ts) · [Tests](tests/look.test.ts) · [Browser route](e2e/title.pw.ts)
- **Flirting (D141).** People pages show bars for closeness, trust, love and lust. Flirt with your school friend or whoever you’ve met, seduce them without dating and answer for it next year. Saved in `s.sparks`, by person. [Flirting](src/relationships/flirting.ts) · [Tests](tests/flirting.test.ts)
- **Detailed loving mode and After Dark (D142).** Hidden behind five presses of the NSFW switch. Scenes run from `s.bed`, toys live in `s.toys` and the mode is `s.frank`. [Scenes](src/relationships/bedroom.ts) · [Shop](src/relationships/afterDark.ts) · [Tests](tests/bedroom.test.ts)
- **On the land.** From 18, farm cattle, bees, truffles, ostriches or vines, run a co-operative or smallholding, or live off other people’s land. Neighbours, a banker, a baron and a mine all want something. A child who wants the farm can carry on with it. Actions start `land:` and it’s saved in `s.land`. [Land](src/land/index.ts) · [Tests](tests/land.test.ts) · [Route](e2e/land.pw.ts)
- **How much happens (D143).** New random scenes should check `quietYear(s, mine)` from [storyMix](src/storyMix.ts) after their promised follow-ups. [Tests](tests/pace.test.ts)
- **The con.** From 18, live one of ten lies, from fake doctor to art forger to two secret families. Your cover story frays, an investigator follows you and it can last, collapse or come true. Code is in `src/mask` because Windows reserves the name `con`. Actions start `mask:` and it’s saved in `s.con`. [Con](src/mask/index.ts) · [Tests](tests/mask.test.ts) · [Route](e2e/mask.pw.ts)
- **Student life.** From university, choose what sort of student to be and where to live, then aim for a first, the union, an occupation or an essay business. Expulsion, a doctorate and an academic career can follow. Actions start `quad:` and it’s saved in `s.student`. [Student](src/student/index.ts) · [Tests](tests/student.test.ts) · [Route](e2e/student.pw.ts)
- **Where you live matters.** Taking on land moves you into the farmhouse: running costs, no rent. Leaving a country asks what happens to a partner you met there, saved as `love` on that stay. Debt can’t run away abroad. Fourteen scenes about homes live in [rooms](src/rooms/scenes.ts), including a big house bought with hidden money. Use `sharesHome`, `faraway` and `currentHousing` from [shared](src/relationships/shared.ts) instead of comparing `s.home`. `node`-run farm figures come from [land-balance](scripts/land-balance.ts). [Tests](tests/homes.test.ts)
- **Doing good.** From 16, pick one of seven causes, from a masked patrol to unsigned envelopes, and a reason for it: love, guilt, applause or tax. Balance reach, strain, scandal and a helper’s trust. Seven endings can come back 20 years later. Actions start `good:` and it’s saved in `s.good`. [Causes](src/good/state.ts) · [Tests](tests/good.test.ts)
- **At sea.** From 16, take one of seven berths, from a trawler to stowing away, and rise to captain, owner or a fleet, or refuse to rise. Long voyages cost jobs, leases and trust at home. Eight endings can come back 20 years later. Actions start `sea:` and it’s saved in `s.sea`. [Ships](src/sea/state.ts) · [Tests](tests/sea.test.ts)
- **A life’s work.** From 16, chase one of eight obsessions, from a tide-powered fridge to a lake giant. Each needs five steps against a rival who may get there first. You can take a patron’s money, fake results, steal the rival’s, or keep the discovery secret, and each pursuit can come back 20 years later. Actions start `quest:` and it’s saved in `s.quest`. [Pursuits](src/quest/projects.ts) · [Tests](tests/quest.test.ts)
- **Lives that hold together.** A pass over 30 played lives fixed contradictions between paths, added twelve scenes where paths meet (`cross.ts` in `src/mask/`, `src/land/` and `src/belief/`), and limits debt interest to the first $60,000. `vary` in [wording](src/wording.ts) now treats the same line about a different person as already seen. [Tests](tests/crossPaths.test.ts)
- **Private eye.** From 18, run a detective agency with 15 cases to solve from their clues, over up to three years each. Name the wrong person twice and you lose the licence. Planting evidence, selling notes and covering for people come back later, and the tram case opens over 20 years. Each case always has the same culprit. Actions start `eye:` and it’s saved in `s.eye`. [Cases](src/eye/cases.ts) · [Tests](tests/eye.test.ts) · [Route](e2e/eye.pw.ts)
- **New paths meet the old ones.** Sixteen scenes where the sea, a life’s work or a cause meets another path, saved in `s.crossed`. `pathBirthday` in [cross](src/cross/index.ts) gives those three one shared place in the year. A nine-month voyage takes the whole year, so check `atSea(s)` before offering work on land. Sea pay is lower for captains and owners. **Things to do → Whole paths** lists the long paths, and a new one needs a line in `paths` in [ActivityFinder](src/ActivityFinder.tsx). [Whole-life script](scripts/whole-lives.ts) · [Tests](tests/cross.test.ts)
- **Filthy rich.** Opens at $3 million, counting half of any company, and remembers where the money came from. Own a great house, an island, a yacht, a plane, paintings or a newspaper, hire people, choose one of five ways to be rich, and fall below $750,000 and carry on. 98 scenes, five endings and five wills. About 35% of lives given wholly to a company get there, and 2% or less of ordinary ones. Actions start `rich:` and it’s saved in `s.rich`. [Wealth](src/rich/state.ts) · [Tests](tests/rich.test.ts) · [Balance script](scripts/rich-balance.ts) · [Route](e2e/rich.pw.ts)
- **Playing the markets.** From 18, read the evidence on two or three things a year, pick a side and decide how much to risk. Facts are always true and gossip means nothing. Careful play beats the ordinary fund 60% of the time. Run other people’s money, bet against the home loans or get caught inventing statements. Actions start `market:`, because `trade:` belongs to [invest](src/invest.ts), and it’s saved in `s.market`. [Prices](src/market/prices.ts) · [Tests](tests/market.test.ts) · [Balance script](scripts/market-balance.ts) · [Route](e2e/market.pw.ts)
- **Working nights.** With NSFW on, from 21, dance at a club, be paid company, run a subscription page, answer a phone line or buy the building. It’s about money, privacy, your own rules and who gets to know (D57), and it’s never explicit. With the switch off, a job you already have reads as “Private work”, search and the finder hide the path, and only urgent choices appear, in neutral words. Actions start `nights:`, because `night:` belongs to the [radio slot](src/nightShow.ts), and it’s saved in `s.nights`. [State](src/nights/state.ts) · [Tests](tests/nights.test.ts) · [Balance script](scripts/nights-balance.ts) · [Route](e2e/nights.pw.ts)
- **Quieter family years (D143).** Love, children, work, friends and the street share one unprompted scene a year, and whoever has waited longest goes first. Add a new everyday scene through `homely` in [life](src/life.ts), and mark a story `soon` if it follows from something already under way. A child at home who’s had no scene for four years goes before a path. A year that asks nothing gets a line from [ordinary](src/ordinary.ts). [Turns](src/turns.ts) · [Tests](tests/turns.test.ts) · `pace` in the [whole-life script](scripts/whole-lives.ts)
- **Dark mode is the default (D144).** A saved choice in Settings → Appearance still wins.
- **Spies and diplomats.** From 18, take a posting at the Orvela desk beside your ordinary job, by one of seven ways in. Look after three sources, find who’s leaking the minutes, settle the trawler crisis, sell papers or defect. 54 scenes, seven endings, and an archive that opens after 25 years. About 29% of birthdays while you serve and 7% afterwards. Actions start `spy:` and it’s saved in `s.spy`. [Desk](src/spy/desk.ts) · [Scenes](src/spy/scenes.ts) · [Tests](tests/spy.test.ts) · [Route](e2e/spy.pw.ts)
- **A screen that feels alive (D145).** Work, People, Money and Things to do are full screens in their own colours (`screens` in [main](src/main.tsx)). [parts](src/look/parts.ts) splits every option into a name, details and tags, so keep writing labels as “Name · detail · $60 · 20 energy”. A new activity needs a picture in `byId` in [Glyph](src/look/Glyph.tsx), and a new menu needs its pictures in [menuPictures](src/look/menuPictures.ts). Add the drawing’s name to the list in Glyph as well. Faces, person descriptions, stat pages and the numbers that float past are in `src/look/`. [Tests](tests/parts.test.ts) · [Route](e2e/screens.pw.ts) · [What’s next](docs/design/play.md#a-screen-that-feels-alive)
- **Under one roof.** From 18, choose house rules, take in a housemate and run street campaigns from rent strikes to squats. Saved in `s.roof`. [Roof](src/roof/index.ts) · [Tests](tests/roof.test.ts) · [Route](e2e/roof.pw.ts)
- **Scripted browser tests** that start a new life call `pinSeed` from `e2e/pinSeed.ts`. Without it a random childhood scene can interrupt them.
- **Version 0.3.** Raise `version` in `package.json` for the next release. The last number then restarts and counts merges to `main`.
- **Settings.** The NSFW switch sits last, with no description, at the owner’s request.

**Browser test tip.** After an action that saves, wait for its dialog or journal entry before reloading the page or pressing the next button. The game ignores presses while it saves. This has failed three times on GitHub Actions while passing locally.

**Direction from the owner, 31 December 2026 (D138).** Recent batches drifted into small, cosy one-off stories. Build whole paths instead. Read [the vision](AGENTS.md#know-the-vision-first) first.

**Suggested next.** Start with any playtest notes from the owner. Then build these in order.

1. Being built now: astronaut and Antarctic researcher (`orbit:`).
2. Reporter, and other rare jobs the design promises.
3. A life with several paths at once still asks for a decision on about 88–92% of birthdays on Normal, and hears little from work and friends.
4. Build on the first-life tips in [Tips](src/look/Tips.tsx), then whatever is still missing from [the design](docs/design/play.md).

## Where to look

- [Playing guide](docs/playing.md) and [playtest routes](docs/playtests.md) cover controls and reproducible journeys. [Play online](https://ktr6789.github.io/Life-Sim/) or [preview locally](docs/development.md#development-checks).
- [Architecture](ARCHITECTURE.md#current-simulation-and-storage) maps the seeded simulation, offline interface and v3 saves with v1/v2 upgrades. Keep old saves readable. New optional fields need validation and a save/resume test.
- Recent family and work systems include two children with separate care and inheritance, sibling continuity across generations, workplace mentoring and references. Books can become films. Council service opens parliamentary campaigns, and reforms affect fees and pensions. Hearing support links regional care, workplace access and costs.
- [Known issues](KNOWN_ISSUES.md) tracks limitations. Physical phone installation, screen readers, storage pressure and long-term balance still need hands-on verification. Check GitHub Actions for the exact commit and Settings for the deployed version.

## Art and publishing

The owner prefers art made by people under a free licence, and wants to know which is which (D140). [Art credits](docs/art-credits.md) lists every piece. Nothing in the game is an AI-generated picture. The production build emits `licenses.txt` with every licence and caches it offline.
