import { test, expect } from "@playwright/test";
import { at24 } from "./at24";
test("resume visiting day offline and find work after release", async ({
  page,
  context,
}) => {
  const { click, button } = await at24(page, context);
  await click(
    "Things to do",
    "Community fundraiser",
    "Consider taking the money",
    /Confirm theft/,
  );
  await expect(page.getByRole("main")).toContainText("You took $4,800");
  await click(
    /^Turn \d+$/,
    "Decide",
    "Keep the weekend free",
    /^Turn \d+$/,
    "Decide",
    "Have the solicitor present my case",
    "Begin the sentence",
  );
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Visiting day");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Arrange a visit/).press("Enter");
  await button(/Study in the workshop/).press("Enter");
  await expect(page.getByRole("main")).toContainText("bus pass");
  await click("Work", "Apply for work");
  await expect(button(/Arun Das 25 .*Barista/)).toBeVisible();
  await click("Things to do", "Rebuilding after court");
  await expect(button(/Ask a facilitator/)).toBeVisible();
  await page.reload();
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  await button(/Ask a facilitator/).press("Enter");
  await expect(page.getByRole("main")).toContainText("phone number");
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText(
    "committee would like to meet",
  );
  await click("Things to do", "Rebuilding after court", "Attend the meeting");
  await expect(page.getByRole("main")).toContainText("test the new lift");
});
