import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("study law offline, resume a clinic case and use the bursary", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const dialog = page.getByRole("dialog");
  const journal = page.getByRole("main");
  await click("Work", "Take a course");
  await click(/^Turn \d+$/, "Decide", "Keep the weekend free");
  await click("Work", "Take a course", "Work", "Compare degrees", /^Law ·/);
  await expect(dialog).toContainText("Junior solicitor");
  await button(/Borrow tuition/).press("Enter");
  await expect(journal).toContainText("borrowed $3,600");
  await click("Things to do", "Community legal clinic");
  // The dialog opens once the choice is saved, so the reload can't race it.
  await expect(button(/Negotiate a settlement/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(button(/Go to a hearing · \d+% chance/)).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Negotiate a settlement/).press("Enter");
  await expect(journal).toContainText("Community legal clinic ·");
  await click(/^Turn \d+$/);
  await expect(button(/Arun Das 26/)).toBeVisible();
  await click("Work", "Continue degree");
  await expect(button("Borrow tuition · $3,000")).toBeVisible();
});
