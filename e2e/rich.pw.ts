import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("buy an island and give it all away, by keyboard at 320px with double text", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    cash: 9000000,
    energy: 90,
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
  await expect(button(/Jo 18 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const called = async (name: string) => {
    await expect(dialog).toHaveAccessibleName(name);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  const open = async () => {
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("mansion");
    await press("Filthy rich");
    await called("Filthy rich");
  };
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^What you own/);
  await called("What you own");
  await press(/^Buy Skerry Nought/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("You bought an island");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^What you own/);
  await press(/^Skerry Nought/);
  await called("Skerry Nought");
  await press("Back");
  await called("What you own");
  await press("Back");
  await called("Filthy rich");
  await press(/^When you’re done/);
  await press(/^Give it all away/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText("You gave it all away");
});
