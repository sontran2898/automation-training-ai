import { spawnSync } from "node:child_process";

export interface PlaywrightRunResult {
  exitCode: number | null;
  output: string;
}

// Runs another Playwright config in its own process and returns how it ended.
export function runPlaywrightConfig(configFile: string): PlaywrightRunResult {
  const playwrightCli = require.resolve("@playwright/test/cli");
  const result = spawnSync(process.execPath, [playwrightCli, "test", "--config", configFile], {
    encoding: "utf8",
    env: { ...process.env, FORCE_COLOR: "0" },
  });
  return { exitCode: result.status, output: `${result.stdout}\n${result.stderr}` };
}
