const test = require("node:test");
const assert = require("node:assert/strict");
const { youtubeTarget, youtubeVideoId, youtubeInput } = require("./youtube-service.cjs");

test("YouTube URLs and search terms produce safe targets", () => {
  assert.equal(youtubeTarget("https://youtu.be/abc123"), "https://youtu.be/abc123");
  assert.equal(youtubeTarget("夜 作業用BGM"), "https://www.youtube.com/results?search_query=%E5%A4%9C%20%E4%BD%9C%E6%A5%AD%E7%94%A8BGM");
});

test("empty, non-HTTPS, and non-YouTube URLs are rejected", () => {
  assert.throws(() => youtubeTarget(""), /入力してください/);
  assert.throws(() => youtubeTarget("http://youtube.com/watch?v=abc"), /YouTube以外/);
  assert.throws(() => youtubeTarget("https://example.com"), /YouTube以外/);
});

test("supported YouTube video URLs resolve to safe embed IDs", () => {
  assert.equal(youtubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=3"), "dQw4w9WgXcQ");
  assert.equal(youtubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(youtubeVideoId("https://youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(youtubeVideoId("https://example.com/watch?v=dQw4w9WgXcQ"), null);
  assert.deepEqual(youtubeInput("作業用BGM"), { kind: "search", url: "https://www.youtube.com/results?search_query=%E4%BD%9C%E6%A5%AD%E7%94%A8BGM" });
});
