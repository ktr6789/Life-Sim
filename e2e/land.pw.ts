import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("buy a farm by keyboard, build on it and take somebody on", async ({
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
  const bought = [
    "land:home",
    "land:go:find",
    "land:go:new-bought",
    "land:do:new-bought-truffle",
  ].reduce(act, s);
  const farm = bought.land!.on!;
  const built = act(bought, "land:do:build");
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
  await page.getByLabel("Find an activity").fill("truffle");
  await button("On the land").press("Enter");
  await fit("On the land");
  await button("Find some land, or do without").press("Enter");
  await fit("Find some land, or do without");
  await button(/^Buy .* falling down/).press("Enter");
  await fit("What will you do with it?");
  await button(/^Truffles · .* · \$18,000$/).press("Enter");
  await fit("The year ahead");
  await button(/ · \d+% · \$4,000 · 20 energy$/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText(built.log.at(-1)!.text);

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button("On the land · " + farm.name).press("Enter");
  await fit("On the land");
  await button("Land and money").press("Enter");
  await fit("Land and money");
  await button("Back").press("Enter");
  await fit("On the land");
  await button("Ways out").press("Enter");
  await fit("Ways out");
  await button("Back").press("Enter");
  await fit("On the land");
  await button("Who’s up here").press("Enter");
  await fit("Who’s up here");
  await button(farm.beast.name + " · pig").press("Enter");
  await fit(farm.beast.name);
  await button("Back").press("Enter");
  await fit("Who’s up here");
  await button(built.land!.hand.name + " · looking for work").press("Enter");
  await fit(built.land!.hand.name);
  await button(/^Take on .* a year · 8% better odds$/).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("You’ve taken on " + built.land!.hand.name);
  await page.reload();
  await expect(main).toContainText("You’ve taken on " + built.land!.hand.name);
});
