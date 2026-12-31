import { test, expect } from "@playwright/test";
import { act, start } from "../src/life";
import { begin } from "../src/crime/state";
import { chargeSheet } from "../src/crime/law";
import { exportBackup } from "../src/save";

test("run before the hearing, live under another name and walk back in", async ({
  page,
}) => {
  const accused = act(start(42, "Jo", 18), "food");
  accused.age = 32;
  accused.home = "Studio";
  accused.cash = 30000;
  Object.assign(begin(accused), {
    jobs: 2,
    case: { kind: "fraud", evidence: 70 },
  });
  accused.choice = chargeSheet(accused);
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const main = page.getByRole("main");
  const dialog = page.getByRole("dialog");
  await button("Settings").click();
  await button("Backups").click();
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "accused.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(accused)),
  });
  await button("Replace and restore").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(button(/Jo 32 /)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  await button("Decide").click();
  await expect(dialog).toHaveAccessibleName("Interview room two");
  await button(/Run before the hearing/).click();
  await expect(dialog).toHaveAccessibleName("Which way?");
  await button(/A fishing town/).click();
  await expect(dialog).toHaveAccessibleName("What do people call you?");
  await dialog
    .getByRole("button", { name: /^(?!Close)/ })
    .first()
    .click();
  await expect(main).toContainText("You signed the rent book as");
  await expect(button(/Jo 32 .*On the run/)).toBeVisible();
  // The savings are frozen. The header shows the cash in your coat.
  await expect(button("$20,000")).toBeVisible();

  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Life on the run").press("Enter");
  await expect(dialog).toHaveAccessibleName("Life on the run");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Work for cash/).press("Enter");
  await expect(main).toContainText("You gutted fish for cash");
  await expect(button("$31,000")).toBeVisible();
  await button("Life on the run").click();
  await expect(dialog).toHaveAccessibleName("Life on the run");
  await button("Think about giving yourself up").click();
  await expect(dialog).toHaveAccessibleName("Give yourself up?");
  await button("Walk into a police station").click();
  await expect(dialog).toHaveAccessibleName("Interview room two");
  await expect(button(/Run before the hearing/)).toHaveCount(0);
  await button(/Plead guilty/).click();
  await expect(button(/In prison/)).toBeVisible();
});
