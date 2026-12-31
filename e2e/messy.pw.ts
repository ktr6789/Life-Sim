import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("keep a secret, turn on private content and leave for someone else", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 32, cash: 9000, home: "Studio", dating: true });
  s.memories.push("peer:since:25");
  Object.assign(s.people.peer, { closeness: 70, trust: 60 });
  await page.goto("./");
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  await click("Settings", "Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "couple.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await click("Replace and restore");
  await expect(button(/Jo 32 /)).toBeVisible();
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await click("Things to do", "A night out");
  await expect(dialog).toHaveAccessibleName("A night out");
  await expect(button(/Go home with someone/)).toHaveCount(0);
  await click(/the one who keeps smiling/);
  await expect(main).toContainText("two suburbs from anyone you know");

  // The switch sits last in Settings, without an explanation.
  await click("Settings");
  const nsfw = page.getByLabel("NSFW content");
  await nsfw.click();
  await expect(nsfw).toBeChecked();
  await expect(dialog).not.toContainText("consensual");
  await click("Close", "Things to do", "A night out", /cheating on/);
  await expect(main).toContainText("stayed at a friend’s");
  await click("Settings");
  await nsfw.click();
  await expect(nsfw).not.toBeChecked();
  await click("Close");
  await expect(main).toContainText("You kept part of this year to yourself.");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await click("Things to do");
  await button("A night out").press("Enter");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/^Leave .* for /).press("Enter");
  await expect(main).toContainText("stopped hiding");
  await click("Things to do", "Gambling", /Play the machines/);
  await expect(main).toContainText(/You (won|lost) \$/);
});
