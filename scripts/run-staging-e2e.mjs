import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const stagingEnvPath = path.join(rootDir, ".env.staging.local");
const PRODUCTION_PROJECT_REF = "azjyyijcrqqqjbpifgcb";

if (!fs.existsSync(stagingEnvPath)) {
  console.error("Missing .env.staging.local");
  process.exit(1);
}

const stagingEnv = {};
for (const line of fs.readFileSync(stagingEnvPath, "utf8").split(/\r?\n/)) {
  const t = line.trim();
  if (!t || t.startsWith("#") || !t.includes("=")) continue;
  const i = t.indexOf("=");
  stagingEnv[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

const url = stagingEnv.SUPABASE_URL || stagingEnv.NEXT_PUBLIC_SUPABASE_URL || "";
if (!url || url.includes(PRODUCTION_PROJECT_REF)) {
  console.error("ABORTED: Staging URL is invalid or matches production.");
  process.exit(1);
}

const childEnv = {
  ...process.env,
  ...stagingEnv,
};

const PORT = 3003;
console.log(`Starting isolated Next.js staging server on port ${PORT} for:`, url);
const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
  cwd: rootDir,
  env: childEnv,
  shell: true,
  stdio: ["ignore", "pipe", "pipe"],
});

server.stdout.on("data", (d) => process.stdout.write(`[staging-server] ${d}`));
server.stderr.on("data", (d) => process.stderr.write(`[staging-server:err] ${d}`));

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://localhost:${PORT}/`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Staging server did not respond on port ${PORT}`);
}

(async () => {
  try {
    await waitForServer();
    const e2e = spawn("node", ["scripts/staging-e2e.mjs"], {
      cwd: rootDir,
      env: { ...childEnv, STAGING_APP_URL: `http://localhost:${PORT}` },
      shell: true,
      stdio: "inherit",
    });
    const code = await new Promise((res) => e2e.on("close", res));
    process.exitCode = code ?? 1;
  } finally {
    if (server.pid) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(server.pid), "/f", "/t"], { stdio: "ignore" });
      } else {
        server.kill();
      }
    }
  }
})();
