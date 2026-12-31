import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("choose what kind of student to be by keyboard, move in and go after a first", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "tech");
  Object.assign(s, { cash: 9000, energy: 85 });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(main).toContainText("You enrolled in engineering");

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("housemates");
  await button("Student life").press("Enter");
  await expect(dialog).toHaveAccessibleName("Student life");
  await expect(dialog).toContainText("You’re studying engineering");
  await button("Choose what kind of student to be").press("Enter");
  expect(await fits()).toBe(true);
  await button(/^The swot/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("four colours of highlighter");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("Student life · The swot").press("Enter");
  expect(await fits()).toBe(true);
  await button(/^Where you live/).press("Enter");
  expect(await fits()).toBe(true);
  await button(/^A room in a rotten shared house · \$1,300 a year/).press(
    "Enter",
  );
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("Tallow Street");

  await button("Things to do").press("Enter");
  await button("Student life · The swot").press("Enter");
  await button("Go after something").press("Enter");
  await button(/^A first/).press("Enter");
  await expect(dialog).toHaveAccessibleName("Going after a first");
  await button(/^Live in the library · \d+% · 20 energy$/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("You lived in the library");

  // Go looking, and answer whatever turns up.
  await button("Things to do").press("Enter");
  await button("Student life · The swot").press("Enter");
  await button("See what’s going on · 10 energy").press("Enter");
  await expect(dialog).not.toHaveAccessibleName("Student life");
  expect(await fits()).toBe(true);
  await dialog.locator("button.row").last().press("Enter");
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(main).toContainText("You lived in the library");
});
