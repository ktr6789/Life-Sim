import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("see love and lust bars, flirt and spend the night without dating", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 26, energy: 100, used: [], nsfw: true });
  s.people.peer.closeness = 60;
  // The first year where they say yes.
  const ready = Array.from({ length: 20 }, (_, i) => ({
    ...s,
    age: 26 + i,
    sparks: [{ id: "original", love: 35, lust: 90, nights: 0 }],
  })).find((x) => act(x, "flirt:seduce:peer").choice)!;
  const { name } = s.people.peer;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (label: string | RegExp) =>
    page.getByRole("button", {
      name: label,
      exact: typeof label === "string",
    });
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(ready)),
  });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();

  await button("People").press("Enter");
  await button(/^Mum|Mum/)
    .first()
    .press("Enter");
  await expect(dialog).toContainText("Trust");
  await expect(dialog).not.toContainText(/Love|Lust|Flirt/);
  await button("← All people").press("Enter");
  await button(new RegExp("^" + name)).press("Enter");
  await expect(dialog).toContainText(/Love\s*35/);
  await expect(dialog).toContainText(/Lust\s*90/);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(new RegExp("^Seduce " + name)).press("Enter");
  await expect(dialog).toHaveAccessibleName("Neither of you is leaving");
  await page.reload();
  await button("Decide").press("Enter");
  await expect(dialog).toHaveAccessibleName("Neither of you is leaving");
  await button(/^Spend the night together/).press("Enter");
  await expect(page.getByRole("main")).toContainText(name);
});

test("find detailed loving mode, buy something and choose what happens", async ({
  page,
}) => {
  const s = act(start(42, "Jo", 18), "food");
  Object.assign(s, { age: 26, energy: 100, used: [], cash: 5000 });
  Object.assign(s, {
    dating: true,
    memories: [...s.memories, "peer:since:25"],
  });
  s.people.peer.closeness = 90;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (label: string | RegExp) =>
    page.getByRole("button", {
      name: label,
      exact: typeof label === "string",
    });
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await button("Replace and restore").click();
  await expect(dialog).toBeHidden();

  await button("Settings").click();
  const nsfw = page.getByLabel("NSFW content");
  const mode = page.getByRole("checkbox", { name: "Detailed loving mode" });
  await expect(mode).toBeHidden();
  // Hold the save up for a second, like a slow phone, and tap as fast as they’ll go.
  await page.evaluate(async () => {
    const [{ name }] = await indexedDB.databases();
    const db = await new Promise<IDBDatabase>((done) => {
      const open = indexedDB.open(name!);
      open.onsuccess = () => done(open.result);
    });
    const stores = [...db.objectStoreNames];
    const store = db.transaction(stores, "readwrite").objectStore(stores[0]);
    const until = Date.now() + 1000;
    (function hold() {
      store.count().onsuccess = () =>
        Date.now() < until ? hold() : db.close();
    })();
  });
  for (let tap = 0; tap < 5; tap++) await nsfw.press("Space");
  await expect(dialog).toHaveAccessibleName("Detailed loving mode");
  await button(/^I’m 18 or over/).press("Enter");
  await expect(mode).toBeChecked();
  await expect(nsfw).toBeChecked();
  await button("Close").click();

  await button("Things to do").click();
  await page.getByLabel("Find an activity").fill("toys");
  await button(/^After Dark/).press("Enter");
  await button(/^A silk blindfold/).press("Enter");
  await expect(page.getByRole("main")).toContainText("silk blindfold");

  await button("People").click();
  await button(new RegExp("^" + s.people.peer.name)).press("Enter");
  await button("Talk about sex").press("Enter");
  await button("Have sex").press("Enter");
  await expect(dialog).toHaveAccessibleName("With " + s.people.peer.name);
  if (process.env.SHOT)
    await page.screenshot({ path: process.env.SHOT + "-bed.png" });
  await page.addStyleTag({ content: "html { font-size: 200% }" });
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Use a silk blindfold").press("Enter");
  // Presses are ignored until the last choice has saved.
  await expect(button("Use a silk blindfold")).toBeHidden();
  await button("Stop here and stay close").press("Enter");
  await expect(page.getByRole("main")).toContainText("feet tangled up");
});
