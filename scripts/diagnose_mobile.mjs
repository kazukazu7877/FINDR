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

const profileDir = path.join(process.cwd(), ".chrome-profile-test");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9222",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "http://localhost:3000",
]);

// Wait for Chrome to spin up
await new Promise((r) => setTimeout(r, 2000));

async function runDiagnosis() {
  try {
    const listRes = await fetch("http://127.0.0.1:9222/json/list");
    const targets = await listRes.json();
    console.log("Targets found:", targets.length);
    const target = targets.find((t) => t.type === "page") || targets[0];
    if (!target) {
      throw new Error("No page target found");
    }
    const wsUrl = target.webSocketDebuggerUrl;
    console.log("Connecting to target WebSocket:", wsUrl);

    const ws = new WebSocket(wsUrl);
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
      { width: 390, height: 844, name: "iPhone 390px" },
      { width: 393, height: 852, name: "iPhone 393px" },
      { width: 375, height: 667, name: "iPhone SE 375px" },
      { width: 430, height: 932, name: "iPhone Pro Max 430px" },
    ];

    for (const vp of viewports) {
      console.log(`\n========================================`);
      console.log(`Testing viewport: ${vp.name} (${vp.width}x${vp.height})`);
      console.log(`========================================`);

      await send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 2,
        mobile: true,
      });

      await send("Page.navigate", { url: "http://localhost:3000" });
      await new Promise((r) => setTimeout(r, 2000));

      const evalResult = await send("Runtime.evaluate", {
        expression: `
          (() => {
            const innerWidth = window.innerWidth;
            const scrollWidth = document.documentElement.scrollWidth;
            const bodyScrollWidth = document.body.scrollWidth;

            const overflowing = [];
            const allElements = document.querySelectorAll('*');
            for (const el of allElements) {
              const rect = el.getBoundingClientRect();
              const style = window.getComputedStyle(el);
              
              if (rect.right > innerWidth + 1 || el.scrollWidth > innerWidth + 1) {
                overflowing.push({
                  tag: el.tagName,
                  id: el.id,
                  className: (el.className || '').toString().slice(0, 100),
                  rect: {
                    left: Math.round(rect.left),
                    right: Math.round(rect.right),
                    width: Math.round(rect.width)
                  },
                  scrollWidth: el.scrollWidth,
                  overflowX: style.overflowX,
                  text: (el.innerText || '').slice(0, 50).replace(/\\n/g, ' ')
                });
              }
            }

            return {
              innerWidth,
              scrollWidth,
              bodyScrollWidth,
              overflowCount: overflowing.length,
              overflowing: overflowing.slice(0, 20)
            };
          })()
        `,
        returnByValue: true,
      });

      console.log("Evaluation Result:", JSON.stringify(evalResult.result.value, null, 2));

      // Capture screenshot
      const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
      const filename = path.join(process.cwd(), "screenshots", `diagnosis_${vp.width}.png`);
      fs.writeFileSync(filename, Buffer.from(shot.data, "base64"));
      console.log(`Saved screenshot to: ${filename}`);
    }

    ws.close();
  } catch (err) {
    console.error("Diagnosis error:", err);
  } finally {
    chromeProcess.kill();
  }
}

runDiagnosis();
