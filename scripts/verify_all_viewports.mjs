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

const profileDir = path.join(process.cwd(), ".chrome-profile-verify");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9222",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "http://localhost:3000",
]);

await new Promise((r) => setTimeout(r, 2000));

async function runVerification() {
  try {
    const listRes = await fetch("http://127.0.0.1:9222/json/list");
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

    const viewports = [
      { width: 375, height: 667, name: "Narrow Phone (375px)" },
      { width: 390, height: 844, name: "iPhone 14/15 (390px)" },
      { width: 393, height: 852, name: "iPhone 15 Pro (393px)" },
      { width: 430, height: 932, name: "iPhone Pro Max (430px)" },
      { width: 768, height: 1024, name: "Tablet (768px)" },
      { width: 1366, height: 768, name: "Laptop (1366px)" },
      { width: 1440, height: 900, name: "Desktop (1440px)" },
    ];

    const results = [];

    for (const vp of viewports) {
      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: vp.width < 1024,
      });

      await send("Page.navigate", { url: "http://localhost:3000" });
      await new Promise((r) => setTimeout(r, 1800));

      const evalResult = await send("Runtime.evaluate", {
        expression: `
          (() => {
            const innerWidth = window.innerWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            const bodyScrollWidth = document.body.scrollWidth;

            // Elements extending beyond right boundary
            const overflowing = [];
            document.querySelectorAll('*').forEach((el) => {
              const r = el.getBoundingClientRect();
              if (r.right > innerWidth + 1) {
                overflowing.push({
                  tag: el.tagName,
                  className: (el.className || '').toString().slice(0, 50),
                  right: Math.round(r.right),
                  width: Math.round(r.width)
                });
              }
            });

            return {
              innerWidth,
              scrollWidth,
              bodyScrollWidth,
              hasHorizontalScroll: scrollWidth > innerWidth,
              overflowingCount: overflowing.length,
              overflowingSample: overflowing.slice(0, 5)
            };
          })()
        `,
        returnByValue: true,
      });

      const metrics = evalResult.result.value;
      results.push({ name: vp.name, width: vp.width, ...metrics });

      // Capture screenshot
      const shot = await send("Page.captureScreenshot", { format: "png" });
      const filename = path.join(process.cwd(), "screenshots", `verified_${vp.width}.png`);
      fs.writeFileSync(filename, Buffer.from(shot.data, "base64"));
    }

    // Also test Hamburger Menu interaction at 390px
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Page.navigate", { url: "http://localhost:3000" });
    await new Promise((r) => setTimeout(r, 1500));

    // Click hamburger button
    await send("Runtime.evaluate", {
      expression: `
        (() => {
          const btn = document.querySelector('button[aria-label="Toggle navigation menu"]');
          if (btn) btn.click();
        })()
      `,
    });
    await new Promise((r) => setTimeout(r, 500));

    const hamburgerShot = await send("Page.captureScreenshot", { format: "png" });
    const hamburgerFile = path.join(process.cwd(), "screenshots", "verified_390_hamburger.png");
    fs.writeFileSync(hamburgerFile, Buffer.from(hamburgerShot.data, "base64"));

    console.log("=== VIEWPORT VERIFICATION REPORT ===");
    console.log(JSON.stringify(results, null, 2));

    ws.close();
  } catch (e) {
    console.error("Verification error:", e);
  } finally {
    chromeProcess.kill();
  }
}

runVerification();
