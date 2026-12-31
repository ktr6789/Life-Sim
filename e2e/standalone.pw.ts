import { expect, test } from "@playwright/test";
import { pathToFileURL } from "node:url";

test("open the standalone game without a server and resume a school choice", async ({
  page,
  context,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await context.setOffline(true);
  const url = pathToFileURL("dist/Years-Between.html").href;
  await page.goto(url);
  await page.getByRole("button", { name: "Tap to start" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Start school at 5" }).click();
  await expect(page.getByText("The lunch bell")).toBeVisible();
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto(url);
  await reopened.getByRole("button", { name: /^Tap to continue/ }).click();
  await expect(reopened.getByText("The lunch bell")).toBeVisible();
  await reopened.getByRole("button", { name: "Decide" }).click();
  await reopened
    .getByRole("button", { name: "Draw a treasure map together" })
    .click();
  await expect(reopened.getByText(/buried a biscuit/)).toBeVisible();
  expect(
    requests.filter(
      (request) => request !== url && !request.startsWith("data:"),
    ),
  ).toEqual([]);
});
