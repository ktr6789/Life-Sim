import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { enlist, takeRank } from "../src/service/state";
import { take } from "../src/desk";
import { exportBackup } from "../src/save";

test("switch between uniform and embassy, including nested choices", async ({
  page,
}) => {
  const s = take({ ...act(start(42, "Jo", 18), "food"), choice: null }, [
    "spy:home",
    "spy:join:desk",
    "spy:close",
  ])!;
  enlist(s, "army");
  takeRank(s, 1);
  s.energy = 100;
  s.cash = 3000;
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).last();
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page
    .getByLabel("Choose backup file")
    .setInputFiles({
      name: "jo.json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(s)),
    });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  const press = async (name: string | RegExp) => {
    await button(name).press("Enter");
    await expect(dialog).toBeVisible();
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  await press("Uniform");
  await press(/Choose this year.s posting/);
  await press("Back to life");
  await press("Record");
  await press("Crew");
  await press(/Run the hills/);
  await expect(dialog).toContainText("before breakfast");
  await press("Orvela");
  await press("Loyalties");
  await press("Sources");
  await press(/Brinna · unknown/);
  await press("Back to the desk");
  await press(/The embassy · trade/);
  await press(/Take evening language/);
  await expect(dialog).toContainText("owe the interpreter");
});
