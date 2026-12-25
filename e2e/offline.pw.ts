import { test, expect } from "@playwright/test";
test("resume offline, then start a named life", async ({ page, context }) => {
  await page.goto("/");
  await page.getByText("Skip to 18").click();
  await page.getByText("Choose your path").click();
  await page.getByText("Study software engineering").click();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("New life").click();
  await page.getByLabel("Your name").fill("Taylor");
  await page.getByText("Replace and start again").click();
  await expect(page.getByText("Taylor")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Taylor")).toBeVisible();
});
