function youtubeTarget(rawValue) {
  const value = typeof rawValue === "string" ? rawValue.trim().slice(0, 500) : "";
  if (!value) throw new Error("YouTubeのURLまたは検索語を入力してください。");
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (url.protocol !== "https:" || !["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(host)) {
      throw new Error("YouTube以外のURLは開けません。");
    }
    return url.toString();
  } catch (error) {
    if (/^https?:\/\//i.test(value)) throw error;
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(value)}`;
  }
}

function youtubeVideoId(rawValue) {
  const value = typeof rawValue === "string" ? rawValue.trim().slice(0, 500) : "";
  if (!value) return null;
  let url;
  try { url = new URL(value); } catch { return null; }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (url.protocol !== "https:" || !["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(host)) return null;
  const candidate = host === "youtu.be"
    ? url.pathname.split("/").filter(Boolean)[0]
    : url.pathname === "/watch"
      ? url.searchParams.get("v")
      : ["shorts", "embed", "live"].includes(url.pathname.split("/").filter(Boolean)[0])
        ? url.pathname.split("/").filter(Boolean)[1]
        : null;
  return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

function youtubeInput(rawValue) {
  const videoId = youtubeVideoId(rawValue);
  if (videoId) return { kind: "video", videoId };
  return { kind: "search", url: youtubeTarget(rawValue) };
}

module.exports = { youtubeTarget, youtubeVideoId, youtubeInput };
