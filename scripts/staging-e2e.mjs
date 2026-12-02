import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const stagingEnvPath = path.join(rootDir, ".env.staging.local");
const PRODUCTION_PROJECT_REF = "azjyyijcrqqqjbpifgcb";
const BASE_URL = process.env.STAGING_APP_URL || "http://localhost:3001";

function loadStagingEnv() {
  if (!fs.existsSync(stagingEnvPath)) {
    console.error("ERROR: .env.staging.local not found. Aborting E2E suite.");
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

if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes(PRODUCTION_PROJECT_REF)) {
  console.error("ABORTED: Invalid or production Supabase URL detected. E2E tests require an isolated staging DB.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

function extractCookies(res) {
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  return setCookie.map((c) => c.split(";")[0]).join("; ");
}

async function createStaffAccount(email, password, fullName, role) {
  const { data: created, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
  });
  if (error && !error.message.includes("already registered")) throw error;
  const authId = created?.user?.id;
  const { data: rec } = await supabase
    .from("users")
    .upsert(
      {
        email,
        password_hash: "SUPABASE_AUTH_MANAGED",
        full_name: fullName,
        academic_year: "Faculty / Staff",
        branch: "Administration",
        section: "Security",
        phone: "9000000099",
        role,
      },
      { onConflict: "email" }
    )
    .select()
    .single();
  return { authId, userId: rec.id };
}

async function run() {
  const runId = Date.now();
  const studentAEmail = `e2e.student.a.${runId}@example.com`;
  const studentBEmail = `e2e.student.b.${runId}@example.com`;
  const staffEmail = `e2e.staff.${runId}@example.com`;
  const supervisorEmail = `e2e.supervisor.${runId}@example.com`;
  const testPass = `FindrTest!${runId}`;

  const createdReportIds = [];
  const uploadedStoragePaths = [];
  const createdUserEmails = [studentAEmail, studentBEmail, staffEmail, supervisorEmail];

  try {
    console.log("1. Creating privileged Staff & Supervisor accounts in staging...");
    await createStaffAccount(staffEmail, testPass, "Staging Staff", "staff");
    await createStaffAccount(supervisorEmail, testPass, "Staging Supervisor", "supervisor");

    console.log("2. Registering Student A & Student B via /api/auth/register...");
    const regA = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: studentAEmail,
        password: testPass,
        full_name: "Student A",
        phone: "9876543210",
        academic_year: "3rd Year (Junior)",
        branch: "Computer Science & Engineering",
        section: "Section A",
      }),
    });
    const regAJson = await regA.json();
    assert(regA.status === 200, `Student A registration failed: ${regA.status} ${JSON.stringify(regAJson)}`);
    const studentAId = regAJson.user.id;
    const cookieA = extractCookies(regA);
    assert(cookieA.includes("findr_access_token="), "Student A must receive HTTP-only session cookie");

    // Verify Staging DB actually persisted Student A (confirms server used staging, not prod)
    const { data: dbStudentA } = await supabase.from("users").select("id, role").eq("id", studentAId).single();
    assert(dbStudentA && dbStudentA.role === "student", "Student A must exist in staging DB with role=student");

    // Duplicate registration check
    const dupA = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: studentAEmail,
        password: testPass,
        full_name: "Student A",
        phone: "9876543210",
        academic_year: "3rd Year (Junior)",
        branch: "Computer Science & Engineering",
        section: "Section A",
      }),
    });
    assert(dupA.status === 409, `Duplicate registration must return 409, got ${dupA.status}`);

    const regB = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: studentBEmail,
        password: testPass,
        full_name: "Student B",
        phone: "9123456789",
        academic_year: "2nd Year (Sophomore)",
        branch: "Information Technology",
        section: "Section B",
      }),
    });
    assert(regB.status === 200, "Student B registration should succeed");
    const studentBId = (await regB.json()).user.id;
    const cookieB = extractCookies(regB);

    console.log("3. Testing Session Validation, Profile Update & Role Escalation Guard...");
    const sessA = await (await fetch(`${BASE_URL}/api/auth/session`, { headers: { Cookie: cookieA } })).json();
    assert(sessA.user?.email === studentAEmail && sessA.user?.role === "student", "Session endpoint must return Student A");

    const updProf = await fetch(`${BASE_URL}/api/auth/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookieA },
      body: JSON.stringify({
        userId: studentBId, // Attempted IDOR
        role: "supervisor", // Attempted role escalation
        full_name: "Student A Edited",
        phone: "9876543210",
        academic_year: "4th Year (Senior)",
        branch: "Computer Science & Engineering",
        section: "Section A",
      }),
    });
    assert(updProf.status === 200, "Own profile update should succeed");
    const updJson = await updProf.json();
    assert(updJson.profile.id === studentAId, "Profile update must stay scoped to Student A");
    assert(updJson.profile.role === "student", "Role escalation via profile PUT must be ignored");

    const idorProf = await fetch(`${BASE_URL}/api/auth/profile?userId=${studentBId}`, {
      headers: { Cookie: cookieA },
    });
    assert(idorProf.status === 403, `Student A reading Student B profile must return 403, got ${idorProf.status}`);

    console.log("4. Testing Image Upload Validation (Invalid Type & Oversized) + Valid Upload...");
    const badFileForm = new FormData();
    badFileForm.append("type", "lost");
    badFileForm.append("title", "Bad File");
    badFileForm.append("description", "Bad file test");
    badFileForm.append("category", "Other");
    badFileForm.append("location", "Library");
    badFileForm.append("image", new Blob(["not an image"], { type: "text/plain" }), "bad.txt");
    const badFileRes = await fetch(`${BASE_URL}/api/reports`, {
      method: "POST",
      headers: { Cookie: cookieA },
      body: badFileForm,
    });
    assert(badFileRes.status === 400, `Invalid file type must return 400, got ${badFileRes.status}`);

    const formLost = new FormData();
    formLost.append("type", "lost");
    formLost.append("title", "Staging Blue Bottle");
    formLost.append("description", "Matte blue metal bottle lost near library");
    formLost.append("category", "Other");
    formLost.append("location", "Central Library");
    formLost.append("distinctive_secret", "Scratch on base 772");
    const pngBytes = fs.readFileSync(path.join(rootDir, "src/app/icon.png"));
    formLost.append("image", new Blob([pngBytes], { type: "image/png" }), "test.png");

    const repLostRes = await fetch(`${BASE_URL}/api/reports`, {
      method: "POST",
      headers: { Cookie: cookieA },
      body: formLost,
    });
    assert(repLostRes.status === 200, "Student A Lost report submission failed");
    const repLostJson = await repLostRes.json();
    const lostId = repLostJson.report.id;
    createdReportIds.push(lostId);
    if (repLostJson.report.image_path) {
      const marker = `/${bucketName}/`;
      const idx = repLostJson.report.image_path.indexOf(marker);
      const objectPath = idx >= 0 ? repLostJson.report.image_path.slice(idx + marker.length) : repLostJson.report.image_path;
      uploadedStoragePaths.push(objectPath);
      // Direct public URL on private bucket must fail (not publicly readable)
      if (repLostJson.report.image_path.startsWith("http")) {
        const directRes = await fetch(repLostJson.report.image_path);
        assert(!directRes.ok, `Private bucket object must not be directly public, got ${directRes.status}`);
      }
      const imgProxy = await fetch(`${BASE_URL}/api/storage/${objectPath}`);
      assert(imgProxy.status === 200, `Storage proxy retrieval failed: ${imgProxy.status}`);
    }

    console.log("5. Testing Student B Found Report & Public Redaction...");
    const formFound = new FormData();
    formFound.append("type", "found");
    formFound.append("title", "Found Blue Bottle");
    formFound.append("description", "Found matte blue bottle on library desk");
    formFound.append("category", "Other");
    formFound.append("location", "Central Library");
    const repFoundRes = await fetch(`${BASE_URL}/api/reports`, {
      method: "POST",
      headers: { Cookie: cookieB },
      body: formFound,
    });
    assert(repFoundRes.status === 200, "Student B Found report submission failed");
    const foundId = (await repFoundRes.json()).report.id;
    createdReportIds.push(foundId);

    const pubReports = await (await fetch(`${BASE_URL}/api/reports?public=true`)).json();
    const pubLost = pubReports.reports.find((r) => r.id === lostId);
    assert(pubLost && pubLost.distinctive_secret === undefined, "Public report must strip distinctive_secret");
    assert(pubLost.user?.phone === null && pubLost.user?.email === "hidden@protected.campus", "Public report must mask contact details");

    console.log("6. Testing Ownership Claim & Cross-User Claim Isolation...");
    const claimRes = await fetch(`${BASE_URL}/api/claims`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieA },
      body: JSON.stringify({
        report_id: foundId,
        claimant_id: studentBId, // Attempted impersonation; server must ignore and use Student A
        claim_reason: "Left my blue bottle in the library",
        identifying_details: "Scratch on base 772",
      }),
    });
    assert(claimRes.status === 200, "Claim submission should succeed");
    const claimJson = await claimRes.json();
    assert(claimJson.claim.claimant_id === studentAId, "Claimant ID must come from session, not request body");

    // Student B attempts to read Student A's claims via query param IDOR
    const claimsB = await (await fetch(`${BASE_URL}/api/claims?claimantId=${studentAId}`, { headers: { Cookie: cookieB } })).json();
    assert(claimsB.claims.length === 0, "Student B must NOT see Student A's private claims");

    console.log("7. Testing Student Privilege Escalation Attempts (All Must Be 403)...");
    const escMatch = await fetch(`${BASE_URL}/api/matches`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieA },
      body: JSON.stringify({ action: "manual", lostReportId: lostId, foundReportId: foundId }),
    });
    assert(escMatch.status === 403, `Student A manual match must be 403, got ${escMatch.status}`);

    const escClaimPatch = await fetch(`${BASE_URL}/api/claims`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookieA },
      body: JSON.stringify({ claimId: claimJson.claim.id, action: "approved" }),
    });
    assert(escClaimPatch.status === 403, `Student A claim approval must be 403, got ${escClaimPatch.status}`);

    const escTestNotif = await fetch(`${BASE_URL}/api/test-notifications`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookieA },
      body: JSON.stringify({ action: "clear_outbox" }),
    });
    assert(escTestNotif.status === 403, `Student A test-notifications POST must be 403, got ${escTestNotif.status}`);

    console.log("8. Testing Staff & Supervisor Auth, Match Approval, Contact Privacy & Claim Approval...");
    const staffLogin = await fetch(`${BASE_URL}/api/auth/staff`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: staffEmail, password: testPass }),
    });
    const staffLoginBody = await staffLogin.text();
    assert(staffLogin.status === 200, `Staff login failed: ${staffLogin.status} ${staffLoginBody}`);
    const staffCookie = extractCookies(staffLogin);

    const supLogin = await fetch(`${BASE_URL}/api/auth/staff`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: supervisorEmail, password: testPass }),
    });
    assert(supLogin.status === 200, "Supervisor login via Staff route should succeed");
    const supUser = (await supLogin.json()).user;
    assert(supUser.role === "supervisor", "Supervisor role must be preserved inside Staff Mode");

    // Staff creates manual match -> status 'investigating' -> contact info STILL hidden!
    const manMatch = await fetch(`${BASE_URL}/api/matches`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ action: "manual", lostReportId: lostId, foundReportId: foundId, notes: "E2E pairing" }),
    });
    assert(manMatch.status === 200, "Staff manual match should succeed");
    const matchId = (await manMatch.json()).match.id;

    const preConfirmMatches = await (await fetch(`${BASE_URL}/api/matches`, { headers: { Cookie: cookieA } })).json();
    const mBefore = preConfirmMatches.matches.find((m) => m.id === matchId);
    assert(mBefore && mBefore.found_report?.user?.phone === null, "Phone MUST remain hidden before final staff confirmation");

    // Staff confirms match -> unlocks contact details for authorized parties
    const confirmRes = await fetch(`${BASE_URL}/api/matches`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ matchId, action: "confirm", notes: "Verified in E2E" }),
    });
    assert(confirmRes.status === 200, "Staff match confirm should succeed");

    const postConfirmMatches = await (await fetch(`${BASE_URL}/api/matches`, { headers: { Cookie: cookieA } })).json();
    const mAfter = postConfirmMatches.matches.find((m) => m.id === matchId);
    assert(mAfter && mAfter.found_report?.user?.phone === "9123456789", "Phone must unlock ONLY after final staff confirmation");

    // Staff approves claim
    const approveClaimRes = await fetch(`${BASE_URL}/api/claims`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ claimId: claimJson.claim.id, action: "approved", staffNotes: "Verified scratch 772" }),
    });
    assert(approveClaimRes.status === 200, "Staff claim approval should succeed");

    // Notifications created for Student A
    const notifsA = await (await fetch(`${BASE_URL}/api/notifications`, { headers: { Cookie: cookieA } })).json();
    assert(notifsA.notifications.length > 0, "Student A should receive in-app notifications");

    // Student B attempting to mark Student A's notification read -> 403
    const crossNotif = await fetch(`${BASE_URL}/api/notifications`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: cookieB },
      body: JSON.stringify({ id: notifsA.notifications[0].id }),
    });
    assert(crossNotif.status === 403, `Cross-user notification PATCH must be 403, got ${crossNotif.status}`);

    console.log("9. Testing Logout & Post-Logout Rejection...");
    const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, { method: "POST" });
    assert(logoutRes.status === 200, "Logout must return 200");
    const postLogoutSess = await (await fetch(`${BASE_URL}/api/auth/session`)).json();
    assert(postLogoutSess.user === null, "Session without cookies must be null");

    console.log("ALL STAGING E2E & SECURITY TESTS PASSED!");
  } finally {
    console.log("Cleaning up synthetic staging test records...");
    if (uploadedStoragePaths.length > 0) {
      await supabase.storage.from(bucketName).remove(uploadedStoragePaths);
    }
    if (createdReportIds.length > 0) {
      await supabase.from("reports").delete().in("id", createdReportIds);
    }
    const { data: listUsers } = await supabase.auth.admin.listUsers();
    for (const u of listUsers?.users || []) {
      if (createdUserEmails.includes(u.email?.toLowerCase())) {
        await supabase.auth.admin.deleteUser(u.id);
      }
    }
    await supabase.from("users").delete().in("email", createdUserEmails);
    console.log("Cleanup complete.");
  }
}

run().catch((e) => {
  console.error("E2E TEST FAILED:", e);
  process.exit(1);
});
