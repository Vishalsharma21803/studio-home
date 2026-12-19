import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const isPhone = () => test.info().project.name === "phone"
const apps = (page: Page) =>
  page.getByRole("navigation", { name: "Apps" }).getByRole("link")
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { level: 1, name, exact: true })
const region = (page: Page, title: string) =>
  page.locator("section").filter({
    has: page.getByRole("heading", { level: 2, name: title, exact: true }),
  })

test("moves between all five apps and always says where you are", async ({
  page,
}) => {
  await page.goto("/")
  for (const name of ["Projects", "Clients", "Finance", "Hiring", "Sales"]) {
    await apps(page).filter({ hasText: name }).click()
    await expect(heading(page, name)).toBeVisible()
    await expect(apps(page).filter({ hasText: name })).toHaveAttribute(
      "aria-current",
      "page"
    )
    await expect(
      page
        .getByRole("navigation", { name: "Breadcrumb" })
        .locator("[aria-current=page]")
    ).toHaveText(name)
  }
})

test("someone with two apps sees two apps everywhere", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("combobox", { name: "Viewing as" }).click()
  await page.getByRole("option", { name: /Dev Malhotra/ }).click()
  await expect(apps(page).filter({ hasText: "Projects" })).toBeVisible()
  await expect(apps(page).filter({ hasText: "Clients" })).toBeVisible()
  for (const name of ["Finance", "Hiring", "Sales"]) {
    await expect(apps(page).filter({ hasText: name })).toHaveCount(0)
    await expect(page.getByRole("tab", { name })).toHaveCount(0)
  }
  await page.goto("/clients/marigold")
  await expect(page.getByText("INV-118")).toHaveCount(0)
  await expect(page.getByText(/are not among your apps/)).toBeVisible()
  await page.goto("/finance")
  await expect(page.getByText("Finance is not one of your apps")).toBeVisible()
})

test("home opens on my work, from every app", async ({ page }) => {
  await page.goto("/")
  for (const name of ["Projects", "Clients", "Finance", "Hiring", "Sales"])
    await expect(page.getByRole("tab", { name })).toContainText(/[1-9]/)
  const rows = page.locator("main tbody tr")
  await expect(rows).toHaveCount(6)
  await page.getByRole("button", { name: "Whole studio" }).click()
  await expect(rows).toHaveCount(19)
  await page.reload()
  await expect(rows).toHaveCount(19)
  await page.getByRole("button", { name: "Mine" }).click()
  await expect(rows).toHaveCount(6)
  // An editor has only their own list, so there is nothing to switch.
  await page.goto("/?as=dev")
  await expect(rows).toHaveCount(4)
  await expect(page.getByRole("button", { name: "Mine" })).toHaveCount(0)
})

test("the whole studio's work, late first", async ({ page }) => {
  await page.goto("/?who=studio")
  await expect(
    page.getByText("Marigold Tea call in 10 minutes")
  ).toBeInViewport()
  for (const name of ["Projects", "Clients", "Finance", "Hiring", "Sales"])
    await expect(page.getByRole("tab", { name })).toContainText(/[1-9]/)
  const us = region(page, "Waiting on us").locator("tbody tr")
  await expect(us).toHaveCount(11)
  await expect(us.first()).toContainText("2 days late")
  await expect(
    region(page, "Waiting on others").locator("tbody tr")
  ).toHaveCount(8)
  await page.getByRole("tab", { name: "Finance" }).click()
  await expect(us).toHaveCount(2)
})

test("marking done removes it, undo brings it back", async ({ page }) => {
  await page.goto("/?as=dev")
  const us = region(page, "Waiting on us").locator("tbody tr")
  await expect(us).toHaveCount(3)
  await page
    .getByRole("button", { name: "Done: Send the first three reels" })
    .click()
  await expect(us).toHaveCount(2)
  await expect(page.getByRole("status")).toContainText("Marked as done")
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(us).toHaveCount(3)
})

test("an invoice moves on when its step is done", async ({ page }) => {
  await page.goto("/clients/oakline")
  await page.getByRole("button", { name: /^Done: Resend the invoice/ }).click()
  // Sent again, so now the client has to pay, and it is still overdue.
  await expect(region(page, "Waiting on the client")).toContainText(
    "Pay the catalogue shoot invoice"
  )
  await page.getByRole("button", { name: /^Got it: Pay the catalogue/ }).click()
  await expect(region(page, "Money")).toContainText("Nothing owed")
  await expect(region(page, "Money")).toContainText("Paid")
  await apps(page).filter({ hasText: "Finance" }).click()
  await expect(page.getByText("₹12,95,000 owed to us")).toBeVisible()
})

test("after Done, the keyboard stays in the list", async ({ page }) => {
  await page.goto("/?who=studio")
  await page
    .getByRole("button", { name: "Done: Send Zoya the interview feedback" })
    .press("Enter")
  await expect(
    page.getByRole("button", { name: /^Done: Resend the invoice/ })
  ).toBeFocused()
})

test("a link to the two-app view survives a refresh and a switch", async ({
  page,
}) => {
  await page.goto("/?as=dev")
  await apps(page).filter({ hasText: "Projects" }).click()
  await page.reload()
  await expect(apps(page).filter({ hasText: "Finance" })).toHaveCount(0)
  await page.goto("/finance?as=dev")
  await page.getByRole("button", { name: "View as Meera" }).click()
  await page.reload()
  await expect(heading(page, "Finance")).toBeVisible()
  await expect(page.getByRole("searchbox")).toBeVisible()
})

test("Back restores a search and the tab on Home", async ({ page }) => {
  await page.goto("/projects")
  await page.getByRole("searchbox").pressSequentially("oakline")
  await expect(page).toHaveURL(/q=oakline/)
  await apps(page).filter({ hasText: "Projects" }).click()
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await page.goBack()
  await expect(page.getByRole("searchbox")).toHaveValue("oakline")
  await expect(page.locator("tbody tr")).toHaveCount(2)
  await page.goto("/?who=studio")
  await page.getByRole("tab", { name: /Finance/ }).click()
  await page.getByRole("link", { name: /^Resend the invoice/ }).click()
  await page.goBack()
  await expect(page.getByRole("tab", { name: /Finance/ })).toHaveAttribute(
    "aria-selected",
    "true"
  )
})

test("a promise from the client does not count as our turn", async ({
  page,
}) => {
  await page.goto("/clients/fernway")
  await expect(page.getByText("Needs an answer")).toHaveCount(0)
  await page.goto("/clients/marigold")
  await expect(page.getByText("Needs an answer")).toBeVisible()
  await page.goto("/clients/pulse")
  await expect(page.getByText("We answered:")).toBeVisible()
})

test("the last client message is on screen without scrolling", async ({
  page,
}) => {
  for (const [id, text] of [
    ["marigold", "The second cut is much closer."],
    ["tidewater", "Still waiting on our general manager"],
    ["oakline", "Accounts says the PO number"],
    ["pulse", "The team loved the trainer videos."],
    ["fernway", "The principal has read the script."],
    ["lumen", "We saw the film you made for Oakline."],
  ]) {
    await page.goto(`/clients/${id}`)
    const quote = page.locator("blockquote")
    await expect(quote).toContainText(text)
    await expect(quote).toBeInViewport({ ratio: 1 })
  }
})

test("who we wait on is clear on the first screen of the client page", async ({
  page,
}) => {
  await page.goto("/clients/marigold")
  const us = region(page, "Waiting on us")
  const them = region(page, "Waiting on the client")
  await page.evaluate(() => document.fonts.ready)
  const title = (box: typeof us) => box.getByRole("heading", { level: 2 })
  await expect(title(us)).toBeInViewport({ ratio: 1 })
  await expect(title(them)).toBeInViewport({ ratio: 1 })
  // Not hidden behind the bottom bar either.
  const box = await title(them).boundingBox()
  expect(box!.y + box!.height).toBeLessThan(isPhone() ? 780 : 800)
  await expect(us.locator("tbody tr")).toHaveCount(2)
  await expect(them.locator("tbody tr")).toHaveCount(4)
  for (const name of ["Projects", "Money", "Sales", "Hiring for them"])
    await expect(region(page, name).locator("tbody tr").first()).toBeVisible()
})

test("small phones show the message and both totals without scrolling", async ({
  page,
}) => {
  test.skip(!isPhone(), "phones only")
  for (const [width, height] of [
    [360, 640],
    [375, 667],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    for (const id of [
      "marigold",
      "tidewater",
      "oakline",
      "pulse",
      "fernway",
      "lumen",
    ]) {
      await page.goto(`/clients/${id}`)
      for (const part of [
        page.locator("[data-totals]"),
        page.locator("blockquote"),
      ]) {
        const box = await part.boundingBox()
        expect(box!.y + box!.height).toBeLessThanOrEqual(height - 64)
      }
    }
  }
})

test("home leads to the client page for the call", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Get ready for the call" }).click()
  await expect(heading(page, "Marigold Tea")).toBeVisible()
  await page.goBack()
  await expect(heading(page, "What needs you today")).toBeVisible()
})

test("search, tabs and no match on a list page", async ({ page }) => {
  await page.goto("/finance")
  const rows = page.locator("tbody tr")
  await expect(rows).toHaveCount(9)
  await page.getByRole("tab", { name: /Waiting on us/ }).click()
  await expect(rows).toHaveCount(2)
  await page.reload()
  await expect(rows).toHaveCount(2)
  await page.getByRole("searchbox").fill("nothing like this")
  await expect(page.getByText("No matches")).toBeVisible()
  await page.getByRole("button", { name: "Show all" }).click()
  await expect(rows).toHaveCount(9)
  await page.getByRole("searchbox").pressSequentially("marigold film")
  await expect(page.getByRole("searchbox")).toHaveValue("marigold film")
  await expect(rows).toHaveCount(2)
  await apps(page).filter({ hasText: "Finance" }).click()
  await expect(page.getByRole("searchbox")).toHaveValue("")
  await expect(rows).toHaveCount(9)
})

test("the design system page has all eight components", async ({ page }) => {
  await page.goto("/design-system")
  for (const name of [
    "Colours",
    "Type scale",
    "Spacing",
    "Button",
    "Input",
    "Table row",
    "Status tag",
    "Card",
    "Tabs",
    "Empty state",
    "Alert",
  ])
    await expect(
      page.getByRole("heading", { level: 2, name, exact: true })
    ).toBeVisible()
})

test("the sidebar folds and stays folded", async ({ page }) => {
  test.skip(isPhone(), "a phone has the bottom bar")
  await page.goto("/")
  await expect(page.locator("aside")).toHaveCSS("width", "224px")
  await page.getByRole("button", { name: "Sidebar" }).click()
  await page.reload()
  await expect(page.locator("aside")).toHaveCSS("width", "64px")
})

test("the theme can be switched and is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/")
  await page.getByRole("button", { name: "Use dark theme" }).click()
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/dark/)
})

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of [
    "/",
    "/?as=dev",
    "/?who=studio",
    "/projects",
    "/clients",
    "/clients/marigold",
    "/finance?q=zzz",
    "/hiring",
    "/sales",
    "/design-system",
    "/nowhere",
  ]) {
    test(`accessible and no sideways scroll: ${path} ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      for (const width of isPhone() ? [390, 360] : [1280, 1024, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(path)
        await page.getByRole("heading", { level: 1 }).waitFor()
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth
        )
        expect(extra).toBeLessThanOrEqual(0)
      }
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([])
    })
  }
}
