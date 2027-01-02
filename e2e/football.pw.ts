import { expect, test } from "@playwright/test";
import { start } from "../src/life";
import { exportBackup } from "../src/save";

test("play some of a season, live the rest of the year, and finish before the birthday", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  for (const name of [
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "Things to do",
    "Football",
  ])
    await button(name).click();
  await expect(dialog).toContainText("Overall");
  await fits();
  await button(/^See this year’s contracts/).click();
  await button(/^Sign for .* per appearance/).click();
  await expect(dialog).toHaveAccessibleName(/Match 1 of 6/);
  await button(/^(Play the match|Watch from the bench)/).click();
  await button("Close").click();
  // The season’s put down, so the year is still yours.
  await expect(page.getByRole("main")).toContainText("matches to go");
  await button(/^Turn 19$/).click();
  await expect(page.getByRole("alert")).toContainText(
    "Finish your football season before you turn 19",
  );
  await button("Things to do").click();
  await button("Go running").click();
  await expect(page.getByRole("main")).toContainText("running group");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button(/^Play on/).press("Enter");
  await fits();
  // Whatever’s on the pitch, finish it and then the season.
  const skip = button("Skip to full time");
  await expect(skip.or(button("Skip to the end of the season"))).toBeVisible();
  if (await skip.isVisible()) await skip.press("Enter");
  await button("Skip to the end of the season").press("Enter");
  await expect(dialog).toHaveAccessibleName("Season complete");
  await expect(dialog).toContainText("Coast League standings");
  await fits();
  await button("Back to life").click();
  await button(/^Turn 19$/).click();
  await expect(button(/^Jo 19|19 ·/).first()).toBeVisible();
});

test("a child trains, joins a team and answers a key moment by keyboard", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const child = { ...start(42, "Jo"), age: 8, energy: 90, choice: null };
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "child.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(child)),
  });
  await press("Replace and restore");
  await expect(button(/^Turn 9$/)).toBeVisible();
  await expect(dialog).toBeHidden();
  await press("Things to do");
  await press("Basketball");
  await press("Train");
  await press(/^Handling/);
  // A press while the last one is saving is ignored.
  await expect(dialog).toContainText("1 more session");
  await press("Back");
  await press(/^Play for Leisure Centre Two Juniors/);
  await press("Play the match");
  const choices = dialog.locator("button.pick");
  await expect(choices.first()).toContainText("% chance");
  await expect(dialog.locator("svg.field")).toBeVisible();
  const was = await dialog.innerText();
  await choices.first().press("Enter");
  await expect(dialog.locator(".said")).not.toBeEmpty();
  expect(await dialog.innerText()).not.toBe(was);
});
