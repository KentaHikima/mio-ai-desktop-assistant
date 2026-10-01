const qaReplies: Record<string, string> = {
  ja: "QAモードだよ。会話画面は正常に動いてるね。",
  en: "QA mode is active. The conversation screen is working correctly.",
  "zh-CN": "QA模式已启用。对话界面运行正常。",
  "zh-TW": "QA模式已啟用。對話畫面運作正常。",
  ko: "QA 모드야. 대화 화면이 정상적으로 작동하고 있어.",
  es: "El modo QA está activo. La pantalla de conversación funciona correctamente.",
  fr: "Le mode QA est actif. L’écran de conversation fonctionne correctement.",
  de: "Der QA-Modus ist aktiv. Die Gesprächsansicht funktioniert korrekt.",
  "pt-BR": "O modo QA está ativo. A tela de conversa está funcionando corretamente.",
  ru: "Режим QA включён. Экран разговора работает правильно.",
  hi: "QA मोड सक्रिय है। बातचीत की स्क्रीन ठीक काम कर रही है।",
  ar: "وضع الاختبار مفعّل. شاشة المحادثة تعمل بصورة صحيحة.",
};

const pricing = { model: "qa-mock", inputPerMillionUsd: 0, outputPerMillionUsd: 0, checkedAt: "2026-09-01" };
let dailyLimit = 100;
let requests = 0;

const usage = () => ({ date: new Date().toISOString().slice(0, 10), requests, inputTokens: 0, outputTokens: 0, totalTokens: 0, dailyLimit, estimatedCostUsd: 0, pricing });

export function installQaDesktopMock() {
  if (!import.meta.env.DEV || new URLSearchParams(window.location.search).get("qa") !== "1" || window.mioDesktop) return;
  const mock: NonNullable<Window["mioDesktop"]> = {
    async getAppInfo() { return { productName: "みお QA", version: "0.13.0-dev", operator: "QA mock", contact: "Not connected", distribution: "Local browser QA only", businessModel: "Standard: one-time purchase with the user's own API key", platform: "browser", arch: "web", electron: "not connected", node: "not connected", apiKeyConfigured: true, encryptionAvailable: false }; },
    async openLegalDocument() { return { opened: true }; },
    async openYouTube() { return { opened: true }; },
    async resolveYouTube(value) {
      const match = value.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/);
      return match ? { kind: "video", videoId: match[1] } : { kind: "search", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(value)}` };
    },
    async quitAfterDarkIdle() { window.dispatchEvent(new Event("mio-qa-quit")); return { quitting: false }; },
    async getApiKeyStatus() { return { configured: true }; },
    async setApiKey() { return { configured: true }; },
    async clearApiKey() { return { configured: false }; },
    async exportData() { return { saved: false }; },
    async importData() { return { imported: false }; },
    async getUsage() { return usage(); },
    async setDailyLimit(limit) { dailyLimit = Math.min(1000, Math.max(1, Math.floor(limit))); return usage(); },
    async sendChat(payload) {
      await new Promise((resolve) => window.setTimeout(resolve, 250));
      requests += 1;
      return { reply: qaReplies[payload.language] ?? qaReplies.ja, summary: qaReplies[payload.language] ?? qaReplies.ja, usageStats: usage() };
    },
  };
  window.mioDesktop = mock;
}
