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
  const notice = page.getByRole("status").filter({ hasText: "Achievement" });
  await expect(notice).toContainText("Achievement earned Under the fig tree");
  // It sits over the page without getting in the way, and goes by itself.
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
  await expect(dialog).toContainText("1 earned across all your lives");
  const latest = dialog.getByRole("listitem").filter({ visible: true });
  await expect(latest).toHaveCount(1);
  await expect(latest).toContainText("Under the fig tree");
  await expect(latest).toContainText("Common · Age 5");
  await expect(dialog).not.toContainText("Double feature");
  const fits = () =>
    dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
  const group = dialog.locator("summary").filter({ hasText: "Growing up" });
  await expect(group).toContainText("1 of 12");
  await group.focus();
  await page.keyboard.press("Enter");
  const inside = group.locator("..").getByRole("listitem");
  await expect(inside).toHaveCount(12);
  await expect(inside.first()).toContainText("Under the fig tree");
  await expect(inside.nth(1)).toContainText("Not earned");
  expect(await fits()).toBe(true);
  await page.keyboard.press("Tab");
  await expect(
    dialog.locator("summary").filter({ hasText: "Nine to five" }),
  ).toBeFocused();
  await dialog.locator("details").evaluateAll((all) => {
    for (const d of all) (d as HTMLDetailsElement).open = true;
  });
  expect(await fits()).toBe(true);
  await page.getByLabel("Show sandbox records").focus();
  await page.keyboard.press("Space");
  await expect(dialog).toContainText("0 earned in the sandbox");
  await expect(dialog).not.toContainText("Age 5");
});
test("announce an achievement inside an open panel, without movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await pinSeed(page);
  await page.goto("./");
  await page.getByRole("button", { name: "Start school at 5" }).click();
  await page.getByRole("button", { name: "Decide", exact: true }).click();
  await page.getByRole("button", { name: "Draw a treasure map" }).click();
  const notice = page.getByRole("status").filter({ hasText: "Achievement" });
  await expect(notice).toBeVisible();
  expect(
    await notice
      .locator("> div")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  // The page behind a panel is hidden from screen readers, so the words move into it.
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("status").first()).toHaveText(
    /Under the fig tree/,
  );
  await expect(notice).toHaveCount(0, { timeout: 9000 });
});
