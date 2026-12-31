import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("work nights, write a rule, then turn the switch off, by keyboard at 320px with double text", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    age: 24,
    cash: 9000,
    energy: 90,
    nsfw: true,
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 24 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const called = async (name: string) => {
    await expect(dialog).toHaveAccessibleName(name);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  const open = async (find: string, name: string) => {
    await press("Things to do");
    await page.getByLabel("Find an activity").fill(find);
    await press(name);
    await called(name);
  };
  const large = () => page.addStyleTag({ content: "html{font-size:200%}" });
  await large();
  await open("dancer", "Working nights");
  await press(/^Answer a phone line/);
  await called("How come?");
  await press(/^You wanted to know/);
  await called("And who are you?");
  await press("Captain Sterling");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("They gave you a headset");
  await open("dancer", "Working nights");
  await press("The list on the fridge");
  await called("The list on the fridge");
  await press(/^Write “Home by two/);
  await expect(button(/^Cross out “Home by two/)).toBeVisible();
  await button("Close").first().press("Enter");
  await expect(dialog).toBeHidden();
  await page.reload();
  await large();
  // With the switch off it’s private work, and it can still be stopped.
  await press("Settings");
  await page.getByLabel("NSFW content").press("Space");
  await button("Close").first().press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).not.toContainText("headset");
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("dancer");
  await expect(button("Private work")).toHaveCount(0);
  await page.getByLabel("Find an activity").fill("private");
  await press("Private work");
  await called("Private work");
  await expect(dialog).not.toContainText(/headset|switchboard|Captain/);
  await press("Stopping");
  await called("Stopping");
  await press("Stop for good · finish");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("You gave up your private work.");
});
