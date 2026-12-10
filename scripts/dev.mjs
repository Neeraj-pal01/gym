import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// The managed preview passes Vite-compatible arguments. Translate those to
// Next's CLI; ordinary `npm run dev` continues to work on a local machine.
const require = createRequire(import.meta.url);
const args = process.argv
  .slice(2)
  .flatMap((arg) =>
    arg === "--strictPort" ? [] : [arg === "--host" ? "--hostname" : arg],
  );
const child = spawn(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "dev", ...args],
  {
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
