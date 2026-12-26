import playwrightSupport from "./playwright-support.cjs";

const { startStaticServer } = playwrightSupport;

const port = Number(process.env.PORT || 4173);
const { server, baseUrl } = await startStaticServer({ port });
console.log(`Serving dist/ at ${baseUrl}`);

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
