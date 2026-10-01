const PRICING = { model: "gpt-4.1-mini", inputPerMillionUsd: 0.40, outputPerMillionUsd: 1.60, checkedAt: "2026-08-27" };

function localDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function normalizeUsage(value, date = new Date()) {
  const today = localDateKey(date);
  const dailyLimit = Number.isFinite(value?.dailyLimit) ? Math.min(1000, Math.max(1, Math.floor(value.dailyLimit))) : 100;
  if (value?.date !== today) return { date: today, requests: 0, inputTokens: 0, outputTokens: 0, dailyLimit };
  const number = (item) => Number.isFinite(item) ? Math.max(0, Math.floor(item)) : 0;
  return { date: today, requests: number(value.requests), inputTokens: number(value.inputTokens), outputTokens: number(value.outputTokens), dailyLimit };
}

function addUsage(current, usage, date = new Date()) {
  const value = normalizeUsage(current, date);
  return { ...value, requests: value.requests + 1, inputTokens: value.inputTokens + Math.max(0, Math.floor(usage?.inputTokens ?? 0)), outputTokens: value.outputTokens + Math.max(0, Math.floor(usage?.outputTokens ?? 0)) };
}

function usageView(value, date = new Date()) {
  const usage = normalizeUsage(value, date);
  const estimatedCostUsd = usage.inputTokens / 1_000_000 * PRICING.inputPerMillionUsd + usage.outputTokens / 1_000_000 * PRICING.outputPerMillionUsd;
  return { ...usage, totalTokens: usage.inputTokens + usage.outputTokens, estimatedCostUsd, pricing: PRICING };
}

module.exports = { PRICING, localDateKey, normalizeUsage, addUsage, usageView };
