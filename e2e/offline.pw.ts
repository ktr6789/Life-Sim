import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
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

test("portable backup restores a pending choice offline only after confirmation", async ({
  page,
  context,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await button("Skip to 18").click();
  await button("Settings").click();
  await expect(button("Backups")).toBeVisible({ timeout: 3000 });
  await button("Backups").press("Enter");
  const pending = page.waitForEvent("download");
  await button("Download backup").click();
  const file = await pending;
  const path = await file.path();
  const saved = await readFile(path, "utf8");
  expect(saved).not.toContain("revision");
  await button("Close").click();
  await button("Choose your path").click();
  await button("Study software engineering").click();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.reload();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Settings").click();
  await button("Backups").click();
  const picker = page.getByLabel("Choose backup file");
  await picker.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from(saved.replace("Arun Das", "Other name")),
  });
  await expect(page.getByRole("alert")).toContainText("backup");
  await expect(button("Replace and restore")).toHaveCount(0);
  await picker.setInputFiles(path);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("What comes after school?");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Close").click();
  await page.reload();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await button("Settings").click();
  await button("Backups").click();
  await picker.setInputFiles(path);
  await button("Replace and restore").press("Enter");
  await expect(button("Choose your path")).toBeVisible();
  await page.reload();
  await button("Choose your path").click();
  await button("Train as an electrician").click();
  await expect(page.getByText(/Apprentice electrician/).first()).toBeVisible();
});

test("a transferred backup cannot overwrite progress from another tab", async ({
  page,
  context,
  browser,
}) => {
  await page.goto("./");
  const source = await browser.newPage();
  await source.goto(page.url());
  await source.getByText("Start school at 5").click();
  await source.getByRole("button", { name: "Settings" }).click();
  await source.getByText("Backups", { exact: true }).click();
  const pending = source.waitForEvent("download");
  await source.getByText("Download backup").click();
  const backup = await readFile(await (await pending).path());
  await source.close();

  const preview = async () => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByText("Backups", { exact: true }).click();
    await page.getByLabel("Choose backup file").setInputFiles({
      name: "transfer.json",
      mimeType: "application/json",
      buffer: backup,
    });
    await expect(page.getByRole("dialog")).toContainText("Age 5");
  };
  await preview();
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByText("Skip to 18").click();
  await expect(other.getByText("Choose your path")).toBeVisible();
  await page.getByText("Replace and restore").click();
  await expect(page.getByRole("alert")).toContainText("Another tab");
  await page.reload();
  await expect(page.getByText("Choose your path")).toBeVisible();
  await preview();
  await page.getByText("Replace and restore").click();
  await page.getByRole("button", { name: "Decide", exact: true }).click();
  await expect(page.getByText("Draw a treasure map together")).toBeVisible();
});
