import { expect, test } from "@playwright/test";
import { act, start } from "../src/life";
import { begin, setPost } from "../src/orbit/state";
import { exportBackup } from "../src/save";

test("take a seat, live aboard, come down a year older, by keyboard at 320px with double text", async ({
  page,
}) => {
  const s = Object.assign(act(start(42, "Jo", 18), "food"), {
    age: 34,
    cash: 9000,
    energy: 90,
  });
  begin(s).from = 24;
  setPost(s, "corps", 1);
  s.orbit!.since = 28;
  s.orbit!.seat = 34;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const press = (name: string | RegExp) => button(name).press("Enter");
  await press("Settings");
  await press("Backups");
  await page.getByLabel("Choose backup file").setInputFiles({
    name: "jo.json",
    mimeType: "application/json",
    buffer: Buffer.from(await exportBackup(s)),
  });
  await press("Replace and restore");
  await expect(button(/Jo 34 /)).toBeVisible();
  const dialog = page.getByRole("dialog");
  const main = page.getByRole("main");
  const called = async (name: string) => {
    await expect(dialog).toHaveAccessibleName(name);
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  };
  const large = () => page.addStyleTag({ content: "html{font-size:200%}" });
  await large();
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("astronaut");
  await press("The long way up");
  await called("The long way up");
  await expect(dialog).toContainText("There’s a rocket with your name on");
  await press(/^Go to the pad/);
  await called("The night before");
  // A decision is still there after closing the page.
  await page.reload();
  await large();
  await press("Decide");
  await called("The night before");
  await press(/^Leave it blank/);
  await called("Four hundred tonnes of argument");
  await press(/^Go · /);
  // Five things happen, whichever they are. Nothing can be read off the edge of the screen.
  for (let n = 0; n < 5; n++) {
    const answers = dialog.getByRole("button", { name: / · / });
    await expect(answers.first()).toBeVisible();
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
    // Wait for this answer to be saved, or the next press is ignored.
    const was = await dialog.textContent();
    await answers.first().press("Enter");
    if (n < 4) await expect.poll(() => dialog.textContent()).not.toBe(was);
  }
  await expect(dialog).toBeHidden();
  // Up there, there’s only the station and the telephone.
  await press("Things to do");
  await page.getByLabel("Find an activity").fill("perch");
  await press("Aboard Perch");
  await called("Aboard Perch");
  await press("Look out of the window");
  await expect(dialog).toBeHidden();
  await expect(main).toContainText(/street|storm|green line/);
  await press(/^Turn \d+$/);
  await press("Decide");
  await called("Coming down");
  await press(/^Let the computer do it/);
  await called("A lot of room");
  await press(/^Answer the other three/);
  await expect(dialog).toBeHidden();
  await expect(main).toContainText("Six months up.");
  await expect(button(/Jo 34 /)).toBeVisible();
});
