#!/usr/bin/env node
/**
 * Sync Threads posts (>= 2026-12-13 UTC+7) from @bemybabiboo via official Meta Threads API.
 * - Uses Authorization: Bearer $THREADS_ACCESS_TOKEN against https://graph.threads.net
 * - Downloads all post & carousel images into ./assets/threads/ (permanent GitHub Pages hosting)
 * - Auto-extracts price hints (e.g. "6xx", "5xx", "từ 2xx", "490k"), category, and quality tier
 * - Strips brand names automatically so the web only presents general activewear pre-order items
 * - Outputs ./data/threads_posts.json for Google Sheet sync
 */

import fs from "node:fs";
import path from "node:path";

const TOKEN = (process.env.THREADS_USER_TOKEN_V2 || process.env.THREADS_ACCESS_TOKEN || "").trim();
if (!TOKEN) {
  console.error("ERROR: Missing THREADS_USER_TOKEN_V2 / THREADS_ACCESS_TOKEN environment variable.");
  process.exit(1);
}

const SINCE_DATE = process.env.THREADS_SINCE_DATE || "2026-12-13";
const SINCE_MS = new Date(`${SINCE_DATE}T00:00:00+07:00`).getTime();
const PAGES_BASE_URL =
  process.env.PAGES_BASE_URL || "https://anphamthu224-max.github.io/emantapgym";
const PINNED_KEY = "DhCCJkNmeod";

const ROOT = path.resolve(process.cwd());
const THREADS_IMG_DIR = path.join(ROOT, "assets", "threads");
const DATA_DIR = path.join(ROOT, "data");
fs.mkdirSync(THREADS_IMG_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

function sanitizeBrandNames(text) {
  return String(text || "")
    .replace(/\b(dfyn[eé]|teveo|vibram|five\s*fingers?)\b/gi, "")
    .replace(/\b(hàng\s*dupe|đồ\s*dupe|dupe\s*hãng|dupe)\b/gi, "đồ tập order")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractPriceHint(caption) {
  const text = String(caption || "");
  const patterns = [
    /(?:chỉ\s*)?từ\s*\d\s*xx(?:\s*(?:tiểu\s*học|trung\s*học|đại\s*học))?/i,
    /(?:set|giá|chỉ|tầm|khoảng)?\s*\d\s*xx(?:\s*(?:tiểu\s*học|trung\s*học|đại\s*học))?/i,
    /~?\d{2,4}\s*k\b/i,
    /\d{1,3}[.,]\d{3}(?:[.,]\d{3})?\s*(?:đ|vnd|d)\b/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      return m[0].replace(/^(?:set|giá|chỉ|tầm|khoảng)\s+/i, "").trim();
    }
  }
  return "";
}

function detectCategory(caption) {
  const s = String(caption || "").toLowerCase();
  if (s.includes("giày") || s.includes("5 ngón") || s.includes("năm ngón")) {
    return "Giày tập 5 ngón";
  }
  if (s.includes("collection") || s.includes("noel") || s.includes("giáng sinh") || s.includes("tết")) {
    return "Collection mới";
  }
  if ((s.includes("quần") || s.includes("legging") || s.includes("short") || s.includes("loe")) && !s.includes("set")) {
    return "Quần tập";
  }
  if ((s.includes("áo") || s.includes("bra") || s.includes("crop")) && !s.includes("set")) {
    return "Áo tập";
  }
  return "Set đồ tập";
}

function detectTier(caption) {
  const s = String(caption || "").toLowerCase();
  if (s.includes("cao cấp") || s.includes("cao cap")) return "Mã cao cấp";
  if (s.includes("trung bình") || s.includes("tiêu chuẩn") || s.includes("tieu chuan")) {
    return "Tiêu chuẩn";
  }
  return "";
}

function buildTitle(cleanCaption, category, code) {
  const firstLine = cleanCaption
    .split(/\r?\n/)
    .map((l) => l.replace(/^[📍🫶❤️‼️🔥✨🦥]+\s*/u, "").trim())
    .find((l) => l.length >= 6);
  if (!firstLine) return `${category} ${code}`;
  return firstLine.length > 74 ? `${firstLine.slice(0, 71).trim()}...` : firstLine;
}

function extractMediaUrls(post) {
  const urls = [];
  if (post.media_type === "CAROUSEL_ALBUM" && Array.isArray(post.children?.data)) {
    for (const child of post.children.data) {
      if (child.media_type === "IMAGE" && child.media_url) {
        urls.push(child.media_url);
      } else if (child.media_type === "VIDEO" && child.thumbnail_url) {
        urls.push(child.thumbnail_url);
      }
    }
  } else if (post.media_type === "IMAGE" && post.media_url) {
    urls.push(post.media_url);
  } else if (post.media_type === "VIDEO" && post.thumbnail_url) {
    urls.push(post.thumbnail_url);
  }
  return urls;
}

async function downloadImage(url, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 500) {
    return true;
  }
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`Failed downloading image (${res.status}): ${destPath}`);
    return false;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) return false;
  fs.writeFileSync(destPath, buf);
  return true;
}

async function fetchThreadsPosts() {
  const fields =
    "id,text,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}";
  const sinceUnix = Math.floor(SINCE_MS / 1000);
  let nextUrl =
    `https://graph.threads.net/v1.0/me/threads?fields=${encodeURIComponent(fields)}` +
    `&since=${sinceUnix}&limit=50`;

  const allPosts = [];
  let page = 0;

  while (nextUrl && page < 20) {
    page += 1;
    // Strip access_token query param if paging.next includes one; always authenticate via Bearer header
    const parsed = new URL(nextUrl);
    parsed.searchParams.delete("access_token");

    const res = await fetch(parsed.toString(), {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(body.data)) {
      throw new Error(`Threads API error (${res.status}): ${JSON.stringify(body.error || body)}`);
    }

    let hitOlder = false;
    for (const post of body.data) {
      if (post.timestamp) {
        const ts = new Date(post.timestamp).getTime();
        if (Number.isFinite(ts) && ts < SINCE_MS) {
          hitOlder = true;
          continue;
        }
      }
      allPosts.push(post);
    }

    nextUrl = !hitOlder && body.paging?.next ? body.paging.next : null;
  }

  return allPosts;
}

async function main() {
  console.log(`Fetching Threads posts since ${SINCE_DATE} (UTC+7)...`);
  const rawPosts = await fetchThreadsPosts();
  console.log(`Fetched ${rawPosts.length} raw posts from Threads API.`);

  const outPath = path.join(DATA_DIR, "threads_posts.json");
  const existing = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, "utf8"))
    : [];
  const existingById = new Map(existing.map((p) => [String(p.postId), p]));

  let maxNum = 0;
  for (const item of existing) {
    const m = String(item.code || "").match(/^M(\d+)$/i);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }

  // Process oldest -> newest so codes M01, M02... increment chronologically
  const chronological = rawPosts.slice().reverse();
  let addedCount = 0;

  for (const post of chronological) {
    const postId = String(post.id || "").trim();
    if (!postId) continue;

    const permalink = String(post.permalink || "");
    const rawCaption = String(post.text || "").trim();

    // Skip pinned policy post
    if (
      permalink.includes(PINNED_KEY) ||
      rawCaption.toLowerCase().includes("đọc nhanh giúp tui vài dòng trước khi order")
    ) {
      console.log(`Skipping pinned policy post: ${postId}`);
      continue;
    }

    const mediaUrls = extractMediaUrls(post);
    if (mediaUrls.length === 0) {
      continue;
    }

    const savedUrls = [];
    for (let i = 0; i < mediaUrls.length; i += 1) {
      const filename = `${postId}_${i + 1}.jpg`;
      const localFile = path.join(THREADS_IMG_DIR, filename);
      const ok = await downloadImage(mediaUrls[i], localFile);
      if (ok) {
        savedUrls.push(`${PAGES_BASE_URL}/assets/threads/${filename}`);
      }
    }
    if (savedUrls.length === 0) continue;

    if (existingById.has(postId)) {
      // Refresh image list if needed without overwriting user edits
      const prev = existingById.get(postId);
      if (!prev.images?.length) prev.images = savedUrls;
      continue;
    }

    maxNum += 1;
    const code = `M${String(maxNum).padStart(2, "0")}`;
    const cleanCaption = sanitizeBrandNames(rawCaption);
    const category = detectCategory(rawCaption);
    const tier = detectTier(rawCaption);
    const priceText = extractPriceHint(rawCaption);
    const dateVn = post.timestamp
      ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(
          new Date(post.timestamp)
        )
      : SINCE_DATE;

    const record = {
      approved: false,
      code,
      name: buildTitle(cleanCaption, category, code),
      category,
      tier,
      priceText,
      status: "Nhận order",
      colors: "",
      sizes:
        category === "Giày tập 5 ngón"
          ? "36 · 37 · 38 · 39 · 40 · 41"
          : "XS · S · M · L",
      description: cleanCaption,
      images: savedUrls,
      threadsUrl: permalink,
      postId,
      date: dateVn,
    };

    existingById.set(postId, record);
    addedCount += 1;
  }

  // Sort newest first
  const finalList = Array.from(existingById.values()).sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || "")) ||
    String(b.code || "").localeCompare(String(a.code || ""))
  );

  fs.writeFileSync(outPath, JSON.stringify(finalList, null, 2), "utf8");
  console.log(`Done! Added ${addedCount} new posts. Total synced posts: ${finalList.length}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
