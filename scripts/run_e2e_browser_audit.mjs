import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const chromePaths = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
];

const chromePath = chromePaths.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.error("Chrome executable not found!");
  process.exit(1);
}

const profileDir = path.join(process.cwd(), ".chrome-profile-e2e");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9224",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "http://localhost:3000",
]);

await new Promise((r) => setTimeout(r, 2000));

async function runBrowserDemonstration() {
  try {
    const listRes = await fetch("http://127.0.0.1:9224/json/list");
    const targets = await listRes.json();
    const target = targets.find((t) => t.type === "page") || targets[0];
    if (!target) throw new Error("No page target found");

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        const handler = (evt) => {
          const data = JSON.parse(evt.data);
          if (data.id === id) {
            ws.removeEventListener("message", handler);
            if (data.error) reject(data.error);
            else resolve(data.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send("Page.enable");
    await send("DOM.enable");

    // 1. Run full 25-point audit via API
    console.log("Triggering 25-point audit API...");
    const auditRes = await fetch("http://localhost:3000/api/test-notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "run_full_lifecycle_test" }),
    });
    const auditData = await auditRes.json();
    console.log(`Audit Completed: ${auditData.totalPassed} / ${auditData.totalTested} PASSED.`);
    fs.writeFileSync("screenshots/audit_results.json", JSON.stringify(auditData, null, 2));

    // 2. Demonstration Screens (Desktop 1440x900)
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    const desktopDemonstrations = [
      {
        url: "http://localhost:3000/notifications-test",
        file: "demo_desktop_notifications_test_centre.png",
        wait: 2000,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=dashboard",
        file: "demo_desktop_user_aarav_dashboard.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=report-lost",
        file: "demo_desktop_user_aarav_report_lost.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=my-reports",
        file: "demo_desktop_user_aarav_tracker.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=browse",
        file: "demo_desktop_user_browse_reports.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=staff&tab=staff-dashboard",
        file: "demo_desktop_staff_overview.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=staff&tab=staff-matches",
        file: "demo_desktop_staff_matches.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=staff&tab=staff-claims",
        file: "demo_desktop_staff_claims.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=staff&tab=staff-manual",
        file: "demo_desktop_staff_manual.png",
        wait: 1800,
      },
    ];

    for (const demo of desktopDemonstrations) {
      console.log(`Capturing Desktop: ${demo.file}`);
      await send("Page.navigate", { url: demo.url });
      await new Promise((r) => setTimeout(r, demo.wait));
      const shot = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join("screenshots", demo.file), Buffer.from(shot.data, "base64"));
    }

    // 3. Demonstration Screens (Mobile 390px iPhone)
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    const mobileDemonstrations = [
      {
        url: "http://localhost:3000/notifications-test",
        file: "demo_mobile_390_notifications.png",
        wait: 2000,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=dashboard",
        file: "demo_mobile_390_aarav_dashboard.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=student&tab=report-lost",
        file: "demo_mobile_390_report_lost.png",
        wait: 1800,
      },
      {
        url: "http://localhost:3000?previewUser=staff&tab=staff-matches",
        file: "demo_mobile_390_staff_matches.png",
        wait: 1800,
      },
    ];

    for (const demo of mobileDemonstrations) {
      console.log(`Capturing Mobile: ${demo.file}`);
      await send("Page.navigate", { url: demo.url });
      await new Promise((r) => setTimeout(r, demo.wait));
      const shot = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join("screenshots", demo.file), Buffer.from(shot.data, "base64"));
    }

    console.log("All demonstrations and screenshots captured successfully!");
    ws.close();
  } catch (err) {
    console.error("Browser Demonstration error:", err);
  } finally {
    chromeProcess.kill();
  }
}

runBrowserDemonstration();
