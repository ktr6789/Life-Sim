import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";
import { pinSeed } from "./pinSeed";

test("model, set a rule and start sewing by keyboard at 320px with double text", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const big = () => page.addStyleTag({ content: "html{font-size:200%}" });
  const on = async (name: string) => {
    await expect(dialog).toHaveAccessibleName(name);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  const life = { ...act(start(42, "Jo", 18), "food"), energy: 90, cash: 4000 };
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "fashion.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(life)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 18 /)).toBeVisible();
  const open = async () => {
    await expect(dialog).toBeHidden();
    await press("Things to do");
    await page.getByLabel("Find an activity").fill("catwalk");
    await press("Fashion");
    await on("Fashion");
  };
  await big();
  await open();
  await press("Stand in the clothes");
  await on("Modelling");
  await press(/^Agencies/);
  await on("Agencies");
  await press("Back");
  await on("Modelling");
  await press(/^Catalogue work/);
  await open();
  await press("Modelling");
  await expect(button(/^Catalogue work/)).toHaveCount(0);
  await press("What you won’t do");
  await press(/^Nobody discusses your body/);
  await expect(button(/^Stop: Nobody discusses your body/)).toBeVisible();
  // The rule stays on the card after a reload, and so does the page.
  await page.reload();
  await press("Decide");
  await big();
  await on("What you won’t do");
  await expect(button(/^Stop: Nobody discusses your body/)).toBeVisible();
  await press("Back");
  await on("Modelling");
  await press("Back");
  await on("Fashion");
  await press("Sewing");
  await on("Sewing");
  await press("Find a machine");
  await on("Find a machine");
  await press(/^A market stall/);
  await open();
  await expect(dialog).toContainText("You sew at a market stall.");
  await press("Who’s who");
  await on("Who’s who");
  await press("Back");
  await on("Fashion");
  await press("Back to life");
  await expect(dialog).toBeHidden();
});

test("put a collection out and hear about your partner’s books", async ({
  page,
}) => {
  await pinSeed(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  const dialog = page.getByRole("dialog");
  const life = {
    ...act(start(42, "Jo", 18), "food"),
    age: 30,
    energy: 100,
    cash: 60000,
    fashion: {
      from: 20,
      craft: 50,
      name: 40,
      ties: {
        agent: 50,
        rival: 50,
        cutter: 50,
        critic: 50,
        partner: 60,
        muse: 50,
      },
      exits: [],
      deeds: [],
      label: {
        title: "button" as const,
        from: 28,
        factory: "boyle" as const,
        seasons: 0,
        hits: 0,
        owing: false,
        partner: { from: 28, skim: 0 },
      },
    },
  };
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "label.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(life)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 30 /)).toBeVisible();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("catwalk");
  await press("Fashion");
  await press("Third Button");
  await press(/^(Rafe Coulter|Genevieve Stubbs)$/);
  await expect(dialog).toContainText(/(Rafe|Genevieve) likes you/);
  await press("Back");
  await press("This year’s collection");
  await expect(dialog).toContainText("The bus is right");
  await press(/^Pockets/);
  await expect(dialog).toHaveAccessibleName("Pockets");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/^A full run/);
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main")).toContainText(/You (kept|lost) \$/);
});
