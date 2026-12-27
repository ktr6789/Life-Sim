import { test, expect } from "@playwright/test";
test("resume offline, then start a named life", async ({ page, context }) => {
  await page.goto("./");
  await expect(page.getByText("Skip to 18")).toBeVisible();
  const scope = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const manifest = await fetch(
      document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!.href,
    );
    const { start_url } = await manifest.json();
    return [registration.scope, new URL(start_url, manifest.url).href];
  });
  expect(scope).toEqual([page.url(), page.url()]);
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

test("a waiting build updates by keyboard and keeps the life", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./");
  await page.getByText("Skip to 18").click();
  await expect(page.getByText("Choose your path")).toBeVisible();
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await navigator.serviceWorker.ready;
    await navigator.serviceWorker.register("./sw.js?next");
  });
  const update = page.getByRole("button", { name: "Update available" });
  await expect(update).toBeVisible();
  await update.focus();
  await Promise.all([page.waitForEvent("load"), update.press("Enter")]);
  await expect(page.getByText("Choose your path")).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByText(/^Version \d/)).toBeVisible();
});

test("check for updates offline and retry online", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const check = page.getByRole("button", { name: "Check for updates" });
  await context.setOffline(true);
  await check.click({ timeout: 3000 });
  await expect(
    page.getByText("You're offline. Try again when connected."),
  ).toBeVisible();
  await context.setOffline(false);
  await check.click();
  await expect(page.getByText("You're up to date.")).toBeVisible();
});
