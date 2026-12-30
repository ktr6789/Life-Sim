import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("resume a radio interview offline and sign for a shorter week", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  const dialog = page.getByRole("dialog");
  await click("Work", "Take a course");
  await expect(page.getByRole("main")).toContainText("short course");
  await click(
    "Work",
    "Local job board",
    /Radio assistant/,
    /Prepare and interview/,
  );
  await expect(dialog).toHaveAccessibleName("Interview at Morning Tides Radio");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Ask the guest/).press("Enter");
  await expect(dialog).toHaveAccessibleName("Job offer");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Accept 30 hours/).press("Enter");
  await expect(button(/Arun Das 24 .*Radio assistant/)).toBeVisible();
  await page.reload();
  await click("Work");
  await expect(dialog).toContainText("$2,700 per month");
  await expect(button("Local job board")).toHaveCount(0);
});
