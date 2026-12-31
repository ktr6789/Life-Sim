import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { board, inText, nameOf } from "../src/market/prices";
import type { Market } from "../src/market/state";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";

test("read the facts, place a bet and see it settle by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const s = {
    ...act(start(42, "Jo", 18), "food"),
    energy: 90,
    cash: 9000,
  };
  const id = board(s, { from: 18, way: "room" } as Market)[0];
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "market.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  const open = async () => {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("speculate");
    await press("Playing the markets");
    await expect(dialog).toHaveAccessibleName("Playing the markets");
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await press(/^From the end of your bed/);
  await expect(dialog).toContainText("You have $1,000 in the account");
  await press(new RegExp("^" + nameOf(id)));
  await expect(dialog).toHaveAccessibleName(nameOf(id));
  await press(/^Go and find out one more thing/);
  await expect(button(/^Go and find out one more thing/)).toHaveCount(0);
  await press("Bet that it’ll rise");
  await expect(dialog).toContainText("You think it’ll rise");
  await press("A third · $330");
  await expect(dialog).toContainText(`${inText(id)} to rise with $330`);
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await open();
  await expect(dialog).toContainText(`${inText(id)} to rise with $330`);
  await press("Back to life");
  await expect(dialog).toBeHidden();
  await press(/^Turn 19/);
  await expect(page.getByRole("main")).toContainText(/You (made|lost) \$\d+\./);
});
