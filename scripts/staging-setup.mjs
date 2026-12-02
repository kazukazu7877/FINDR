import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const stagingEnvPath = path.join(rootDir, ".env.staging.local");

const PRODUCTION_PROJECT_REF = "azjyyijcrqqqjbpifgcb";

function loadStagingEnv() {
  if (!fs.existsSync(stagingEnvPath)) {
    console.error("ERROR: .env.staging.local not found.");
    console.error("Copy .env.staging.example to .env.staging.local and add your staging Supabase credentials.");
    process.exit(1);
  }
  const env = {};
  for (const line of fs.readFileSync(stagingEnvPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#") || !t.includes("=")) continue;
    const i = t.indexOf("=");
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return env;
}

const env = loadStagingEnv();
const supabaseUrl = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY || "";
const bucketName = env.SUPABASE_STORAGE_BUCKET || "findr-images";

if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes("YOUR_STAGING_PROJECT_REF")) {
  console.error("ERROR: Staging SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing or unconfigured in .env.staging.local.");
  process.exit(1);
}

if (supabaseUrl.includes(PRODUCTION_PROJECT_REF)) {
  console.error("ABORTED: Staging URL matches the PRODUCTION Supabase project! Refusing to run.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log("Verified isolated staging URL:", supabaseUrl);

  const requiredTables = [
    "users",
    "reports",
    "matches",
    "claims",
    "notifications",
    "notification_deliveries",
    "case_notes",
    "audit_logs",
  ];

  for (const table of requiredTables) {
    const { error } = await supabase.from(table).select("id").limit(1);
    if (error) {
      console.error(`Table check FAILED for '${table}':`, error.message);
      console.error("Please run supabase_schema.sql, 002_create_claims_and_deliveries.sql, and 003_staging_rls_and_storage.sql in your staging Supabase SQL Editor.");
      process.exit(1);
    }
    console.log(`Table '${table}' accessible.`);
  }

  // Ensure private storage bucket exists
  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) {
    console.error("Storage listBuckets error:", listErr.message);
    process.exit(1);
  }
  const existing = buckets?.find((b) => b.name === bucketName);
  if (!existing) {
    const { error: createErr } = await supabase.storage.createBucket(bucketName, { public: false });
    if (createErr) {
      console.error("Failed to create private bucket:", createErr.message);
      process.exit(1);
    }
    console.log(`Created private bucket '${bucketName}'.`);
  } else {
    console.log(`Private bucket '${bucketName}' verified (public=${existing.public}).`);
  }

  console.log("Staging database and storage verification complete.");
}

main().catch((e) => {
  console.error("Staging setup error:", e.message || e);
  process.exit(1);
});
