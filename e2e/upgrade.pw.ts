import { test, expect, type Page } from "@playwright/test";
import v1 from "./fixtures/v1.json" with { type: "json" };
import v2 from "./fixtures/v2.json" with { type: "json" };

test("a v2 school decision and previous friendship survive the contact upgrade", async ({
  page,
}) => {
  await installSave(page, v2);
  await page.getByRole("button", { name: "Decide" }).click();
  await page.getByRole("button", { name: "Make games in coding club" }).click();
  await expect(page.getByText(/magpie/)).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "People" }).click();
  await expect(page.getByRole("button", { name: /Mum/ })).toBeVisible({
    timeout: 2000,
  });
  await page.getByRole("button", { name: /Maya/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Trust 70");
});

async function installSave(page: Page, row: unknown) {
  await page.goto("./icon.svg");
  await page.evaluate(
    (data) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("years-between", 10);
        req.onupgradeneeded = () =>
          req.result.createObjectStore("slots", { keyPath: "id" });
        req.onsuccess = () => {
          const tx = req.result.transaction("slots", "readwrite");
          tx.objectStore("slots").put(data);
          tx.oncomplete = () => {
            req.result.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
    row,
  );
  await page.goto("./");
}

test("a damaged v1 current life recovers the previous adult year", async ({
  page,
}) => {
  await installSave(page, { ...v1, current: null });
  await expect(page.getByRole("alert")).toContainText("Recovered");
  await expect(page.getByText(/You met Jamie/)).toBeVisible();
  await page.getByRole("button", { name: /^Turn \d+$/ }).click();
  await expect(page.getByText("A spare key")).toBeVisible();
});

test("a newer format stays unsupported across reloads", async ({ page }) => {
  await installSave(page, { ...v1, version: 99 });
  await expect(page.getByRole("status")).toContainText(
    "Unsupported save version",
  );
  await page.reload();
  await expect(page.getByRole("status")).toContainText(
    "Unsupported save version",
  );
});

test("a v1 adult resumes at the spare key and can continue after reload", async ({
  page,
}) => {
  await installSave(page, v1);
  await expect(page.getByText("A spare key")).toBeVisible({ timeout: 2000 });
  await expect(page.getByText("$49,200")).toBeVisible();
  await page.getByRole("button", { name: "Decide" }).click();
  await page.getByText("Offer the spare room").click();
  await expect(page.getByText("You gave Maya a spare key.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("You gave Maya a spare key.")).toBeVisible();
});

test("an old spare key decision can lead to the book visit", async ({
  page,
}) => {
  await installSave(page, v1);
  const button = (name: string | RegExp) => page.getByRole("button", { name });
  await button("Decide").click();
  await button("Help look for another place").click();
  await expect(page.getByRole("main")).toContainText("short-term rental");
  await page.reload();
  await button(/^Turn \d+$/).click();
  await button("People").click();
  await expect(button(/School friend/)).toContainText("Sort through old books");
  await button(/School friend/).click();
  await button("Sort through old books").press("Enter");
  await expect(page.getByRole("main")).toContainText("box of books");
  await button("People").click();
  await expect(button(/School friend/)).not.toContainText(
    "Sort through old books",
  );
  await button(/School friend/).click();
  await page.getByText("Shared memories", { exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("bookmarked");
  await button("Close").click();
  await button(/^Turn \d+$/).click();
  await button("People").click();
  await expect(button(/School friend/)).not.toContainText(
    "Sort through old books",
  );
  await button(/School friend/).click();
  await button("Sort through old books").click();
  await expect(page.getByRole("main")).toContainText("bookshelf");
});
