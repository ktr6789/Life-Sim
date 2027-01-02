import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

for (const [size, width, height] of [
  ["phone", 360, 760],
  ["computer", 1280, 760],
] as const)
  test(`opens each part of a life on its own screen, on a ${size}`, async ({
    page,
  }) => {
    const s = {
      ...act(start(42, "Jo", 18), "food"),
      choice: null,
      energy: 85,
    };
    await page.setViewportSize({ width, height });
    await page.goto("./");
    const button = (name: string | RegExp) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    await button("Settings").click();
    await button("Backups").click();
    await page.getByLabel("Choose backup file").setInputFiles({
      name: "jo.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(s)),
    });
    await button("Replace and restore").click();
    if (size === "computer") {
      // One column until you ask for more.
      const shortcuts = page.getByRole("region", { name: "Shortcuts" });
      await expect(page.locator("html")).toHaveAttribute(
        "data-layout",
        "portrait",
      );
      await expect(shortcuts).toHaveCount(0);
      if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
      await button("Settings").click();
      await page.getByRole("radio", { name: "Landscape" }).check();
      await button("Close").click();
      await expect(shortcuts).toBeVisible();
      await page.reload();
      await expect(shortcuts).toBeVisible();
    }
    const screen = page.locator("dialog.screen");
    for (const name of ["Work", "People", "Money", "Things to do"]) {
      await page.locator(".tabs button", { hasText: name }).click();
      await expect(screen.getByRole("heading", { level: 3 })).toHaveText(name);
      const box = (await screen.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(height - 1);
      expect(
        await screen.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0);
      await button("Close").click();
    }
    // Everybody has a face, and tapping them says who they are.
    await page.locator(".tabs button", { hasText: "People" }).click();
    const friend = screen.locator(".contact", {
      hasText: s.people.friend.name,
    });
    await expect(friend.locator("img")).toBeVisible();
    await friend.click();
    await expect(
      screen.getByText(`You’ve known ${s.people.friend.name} since school.`),
    ).toBeVisible();
    await button("Close").click();
    // On a phone the bars are in your profile. Sideways, they’re always there.
    if (size === "phone")
      await page.locator("header").getByRole("button", { name: /^Jo/ }).click();
    await page
      .locator(size === "phone" ? "dialog .meter" : ".meters .meter")
      .filter({ hasText: "Mood" })
      .click();
    await expect(
      page.locator("dialog").getByText("shows on your face", { exact: false }),
    ).toBeVisible();
  });
