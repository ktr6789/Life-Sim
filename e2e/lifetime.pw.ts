import { expect, test } from "@playwright/test";
import { pinSeed } from "./pinSeed";
import { readFile } from "node:fs/promises";

test("finish an offline life from birth, carrying the fair to retirement and starting again", async ({
  page,
  context,
}) => {
  // A whole life takes over a minute on a busy computer.
  test.setTimeout(150000);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const choose = async (option: string, entry: RegExp) => {
    await button(option).click();
    await expect(page.getByRole("main")).toContainText(entry);
  };
  const ageTo = async (from: number, to: number) => {
    for (let age = from + 1; age <= to; age++) {
      await button(/^Turn \d+$/).click();
      await expect(
        page.getByRole("button", { name: new RegExp("Arun Das " + age + " ") }),
      ).toBeVisible();
    }
  };
  await pinSeed(page);
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await button("Start school at 5").click();
  await button("Decide").click();
  await choose("Mark out a race track", /raced Maya/);
  await button("People").click();
  await page.getByRole("button", { name: /School friend/ }).click();
  await button("Catch up with Maya").click();
  await choose("Race round the playground", /who was winning/);
  await button("People").click();
  await page.getByRole("button", { name: /Mum/ }).click();
  await choose("Spend time together", /folding paper boats/);
  await ageTo(5, 9);
  await button("Decide").click();
  await choose("Share the job with Maya", /busiest stall/);
  await ageTo(9, 12);
  await button("Decide").click();
  await choose("Train with the relay team", /baton/);
  await ageTo(12, 13);
  await expect(page.getByRole("main")).toContainText("The lunch break");
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("rematch");
  await choose("Race to the library steps", /best of three/);
  await ageTo(13, 15);
  await button("Decide").click();
  await choose("Work at the bakery · save $1,200 a year", /apron/);
  await ageTo(15, 17);
  await page.reload();
  await button("Decide").click();
  await choose("Organise the relay", /shoelace/);
  await ageTo(17, 18);
  await button("Choose your path").click();
  await choose("Train as an electrician", /Apprentice electrician/);
  await button("Work").click();
  await expect(page.getByRole("dialog")).toContainText(
    "Next role · Electrician",
  );
  await expect(page.getByRole("dialog")).toContainText("automatically at 22");
  await expect(button("Ask for a promotion")).toHaveCount(0);
  await button("Return to the bakery").press("Enter");
  // Work already contains "bakery". Wait for the saved decision before reloading.
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Return to the bakery",
  );
  await page.reload();
  await button("Decide").press("Enter");
  await page.setViewportSize({ width: 320, height: 640 });
  const enlarged = await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page
      .getByRole("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await button("Train the new starter · +10 skills").press("Enter");
  await expect(page.getByRole("main")).toContainText(/first tray/);
  await enlarged.evaluate((el) => el.remove());
  await button("Work").click();
  await expect(button("Return to the bakery")).toHaveCount(0);
  await button("Close").click();
  await button("Things to do").click();
  await button("Join the community 5K").press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Five kilometres by the bay",
  );
  await expect(page.getByRole("dialog")).toContainText("relay team");
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Run together with Maya", /crossed the line together/);
  await button("Things to do").click();
  await expect(button("Go running")).toHaveCount(0);
  await button("Close").click();
  await button("People").click();
  await page.getByRole("button", { name: /School friend/ }).click();
  await button("Have a heart-to-heart").click();
  await choose("Read one together and keep it private", /stories private/);
  await ageTo(18, 19);
  const peer = page.getByRole("button", { name: /Acquaintance/ });
  await button("People").click();
  await peer.click();
  await choose("Get to know each other", /embarrassing stories/);
  await button("People").click();
  await peer.click();
  await choose("Team up for trivia", /octopus/);
  await button("Things to do").click();
  await button("Plan a group dinner").press("Enter", { timeout: 3000 });
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "Dinner for three",
  );
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Maya and Jamie");
  await choose("Host a potluck · 40 energy", /three different desserts/);
  await button("Things to do").click();
  await expect(button("Plan a group dinner")).toHaveCount(0);
  await button("Close").click();
  await ageTo(19, 20);
  await button("Decide").click();
  await choose("Offer the spare room", /gave Maya/);
  await button("People").click();
  await page.getByRole("button", { name: /Jamie.*Friend/ }).click();
  await choose("Walk the coastal track", /looking for whales/);
  await button("People").click();
  await page.getByRole("button", { name: /School friend/ }).click();
  await expect(button("Run a relay in the park")).toBeVisible();
  await choose("Meet for an early breakfast", /first night in weeks/);
  await button("Things to do").click();
  await button("Plan a group dinner").click();
  await expect(page.getByRole("dialog")).toContainText("left in savings");
  await choose("Book a table · $180 · 20 energy", /dinner tradition/);
  await page.reload();
  await button("People").click();
  await page.getByRole("button", { name: /School friend/ }).click();
  await expect(button("Have a heart-to-heart")).toBeVisible();
  await expect(button("Run a relay in the park")).toHaveCount(0);
  await expect(button("Catch up with Maya")).toHaveCount(0);
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "talked about the spare key over breakfast",
  );
  await button("Close").click();
  await ageTo(20, 21);
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("octopus");
  await choose("Enter as a team (20 energy)", /squid/);
  await button("People").click();
  await page.getByRole("button", { name: /Jamie.*Friend/ }).click();
  await expect(button("Ask out Jamie")).toBeVisible();
  await expect(button("Walk the coastal track")).toHaveCount(0);
  await button("Close").click();
  await ageTo(21, 23);
  await button("Decide").click();
  await page.setViewportSize({ width: 320, height: 640 });
  const largeText = await page.addStyleTag({ content: "html{font-size:200%}" });
  const housing = page.getByRole("dialog");
  expect(await housing.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  const share = button("Move in with Maya · $1,000/mo");
  await expect(share).toHaveAccessibleDescription("$1,280 left each month");
  await expect(button("Rent a studio · $1,800/mo")).toHaveAccessibleDescription(
    "$480 left each month",
  );
  await expect(
    button("Move with family · $600/mo"),
  ).toHaveAccessibleDescription("$1,680 left each month");
  await share.press("Enter");
  await expect(page.getByRole("main")).toContainText("settled into");
  await largeText.evaluate((el) => el.remove());
  await button("Money").click();
  await expect(page.getByRole("dialog")).toContainText(
    "$1,280 left each month",
  );
  await expect(page.getByRole("dialog")).toContainText("$15,360");
  await button("Close").click();
  await button("People").press("Enter");
  await page
    .getByRole("button", { name: /School friend.*Flatmate/ })
    .press("Enter");
  await button("Talk about chores").press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "The last clean mug",
  );
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Make a washing-up roster", /fridge door/);
  await ageTo(23, 24);
  await button("Money").click();
  await button("Compare homes").press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Compare homes");
  await expect(share).toHaveCount(0);
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Rent a studio · $1,800/mo", /Monthly living costs are \$3,500/);
  await button("Money").click();
  await expect(page.getByRole("dialog")).toContainText("$480 left each month");
  await expect(button("Compare homes")).toHaveCount(0);
  await button("Close").click();
  await button("People").click();
  await expect(
    page.getByRole("button", { name: /School friend/ }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Flatmate/ })).toHaveCount(0);
  await page.getByRole("button", { name: /Jamie.*Friend/ }).click();
  await button("Host trivia together").press("Enter", { timeout: 3000 });
  await expect(page.getByRole("main")).toContainText("picture round");
  await page.reload();
  await button("People").click();
  await page.getByRole("button", { name: /Jamie.*Friend/ }).click();
  await expect(button("Walk the coastal track")).toHaveCount(0);
  await expect(button("Host trivia together")).toHaveCount(0);
  await choose("Ask about the quiz night", /quiz night/);
  await ageTo(24, 25);
  await button("Decide").click();
  await expect(page.getByRole("dialog")).toContainText("relay");
  await choose("Run the event · earn $500", /earned \$500/);
  await button("People").click();
  await page.getByRole("button", { name: /Jamie.*Friend/ }).click();
  await choose("Team up for trivia", /lemon myrtle/);
  for (const [index, detail] of [
    /cardboard cyclists/,
    /on a roof/,
    /released a game/,
  ].entries()) {
    await button("Things to do").click();
    await choose(`Work on your game (${index + 1}/3)`, detail);
    await ageTo(25 + index, 26 + index);
  }
  await expect(page.getByRole("main")).toContainText("A letter from a player");
  await page.reload();
  await button("Decide").press("Enter");
  await choose(
    "Invite the player to test a fix together (20 energy)",
    /striped gate/,
  );
  await choose("Skip quiet years", /One more play/);
  await button("Decide").click();
  await choose("Just go along for fun", /other people's games/);
  await choose("Skip quiet years", /Five minutes at the mic/);
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Practise together before the reading", /kitchen table/);
  await choose("Skip quiet years", /A shoebox of photos/);
  await button("Decide").click();
  await choose("Record the stories and promise to edit them", /recorded Mum/);
  await page.reload();
  await button("People").click();
  await page.getByRole("button", { name: /Mum/ }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Edit the recordings by age 40",
    { timeout: 2000 },
  );
  await button("Close").click();
  await choose("Skip quiet years", /The reunion is tomorrow/);
  await page.reload();
  await button("Decide").click();
  await choose(
    "Stay up and finish the edit (40 energy)",
    /shouting corrections/,
  );
  await button("People").click();
  await page.getByRole("button", { name: /Mum/ }).click();
  await expect(page.getByRole("dialog")).not.toContainText(
    "Edit the recordings",
  );
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "edited recordings at the reunion",
  );
  await button("Close").click();
  await choose("Skip quiet years", /A book launch/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Ages 41–43" })).toBeVisible();
  await button("Search journal").click();
  await page.getByRole("searchbox").fill("42");
  await page
    .getByRole("button", { name: /Ages 41–43/ })
    .press("Enter", { timeout: 3000 });
  await expect(page.getByRole("heading", { name: "Ages 41–43" })).toBeFocused();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Last Bus to Bronte");
  await choose("Introduce Maya (20 energy)", /first book/);
  await button("People").click();
  await page.getByRole("button", { name: /School friend/ }).click();
  await choose("Have a heart-to-heart", /bus driver/);
  await choose("Skip quiet years", /A paper boat rematch/);
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Mum");
  await choose("Race Mum again (20 energy)", /finish line/);
  await choose("Skip quiet years", /could use some help at home/);
  await choose("Skip quiet years", /A familiar name/);
  await page.reload();
  await button("Decide").click();
  await choose("Coach the new organisers", /referee/);
  await button("People").click();
  await page.getByRole("button", { name: /Dad/ }).click();
  await button("Plan help at home").click();
  await expect(page.getByRole("dialog")).toContainText(
    "groceries and appointments",
  );
  await page.reload();
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await choose("Visit each week · 20 energy", /shopping every week/);
  await choose("Skip quiet years", /Dad passed away this year/);
  await button("Remember and settle the estate").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("savings account");
  await button("Decide later").press("Enter");
  await choose("Skip quiet years", /Mum could use some help at home/);
  await choose("Skip quiet years", /Mum passed away this year/);
  await choose("Skip quiet years", /You retired/);
  await button("Work").click();
  await expect(page.getByRole("dialog")).toContainText(
    "Apprentice electrician → Electrician",
  );
  await expect(button("Take a course")).toHaveCount(0);
  await button("Return to work").press("Enter", { timeout: 3000 });
  await expect(page.getByRole("dialog")).toHaveAccessibleName("One more job");
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Electrician");
  await expect(button("Take the contract · $1,200")).toBeVisible();
  await choose("Mentor a newcomer", /apprentice named Kit/);
  await button("Work").click();
  await expect(button("Return to work")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toContainText("$2,740 per month");
  await button("Close").click();
  await button("Things to do").click();
  await button("Plan a group dinner").click();
  await expect(page.getByRole("dialog")).toContainText("offered to host");
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Let them host · free · 20 energy", /retirement quiz/);
  await button("People").click();
  await page.getByRole("button", { name: /Mum/ }).click();
  await choose("Revisit a memory", /Mum's voice/);
  const viewport = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 640 });
  const recipeText = await page.addStyleTag({
    content: "html{font-size:200%}",
  });
  await button("People").press("Enter");
  const people = page.getByRole("dialog");
  const mum = people.getByRole("button", { name: /Mum/ });
  const dad = people.getByRole("button", { name: /Dad/ });
  await expect(mum).toContainText("Recipe tin available");
  await expect(dad).toContainText("Recipe tin available");
  expect(await people.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await mum.press("Enter");
  await expect(button("← All people")).toBeFocused();
  await button("Open the family recipe tin").press("Enter");
  await expect(page.getByRole("main")).toContainText(/lemon slice/);
  await recipeText.evaluate((el) => el.remove());
  if (viewport) await page.setViewportSize(viewport);
  await page.reload();
  // Replenish energy so the missing cue cannot be explained by exhaustion.
  await ageTo(65, 66);
  await button("People").click();
  await expect(people).not.toContainText("Recipe tin available");
  await dad.press("Enter");
  await expect(button("Open the family recipe tin")).toHaveCount(0);
  await button("Remember and settle the estate").press("Enter");
  await expect(people).toContainText("shopping lists");
  await choose(
    "Donate your share to the neighbourhood kitchen",
    /in memory of Dad/,
  );
  await choose("Skip quiet years", /The time capsule/);
  await expect(page.getByRole("main")).toContainText("message from Kit");
  await button("Decide").click();
  await expect(page.getByRole("dialog")).toContainText("kids you coached");
  await choose("Go back with Maya", /class roll/);
  await button("Things to do").click();
  await button("Plan a trip with Maya").press("Enter", { timeout: 3000 });
  await expect(page.getByRole("dialog")).toHaveAccessibleName(
    "A trip together",
  );
  await page.reload();
  await button("Decide").press("Enter");
  const tripText = await page.addStyleTag({ content: "html{font-size:200%}" });
  const trip = page.getByRole("dialog");
  await expect(trip).toContainText("left in savings");
  await expect(button("Harbour ferry · free")).toBeVisible();
  expect(await trip.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Overnight train · $800").press("Enter");
  await expect(page.getByRole("main")).toContainText("sleeper cabin");
  await tripText.evaluate((el) => el.remove());
  await button("Things to do").click();
  await expect(button("Plan a trip with Maya")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toContainText("Melbourne");
  await button("Close").click();
  await ageTo(70, 73);
  await page.reload();
  await button("Decide").press("Enter");
  await expect(page.getByRole("dialog")).toContainText("class roll");
  await choose("Publish without my name", /leave off your name/);
  await ageTo(73, 75);
  await expect(page.getByRole("main")).toContainText("unsigned");
  await ageTo(75, 76);
  await button("Decide").click();
  await choose("Manage on my own · 65 energy", /own pace/);
  await ageTo(76, 80);
  await page.reload();
  await button("Decide").press("Enter");
  await choose("Leave savings to your old school", /named your old school/);
  await ageTo(80, 84);
  await expect(page.getByText(/You died peacefully/)).toBeVisible();
  await page.reload();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await expect(button("Life story")).toBeVisible({ timeout: 3000 });
  await button("Life story").press("Enter");
  const story = page.getByRole("dialog", { name: "Life story" });
  await expect(story).toContainText("Arun Das");
  await expect(story).toContainText("went to your old school");
  await expect(story).toContainText("84 years");
  await expect(story).toContainText("bakery");
  await expect(story).toContainText("community 5K");
  await expect(story).toContainText("school magazine");
  await expect(story).toContainText("Electrician");
  await expect(story).toContainText("apprentice named Kit");
  await expect(story).toContainText("postcard from Melbourne");
  await expect(story).toContainText("Studio");
  await expect(story).toContainText("edited recordings at the reunion");
  await expect(story).toContainText("family recipe tin");
  await expect(story).toContainText("1 year of support at home");
  await expect(story).toContainText("inheritance to the neighbourhood kitchen");
  await expect(story).toContainText("paper boat rematch");
  await expect(story).toContainText("Last Bus to Bronte");
  await expect(story).toContainText("spare key over breakfast");
  await expect(story).toContainText("washing-up roster");
  await expect(story).toContainText(
    "A player helped you test the striped gate.",
  );
  await expect(story).toContainText("trivia team came second");
  await expect(story).toContainText("dinner tradition");
  await expect(story).toContainText("hosted a retirement dinner");
  await expect(story).toContainText("looked for whales on the walk to Bronte");
  await expect(story).toContainText("blind tasting");
  await expect(story).toContainText("won trivia by one point");
  await expect(story).toContainText("hosted a quiz night");
  const download = button("Download life story");
  await expect(download).toBeVisible({ timeout: 3000 });
  const exportStory = async () => {
    const pending = page.waitForEvent("download");
    await download.press("Enter");
    const file = await pending;
    expect(file.suggestedFilename()).toMatch(/\.txt$/);
    return readFile(await file.path(), "utf8");
  };
  const text = await exportStory();
  expect(text).toContain("went to your old school");
  expect(text).toContain("Arun Das");
  expect(text).toContain("school magazine");
  expect(text).toContain("Electrician");
  expect(text).toContain("apprentice named Kit");
  expect(text).toContain("postcard from Melbourne");
  expect(text).toContain("hosted a quiz night");
  expect(text).toContain("dinner tradition");
  expect(text).toContain("hosted a retirement dinner");
  expect(text).toContain("family recipe tin");
  expect(text).toContain("edited recordings at the reunion");
  expect(text).toContain("paper boat rematch");
  expect(text).toContain("Last Bus to Bronte");
  expect(text).not.toContain("You died peacefully");
  expect(text).not.toContain("Download life story");
  expect(await story.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.keyboard.press("Escape");
  await expect(button("Life story")).toBeFocused();
  await button("New life").click();
  await expect(
    page.getByLabel("Keep this life story on this device"),
  ).toBeChecked();
  await page.getByLabel("Your name").fill("Jo");
  expect(await exportStory()).toBe(text);
  await expect(page.getByLabel("Your name")).toHaveValue("Jo");
  await button("Replace and start again").click();
  await expect(button("Start school at 5")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Jo", { exact: true })).toBeVisible();
  await expect(button("Life story")).toHaveCount(0);
  await button("Settings").click();
  await button("Finished lives").press("Enter");
  const archive = page.getByRole("dialog", { name: "Finished lives" });
  const search = archive.getByRole("searchbox");
  await search.fill("missing name");
  await expect(archive).toContainText("No matching stories");
  await search.fill("electrician");
  await archive
    .locator("summary")
    .filter({ hasText: "Arun Das" })
    .press("Enter");
  await expect(archive).toContainText("postcard from Melbourne");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(await archive.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  expect(await exportStory()).toBe(text);
  await button("Delete story").click();
  await button("Keep story").click();
  await button("Delete story").click();
  await button("Confirm deletion").click();
  await expect(archive).toContainText("No finished lives saved yet.");
  await page.reload();
  await expect(page.getByText("Jo", { exact: true })).toBeVisible();
  await button("Settings").click();
  await button("Finished lives").click();
  await expect(archive).toContainText("No finished lives saved yet.");
  await button("Close").click();
  await button("Settings").click();
  await button("New life").click();
  await expect(download).toHaveCount(0);
  await expect(page.getByText(/class roll/)).toHaveCount(0);
});
