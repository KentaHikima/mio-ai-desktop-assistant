type MioState = "normal" | "happy" | "tired" | "worried" | "thinking" | "embarrassed" | "sleeping" | "pudding" | "pudding2" | "takoyaki" | "cun" | "bed" | "book" | "pc" | "sound" | "jitome" | "bikkuri" | "punsuka" | "doya" | "ouen" | "okaeri" | "sayonara" | "dark";
type ChatMessage = { speaker: "兄さん" | "みお"; text: string; createdAt?: string };
type Emotion = { happy: number; tired: number; worried: number };
type UsageStats = { date: string; requests: number; inputTokens: number; outputTokens: number; totalTokens: number; dailyLimit: number; estimatedCostUsd: number; pricing: { model: string; inputPerMillionUsd: number; outputPerMillionUsd: number; checkedAt: string } };
interface Window {
  mioDesktop?: {
    getAppInfo(): Promise<{ productName: string; version: string; operator: string; contact: string; distribution: string; businessModel: string; platform: string; arch: string; electron: string; node: string; apiKeyConfigured: boolean; encryptionAvailable: boolean }>;
    openLegalDocument(documentName: "terms" | "privacy" | "notices"): Promise<{ opened: boolean }>;
    openYouTube(value: string): Promise<{ opened: boolean }>;
    resolveYouTube(value: string): Promise<{ kind: "video"; videoId: string } | { kind: "search"; url: string }>;
    quitAfterDarkIdle(): Promise<{ quitting: boolean }>;
    getApiKeyStatus(): Promise<{ configured: boolean }>;
    setApiKey(apiKey: string): Promise<{ configured: boolean }>;
    clearApiKey(): Promise<{ configured: boolean }>;
    exportData(payload: { chatLog: ChatMessage[]; memory: string[]; emotion: Emotion; affection: number; summary: string; playerName: string }): Promise<{ saved: boolean }>;
    importData(): Promise<{ imported: false } | { imported: true; data: { chatLog: ChatMessage[]; memory: string[]; emotion: Emotion; affection: number; summary: string; playerName: string } }>;
    getUsage(): Promise<UsageStats>;
    setDailyLimit(limit: number): Promise<UsageStats>;
    sendChat(payload: { message: string; affection: number; emotion: Emotion; memory: string[]; mioState: MioState; chatLog: ChatMessage[]; summary: string; neglectLevel: number; angerTurnsRemaining: number; language: string; playerName: string }): Promise<{ reply: string; summary: string; usageStats: UsageStats }>;
  };
}
