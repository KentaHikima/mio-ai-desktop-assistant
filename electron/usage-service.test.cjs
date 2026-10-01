const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeUsage, addUsage, usageView } = require("./usage-service.cjs");
const today = new Date("2026-08-27T12:00:00+09:00");

test("usage accumulates requests and tokens", () => {
  const value = addUsage({ date: "2026-08-27", requests: 1, inputTokens: 100, outputTokens: 20, dailyLimit: 50 }, { inputTokens: 30, outputTokens: 10 }, today);
  assert.deepEqual(value, { date: "2026-08-27", requests: 2, inputTokens: 130, outputTokens: 30, dailyLimit: 50 });
});

test("usage resets on a new local day while preserving the limit", () => {
  const value = normalizeUsage({ date: "2026-08-26", requests: 10, inputTokens: 500, outputTokens: 100, dailyLimit: 25 }, today);
  assert.deepEqual(value, { date: "2026-08-27", requests: 0, inputTokens: 0, outputTokens: 0, dailyLimit: 25 });
});

test("estimated cost uses separate input and output prices", () => {
  const value = usageView({ date: "2026-08-27", requests: 1, inputTokens: 1_000_000, outputTokens: 1_000_000, dailyLimit: 100 }, today);
  assert.equal(value.estimatedCostUsd, 2);
});
