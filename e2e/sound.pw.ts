import { expect, test } from "@playwright/test";
import { pinSeed } from "./pinSeed";

test("hear a birthday, turn sounds off by keyboard and keep the choice", async ({
  page,
}) => {
  await pinSeed(page);
  await page.addInitScript(() => {
    const w = window as unknown as { heard: number };
    w.heard = 0;
    const play = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when) {
      w.heard++;
      play.call(this, when);
    };
  });
  const heard = () =>
    page.evaluate(() => (window as unknown as { heard: number }).heard);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const sounds = page.getByRole("checkbox", { name: "Sounds" });
  // A press, and the page turning.
  await button("Turn 1").press("Enter");
  await expect(button("Turn 2")).toBeVisible();
  await expect.poll(heard).toBeGreaterThan(1);
  await button("Settings").press("Enter");
  await expect(sounds).toBeChecked();
  await sounds.press("Space");
  await page.reload();
  await button("Turn 2").press("Enter");
  await expect(button("Turn 3")).toBeVisible();
  await button("Settings").press("Enter");
  await expect(sounds).not.toBeChecked();
  expect(await heard()).toBe(0);
  await sounds.press("Space");
  await expect.poll(heard).toBeGreaterThan(0);
  await page.reload();
  await button("Settings").press("Enter");
  await expect(sounds).toBeChecked();
});
