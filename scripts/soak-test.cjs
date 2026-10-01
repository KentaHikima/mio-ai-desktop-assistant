const assert = require("node:assert/strict");
const { sanitizeData } = require("../electron/data-file.cjs");
const { buildRequest } = require("../electron/chat-service.cjs");
const { addUsage, normalizeUsage } = require("../electron/usage-service.cjs");

const iterations = 10_000;
const startedAt = Date.now();
let state = { chatLog: [], memory: [], summary: "", emotion: { happy: 0, tired: 0, worried: 0 }, affection: 0 };
let usage = normalizeUsage({ dailyLimit: 1000 });
let largestRequestItems = 0;

for (let index = 0; index < iterations; index += 1) {
  state.chatLog.push(
    { speaker: "兄さん", text: `耐久確認メッセージ ${index}`, createdAt: new Date().toISOString() },
    { speaker: "みお", text: `耐久確認応答 ${index}`, createdAt: new Date().toISOString() },
  );
  state.memory.push(`記憶 ${index}`);
  state.summary = `耐久確認の要約 ${index}`;
  state.affection += 1;
  state = sanitizeData(state);

  const request = buildRequest({
    message: `次の確認 ${index}`,
    chatLog: state.chatLog,
    memory: state.memory,
    summary: state.summary,
    emotion: state.emotion,
    affection: state.affection,
    mioState: "normal",
  });
  largestRequestItems = Math.max(largestRequestItems, request.input.length);
  usage = addUsage(usage, { inputTokens: 100, outputTokens: 50 });
}

assert.equal(state.chatLog.length, 200);
assert.equal(state.memory.length, 30);
assert.equal(largestRequestItems, 11);
assert.equal(usage.requests, iterations);
assert.equal(usage.inputTokens, iterations * 100);
assert.equal(usage.outputTokens, iterations * 50);

console.log(JSON.stringify({
  result: "passed",
  iterations,
  elapsedMs: Date.now() - startedAt,
  retainedMessages: state.chatLog.length,
  retainedMemories: state.memory.length,
  maximumApiInputItems: largestRequestItems,
  heapUsedMiB: Number((process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)),
}, null, 2));
