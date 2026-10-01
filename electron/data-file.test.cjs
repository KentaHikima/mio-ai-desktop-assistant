const test = require("node:test");
const assert = require("node:assert/strict");
const { sanitizeData, createExportData, parseImportData } = require("./data-file.cjs");

test("export and import preserve valid conversation data", () => {
  const source = { chatLog: [{ speaker: "兄さん", text: "こんにちは", createdAt: "2026-08-27T01:02:03.000Z" }, { speaker: "みお", text: "おかえり", createdAt: "2026-08-27T01:02:04.000Z" }], memory: ["猫が好き"], emotion: { happy: 4, tired: 1, worried: 0 }, affection: 12, summary: "猫の話をした。" };
  const exported = createExportData(source, "0.2.0", new Date("2026-01-02T03:04:05.000Z"));
  assert.deepEqual(parseImportData(JSON.stringify(exported)), sanitizeData(source));
});

test("invalid or unrelated JSON is rejected", () => {
  assert.throws(() => parseImportData("not json"), /JSONファイル/);
  assert.throws(() => parseImportData('{"format":"other","version":1}'), /書き出しデータ/);
});

test("untrusted values are limited and normalized", () => {
  const result = sanitizeData({ chatLog: [{ speaker: "第三者", text: "除外" }, { speaker: "兄さん", text: "a".repeat(5000) }], memory: ["b".repeat(600), 123], emotion: { happy: -2, tired: 2.8, worried: "3" }, affection: -10 });
  assert.equal(result.chatLog.length, 1);
  assert.equal(result.chatLog[0].text.length, 4000);
  assert.equal(result.memory[0].length, 500);
  assert.deepEqual(result.emotion, { happy: 0, tired: 2, worried: 0 });
  assert.equal(result.affection, 0);
  assert.equal(result.chatLog[0].createdAt, undefined);
});

test("large histories retain only the newest supported records", () => {
  const chatLog = Array.from({ length: 500 }, (_, index) => ({ speaker: index % 2 ? "みお" : "兄さん", text: `message-${index}` }));
  const memory = Array.from({ length: 100 }, (_, index) => `memory-${index}`);
  const result = sanitizeData({ chatLog, memory, summary: "s".repeat(2000) });
  assert.equal(result.chatLog.length, 200);
  assert.equal(result.chatLog[0].text, "message-300");
  assert.equal(result.chatLog.at(-1).text, "message-499");
  assert.equal(result.memory.length, 30);
  assert.equal(result.memory[0], "memory-70");
  assert.equal(result.summary.length, 1500);
});

test("imports larger than five megabytes are rejected before parsing", () => {
  const oversized = " ".repeat(5 * 1024 * 1024 + 1);
  assert.throws(() => parseImportData(oversized), /ファイルサイズ/);
});
