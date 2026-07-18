import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const screenshotDirectory = ".logs/screenshots";

type AdventureRoute = {
  themeButton: RegExp;
  title: string;
  shortTitle: string;
  mapLabel: string;
  mapHeading: string;
  firstLocation: string;
  bossLocation: string;
  bossSuccessHeading: string;
  bossContinue: string;
  allocations: readonly [string, string, string];
  castAction: string;
  victoryHeading: string;
  choiceGroup: string;
  choice: string;
  choiceResult: string;
  victoryContinue: string;
  missionHeading: string;
  missionCard: string;
  missionBlueprint: string;
  missionAccept: string;
  reportObservation: string;
};

const dragonRoute: AdventureRoute = {
  themeButton: /^Dragons & magic/i,
  title: "The Shattered Dragon Kingdom",
  shortTitle: "Dragon Kingdom",
  mapLabel: "Dragon Kingdom adventure map",
  mapHeading: "A false law has cracked the realm.",
  firstLocation: "Dragon Bakery",
  bossLocation: "Castle of Lord Denominator",
  bossSuccessHeading: "The false law is shattering!",
  bossContinue: "Restore the kingdom",
  allocations: ["Fire", "Ice", "Lightning"],
  castAction: "Cast restoration",
  victoryHeading: "The Dragon Kingdom remembers.",
  choiceGroup: "Choose one of two castle banners",
  choice: "Sunfire gold",
  choiceResult: "Golden banners ripple across the restored towers.",
  victoryContinue: "Open the final mission",
  missionHeading: "Your final level is in the real world.",
  missionCard: "Dragon Shield Challenge",
  missionBlueprint: "A shield divided into one half and two quarters",
  missionAccept: "Mission accepted",
  reportObservation: "Applied the idea at the castle",
};

const spaceRoute: AdventureRoute = {
  themeButton: /^Space explorers/i,
  title: "The Moonbase That Lost Its Orbit",
  shortTitle: "Lost-Orbit Moonbase",
  mapLabel: "Fractured Starway adventure map",
  mapHeading: "A scrambled signal has split the space lane.",
  firstLocation: "Meteor Galley",
  bossLocation: "Morebit Observatory",
  bossSuccessHeading: "The scrambled signal is breaking apart!",
  bossContinue: "Reconnect the starway",
  allocations: ["Thrusters", "Beacon", "Comms"],
  castAction: "Transmit the truth",
  victoryHeading: "The Starway shines again.",
  choiceGroup: "Choose one of two station window patterns",
  choice: "Comet trail",
  choiceResult: "A comet trail races across every station window.",
  victoryContinue: "Open the final mission",
  missionHeading: "Your final mission is in the real world.",
  missionCard: "Planet Dome Challenge",
  missionBlueprint: "A planet dome divided into one half and two quarters",
  missionAccept: "Mission accepted",
  reportObservation: "Applied the idea at the observatory",
};

const footballRoute: AdventureRoute = {
  themeButton: /^Football academy/i,
  title: "The Fraction Cup Final",
  shortTitle: "Fraction Cup Final",
  mapLabel: "Impossible Cup football academy map",
  mapHeading: "A muddled rule has frozen match day.",
  firstLocation: "Half-Time Café",
  bossLocation: "Impossible Cup Stadium",
  bossSuccessHeading: "The impossible rule is tearing up!",
  bossContinue: "Restart match day",
  allocations: ["Attack", "Defence", "Midfield"],
  castAction: "Play the whole plan",
  victoryHeading: "Match day is back.",
  choiceGroup: "Choose one of two football pitch patterns",
  choice: "Lightning stripes",
  choiceResult: "Bright zigzag stripes sweep across the restored pitch.",
  victoryContinue: "Open the final challenge",
  missionHeading: "Your final challenge is in the real world.",
  missionCard: "Team Kit Challenge",
  missionBlueprint: "A football shirt divided into one half and two quarters",
  missionAccept: "Challenge accepted",
  reportObservation: "Applied the idea at the stadium",
};

test.beforeAll(async () => {
  await mkdir(screenshotDirectory, { recursive: true });
});

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

function captureRuntimeFailures(page: Page) {
  const consoleErrors: string[] = [];
  const failedResponses: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`);
  });
  return { consoleErrors, failedResponses };
}

async function forgeAdventure(
  page: Page,
  route: AdventureRoute,
  screenshots?: { forge?: string; map?: string },
) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Turn a tricky idea into their next favourite story." })).toBeVisible();
  await page.getByRole("button", { name: route.themeButton }).click();
  await expect(page.getByText(route.title, { exact: true }).first()).toBeVisible();

  if (screenshots?.forge) {
    await page.screenshot({ path: `${screenshotDirectory}/${screenshots.forge}`, fullPage: true });
  }

  await page.getByRole("button", { name: "Forge this Adventure" }).click();
  await expect(page.getByRole("button", { name: "Worlds of Whycraft, open reset controls" })).toBeVisible();
  await expect(page.getByText(route.title, { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Finish build" }).click();
  await expect(page.getByText("Random clicker failed")).toBeVisible();
  await page.getByRole("button", { name: `Enter ${route.shortTitle}` }).click();

  await expect(page.getByRole("region", { name: route.mapLabel })).toBeVisible();
  await expect(page.getByRole("heading", { name: route.mapHeading })).toBeVisible();
  await expect(page.getByRole("button", { name: `${route.firstLocation}, ready` })).toBeEnabled();

  if (screenshots?.map) {
    await page.screenshot({ path: `${screenshotDirectory}/${screenshots.map}`, fullPage: true });
  }
}

async function completeBoss(page: Page, route: AdventureRoute) {
  await page.getByRole("button", { name: `${route.bossLocation}, ready` }).click();
  await page.getByRole("button", { name: "1 over 4", exact: true }).click();
  await page.getByRole("button", { name: "Place eighth piece 1" }).click();
  await page.getByRole("button", { name: "Place eighth piece 2" }).click();
  await page.getByRole("button", { name: `${route.allocations[0]} 1 over 2`, exact: true }).click();
  await page.getByRole("button", { name: `${route.allocations[1]} 1 over 4`, exact: true }).click();
  await page.getByRole("button", { name: `${route.allocations[2]} 1 over 4`, exact: true }).click();
  await page.getByRole("button", { name: route.castAction }).click();
  await expect(page.getByRole("heading", { name: route.bossSuccessHeading })).toBeVisible();
}

async function chooseRestorationAndReachReport(page: Page, route: AdventureRoute, victoryScreenshot?: string) {
  await page.getByRole("button", { name: route.bossContinue }).click();
  await expect(page.getByRole("heading", { name: route.victoryHeading })).toBeVisible();

  const finishingTouch = page.getByRole("group", { name: route.choiceGroup });
  const continueButton = page.getByRole("button", { name: route.victoryContinue });
  await expect(continueButton).toBeDisabled();
  await finishingTouch.getByRole("button", { name: route.choice }).click();
  await expect(finishingTouch.getByRole("button", { name: route.choice })).toHaveAttribute("aria-pressed", "true");
  await expect(finishingTouch.getByText(route.choiceResult, { exact: true })).toBeVisible();
  await expect(continueButton).toBeEnabled();
  if (victoryScreenshot) {
    await page.screenshot({ path: `${screenshotDirectory}/${victoryScreenshot}`, fullPage: true });
  }
  await continueButton.click();

  await expect(page.getByRole("heading", { name: route.missionHeading })).toBeVisible();
  await expect(page.getByRole("heading", { name: route.missionCard })).toBeVisible();
  await expect(page.getByRole("img", { name: route.missionBlueprint })).toBeVisible();
  await page.getByRole("button", { name: route.missionAccept }).click();

  await expect(page.getByRole("heading", { name: "A small window into how they reasoned." })).toBeVisible();
  await expect(page.getByRole("heading", { name: route.reportObservation })).toBeVisible();
  await expect(page.getByText(route.title, { exact: true }).last()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Equivalent fractions" })).toBeVisible();
}

test("dragon adventure recognises the misconception and completes the full transfer path", async ({ page }) => {
  const failures = captureRuntimeFailures(page);
  await forgeAdventure(page, dragonRoute, { forge: "01-parent-forge.png", map: "02-broken-world.png" });

  await page.getByRole("button", { name: "Dragon Bakery, ready" }).click();
  await page.getByRole("button", { name: "1/8 from eight equal pieces" }).click();
  await page.getByRole("button", { name: /Pip.s plate, place the larger piece here/i }).click();
  await expect(page.getByText("Look at the same cake before the symbols.")).toBeVisible();
  await page.screenshot({ path: `${screenshotDirectory}/03-bakery-misconception.png`, fullPage: true });
  await page.getByRole("button", { name: "1/4 from four equal pieces" }).click();
  await page.getByRole("button", { name: /Pip.s plate, place the larger piece here/i }).click();
  await expect(page.getByRole("heading", { name: "A bigger bite—and a brighter bakery!" })).toBeVisible();
  await page.getByRole("button", { name: "Return to the kingdom" }).click();

  await page.getByRole("button", { name: "Skyship Hangar, ready" }).click();
  await page.getByRole("button", { name: "1 over 2 Half core" }).click();
  await page.getByRole("button", { name: "Engines requires 1 over 2 power" }).click();
  const quarterCores = page.getByRole("button", { name: "1 over 4 Quarter core" });
  await expect(quarterCores).toHaveCount(2);
  await quarterCores.nth(0).click();
  await page.getByRole("button", { name: "Shields requires 1 over 4 power" }).click();
  await quarterCores.nth(1).click();
  await page.getByRole("button", { name: "Navigation requires 1 over 4 power" }).click();
  await page.getByRole("button", { name: "Ignite the core" }).click();
  await expect(page.getByRole("heading", { name: "All systems make one whole!" })).toBeVisible();
  await page.screenshot({ path: `${screenshotDirectory}/04-skyship-success.png`, fullPage: true });
  await page.getByRole("button", { name: "Follow the skyship" }).click();

  await page.getByRole("button", { name: "Potion Laboratory, ready" }).click();
  await page.getByRole("button", { name: "Complete the potion" }).click();
  await expect(page.getByText("The cauldron reacted right away. Compare its fill line with one whole and adjust the recipe.")).toBeVisible();
  await page.getByRole("button", { name: "Moonwater 1 over 2 Tap to pour" }).click();
  await page.getByRole("button", { name: "Stardust 1 over 4 Tap to pour" }).click();
  await page.getByRole("button", { name: "Dragonfruit 1 over 4 Tap to pour" }).click();
  await page.getByRole("button", { name: "Complete the potion" }).click();
  await expect(page.getByRole("heading", { name: "One whole potion—perfectly balanced!" })).toBeVisible();
  await page.getByRole("button", { name: "Carry the potion outside" }).click();

  await completeBoss(page, dragonRoute);
  await page.screenshot({ path: `${screenshotDirectory}/05-boss-success.png`, fullPage: true });
  await chooseRestorationAndReachReport(page, dragonRoute, "06-restored-world.png");

  await expect(page.getByText("Initially relied on denominator size, then used the equal-whole view on the next attempt.")).toBeVisible();
  await page.screenshot({ path: `${screenshotDirectory}/07-parent-insight.png`, fullPage: true });
  expect(failures).toEqual({ consoleErrors: [], failedResponses: [] });
});

for (const { name, route, screenshot } of [
  { name: "space", route: spaceRoute, screenshot: "09-space-parent-insight.png" },
  { name: "football", route: footballRoute, screenshot: "10-football-parent-insight.png" },
] as const) {
  test(`${name} selection reaches its own restored world, mission, and report`, async ({ page }) => {
    const failures = captureRuntimeFailures(page);
    await forgeAdventure(page, route);
    await page.getByRole("button", { name: "Presentation jump" }).click();
    await expect(page.getByRole("button", { name: `${route.bossLocation}, ready` })).toBeEnabled();
    await completeBoss(page, route);
    await chooseRestorationAndReachReport(page, route);
    await page.screenshot({ path: `${screenshotDirectory}/${screenshot}`, fullPage: true });
    expect(failures).toEqual({ consoleErrors: [], failedResponses: [] });
  });
}

test("the Parent Forge remains usable at tablet size", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Forge this Adventure" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Dragons & magic/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Space explorers/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Football academy/i })).toBeVisible();
  await page.screenshot({ path: `${screenshotDirectory}/08-tablet-forge.png`, fullPage: true });
});
