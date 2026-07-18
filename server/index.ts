import { fileURLToPath } from "node:url";
import path from "node:path";
import { createApp } from "./app.js";
import { loadServerConfig } from "./config.js";

export { createApp } from "./app.js";

const entrypoint = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isMainModule = entrypoint === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const config = loadServerConfig();
  const app = await createApp(config);
  const server = app.listen(config.port, config.host, () => {
    const mode = config.demoMode ? "demo" : config.codexApiKey ? "live" : "cached fallback";
    console.log(
      `Worlds of Whycraft server listening at http://${config.host}:${config.port} (${mode} mode)`,
    );
  });

  server.on("error", (error) => {
    console.error("Worlds of Whycraft server failed to start:", error);
    process.exitCode = 1;
  });
}
