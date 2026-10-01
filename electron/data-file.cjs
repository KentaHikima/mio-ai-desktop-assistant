const MAX_FILE_BYTES = 5 * 1024 * 1024;

function sanitizeData(payload) {
  const chatLog = Array.isArray(payload?.chatLog)
    ? payload.chatLog.slice(-200).filter((item) => item && typeof item.text === "string" && (item.speaker === "兄さん" || item.speaker === "みお")).map((item) => ({ speaker: item.speaker, text: item.text.slice(0, 4000), ...(typeof item.createdAt === "string" && !Number.isNaN(Date.parse(item.createdAt)) ? { createdAt: new Date(item.createdAt).toISOString() } : {}) }))
    : [];
  const memory = Array.isArray(payload?.memory)
    ? payload.memory.slice(-30).filter((item) => typeof item === "string").map((item) => item.slice(0, 500))
    : [];
  const sourceEmotion = payload?.emotion && typeof payload.emotion === "object" ? payload.emotion : {};
  const number = (value) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return {
    chatLog,
    memory,
    emotion: { happy: number(sourceEmotion.happy), tired: number(sourceEmotion.tired), worried: number(sourceEmotion.worried) },
    affection: number(payload?.affection),
    summary: typeof payload?.summary === "string" ? payload.summary.trim().slice(0, 1500) : "",
    playerName: typeof payload?.playerName === "string" ? Array.from(payload.playerName).filter((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) !== 127).join("").trim().slice(0, 30) || "兄さん" : "兄さん",
  };
}

function createExportData(payload, appVersion, now = new Date()) {
  return { format: "mio-desktop-data", version: 1, exportedAt: now.toISOString(), appVersion, ...sanitizeData(payload) };
}

function parseImportData(text) {
  if (Buffer.byteLength(text, "utf8") > MAX_FILE_BYTES) throw new Error("ファイルサイズが大きすぎます。");
  let value;
  try { value = JSON.parse(text); } catch { throw new Error("JSONファイルを読み込めませんでした。"); }
  if (!value || value.format !== "mio-desktop-data" || value.version !== 1) throw new Error("みおの書き出しデータではありません。");
  return sanitizeData(value);
}

module.exports = { MAX_FILE_BYTES, sanitizeData, createExportData, parseImportData };
