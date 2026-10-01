const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("mioDesktop", {
  getAppInfo: () => ipcRenderer.invoke("app:get-info"),
  openLegalDocument: (documentName) => ipcRenderer.invoke("legal:open-document", documentName),
  openYouTube: (value) => ipcRenderer.invoke("media:open-youtube", value),
  resolveYouTube: (value) => ipcRenderer.invoke("media:resolve-youtube", value),
  quitAfterDarkIdle: () => ipcRenderer.invoke("app:quit-after-dark-idle"),
  getApiKeyStatus: () => ipcRenderer.invoke("settings:api-key-status"),
  setApiKey: (apiKey) => ipcRenderer.invoke("settings:set-api-key", apiKey),
  clearApiKey: () => ipcRenderer.invoke("settings:clear-api-key"),
  exportData: (payload) => ipcRenderer.invoke("data:export", payload),
  importData: () => ipcRenderer.invoke("data:import"),
  getUsage: () => ipcRenderer.invoke("usage:get"),
  setDailyLimit: (limit) => ipcRenderer.invoke("usage:set-daily-limit", limit),
  sendChat: (payload) => ipcRenderer.invoke("chat:send", payload),
});
