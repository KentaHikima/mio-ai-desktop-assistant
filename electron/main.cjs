const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, safeStorage, dialog, shell, session } = require("electron");
const fs = require("fs");
const path = require("path");
const { createExportData, parseImportData, MAX_FILE_BYTES } = require("./data-file.cjs");
const { createChatReply } = require("./chat-service.cjs");
const { normalizeUsage, addUsage, usageView } = require("./usage-service.cjs");
const { youtubeTarget, youtubeInput } = require("./youtube-service.cjs");

let win;
let tray;
let isQuitting = false;
let chatInFlight = false;
const isDev = !app.isPackaged;
const settingsPath = () => path.join(app.getPath("userData"), "settings.json");

function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsPath(), "utf8")); } catch { return {}; }
}

function writeSettings(settings) {
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(settings), { encoding: "utf8", mode: 0o600 });
}

function getApiKey() {
  const encrypted = readSettings().encryptedApiKey;
  if (!encrypted || !safeStorage.isEncryptionAvailable()) return "";
  try { return safeStorage.decryptString(Buffer.from(encrypted, "base64")); } catch { return ""; }
}

function getUsage() {
  return normalizeUsage(readSettings().usage);
}

function saveUsage(usage) {
  writeSettings({ ...readSettings(), usage });
}

function assertTrustedSender(event) {
  if (!win || event.sender !== win.webContents) throw new Error("許可されていない画面からの操作です。");
}

function registerIpcHandlers() {
  ipcMain.handle("settings:api-key-status", (event) => { assertTrustedSender(event); return { configured: Boolean(getApiKey()) }; });
  ipcMain.handle("app:get-info", (event) => {
    assertTrustedSender(event);
    return ({
    productName: "みお",
    version: app.getVersion(),
    operator: "PC便利屋ドットコム（代表：引間 健太）",
    contact: "mio.project.supp@gmail.com",
    distribution: "日本国内・18歳以上のβテスト参加者限定・無料",
    businessModel: "製品版スタンダード：買い切り・利用者自身のOpenAI APIキーを使用（価格未定）",
    platform: process.platform,
    arch: process.arch,
    electron: process.versions.electron,
    node: process.versions.node,
    apiKeyConfigured: Boolean(getApiKey()),
    encryptionAvailable: safeStorage.isEncryptionAvailable(),
    });
  });
  ipcMain.handle("legal:open-document", async (event, documentName) => {
    assertTrustedSender(event);
    const files = { terms: "TERMS_OF_USE_DRAFT.md", privacy: "PRIVACY_POLICY_DRAFT.md", notices: "THIRD_PARTY_NOTICES.md" };
    const file = files[documentName];
    if (!file) throw new Error("指定された文書を開けません。");
    const documentPath = app.isPackaged ? path.join(process.resourcesPath, "legal", file) : path.join(__dirname, "..", "docs", file);
    const error = await shell.openPath(documentPath);
    if (error) throw new Error("文書を開けませんでした。");
    return { opened: true };
  });
  ipcMain.handle("media:open-youtube", async (event, rawValue) => {
    assertTrustedSender(event);
    await shell.openExternal(youtubeTarget(rawValue));
    return { opened: true };
  });
  ipcMain.handle("media:resolve-youtube", (event, rawValue) => {
    assertTrustedSender(event);
    return youtubeInput(rawValue);
  });
  ipcMain.handle("app:quit-after-dark-idle", (event) => {
    assertTrustedSender(event);
    isQuitting = true;
    app.quit();
    return { quitting: true };
  });
  ipcMain.handle("settings:set-api-key", (event, rawKey) => {
    assertTrustedSender(event);
    const apiKey = typeof rawKey === "string" ? rawKey.trim() : "";
    if (!apiKey.startsWith("sk-") || apiKey.length < 20) throw new Error("APIキーの形式を確認してください。");
    if (!safeStorage.isEncryptionAvailable()) throw new Error("この端末ではAPIキーを安全に保存できません。");
    writeSettings({ ...readSettings(), encryptedApiKey: safeStorage.encryptString(apiKey).toString("base64") });
    return { configured: true };
  });
  ipcMain.handle("settings:clear-api-key", (event) => {
    assertTrustedSender(event);
    const settings = readSettings();
    delete settings.encryptedApiKey;
    writeSettings(settings);
    return { configured: false };
  });
  ipcMain.handle("usage:get", (event) => { assertTrustedSender(event); return usageView(getUsage()); });
  ipcMain.handle("usage:set-daily-limit", (event, rawLimit) => {
    assertTrustedSender(event);
    const limit = Number(rawLimit);
    if (!Number.isFinite(limit) || limit < 1 || limit > 1000) throw new Error("日次上限は1〜1000回で設定してください。");
    const usage = { ...getUsage(), dailyLimit: Math.floor(limit) };
    saveUsage(usage);
    return usageView(usage);
  });
  ipcMain.handle("data:export", async (event, payload) => {
    assertTrustedSender(event);
    const date = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(win, {
      title: "みおのデータを書き出す",
      defaultPath: path.join(app.getPath("documents"), `mio-data-${date}.json`),
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (result.canceled || !result.filePath) return { saved: false };
    const exportData = createExportData(payload, app.getVersion());
    fs.writeFileSync(result.filePath, JSON.stringify(exportData, null, 2), "utf8");
    return { saved: true };
  });
  ipcMain.handle("data:import", async (event) => {
    assertTrustedSender(event);
    const result = await dialog.showOpenDialog(win, {
      title: "みおのデータを読み込む",
      properties: ["openFile"],
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (result.canceled || result.filePaths.length === 0) return { imported: false };
    const filePath = result.filePaths[0];
    if (fs.statSync(filePath).size > MAX_FILE_BYTES) throw new Error("ファイルサイズが大きすぎます。");
    return { imported: true, data: parseImportData(fs.readFileSync(filePath, "utf8")) };
  });
  ipcMain.handle("chat:send", async (event, payload) => {
    assertTrustedSender(event);
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("先に設定からOpenAI APIキーを登録してください。");
    const usage = getUsage();
    if (usage.requests >= usage.dailyLimit) throw new Error(`今日の送信上限（${usage.dailyLimit}回）に達しました。設定から変更できます。`);
    if (chatInFlight) throw new Error("前の応答を生成中です。少し待ってください。");
    chatInFlight = true;
    try {
      const { default: OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey, timeout: 30000, maxRetries: 1 });
      const result = await createChatReply(openai, payload);
      const nextUsage = addUsage(usage, result.usage);
      saveUsage(nextUsage);
      return { ...result, usageStats: usageView(nextUsage) };
    } finally {
      chatInFlight = false;
    }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 840, minHeight: 600, autoHideMenuBar: true, backgroundColor: "#f8fafc",
    icon: path.join(__dirname, "..", "public", "app-icon.png"),
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  if (isDev) win.loadURL("http://localhost:5173");
  else win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  win.webContents.on("did-finish-load", () => { if (isDev) console.log("みお開発画面を読み込みました。"); win.show(); win.focus(); });
  win.webContents.on("did-fail-load", (_event, code, description, url) => console.error("画面の読み込みに失敗しました。", { code, description, url }));
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event, url) => {
    const allowed = isDev && url.startsWith("http://localhost:5173");
    if (!allowed && url !== win.webContents.getURL()) event.preventDefault();
  });
  win.on("close", (event) => { if (!isQuitting) { event.preventDefault(); win.hide(); } });
}

function configureYouTubeClientIdentity() {
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: ["https://www.youtube-nocookie.com/*"] },
    (details, callback) => {
      callback({ requestHeaders: { ...details.requestHeaders, Referer: "https://mio.local/" } });
    },
  );
}

function createTray() {
  const iconPath = path.join(__dirname, "..", "public", "app-icon.png");
  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }));
  tray.setToolTip("みお");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "みおを表示", click: () => win.show() },
    { label: "終了", click: () => { isQuitting = true; app.quit(); } },
  ]));
  tray.on("click", () => win.show());
}

app.whenReady().then(() => { configureYouTubeClientIdentity(); registerIpcHandlers(); createWindow(); createTray(); });
app.on("before-quit", () => { isQuitting = true; });
app.on("window-all-closed", (event) => event.preventDefault());
