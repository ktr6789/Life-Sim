import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { preview } from "vite";

// Own the preview in this process so Windows never has to kill an npm process tree.
const server = await preview({
  base: "/Life-Sim/",
  preview: { host: "127.0.0.1", port: 0 },
});
try {
  const { port } = server.httpServer.address();
  const cli = fileURLToPath(import.meta.resolve("@playwright/test/cli"));
  const child = spawn(
    process.execPath,
    [cli, "test", ...process.argv.slice(2)],
    {
      stdio: "inherit",
      env: { ...process.env, YEARS_TEST_PORT: String(port) },
    },
  );
  const [code] = await once(child, "exit");
  process.exitCode = code ?? 1;
} finally {
  await server.close();
}
