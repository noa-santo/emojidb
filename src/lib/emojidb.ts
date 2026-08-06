import * as cheerio from "cheerio";

export async function searchEmojiDb(query: string, signal?: AbortSignal): Promise<string[]> {
  query = query.trim();
  if (!query) return [];

  const url = `https://emojidb.org/${encodeURIComponent(query.toLowerCase().replace(/\s+/g, "-"))}`;

  const response = await fetch(url, {
    signal,
    headers: { Accept: "text/html,application/xhtml+xml" },
  });

  if (!response.ok) throw new Error(`emojidb.org responded with ${response.status}`);

  const $ = cheerio.load(await response.text());

  const items = $("div.emoji")
    .map((_, el) => $(el).text().trim())
    .get()

  return [...new Set(items)];
}
