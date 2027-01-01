import { test, expect } from "@playwright/test";
test("a private entry is hidden after changing settings, including after reload", async ({
  page,
}) => {
  await page.goto("./");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Skip to 18");
  await click("Choose your path");
  await click("Train as an electrician");
  await click(/^Turn \d+$/);
  await click("People");
  await page.getByRole("button", { name: /Jamie/ }).click();
  await page.getByRole("button", { name: /Ask out/ }).click();
  await click("Settings");
  await page.getByRole("checkbox", { name: "NSFW content" }).click();
  await expect(
    page.getByRole("checkbox", { name: "NSFW content" }),
  ).toBeChecked();
  await page.keyboard.press("Escape");
  await click("People");
  await page.getByRole("button", { name: /Jamie/ }).click();
  await click("Talk about sex");
  await click("Have sex");
  await expect(page.getByText(/had sex/)).toBeVisible();
  await click("Settings");
  await page.getByRole("checkbox", { name: "NSFW content" }).click();
  await expect(
    page.getByRole("checkbox", { name: "NSFW content" }),
  ).not.toBeChecked();
  await page.keyboard.press("Escape");
  await click(/^Turn \d+$/);
  await expect(page.getByText("A spare key")).toBeVisible();
  await page.reload();
  await expect(page.getByText("A spare key")).toBeVisible();
  await expect(page.getByText(/had sex/)).toHaveCount(0);
  await click("Search journal");
  await page.getByRole("searchbox").fill("had sex");
  await expect(page.getByRole("dialog")).toContainText("No matching entries");
  await page.getByRole("searchbox").fill("quiet evening");
  await page
    .getByRole("button", { name: /Age 19.*quiet evening/ })
    .press("Enter");
  await expect(page.getByText(/quiet evening/)).toBeFocused();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
test("corrupt current save falls back to previous decision", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByText("Skip to 18").click();
  await page.getByText("Choose your path").click();
  await page.getByText("Study software engineering").click();
  await expect(page.getByText(/You enrolled/)).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const req = indexedDB.open("years-between");
        req.onsuccess = () => {
          const tx = req.result.transaction("slots", "readwrite"),
            store = tx.objectStore("slots"),
            get = store.get(1);
          get.onsuccess = () => store.put({ ...get.result, current: {} });
          tx.oncomplete = () => resolve();
        };
      }),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Recovered");
  await expect(page.getByText("Choose your path")).toBeVisible();
});
