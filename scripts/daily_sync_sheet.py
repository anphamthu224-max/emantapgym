#!/usr/bin/env python3
"""
Non-destructive daily Threads -> GitHub Pages -> Google Sheet sync for em an tap gym (@bemybabiboo).
1. Runs scripts/sync_threads.mjs (official read-only Threads API, THREADS_USER_TOKEN_V2).
2. Optimizes any new images in assets/threads/ (<=1200px JPEG q=82).
3. Exports the CURRENT live Google Sheet so every user edit (TRUE/FALSE, prices, names, CaiDat) is preserved 100%.
4. Prepends ONLY genuinely new Threads posts (by Threads Post ID) at row 2 with Duyet = FALSE.
5. Pushes new images to GitHub Pages and updates the Google Sheet in-place.
"""

import glob
import json
import os
import re
import subprocess
import sys
import openpyxl
from PIL import Image

REPO = "/home/antigravity/order-do-tap-web"
IMG_DIR = os.path.join(REPO, "assets", "threads")
DATA_JSON = os.path.join(REPO, "data", "threads_posts.json")
SHEET_ID = "1O6LhB7IQQ8SQcjK4RM5uZMoD7jrj0DzU0h66fTJFJWs"
CURRENT_XLSX = "/tmp/current_emantapgym_sheet.xlsx"
DRY_RUN = "--dry-run" in sys.argv


def run(cmd, cwd=REPO):
    res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed ({' '.join(cmd)}):\n{res.stdout}\n{res.stderr}")
    return res.stdout


def clean_desc(text):
    s = str(text or "")
    s = re.sub(r"[▓￼]+", "", s)
    s = re.sub(r"\b(dfyn[eé]|teveo|vibram|five\s*fingers?)\b", "", s, flags=re.I)
    s = re.sub(r"\b(hàng\s*dupe|đồ\s*dupe|dupe\s*hãng|dupe)\b", "đồ tập order", s, flags=re.I)
    s = re.sub(r"đồ đồ tập order", "đồ tập order", s, flags=re.I)
    s = re.sub(r"[ \t]{2,}", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def extract_smart_price(caption):
    text = str(caption or "")
    # Priority 1: explicit set / individual prices like "Set: 529", "Lẻ áo 199", "399 🐟", "309k", "350k"
    m_fish = re.search(r"\b(\d{3})\s*(?:k|🐟|cành)\b", text, re.I)
    if m_fish:
        return f"{m_fish.group(1)}k"
    m_range = re.search(
        r"(?:chỉ\s*)?từ\s*\d\s*xx(?:\s*\(?x\s*tiểu\s*học\)?)?", text, re.I
    )
    if m_range:
        return m_range.group(0).replace("chỉ ", "").strip()
    m_xx = re.search(r"\b(?:set\s*)?\d\s*xx(?:\s*(?:tiểu\s*học|\(x\s*tiểu\s*học\)))?", text, re.I)
    if m_xx:
        return m_xx.group(0).strip()
    return "Nhắn check giá"


def main():
    # Step 1: Run official Threads API sync
    sync_out = run(["node", os.path.join(REPO, "scripts", "sync_threads.mjs")])
    print(sync_out.strip())

    # Step 2: Optimize any oversized new images
    for p in sorted(glob.glob(os.path.join(IMG_DIR, "*.jpg"))):
        try:
            if os.path.getsize(p) > 350_000:
                im = Image.open(p).convert("RGB")
                im.thumbnail((1200, 1600), Image.Resampling.LANCZOS)
                im.save(p, format="JPEG", quality=82, optimize=True)
        except Exception as e:
            print(f"IMG_WARN {p}: {e}", file=sys.stderr)

    # Step 3: Export current live Google Sheet to preserve ALL user edits
    if os.path.exists(CURRENT_XLSX):
        os.remove(CURRENT_XLSX)
    run(["gdrive", "readonly", "export", SHEET_ID, CURRENT_XLSX, "--format", "xlsx"])

    wb = openpyxl.load_workbook(CURRENT_XLSX)
    ws = wb["MauDoTap"]

    existing_ids = set()
    existing_permalinks = set()
    max_code_num = 0

    for row in ws.iter_rows(min_row=2, values_only=True):
        if not any(row):
            continue
        code_val = str(row[1] or "").strip()
        m = re.match(r"^M(\d+)$", code_val, re.I)
        if m:
            max_code_num = max(max_code_num, int(m.group(1)))
        permalink = str(row[11] or "").strip() if len(row) > 11 else ""
        post_id = str(row[12] or "").strip() if len(row) > 12 else ""
        if post_id:
            existing_ids.add(post_id)
        if permalink:
            existing_permalinks.add(permalink.rstrip("/"))

    posts = json.load(open(DATA_JSON, encoding="utf-8"))
    # Oldest -> newest among brand-new posts so M-codes increment cleanly
    new_posts = []
    for p in reversed(posts):
        pid = str(p.get("postId") or "").strip()
        url = str(p.get("threadsUrl") or "").strip().rstrip("/")
        if pid in existing_ids or (url and url in existing_permalinks):
            continue
        new_posts.append(p)

    if not new_posts:
        print("SYNC_RESULT=" + json.dumps({"new_count": 0, "added": []}, ensure_ascii=False))
        return

    added_summary = []
    rows_to_prepend = []
    for p in new_posts:
        max_code_num += 1
        code = f"M{max_code_num:02d}"
        desc = clean_desc(p.get("description", ""))
        price = p.get("priceText") or extract_smart_price(desc)
        cat = p.get("category") or "Set đồ tập"
        tier = p.get("tier") or ""
        sizes = p.get("sizes") or ("36 · 37 · 38 · 39 · 40 · 41" if "Giày" in cat else "XS · S · M · L")
        name = clean_desc(p.get("name", "")) or f"{cat} {code}"
        imgs = p.get("images") or []
        row_data = [
            False,  # Always FALSE (chờ duyệt!)
            code,
            name,
            cat,
            tier,
            price,
            "Nhận order",
            p.get("colors", ""),
            sizes,
            desc,
            "\n".join(imgs),
            p.get("threadsUrl", ""),
            p.get("postId", ""),
            p.get("date", ""),
        ]
        rows_to_prepend.append(row_data)
        added_summary.append({
            "code": code,
            "date": p.get("date", ""),
            "name": name,
            "price": price,
            "images": len(imgs),
            "url": p.get("threadsUrl", ""),
        })

    if DRY_RUN:
        print("DRY_RUN_RESULT=" + json.dumps({"new_count": len(added_summary), "added": added_summary}, ensure_ascii=False))
        return

    # Push newly archived images + manifest to GitHub Pages first
    run(["git", "add", "assets/threads", "data/threads_posts.json"])
    status = run(["git", "status", "--porcelain"]).strip()
    if status:
        run(["git", "commit", "-m", f"Daily sync: add {len(added_summary)} new Threads posts"])
        run(["git", "push", "origin", "main"])

    # Prepend newest posts at row 2 while keeping ALL existing rows untouched
    ws.insert_rows(2, amount=len(rows_to_prepend))
    for offset, row_data in enumerate(reversed(rows_to_prepend)):
        r_idx = 2 + offset
        for c_idx, val in enumerate(row_data, start=1):
            ws.cell(row=r_idx, column=c_idx, value=val)

    # Ẩn các dòng đã duyệt (TRUE) trên giao diện Google Sheet cho gọn mắt; web vẫn đọc & hiển thị bình thường
    for r_idx in range(2, ws.max_row + 1):
        val = ws.cell(row=r_idx, column=1).value
        is_ok = val is True or str(val or "").strip().lower() in {"true", "x", "duyet", "duyệt", "co", "có", "ok", "1", "yes"}
        ws.row_dimensions[r_idx].hidden = is_ok

    wb.save(CURRENT_XLSX)
    run([
        "gdrive", "mutate", "update", SHEET_ID, CURRENT_XLSX,
        "--mime-type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ])
    print("SYNC_RESULT=" + json.dumps({"new_count": len(added_summary), "added": added_summary}, ensure_ascii=False))


if __name__ == "__main__":
    main()
