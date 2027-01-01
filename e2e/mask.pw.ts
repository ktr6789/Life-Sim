import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("become somebody else by keyboard, check the story and tell a friend", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    age: 30,
    home: "Studio",
    cash: 60000,
    end: 88,
    energy: 85,
    used: [],
  });
  // What the same choices do without a screen.
  const alone = [
    "mask:home",
    "mask:go:lies",
    "mask:do:lie-pilot",
    "mask:do:push-careful",
  ].reduce(act, s);
  const alias = alone.con!.on!.name;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const fit = async (title: string) => {
    await expect(dialog).toHaveAccessibleName(title);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 30 /)).toBeVisible();

  await button("Things to do").press("Enter");
  await page.getByLabel("Find an activity").fill("impostor");
  await button("The con").press("Enter");
  await fit("The con");
  await button("Choose a lie to live").press("Enter");
  await fit("Who will you be?");
  await button(/^The pilot who can’t fly/).press("Enter");
  await fit("Go a bit further");
  await button(/carefully · \d+% · \$900 · 20 energy$/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText(alone.log.at(-1)!.text);

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("The con · " + alias).press("Enter");
  await fit("The con");
  await button("The people in it").press("Enter");
  await fit("The people in it");
  await button("Back").press("Enter");
  await fit("The con");
  await button("Ways out").press("Enter");
  await fit("Ways out");
  await button("Back").press("Enter");
  await fit("The con");
  await button("What you’ve said, and to whom").press("Enter");
  await fit("What you’ve said, and to whom");
  await button(/^Tell .* the truth · \d+% (she|he|they)’ll stand by you$/)
    .first()
    .press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("what you do all day");
  await page.reload();
  await expect(main).toContainText("what you do all day");
});
