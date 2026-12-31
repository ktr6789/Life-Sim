import { test, expect } from "@playwright/test";
import { pinSeed } from "./pinSeed";
test("keep a first achievement when replacing a life offline and separate the sandbox", async ({
  page,
  context,
}) => {
  await pinSeed(page);
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  for (const label of [
    "Start school at 5",
    "Decide",
    "Draw a treasure map together",
  ])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button("Settings").click();
  await button("New life").click();
  await page.getByLabel("Your name").fill("Miro");
  await button("Replace and start again").click();
  await expect(button(/Miro 0/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Settings").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button("Achievements").press("Enter");
  await expect(dialog).toContainText("Standard · 1 earned");
  await expect(dialog).toContainText("★ Under the fig tree");
  await expect(dialog).toContainText("Common · Age 5");
  await expect(dialog).not.toContainText("Double feature");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.getByLabel("Show sandbox records").check();
  await expect(dialog).toContainText("Sandbox · 0 earned");
  await expect(dialog).not.toContainText("★");
});
