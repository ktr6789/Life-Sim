import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("join a bellhouse, start a movement and move into the Quiet House by keyboard", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, {
    age: 38,
    home: "Studio",
    cash: 40000,
    energy: 85,
    used: [],
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fits = () => dialog.evaluate((el) => el.scrollWidth <= el.clientWidth);
  const restore = async (name: string, life: typeof s) => {
    await button("Settings").click();
    await button("Backups").click();
    await page.getByLabel("Choose backup file").setInputFiles({
      name: name + ".json",
      mimeType: "application/json",
      buffer: Buffer.from(await exportBackup(life)),
    });
    await button("Replace and restore").click();
    // The game closes this once it has saved.
    await expect(dialog).toBeHidden();
  };
  await restore("jo", s);
  await expect(button(/Jo 38 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("religion");
  await button("Something to believe in").press("Enter");
  await expect(dialog).toHaveAccessibleName("Something to believe in");
  expect(await fits()).toBe(true);
  await button("Go to the Ninth Bell on Sunday").press("Enter");
  await expect(main).toContainText("They ring eight bells");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("The Ninth Bell").press("Enter");
  await expect(dialog).toContainText("In the back row.");
  expect(await fits()).toBe(true);
  await button("Stop going").press("Enter");
  await expect(main).toContainText("a cake in the freezer");

  await restore("again", s);
  await button("Things to do").press("Enter");
  await button("Something to believe in").press("Enter");
  await button(/^Say what you think is true/).press("Enter");
  await expect(dialog).toHaveAccessibleName("What’s true?");
  await button("It all finishes on a Tuesday").press("Enter");
  await button("Hats").press("Enter");
  expect(await fits()).toBe(true);
  await button("A tin by the door").press("Enter");
  await expect(main).toContainText("come back next Thursday");

  await restore("quiet", s);
  await button("Things to do").press("Enter");
  await button("Something to believe in").press("Enter");
  await button(/^Knock at the Quiet House/).press("Enter");
  await expect(dialog).toHaveAccessibleName("The Quiet House at Sallow Point");
  expect(await fits()).toBe(true);
  await button(/^Give the house what you’ve got/).press("Enter");
  await expect(main).toContainText("You were given a bowl");
  await page.reload();
  await button("Money").press("Enter");
  await expect(page.getByText(/A room in the Quiet House/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await button("Work").press("Enter");
  await expect(page.getByText(/nobody here is paid/)).toBeVisible();
});
