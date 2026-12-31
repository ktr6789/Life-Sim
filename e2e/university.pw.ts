import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("finance a degree offline, graduate and clear the balance", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const dialog = page.getByRole("dialog");
  await click("Work", "Compare degrees", /Nursing ·/);
  await expect(button(/Borrow tuition/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await expect(dialog).toContainText("Registered nurse");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Borrow tuition/).press("Enter");
  await expect(page.getByRole("main")).toContainText("borrowed $2,400");
  await click("Money");
  await expect(dialog).toContainText("Tuition debt · $2,400 · $100 per month");
  await click("Close", /^Turn \d+$/, "Decide", "Keep the weekend free");
  await click("Work", "Continue degree", /Pay tuition/);
  await expect(page.getByRole("main")).toContainText("home visits");
  await click(/^Turn \d+$/);
  await expect(button(/Arun Das 26/)).toBeVisible();
  await click("Work", "Continue degree", /Borrow tuition/);
  await expect(page.getByRole("main")).toContainText("graduated from Grove");
  await click("Work", "Graduate job offer", "Accept graduate job");
  await expect(button(/Registered nurse/)).toBeVisible();
  await page.reload();
  await click("Money", "Clear tuition debt", "Pay off tuition");
  await expect(page.getByRole("main")).toContainText(
    "paid off your tuition debt",
  );
});
