import { expect, test } from "@playwright/test";
import { act, start, type Life } from "../src/life";
import { adopt } from "../src/pets";
import { exportBackup } from "../src/save";
import { mixStories } from "../src/storyMix";
import { pinSeed } from "./pinSeed";

test("teach a dog and decide its last year by keyboard at 320px with double text", async ({
  page,
}) => {
  const s: Life = act(mixStories(start(7, "Jo", 18)), "food");
  Object.assign(s, { choice: null, energy: 90, cash: 9000, used: [] });
  s.home = "Studio";
  const name = adopt(s, "dog");
  Object.assign(s, { age: 30, energy: 90 });
  s.pets![0].lastYear = 32;
  s.paws = { deeds: [{ key: "bed", age: 25, answer: 0, pet: 18 }] };
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (label: string | RegExp) =>
    page.getByRole("button", { name: label, exact: typeof label === "string" });
  const press = (label: string | RegExp) => button(label).press("Enter");
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fits = async () =>
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "paws.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 30 /)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("People");
  await expect(dialog).toContainText(`${name} · Pet dog`);
  await expect(dialog).toContainText("if there’s something in it");
  await fits();
  await press(`Spend time with ${name}`);
  await expect(dialog).toHaveAccessibleName(`Time with ${name}`);
  await fits();
  await press("Go to dog school together · $120");
  await expect(main).toContainText("ate the certificate");
  await press("Turn 31");
  await press(/^Decide/);
  await expect(dialog).toHaveAccessibleName("The stairs");
  await fits();
  await press("Move your bed downstairs · 10 energy");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText(`${name} put`);
});
