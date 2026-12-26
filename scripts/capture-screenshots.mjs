import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");
const outputDir = path.join(projectRoot, "artifacts", "screenshots");

const VIEWPORTS = [
  { name: "desktop-1440x900", width: 1440, height: 900, touch: false },
  { name: "mobile-375x812", width: 375, height: 812, touch: true },
  { name: "mobile-390x844", width: 390, height: 844, touch: true },
];

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function startStaticServer() {
  const server = createServer(async (request, response) => {
    try {
      const requestPath = new URL(request.url, "http://localhost").pathname;
      if (requestPath === "/favicon.ico") {
        response.writeHead(204);
        response.end();
        return;
      }
      const relativePath =
        requestPath === "/" ? "index.html" : requestPath.slice(1);
      const absolutePath = path.resolve(distDir, relativePath);
      if (!absolutePath.startsWith(distDir)) {
        response.writeHead(403);
        response.end("Forbidden");
        return;
      }
      const body = await readFile(absolutePath);
      response.writeHead(200, {
        "Content-Type":
          CONTENT_TYPES[path.extname(absolutePath)] ||
          "application/octet-stream",
      });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end("Not found");
    }
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function launchBrowser() {
  const attempts = [];
  if (process.env.CHROME_PATH) {
    attempts.push({ executablePath: process.env.CHROME_PATH });
  }
  if (process.env.PLAYWRIGHT_CHANNEL) {
    attempts.push({ channel: process.env.PLAYWRIGHT_CHANNEL });
  }
  attempts.push({ channel: "chrome" }, {});

  let lastError;
  for (const options of attempts) {
    try {
      return await chromium.launch({
        headless: true,
        args: ["--disable-dev-shm-usage"],
        ...options,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const deterministicRandomScript = () => {
  let seed = 0x5eed1234;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
};

async function openPage(browser, baseUrl, viewport, options = {}) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.touch,
    isMobile: viewport.touch,
    deviceScaleFactor: 1,
    reducedMotion: options.reducedMotion || "no-preference",
  });
  const page = await context.newPage();
  await page.addInitScript(deterministicRandomScript);
  if (viewport.touch && options.forceCoarsePointer !== false) {
    await page.addInitScript(() => {
      const originalMatchMedia = window.matchMedia.bind(window);
      window.matchMedia = (query) => {
        if (query.includes("pointer: coarse")) {
          return {
            matches: true,
            media: query,
            onchange: null,
            addListener() {},
            removeListener() {},
            addEventListener() {},
            removeEventListener() {},
            dispatchEvent() {
              return false;
            },
          };
        }
        return originalMatchMedia(query);
      };
    });
  }
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") pageErrors.push(message.text());
  });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  return { context, page, pageErrors };
}

async function scrollTo(page, selector) {
  if (!selector) {
    await page.evaluate(() => window.scrollTo(0, 0));
    return;
  }
  await page.evaluate((target) => {
    const element = document.querySelector(target);
    element?.scrollIntoView({ block: "start" });
  }, selector);
}

async function capture(page, viewport, stateName, options = {}) {
  await scrollTo(page, options.scrollTo);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(40);
  const fileName = `${viewport.name}__${stateName}.png`;
  const filePath = path.join(outputDir, fileName);
  await page.screenshot({
    path: filePath,
    fullPage: options.fullPage === true,
    animations: "disabled",
  });

  const metrics = await page.evaluate(() => {
    const doc = document.documentElement;
    const visibleControls = Array.from(
      document.querySelectorAll("button, select, summary, a[href]"),
    ).filter((element) => {
      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") {
        return false;
      }
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    const tooSmall = visibleControls
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          label:
            element.getAttribute("aria-label") ||
            element.textContent.trim().slice(0, 40),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        };
      })
      .filter((entry) => entry.width < 43.5 || entry.height < 43.5);

    const hasInternalHorizontalScroll = (element) => {
      for (
        let ancestor = element.parentElement;
        ancestor && ancestor !== document.body;
        ancestor = ancestor.parentElement
      ) {
        const overflowX = window.getComputedStyle(ancestor).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") return true;
      }
      return false;
    };
    const outsideViewport = Array.from(document.body.querySelectorAll("*"))
      .filter((element) => {
        if (hasInternalHorizontalScroll(element)) return false;
        const style = window.getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden") {
          return false;
        }
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        return rect.left < -1 || rect.right > window.innerWidth + 1;
      })
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: String(element.className || "").slice(0, 60),
          left: Math.round(rect.left * 10) / 10,
          right: Math.round(rect.right * 10) / 10,
          width: Math.round(rect.width * 10) / 10,
        };
      });

    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
      scrollHeight: doc.scrollHeight,
      overflow:
        doc.scrollWidth > window.innerWidth + 1
          ? doc.scrollWidth - window.innerWidth
          : 0,
      outsideViewport,
      tooSmall,
    };
  });

  if (metrics.overflow > 0) {
    throw new Error(
      `${viewport.name} ${stateName}: horizontal overflow ${metrics.overflow}px`,
    );
  }
  if (metrics.outsideViewport.length > 0) {
    throw new Error(
      `${viewport.name} ${stateName}: elements outside viewport ${JSON.stringify(metrics.outsideViewport)}`,
    );
  }
  if (metrics.tooSmall.length > 0) {
    throw new Error(
      `${viewport.name} ${stateName}: targets below 44px ${JSON.stringify(metrics.tooSmall)}`,
    );
  }

  return { file: path.relative(projectRoot, filePath), metrics };
}

async function setPassAndPlay(page) {
  await page.selectOption("#gameModeSelect", "pass-and-play");
  await page.waitForTimeout(40);
}

async function placeManualPreview(page) {
  await page.locator(".addPatrolBoat").click();
  await page.locator(".A0player").click();
  await page.locator(".addDestroyer").click();
  await page.locator(".C0player").dispatchEvent("dragover");
}

function fireScanScript({ touch, stopOnAllResults }) {
  const rows = "ABCDEFGHIJ";
  const board = document.querySelector(".computerBoard");
  const cells = Array.from(board.querySelectorAll("button"));
  const entries = () =>
    Array.from(document.querySelectorAll(".shotLogList li")).map(
      (item) => item.textContent,
    );
  const isGameOver = () =>
    document.querySelector(".rematchButton")?.hidden === false;

  for (const cell of cells) {
    if (isGameOver()) break;
    const state = cell.dataset.state;
    if (state && state !== "not targeted") continue;
    cell.click();
    if (touch && cell.classList.contains("pendingShot")) {
      cell.click();
    }
    if (stopOnAllResults) {
      const hasHit = Boolean(board.querySelector('[data-state="hit"]'));
      const hasMiss = Boolean(board.querySelector('[data-state="miss"]'));
      const hasSunk = Boolean(board.querySelector('[data-state="sunk"]'));
      if (hasHit && hasMiss && hasSunk) break;
    }
  }

  const labels = entries();
  return {
    gameOver: isGameOver(),
    entries: labels,
    hasHit: Boolean(board.querySelector('[data-state="hit"]')),
    hasMiss: Boolean(board.querySelector('[data-state="miss"]')),
    hasSunk: Boolean(board.querySelector('[data-state="sunk"]')),
    rows,
  };
}

async function runViewport(browser, baseUrl, viewport) {
  const results = [];

  // 01 — Start / mode selection controls.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    const captureOptions = viewport.touch
      ? { scrollTo: ".sideBar" }
      : { scrollTo: null };
    results.push({
      state: "01-start-mode-selection",
      ...(await capture(
        page,
        viewport,
        "01-start-mode-selection",
        captureOptions,
      )),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 02 — Manual placement with a selected ship and valid preview.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await placeManualPreview(page);
    results.push({
      state: "02-placement-manual",
      ...(await capture(page, viewport, "02-placement-manual", {
        scrollTo: viewport.touch ? ".playerSpace" : null,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 03 — Random placement / battle start composition.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await page.locator(".random").click();
    await page.waitForTimeout(40);
    results.push({
      state: "03-random-placement-battle-start",
      ...(await capture(page, viewport, "03-random-placement-battle-start", {
        scrollTo: null,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 04 — Touch targeting confirmation state (coarse pointer viewports only).
  if (viewport.touch) {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await page.locator(".random").click();
    await page.waitForTimeout(40);
    await page.locator(".computerBoard button.A0").tap();
    await page.waitForTimeout(40);
    const pendingVisible = await page
      .locator(".computerBoard .pendingShot")
      .isVisible();
    if (!pendingVisible) {
      throw new Error(`${viewport.name}: touch pending target was not shown`);
    }
    results.push({
      state: "04-touch-targeting-confirmation",
      ...(await capture(page, viewport, "04-touch-targeting-confirmation", {
        scrollTo: null,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 05 — Privacy handoff curtain.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await setPassAndPlay(page);
    await page.locator(".random").click();
    await page.waitForTimeout(60);
    const privacy = await page.evaluate(() => ({
      curtainVisible:
        document.querySelector(".privacyCurtain")?.hidden === false,
      title: document.querySelector(".privacyCurtainTitle")?.textContent,
      playerHidden: document.querySelector(".playerSpace")?.hidden === true,
      computerHidden: document.querySelector(".computerSpace")?.hidden === true,
      logHidden: document.querySelector(".shotLog")?.hidden === true,
    }));
    if (
      !privacy.curtainVisible ||
      !privacy.playerHidden ||
      !privacy.computerHidden ||
      !privacy.logHidden
    ) {
      throw new Error(
        `${viewport.name}: privacy handoff state invalid ${JSON.stringify(privacy)}`,
      );
    }
    results.push({
      state: "05-privacy-handoff",
      ...(await capture(page, viewport, "05-privacy-handoff", {
        scrollTo: null,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 06 — Battle with hit, miss, sunk states and populated shot log.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await page.locator(".random").click();
    await page.waitForTimeout(40);
    const shotSummary = await page.evaluate(fireScanScript, {
      touch: viewport.touch,
      stopOnAllResults: true,
    });
    if (
      !shotSummary.hasHit ||
      !shotSummary.hasMiss ||
      !shotSummary.hasSunk ||
      shotSummary.gameOver
    ) {
      throw new Error(
        `${viewport.name}: battle feedback state incomplete ${JSON.stringify(shotSummary)}`,
      );
    }
    results.push({
      state: "06-battle-feedback",
      ...(await capture(page, viewport, "06-battle-feedback", {
        scrollTo: null,
      })),
    });
    results.push({
      state: "06-battle-feedback-full",
      ...(await capture(page, viewport, "06-battle-feedback-full", {
        fullPage: true,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  // 07 — Game over and 08 — Rematch reset.
  {
    const { context, page, pageErrors } = await openPage(
      browser,
      baseUrl,
      viewport,
    );
    await page.locator(".random").click();
    await page.waitForTimeout(40);
    const gameOverSummary = await page.evaluate(fireScanScript, {
      touch: viewport.touch,
      stopOnAllResults: false,
    });
    if (!gameOverSummary.gameOver) {
      throw new Error(
        `${viewport.name}: game over state was not reached ${JSON.stringify(gameOverSummary)}`,
      );
    }
    results.push({
      state: "07-game-over",
      ...(await capture(page, viewport, "07-game-over", {
        scrollTo: null,
      })),
    });
    await page.locator(".rematchButton").click();
    await page.waitForTimeout(60);
    results.push({
      state: "08-rematch",
      ...(await capture(page, viewport, "08-rematch", {
        scrollTo: null,
      })),
    });
    if (pageErrors.length > 0) throw new Error(pageErrors.join("\n"));
    await context.close();
  }

  return results;
}

async function checkReducedMotion(browser, baseUrl) {
  const viewport = VIEWPORTS[0];
  const { context, page } = await openPage(browser, baseUrl, viewport, {
    reducedMotion: "reduce",
  });
  await page.locator(".random").click();
  await page.waitForTimeout(40);
  const animationName = await page.evaluate(() => {
    const cell = document.querySelector(".computerBoard button.A0");
    cell.click();
    const feedbackCell = document.querySelector(
      ".feedback-hit, .feedback-miss, .feedback-sunk",
    );
    if (!feedbackCell) return "no-feedback-class";
    return window.getComputedStyle(feedbackCell).animationName;
  });
  await context.close();
  if (animationName !== "none") {
    throw new Error(
      `Reduced motion left a feedback animation active: ${animationName}`,
    );
  }
  return { animationName };
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const { server, baseUrl } = await startStaticServer();
  const browser = await launchBrowser();
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl,
    viewports: [],
    reducedMotion: null,
  };

  try {
    for (const viewport of VIEWPORTS) {
      const captures = await runViewport(browser, baseUrl, viewport);
      report.viewports.push({
        name: viewport.name,
        width: viewport.width,
        height: viewport.height,
        touch: viewport.touch,
        captures,
      });
      console.log(`Captured ${captures.length} states at ${viewport.name}`);
    }
    report.reducedMotion = await checkReducedMotion(browser, baseUrl);
    console.log("Reduced-motion check passed");
    await writeFile(
      path.join(outputDir, "report.json"),
      `${JSON.stringify(report, null, 2)}\n`,
    );
    console.log(
      `Screenshots written to ${path.relative(projectRoot, outputDir)}`,
    );
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
