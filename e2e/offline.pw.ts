import { test, expect, type Page } from "@playwright/test";
import { pinSeed } from "./pinSeed";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFileSync, readdirSync } from "node:fs";
import { act, start } from "../src/life";
import { exportBackup } from "../src/save";

test("resume offline, then start a named life", async ({ page, context }) => {
  await pinSeed(page);
  await page.goto("./");
  await expect(page.getByText("Skip to 18")).toBeVisible();
  const scope = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    const manifest = await fetch(
      document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!.href,
    );
    const { start_url } = await manifest.json();
    return [registration.scope, new URL(start_url, manifest.url).href];
  });
  expect(scope).toEqual([page.url(), page.url()]);
  await page.getByText("Skip to 18").click();
  await page.getByText("Choose your path").click();
  await page.getByText("Study software engineering").click();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByText("New life").click();
  await expect(
    page.getByLabel("Keep this life story on this device"),
  ).toHaveCount(0);
  await page.getByLabel("Your name").fill("Taylor");
  await page.getByText("Replace and start again").click();
  await expect(page.getByText("Taylor")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Taylor")).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page
    .getByRole("button", { name: "Finished lives" })
    .click({ timeout: 3000 });
  await expect(page.getByText("No finished lives saved yet.")).toBeVisible();
});

async function restoreFinished(page: Page, track: "trade" | "food") {
  let life = act(start(42, "Taylor", 18), track);
  if (track === "food") {
    for (const id of ["age", "date", "toggle", "ask", "sex"])
      life = act(life, id);
    expect(life.log.at(-1)?.private).toBe(true);
  }
  for (let i = 0; i < 120 && life.age < life.end; i++)
    life = act(life, life.choice ? Object.keys(life.choice.options)[0] : "age");
  expect(life.age).toBe(life.end);
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Backups" }).click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "finished.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(life)),
  });
  await page.getByRole("button", { name: "Replace and restore" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "New life" }).click();
}

test("a stale tab cannot archive a finished life after another tab opted out", async ({
  page,
  context,
}) => {
  await pinSeed(page);
  await page.goto("./");
  await restoreFinished(page, "trade");
  const keep = "Keep this life story on this device";
  await expect(page.getByLabel(keep)).toBeChecked();
  await page.getByLabel("Your name").fill("Jo");
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByRole("button", { name: "New life" }).click();
  await other.getByLabel(keep).uncheck();
  await other.getByLabel("Your name").fill("Lee");
  const replace = "Replace and start again";
  await other.getByRole("button", { name: replace }).click();
  await expect(other.getByText("Lee", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: replace }).click();
  await expect(page.getByRole("alert")).toContainText("Another tab");
  await page.reload();
  await expect(page.getByText("Lee", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Finished lives" }).click();
  await expect(page.getByText("No finished lives saved yet.")).toBeVisible();
});

test("same-name stories stay private and deleting a search result keeps the other career", async ({
  page,
}) => {
  await pinSeed(page);
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  for (const track of ["food", "trade"] as const) {
    await restoreFinished(page, track);
    await page.getByLabel("Your name").fill("Lee");
    await click("Replace and start again");
    await expect(page.getByText("Lee", { exact: true })).toBeVisible();
  }
  await click("Settings");
  await click("Finished lives");
  const archive = page.getByRole("dialog", { name: "Finished lives" });
  const summaries = archive.locator("summary").filter({ hasText: "Taylor" });
  await expect(summaries).toHaveCount(2);
  const search = archive.getByRole("searchbox");
  await search.fill("had sex");
  await expect(archive).toContainText("No matching stories");
  await search.fill("barista");
  await summaries.click();
  await expect(archive).toContainText("Barista");
  await expect(archive).not.toContainText("had sex");
  await click("Delete story");
  await click("Confirm deletion");
  await expect(archive).toContainText("No matching stories");
  await page.reload();
  await click("Settings");
  await click("Finished lives");
  await expect(summaries).toHaveCount(1);
  await summaries.click();
  await expect(archive).toContainText("Electrician");
  await expect(archive).not.toContainText("Barista");
});

test("unreadable stories leave healthy stories and the active save intact", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await pinSeed(page);
  await page.goto("./");
  await restoreFinished(page, "trade");
  await page.getByLabel("Your name").fill("Lee");
  await click("Replace and start again");
  await expect(page.getByText("Lee", { exact: true })).toBeVisible();

  const snapshot = (seed: boolean) =>
    page.evaluate(
      (seed) =>
        new Promise((resolve, reject) => {
          const request = indexedDB.open("years-between");
          request.onerror = () => reject(request.error);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction(
              ["slots", "stories"],
              seed ? "readwrite" : "readonly",
            );
            const stories = tx.objectStore("stories");
            if (seed) {
              const row = {
                version: 1,
                name: "Hidden",
                lifespan: "84 years",
                text: "Unreadable sentinel",
              };
              stories.add({ ...row, id: 101, text: null });
              stories.add({ ...row, id: 102, version: 99 });
              stories.add({ ...row, id: 103, name: {} });
            }
            const rows = stories.getAll(IDBKeyRange.lowerBound(101));
            const slot = tx.objectStore("slots").get(1);
            tx.oncomplete = () =>
              resolve({ rows: rows.result, slot: slot.result });
            tx.onabort = () => reject(tx.error);
            db.close();
          };
        }),
      seed,
    );
  const original = await snapshot(true);
  await click("Settings");
  await click("Finished lives");
  const archive = page.getByRole("dialog", { name: "Finished lives" });
  const warning = "3 stories couldn’t be opened";
  await expect(archive).toContainText(warning);
  await expect(archive.locator("summary")).toHaveCount(1);
  await expect(archive).not.toContainText("Unreadable sentinel");
  const search = archive.getByRole("searchbox");
  await search.fill("sentinel");
  await expect(archive).toContainText("No matching stories");
  await search.fill("electrician");
  await archive.locator("summary").click();
  await expect(archive).toContainText("Taylor");
  const pending = page.waitForEvent("download");
  await click("Download life story");
  const text = await readFile(await (await pending).path(), "utf8");
  expect(text).toContain("Electrician");
  expect(text).not.toContain("Unreadable sentinel");
  await click("Delete story");
  await click("Confirm deletion");
  await expect(archive.locator("summary")).toHaveCount(0);
  await page.reload();
  await click("Settings");
  await click("Finished lives");
  await expect(archive).toContainText(warning);
  await expect(archive.locator("summary")).toHaveCount(0);
  expect(await snapshot(false)).toEqual(original);
  expect(errors).toEqual([]);
});

test("an update replaces cached HTML and opens the new version offline", async ({
  page,
  context,
}) => {
  // A real HTTP cache matters here. Playwright routing disables it.
  const html = readFileSync("dist/index.html", "utf8");
  const script = html.match(/src="\.(\/assets\/[^"]+\.js)"/)![1];
  const js = readFileSync("dist" + script, "utf8");
  const worker = readFileSync("dist/sw.js", "utf8");
  const files = new Map(
    [
      "/icon.svg",
      "/manifest.webmanifest",
      "/licenses.txt",
      ...readdirSync("dist/assets").map((name) => "/assets/" + name),
    ].map((path) => [path, readFileSync("dist" + path)]),
  );
  let release = 41;
  const line = JSON.parse(readFileSync("package.json", "utf8"))
    .version.split(".", 2)
    .join(".");
  const server = createServer((req, res) => {
    const path = req.url === "/" ? "/index.html" : req.url!;
    const asset = "/assets/release-" + release + ".js";
    res.setHeader("Cache-Control", "max-age=600");
    if (path.endsWith(".js")) res.setHeader("Content-Type", "text/javascript");
    if (path === "/sw.js")
      return res.end(
        worker
          .replace(script, asset)
          .replace("years-between-", "years-between-" + release + "-"),
      );
    if (path === asset)
      return res.end(
        js.replace(
          new RegExp(`"${line.replace(".", "\\.")}\\.\\d+(?:-local)?"`),
          `"${line}.${release}"`,
        ),
      );
    if (path === "/index.html") {
      res.setHeader("Content-Type", "text/html");
      return res.end(html.replace(script, asset));
    }
    if (path.endsWith(".css")) res.setHeader("Content-Type", "text/css");
    const file = files.get(path);
    if (!file) return res.writeHead(404).end();
    res.end(file);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing port");
    await page.setViewportSize({ width: 320, height: 720 });
    await pinSeed(page);
    // This server has its own address, so the shared setting doesn’t reach it.
    await context.addInitScript(() =>
      localStorage.setItem("years-title", "off"),
    );
    await page.goto("http://127.0.0.1:" + address.port);
    await page.getByText("Skip to 18").click();
    await expect(page.getByText("Choose your path")).toBeVisible();
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "200%";
      await navigator.serviceWorker.ready;
    });
    const settings = page.getByRole("button", { name: "Settings" });
    await settings.click();
    await expect(page.getByText(`Version ${line}.41`)).toBeVisible();
    const other = await context.newPage();
    await other.goto(page.url());
    const otherSettings = other.getByRole("button", { name: "Settings" });
    await otherSettings.click();
    await expect(other.getByText(`Version ${line}.41`)).toBeVisible();
    release++;
    await page.getByRole("button", { name: "Check for updates" }).click();
    const update = page
      .getByRole("dialog")
      .getByRole("button", { name: "Update available" });
    await expect(update).toBeVisible();
    await update.focus();
    await Promise.all([page.waitForEvent("load"), update.press("Enter")]);
    await expect(page.getByText("Choose your path")).toBeVisible();
    await settings.click();
    await expect(page.getByText(`Version ${line}.42`)).toBeVisible();
    await context.setOffline(true);
    // The other tab still runs the old game even though the worker is current.
    await expect(other.getByText(`Version ${line}.41`)).toBeVisible();
    const refresh = other.getByRole("button", { name: "Update available" });
    await expect(refresh).toBeVisible();
    await Promise.all([other.waitForEvent("load"), refresh.click()]);
    await expect(other.getByText("Choose your path")).toBeVisible();
    await otherSettings.click();
    await expect(other.getByText(`Version ${line}.42`)).toBeVisible();
    await page.reload();
    await settings.click();
    await expect(page.getByText(`Version ${line}.42`)).toBeVisible();
  } finally {
    server.close();
  }
});

test("check for updates offline and retry online", async ({
  page,
  context,
}) => {
  await pinSeed(page);
  await page.goto("./");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  const check = page.getByRole("button", { name: "Check for updates" });
  await context.setOffline(true);
  await check.click({ timeout: 3000 });
  await expect(
    page.getByText("You're offline. Try again when connected."),
  ).toBeVisible();
  await context.setOffline(false);
  await check.click();
  await expect(page.getByText("You're up to date.")).toBeVisible();
});

test("portable backup restores a pending choice offline only after confirmation", async ({
  page,
  context,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await pinSeed(page);
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await button("Skip to 18").click();
  await button("Settings").click();
  await expect(button("Backups")).toBeVisible({ timeout: 3000 });
  await button("Backups").press("Enter");
  const pending = page.waitForEvent("download");
  await button("Download backup").click();
  const file = await pending;
  const path = await file.path();
  const saved = await readFile(path, "utf8");
  expect(saved).not.toContain("revision");
  await button("Close").click();
  await button("Choose your path").click();
  await button("Study software engineering").click();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.reload();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Settings").click();
  await button("Backups").click();
  const picker = page.getByLabel("Choose backup file");
  await picker.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from(saved.replace("Arun Das", "Other name")),
  });
  await expect(page.getByRole("alert")).toContainText("backup");
  await expect(button("Replace and restore")).toHaveCount(0);
  await picker.setInputFiles(path);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("What comes after school?");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button("Close").click();
  await page.reload();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await button("Settings").click();
  await button("Backups").click();
  await picker.setInputFiles(path);
  await button("Replace and restore").press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button("Choose your path")).toBeVisible();
  await page.reload();
  await button("Choose your path").click();
  await button("Train as an electrician").click();
  await expect(page.getByText(/Apprentice electrician/).first()).toBeVisible();
});

test("a transferred backup cannot overwrite progress from another tab", async ({
  page,
  context,
  browser,
}) => {
  await pinSeed(page);
  await page.goto("./");
  const source = await browser.newPage();
  await source.goto(page.url());
  await source.getByText("Start school at 5").click();
  await source.getByRole("button", { name: "Settings" }).click();
  await source.getByText("Backups", { exact: true }).click();
  const pending = source.waitForEvent("download");
  await source.getByText("Download backup").click();
  const backup = await readFile(await (await pending).path());
  await source.close();

  const preview = async () => {
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByText("Backups", { exact: true }).click();
    await page.getByLabel("Choose backup file").setInputFiles({
      name: "transfer.json",
      mimeType: "application/json",
      buffer: backup,
    });
    await expect(page.getByRole("dialog")).toContainText("Age 5");
  };
  await preview();
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByText("Skip to 18").click();
  await expect(other.getByText("Choose your path")).toBeVisible();
  await page.getByText("Replace and restore").click();
  await expect(page.getByRole("alert")).toContainText("Another tab");
  await page.reload();
  await expect(page.getByText("Choose your path")).toBeVisible();
  await preview();
  await page.getByText("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Decide", exact: true }).click();
  await expect(page.getByText("Draw a treasure map together")).toBeVisible();
});
