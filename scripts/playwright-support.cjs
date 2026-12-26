const { createServer } = require("node:http");
const { existsSync } = require("node:fs");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function startStaticServer({
  rootDir = distDir,
  port = 0,
  host = "127.0.0.1",
} = {}) {
  const resolvedRoot = path.resolve(rootDir);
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
      const absolutePath = path.resolve(resolvedRoot, relativePath);
      if (
        absolutePath !== resolvedRoot &&
        !absolutePath.startsWith(`${resolvedRoot}${path.sep}`)
      ) {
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
    server.listen(port, host, () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://${host}:${address.port}`,
        port: address.port,
      });
    });
  });
}

const deterministicRandomScript = (seed = 0x5eed1234) => {
  let state = seed >>> 0;
  Math.random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const coarsePointerScript = () => {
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
};

function getChromiumLaunchAttempts(env = process.env) {
  const attempts = [];
  if (env.CHROME_PATH && existsSync(env.CHROME_PATH)) {
    attempts.push({ executablePath: env.CHROME_PATH });
  }
  if (env.PLAYWRIGHT_CHANNEL) {
    attempts.push({ channel: env.PLAYWRIGHT_CHANNEL });
  }
  if (!env.CHROME_PATH && !env.PLAYWRIGHT_CHANNEL) {
    if (
      existsSync("/usr/bin/google-chrome") ||
      existsSync("/usr/bin/google-chrome-stable")
    ) {
      attempts.push({ channel: "chrome" });
    }
    const systemChromium = [
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
    ].find((candidate) => existsSync(candidate));
    if (systemChromium) {
      attempts.push({ executablePath: systemChromium });
    }
  }
  attempts.push({});
  return attempts;
}

function getPlaywrightBrowserUse(env = process.env) {
  const [attempt = {}] = getChromiumLaunchAttempts(env);
  if (attempt.executablePath) {
    return { launchOptions: { executablePath: attempt.executablePath } };
  }
  if (attempt.channel) {
    return { channel: attempt.channel };
  }
  return {};
}

async function installDeterministicEnvironment(
  target,
  { touch = false, seed } = {},
) {
  if (seed === undefined) {
    await target.addInitScript(deterministicRandomScript);
  } else {
    await target.addInitScript(deterministicRandomScript, seed);
  }
  if (touch) {
    await target.addInitScript(coarsePointerScript);
  }
}

module.exports = {
  projectRoot,
  distDir,
  startStaticServer,
  deterministicRandomScript,
  coarsePointerScript,
  getChromiumLaunchAttempts,
  getPlaywrightBrowserUse,
  installDeterministicEnvironment,
};
