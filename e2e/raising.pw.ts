import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("raise a child by keyboard, take in another and keep both after a reload", async ({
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
  s.memories.push("child:arrival:28");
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
  await expect(button(/Jo 38 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("strict");
  await button("Raising Kit").press("Enter");
  await expect(dialog).toHaveAccessibleName("Raising them");
  await button("Bring up Kit").press("Enter");
  await expect(dialog).toHaveAccessibleName("Kit");
  expect(await fits()).toBe(true);
  await button("What kind of parent to be").press("Enter");
  await expect(dialog).toHaveAccessibleName("What kind of parent to be");
  await button(/^Lay down the law/).press("Enter");
  await expect(main).toContainText("You’ve decided on rules.");

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("Raising Kit").press("Enter");
  await expect(dialog).toHaveAccessibleName("Raising them");
  await button("Offer a room to a foster child").press("Enter");
  await expect(dialog).toHaveAccessibleName("The agency");
  expect(await fits()).toBe(true);
  await button(/^Clear out the spare room/).press("Enter");
  await expect(dialog).toHaveAccessibleName("One bin bag");
  expect(await fits()).toBe(true);
  await button("Say as long as it takes").press("Enter");
  await expect(main).toContainText("The coat stayed on until Thursday.");

  await page.reload();
  await button("Things to do").press("Enter");
  await button(/^Raising Kit and /).press("Enter");
  await button("Bring up Kit").press("Enter");
  await expect(dialog).toContainText("Your plan is to lay down the law.");
});
