import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const chromePaths = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
];

const chromePath = chromePaths.find((p) => fs.existsSync(p));
if (!chromePath) process.exit(1);

const profileDir = path.join(process.cwd(), ".chrome-profile-live-shots");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9226",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "about:blank",
]);

await new Promise((r) => setTimeout(r, 2000));

async function capture() {
  try {
    const listRes = await fetch("http://127.0.0.1:9226/json/list");
    const targets = await listRes.json();
    const target = targets.find((t) => t.type === "page") || targets[0];
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve) => (ws.onopen = resolve));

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

    // 1. Live Production Desktop
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app" });
    await new Promise((r) => setTimeout(r, 3500));
    const liveDesktopShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join("C:\\Users\\Krishiv\\.gemini\\antigravity\\brain\\27768542-e345-42c8-b362-b1013ef2cd88", "live_production_desktop_1440.png"),
      Buffer.from(liveDesktopShot.data, "base64")
    );

    // 2. Live Production Mobile iPhone 390px
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app" });
    await new Promise((r) => setTimeout(r, 3000));
    const liveMobileShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join("C:\\Users\\Krishiv\\.gemini\\antigravity\\brain\\27768542-e345-42c8-b362-b1013ef2cd88", "live_production_mobile_390.png"),
      Buffer.from(liveMobileShot.data, "base64")
    );

    console.log("Live production screenshots captured!");
    ws.close();
  } catch (e) {
    console.error("Live screenshot capture failed:", e);
  } finally {
    chromeProcess.kill();
  }
}

capture();
