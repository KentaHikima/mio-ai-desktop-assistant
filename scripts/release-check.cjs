const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const main = fs.readFileSync(path.join(root, "electron", "main.cjs"), "utf8");
const appUi = fs.readFileSync(path.join(root, "src", "App.tsx"), "utf8");
const failures = [];

const requireValue = (condition, message) => {
  if (!condition) failures.push(message);
};

requireValue(/^\d+\.\d+\.\d+$/.test(pkg.version), "package version must use x.y.z format");
requireValue(pkg.build?.appId === "jp.mio.desktop", "build.appId is missing or unexpected");
requireValue(pkg.build?.productName === "みお", "build.productName is missing or unexpected");
requireValue(pkg.build?.asar === true, "ASAR packaging must be enabled");
requireValue(pkg.build?.win?.icon === "public/app-icon.png", "Windows app icon is not configured");
requireValue(main.includes("contextIsolation: true"), "contextIsolation must be enabled");
requireValue(main.includes("nodeIntegration: false"), "nodeIntegration must be disabled");
requireValue(main.includes("sandbox: true"), "renderer sandbox must be enabled");
requireValue(main.includes("setWindowOpenHandler"), "new-window blocking is missing");
requireValue(main.includes('ipcMain.handle("legal:open-document"'), "legal document handler is missing");
requireValue(main.includes('ipcMain.handle("app:quit-after-dark-idle"'), "dark idle quit handler is missing");
requireValue(main.includes('ipcMain.handle("media:open-youtube"'), "YouTube launcher handler is missing");
requireValue(main.includes('ipcMain.handle("media:resolve-youtube"'), "YouTube embed resolver is missing");
requireValue(main.includes("configureYouTubeClientIdentity") && main.includes('Referer: "https://mio.local/"'), "YouTube embed client identity is missing");
requireValue(appUi.includes("youtube-mini-player") && appUi.includes("playVideo") && appUi.includes("pauseVideo") && appUi.includes("stopVideo"), "YouTube mini player controls are missing");
requireValue(appUi.includes("Windows音声読み上げ") && appUi.includes("SpeechSynthesisUtterance") && appUi.includes("mio-tts-enabled"), "Windows text-to-speech controls are missing");
requireValue(appUi.includes("法務・ライセンス") && appUi.includes('openLegalDocument("terms")') && appUi.includes('openLegalDocument("privacy")') && appUi.includes('openLegalDocument("notices")'), "settings legal document controls are missing");
requireValue(appUi.includes("みおからの呼ばれ方") && appUi.includes("mio-player-name"), "player call-name setting is missing");
requireValue(Array.isArray(pkg.build?.extraResources) && pkg.build.extraResources.length >= 4, "legal documents are not configured as extra resources");

for (const file of [
  "public/app-icon.png",
  "public/mio-dark.png",
  "public/mio-sound.png",
  "public/mio-jitome.png",
  "public/mio-bikkuri.png",
  "public/mio-punsuka.png",
  "public/mio-doya.png",
  "public/mio-ouen.png",
  "public/mio-okaeri.png",
  "public/mio-sayonara.png",
  "public/mio-normal-eye.png",
  "public/mio-normal-mouth.png",
  "public/mio-takoyaki.png",
  "public/mio-cun.png",
  "docs/TERMS_OF_USE_DRAFT.md",
  "docs/PRIVACY_POLICY_DRAFT.md",
  "docs/RELEASE_CHECKLIST.md",
  "docs/UPDATE_GUIDE.md",
  "docs/DISTRIBUTION_RUNBOOK.md",
  "docs/PRODUCT_INFORMATION.md",
  "docs/THIRD_PARTY_NOTICES.md",
  "docs/ASSET_RIGHTS_LEDGER.md",
  "docs/evidence/chatgpt-mio-basic-settings-01.png",
  "docs/evidence/chatgpt-mio-basic-settings-02.png",
  "docs/TRADEMARK_PRECHECK_2026-08-28.md",
  "docs/CODE_SIGNING_PLAN.md",
]) {
  requireValue(fs.existsSync(path.join(root, file)), `required file is missing: ${file}`);
}

if (failures.length) {
  console.error("Release preflight failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Release preflight passed for みお Desktop ${pkg.version}.`);
