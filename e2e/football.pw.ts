import { test, expect } from "@playwright/test";
test("resume a football match offline and finish the same contract", async ({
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
  for (const name of [
    "Skip to 18",
    "Choose your path",
    "Work at the café",
    "Things to do",
    "Play local football",
    /Sign for .* per appearance/,
    /Practise finishing/,
    "Play a balanced match",
  ])
    await button(name).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(/Match 2 of 6/);
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("Glass Bay");
  for (let match = 3; match <= 6; match++) {
    await button("Play a balanced match").press("Enter");
    await expect(dialog).toHaveAccessibleName(
      new RegExp("Match " + match + " of 6"),
    );
  }
  await expect(dialog).toContainText("89th minute");
  const chance = await dialog.innerText();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  expect(await dialog.innerText()).toBe(chance);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Shoot for the near post/).press("Enter");
  await expect(dialog).toHaveAccessibleName("Season complete");
  await expect(dialog).toContainText("You aimed for the near post");
  await expect(dialog).toContainText("Coast League standings");
  await expect(dialog).toContainText("Rivergate derby");
  await expect(dialog).toContainText("National League offer");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Back to life").click();
  await button("Things to do").click();
  await expect(button("Play local football")).toHaveCount(0);
  await expect(dialog).toContainText("Local football");
  await button("Close").click();
  await button(/^Turn \d+$/).click();
  await expect(button(/Arun Das 19/)).toBeVisible();
  await button("Things to do").click();
  await button("Play local football").click();
  await button(/Transfer to Sydney Kestrels/).press("Enter");
  await expect(dialog).toContainText("North Quay");
  await page.reload();
  await button("Decide").press("Enter");
  await expect(dialog).toContainText("$900 per appearance");
  await button(/Finish season/).press("Enter");
  await expect(dialog).toContainText("National League standings");
});
