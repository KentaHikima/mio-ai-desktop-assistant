const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const testUserData = fs.mkdtempSync(path.join(os.tmpdir(), "mio-electron-smoke-"));
app.setPath("userData", testUserData);
let window;

app.on("will-quit", () => fs.rmSync(testUserData, { recursive: true, force: true }));

async function run() {
  window = new BrowserWindow({
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  await window.loadFile(path.join(root, "dist", "index.html"));
  await window.webContents.executeJavaScript('localStorage.setItem("mio-consent-version", "2026-08-28-beta-1")');
  await window.reload();
  const result = await window.webContents.executeJavaScript(`(async () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      if ([...document.querySelectorAll("button")].some((button) => button.textContent?.trim() === "設定")) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const settingsButton = [...document.querySelectorAll("button")].find((button) => button.textContent?.trim() === "設定");
    if (!settingsButton) return { passed: false, reason: "設定ボタンがありません。" };
    settingsButton.click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const labels = [...document.querySelectorAll("button")].map((button) => button.textContent?.trim());
    const required = ["利用規約", "プライバシーポリシー", "第三者ライセンス", "書き出す", "読み込んで復元", "すべて削除", "URLを読み込む／曲名検索"];
    const missing = required.filter((label) => !labels.includes(label));
    const dialog = document.querySelector('[role="dialog"][aria-labelledby="settings-title"]');
    const playerNameInput = [...document.querySelectorAll("label")].find((label) => label.textContent?.includes("みおからの呼ばれ方"))?.querySelector("input");
    const portrait = document.querySelector("img.portrait")?.getAttribute("src") ?? "";
    return { passed: Boolean(dialog) && missing.length === 0 && playerNameInput?.maxLength === 30 && portrait.includes("mio-okaeri.png"), dialog: Boolean(dialog), playerNameInput: Boolean(playerNameInput), startupPortrait: portrait, missing };
  })()`);

  if (!result.passed) {
    console.error(JSON.stringify(result, null, 2));
    app.exit(1);
    return;
  }
  console.log(JSON.stringify({ result: "passed", ...result }, null, 2));
  app.exit(0);
}

app.whenReady().then(run).catch((error) => {
  console.error(error);
  app.exit(1);
});
