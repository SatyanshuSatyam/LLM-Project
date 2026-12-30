import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const baseUrl = (process.env.SITE_URL ?? "https://meterwise-cost-optimizer.vercel.app")
  .replace(/\/+$/, "");
const routes = ["/", "/calculator", "/calculator/estimate"];
const attempts = 3;
const delayMs = 2_000;
const logDir = join(process.cwd(), ".health-check");
const logPath = join(logDir, "health-check.log");
const entries = [];
let failed = false;

if (!baseUrl.startsWith("https://")) {
  throw new Error("SITE_URL must use HTTPS.");
}

for (const route of routes) {
  const url = new URL(route, `${baseUrl}/`).toString();
  let result;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const started = performance.now();
    try {
      const response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(15_000),
        headers: { "user-agent": "Meterwise-GitHub-Health-Check/1.0" },
      });
      const elapsedMs = Math.round(performance.now() - started);
      result = {
        ok: response.ok,
        status: response.status,
        elapsedMs,
        attempt,
      };
      if (response.ok) break;
    } catch (error) {
      result = {
        ok: false,
        status: "NETWORK_ERROR",
        elapsedMs: Math.round(performance.now() - started),
        attempt,
        reason: error instanceof Error ? error.name : "UnknownError",
      };
    }

    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  const timestamp = new Date().toISOString();
  const line = `${timestamp} ${result.ok ? "PASS" : "FAIL"} ${url} status=${result.status} duration_ms=${result.elapsedMs} attempt=${result.attempt}${result.reason ? ` reason=${result.reason}` : ""}`;
  console.log(line);
  entries.push(line);
  if (!result.ok) failed = true;
}

await mkdir(logDir, { recursive: true });
await writeFile(logPath, `${entries.join("\n")}\n`, "utf8");

const summaryPath = process.env.GITHUB_STEP_SUMMARY;
if (summaryPath) {
  const summary = [
    "## Meterwise production health check",
    "",
    `Checked at ${new Date().toISOString()} against ${baseUrl}`,
    "",
    ...entries.map((entry) => `- ${entry}`),
    "",
    failed ? "**Result: at least one route failed.**" : "**Result: all routes responded successfully.**",
  ].join("\n");
  await writeFile(summaryPath, `${summary}\n`, { encoding: "utf8", flag: "a" });
}

process.exitCode = failed ? 1 : 0;
