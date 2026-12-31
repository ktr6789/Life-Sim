import { expect, test } from "@playwright/test";

test("a pet, care costs and an afternoon together survive offline backup and restore", async ({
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
  const choose = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await choose(
    "Skip to 18",
    "Choose your path",
    "Train as an electrician",
    "Things to do",
    "Visit the animal shelter",
    /Adopt a cat/,
  );
  await expect(page.getByRole("main")).toContainText("You adopted Miso");
  await choose("People", "Spend time with Miso");
  await expect(button("Build a cardboard maze")).toBeVisible();
  await page.reload();
  await choose("Settings", "Backups");
  const download = page.waitForEvent("download");
  await button("Download backup").click();
  const file = await (await download).path();
  await choose(
    "Close",
    "Decide",
    "Decide later",
    "People",
    "Find a new home for Miso",
    "Confirm the new home",
  );
  await expect(page.getByRole("main")).toContainText("favourite blanket");
  await choose("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles(file);
  await button("Replace and restore").press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button("Decide")).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await button("Invite Maya along").press("Enter");
  await expect(page.getByRole("main")).toContainText("mostly nose");
  await choose("Money");
  await expect(page.getByRole("dialog")).toContainText(
    "Care for Miso · $80 per month",
  );
  await choose("Close", "People");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Miso · Pet cat");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});
