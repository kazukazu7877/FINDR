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

const profileDir = path.join(process.cwd(), ".chrome-profile-showcase");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9225",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "http://localhost:3000",
]);

await new Promise((r) => setTimeout(r, 2000));

async function runShowcase() {
  try {
    const listRes = await fetch("http://127.0.0.1:9225/json/list");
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

    const screenshotsDir = path.join(process.cwd(), "screenshots");
    if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

    // 1. Check Responsive Overflow on Key Breakpoints
    const viewports = [
      { width: 375, height: 667, name: "Phone (375px)" },
      { width: 390, height: 844, name: "iPhone (390px)" },
      { width: 430, height: 932, name: "iPhone Pro Max (430px)" },
      { width: 768, height: 1024, name: "Tablet (768px)" },
      { width: 1366, height: 768, name: "Laptop (1366px)" },
      { width: 1440, height: 900, name: "Desktop (1440px)" },
    ];

    console.log("=== CHECKING RESPONSIVE OVERFLOW ===");
    for (const vp of viewports) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.width < 1024,
      });

      await send("Page.navigate", { url: "http://localhost:3000" });
      await new Promise((r) => setTimeout(r, 1500));

      const evalResult = await send("Runtime.evaluate", {
        expression: `
          (() => {
            const innerWidth = window.innerWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            return {
              innerWidth,
              scrollWidth,
              overflow: scrollWidth > innerWidth ? scrollWidth - innerWidth : 0
            };
          })()
        `,
        returnByValue: true,
      });

      const metrics = evalResult.result.value;
      console.log(`[${vp.name}] innerWidth=${metrics.innerWidth}px, scrollWidth=${metrics.scrollWidth}px, overflow=${metrics.overflow}px`);
    }

    // 2. Capture Desktop 1440x900 Showcase Screenshots
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    const desktopViews = [
      { url: "http://localhost:3000", file: "transformed_desktop_1440_landing.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=dashboard", file: "transformed_desktop_1440_user_dashboard.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=report-lost", file: "transformed_desktop_1440_report_lost.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=my-reports", file: "transformed_desktop_1440_user_tracker.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=browse", file: "transformed_desktop_1440_browse_reports.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=staff&tab=staff-dashboard", file: "transformed_desktop_1440_staff_overview.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=staff&tab=staff-matches", file: "transformed_desktop_1440_staff_matches.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=staff&tab=staff-claims", file: "transformed_desktop_1440_staff_claims.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=staff&tab=staff-manual", file: "transformed_desktop_1440_staff_manual.png", wait: 1500 },
      { url: "http://localhost:3000/notifications-test", file: "transformed_desktop_1440_notifications_centre.png", wait: 1800 },
    ];

    console.log("\n=== CAPTURING DESKTOP 1440x900 SCREENSHOTS ===");
    for (const v of desktopViews) {
      console.log(`Capturing: ${v.file}`);
      await send("Page.navigate", { url: v.url });
      await new Promise((r) => setTimeout(r, v.wait));
      const shot = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(screenshotsDir, v.file), Buffer.from(shot.data, "base64"));
    }

    // 3. Capture Laptop 1366x768 Showcase Screenshots
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1366,
      height: 768,
      deviceScaleFactor: 2,
      mobile: false,
    });
    console.log("\n=== CAPTURING LAPTOP 1366x768 SCREENSHOTS ===");
    await send("Page.navigate", { url: "http://localhost:3000" });
    await new Promise((r) => setTimeout(r, 1500));
    const laptopShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(screenshotsDir, "transformed_laptop_1366_landing.png"), Buffer.from(laptopShot.data, "base64"));

    // 4. Capture Mobile 390x844 iPhone Showcase Screenshots
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    const mobileViews = [
      { url: "http://localhost:3000", file: "transformed_mobile_390_landing.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=dashboard", file: "transformed_mobile_390_user_dashboard.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=student&tab=report-lost", file: "transformed_mobile_390_report_lost.png", wait: 1500 },
      { url: "http://localhost:3000?previewUser=staff&tab=staff-matches", file: "transformed_mobile_390_staff_matches.png", wait: 1500 },
      { url: "http://localhost:3000/notifications-test", file: "transformed_mobile_390_notifications.png", wait: 1800 },
    ];

    console.log("\n=== CAPTURING MOBILE 390x844 SCREENSHOTS ===");
    for (const v of mobileViews) {
      console.log(`Capturing: ${v.file}`);
      await send("Page.navigate", { url: v.url });
      await new Promise((r) => setTimeout(r, v.wait));
      const shot = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(screenshotsDir, v.file), Buffer.from(shot.data, "base64"));
    }

    console.log("\nAll transformed showcase screenshots captured successfully!");
    ws.close();
  } catch (err) {
    console.error("Showcase capture error:", err);
  } finally {
    chromeProcess.kill();
  }
}

runShowcase();
