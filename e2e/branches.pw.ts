import { test, expect, type Page } from "@playwright/test";

const button = (p: Page, name: string | RegExp) =>
  p.getByRole("button", { name, exact: typeof name === "string" });
async function library(p: Page) {
  await button(p, "Settings").click();
  await button(p, "Checkpoints and branches").click();
}
async function checkpoint(p: Page) {
  await button(p, "Skip to 18").click();
  await expect(button(p, "Choose your path")).toBeVisible();
  await library(p);
  await p.getByLabel("Checkpoint name").fill("After school");
  await button(p, "Save checkpoint").click({ timeout: 3000 });
  await expect(button(p, /Branch from After school/)).toBeVisible();
}
test("two branches keep separate offline choices and a reusable checkpoint", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await checkpoint(page);
  await button(page, "Close").click();
  await button(page, "Choose your path").click();
  await button(page, "Train as an electrician").click();
  await expect(button(page, /Apprentice electrician/)).toBeVisible();
  await library(page);
  await button(page, /Branch from After school/).click();
  await page.getByLabel("Branch name").fill("Uni");
  await button(page, "Start branch").press("Enter");
  await expect(button(page, "Choose your path")).toBeVisible();
  await page.reload();
  await button(page, "Choose your path").click();
  await button(page, "Study software engineering").click();
  await expect(button(page, /Engineering student/)).toBeVisible();
  await library(page);
  await expect(page.getByRole("dialog")).toContainText("Playing · Uni");
  await button(page, /Switch to Arun Das/).press("Enter");
  await expect(button(page, /Apprentice electrician/)).toBeVisible();
  await library(page);
  await button(page, /Switch to Uni/).press("Enter");
  await expect(button(page, /Engineering student/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await library(page);
  const dialog = page.getByRole("dialog");
  await expect(button(page, /Branch from After school/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(page, /Delete After school/).click();
  await button(page, "Keep it").click();
  await button(page, /Delete After school/).click();
  await button(page, "Confirm deletion").click();
  await expect(button(page, /Branch from After school/)).toHaveCount(0);
  await expect(button(page, /Switch to Arun Das/)).toBeVisible();
});

test("a new life leaves a named branch and its pending decision intact", async ({
  page,
}) => {
  await page.goto("./");
  await checkpoint(page);
  await button(page, /Branch from After school/).click();
  await page.getByLabel("Branch name").fill("Night school");
  await button(page, "Start branch").click();
  await expect(button(page, "Choose your path")).toBeVisible();
  await button(page, "Settings").click();
  await button(page, "New life").click();
  await page.getByLabel("Your name").fill("Sky");
  await button(page, "Replace and start again").click();
  await expect(button(page, /Sky 0/)).toBeVisible();
  await page.reload();
  await library(page);
  await button(page, /Switch to Night school/).click();
  await expect(button(page, "Choose your path")).toBeVisible();
  await library(page);
  await button(page, /Switch to Sky/).click();
  await expect(button(page, /Sky 0/)).toBeVisible();
});

test("a stale tab cannot fork over another tab's progress", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await checkpoint(page);
  await button(page, /Branch from After school/).click();
  await page.getByLabel("Branch name").fill("Copy");
  const other = await context.newPage();
  await other.goto(page.url());
  await button(other, "Choose your path").click();
  await button(other, "Train as an electrician").click();
  await expect(button(other, /Apprentice electrician/)).toBeVisible();
  await button(page, "Start branch").click();
  await expect(page.getByRole("alert")).toContainText("Another tab");
  await page.reload();
  await expect(button(page, /Apprentice electrician/)).toBeVisible();
});
