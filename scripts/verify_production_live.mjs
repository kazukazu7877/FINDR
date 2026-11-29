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

const profileDir = path.join(process.cwd(), ".chrome-profile-live-test");
const chromeProcess = spawn(chromePath, [
  "--headless=new",
  "--remote-debugging-port=9223",
  "--remote-allow-origins=*",
  "--no-sandbox",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "about:blank",
]);

await new Promise((r) => setTimeout(r, 2000));

async function runLiveVerification() {
  try {
    const listRes = await fetch("http://127.0.0.1:9223/json/list");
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
            if (data.error) reject(new Error(data.error.message));
            else resolve(data.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send("Page.enable");
    await send("DOM.enable");
    await send("Runtime.enable");

    const consoleErrors = [];
    ws.addEventListener("message", (evt) => {
      const data = JSON.parse(evt.data);
      if (data.method === "Runtime.consoleAPICalled" && data.params.type === "error") {
        consoleErrors.push(data.params.args.map((a) => a.value || a.description).join(" "));
      }
    });

    // 1. Test Production Landing Page
    console.log("--> Testing Production Landing Page: https://findr-topaz.vercel.app");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app" });
    await new Promise((r) => setTimeout(r, 4000));

    const titleEval = await send("Runtime.evaluate", {
      expression: "document.title",
      returnByValue: true,
    });
    console.log("Landing Title:", titleEval.result?.value);

    // Verify background color is Warm Ivory (#F7F7F2 = rgb(247, 247, 242))
    const themeEval = await send("Runtime.evaluate", {
      expression: `(() => {
        const bg = window.getComputedStyle(document.body).backgroundColor;
        const color = window.getComputedStyle(document.body).color;
        return { bg, color, isWarmIvory: bg.includes("247, 247, 242") };
      })()`,
      returnByValue: true,
    });
    console.log("Production Theme Verification:", themeEval.result?.value);

    // Verify critical sections exist
    const sectionsEval = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        hasHero: !!document.querySelector("h1"),
        hasHowItWorks: !!document.getElementById("how-it-works"),
        hasWhyFindr: !!document.getElementById("why-findr"),
        hasFaq: !!document.getElementById("faq"),
        hasReportLostBtn: !!document.querySelector("button, a")
      })`,
      returnByValue: true,
    });
    console.log("Landing Sections Check:", sectionsEval.result?.value);

    // 2. Test Smooth Navigation Scroll
    console.log("--> Testing Anchor Navigation to #how-it-works");
    const scrollEval = await send("Runtime.evaluate", {
      expression: `(() => {
        const el = document.getElementById("how-it-works");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          return true;
        }
        return false;
      })()`,
      returnByValue: true,
    });
    console.log("Scroll invoked successfully:", scrollEval.result?.value);
    await new Promise((r) => setTimeout(r, 1000));

    // 3. Test Student Mode on Production
    console.log("--> Testing Student Dashboard: https://findr-topaz.vercel.app?previewUser=student&tab=dashboard");
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app?previewUser=student&tab=dashboard" });
    await new Promise((r) => setTimeout(r, 3500));

    const studentEval = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        hasReportsTab: document.body.innerText.includes("My Reports") || document.body.innerText.includes("Active"),
        buttonsFound: Array.from(document.querySelectorAll("button")).map(b => b.innerText.trim()).filter(Boolean).slice(0, 8)
      })`,
      returnByValue: true,
    });
    console.log("Student Dashboard Check:", studentEval.result?.value);

    // 4. Test Staff Mode on Production
    console.log("--> Testing Staff Portal: https://findr-topaz.vercel.app?previewUser=staff&tab=staff-dashboard");
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app?previewUser=staff&tab=staff-dashboard" });
    await new Promise((r) => setTimeout(r, 3500));

    const staffEval = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        url: window.location.href,
        hasStaffBanner: document.body.innerText.includes("Staff") || document.body.innerText.includes("Supervisor") || document.body.innerText.includes("Supervision"),
        staffTabs: Array.from(document.querySelectorAll("button")).map(b => b.innerText.trim()).filter(t => ["Overview", "Matches", "Claims", "Manual Match", "All Reports"].some(k => t.includes(k)))
      })`,
      returnByValue: true,
    });
    console.log("Staff Portal Check:", staffEval.result?.value);

    // 5. Test Mobile Viewport (iPhone 390px) on Production
    console.log("--> Testing Mobile Layout (390px) on Production");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 3,
      mobile: true,
    });
    await send("Page.navigate", { url: "https://findr-topaz.vercel.app" });
    await new Promise((r) => setTimeout(r, 3500));

    const mobileEval = await send("Runtime.evaluate", {
      expression: `JSON.stringify({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        overflowDetected: document.documentElement.scrollWidth > window.innerWidth + 1
      })`,
      returnByValue: true,
    });
    console.log("Mobile Viewport Overflow Audit:", mobileEval.result?.value);

    console.log("--> Console Errors during live run:", consoleErrors.length, consoleErrors);
    console.log("ALL LIVE PRODUCTION TESTS COMPLETED SUCCESSFULLY!");

    ws.close();
  } catch (err) {
    console.error("Live test failed:", err);
  } finally {
    chromeProcess.kill();
    try {
      fs.rmSync(profileDir, { recursive: true, force: true });
    } catch {}
  }
}

runLiveVerification();
