#!/usr/bin/env python3
"""
Non-destructive daily Threads -> GitHub Pages -> Google Sheet sync for em an tap gym (@bemybabiboo).
- Tab `MauDoTap`: ONLY shows unapproved (FALSE) posts waiting for review (clean & clutter-free!).
- Tab `DaDuyet`: Holds all approved (TRUE) posts currently live on the website.
- Any row marked TRUE in `MauDoTap` is automatically moved to `DaDuyet` on sync, while staying live on web immediately.
"""

import glob
import json
import os
import re
import subprocess
import sys
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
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


def is_approved_val(val):
    if val is True or val == 1:
        return True
    s = str(val or "").strip().lower()
    return s in {"true", "x", "duyet", "duyệt", "co", "có", "ok", "1", "yes"}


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


def ensure_approved_sheet(wb, headers):
    if "DaDuyet" in wb.sheetnames:
        return wb["DaDuyet"]
    ws_app = wb.create_sheet(title="DaDuyet", index=1)
    ws_app.append(headers)
    fill = PatternFill("solid", fgColor="E6F2FC")
    font = Font(bold=True, color="2F262B")
    for idx in range(1, len(headers) + 1):
        c = ws_app.cell(row=1, column=idx)
        c.fill = fill
        c.font = font
        c.alignment = Alignment(horizontal="center", vertical="center")
    ws_app.row_dimensions[1].height = 28
    ws_app.freeze_panes = "A2"
    widths = [18, 10, 44, 18, 15, 28, 15, 28, 22, 50, 44, 38, 20, 14]
    for idx, w in enumerate(widths, start=1):
        ws_app.column_dimensions[openpyxl.utils.get_column_letter(idx)].width = w
    return ws_app


def main():
    sync_out = run(["node", os.path.join(REPO, "scripts", "sync_threads.mjs")])
    print(sync_out.strip())

    for p in sorted(glob.glob(os.path.join(IMG_DIR, "*.jpg"))):
        try:
            if os.path.getsize(p) > 350_000:
                im = Image.open(p).convert("RGB")
                im.thumbnail((1200, 1600), Image.Resampling.LANCZOS)
                im.save(p, format="JPEG", quality=82, optimize=True)
        except Exception as e:
            print(f"IMG_WARN {p}: {e}", file=sys.stderr)

    if os.path.exists(CURRENT_XLSX):
        os.remove(CURRENT_XLSX)
    run(["gdrive", "readonly", "export", SHEET_ID, CURRENT_XLSX, "--format", "xlsx"])

    wb = openpyxl.load_workbook(CURRENT_XLSX)
    ws_pending = wb["MauDoTap"]
    headers = [ws_pending.cell(row=1, column=c).value for c in range(1, 15)]
    ws_approved = ensure_approved_sheet(wb, headers)

    # Collect existing IDs and max code across BOTH tabs
    existing_ids = set()
    existing_permalinks = set()
    max_code_num = 0
    for ws in (ws_pending, ws_approved):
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

    # Check if any newly approved TRUE rows are sitting in MauDoTap to move cleanly to DaDuyet
    pending_rows_keep = []
    moved_to_approved = []
    for r_idx in range(2, ws_pending.max_row + 1):
        vals = [ws_pending.cell(row=r_idx, column=c).value for c in range(1, 15)]
        if not any(vals):
            continue
        if is_approved_val(vals[0]):
            vals[0] = True
            moved_to_approved.append(vals)
        else:
            pending_rows_keep.append(vals)

    posts = json.load(open(DATA_JSON, encoding="utf-8"))
    new_posts = []
    for p in reversed(posts):
        pid = str(p.get("postId") or "").strip()
        url = str(p.get("threadsUrl") or "").strip().rstrip("/")
        if pid in existing_ids or (url and url in existing_permalinks):
            continue
        new_posts.append(p)

    if not new_posts and not moved_to_approved:
        print("SYNC_RESULT=" + json.dumps({"new_count": 0, "moved_count": 0, "added": []}, ensure_ascii=False))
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
        rows_to_prepend.append([
            False, code, name, cat, tier, price, "Nhận order",
            p.get("colors", ""), sizes, desc, "\n".join(imgs),
            p.get("threadsUrl", ""), p.get("postId", ""), p.get("date", ""),
        ])
        added_summary.append({
            "code": code, "date": p.get("date", ""), "name": name,
            "price": price, "images": len(imgs), "url": p.get("threadsUrl", ""),
        })

    if DRY_RUN:
        print("DRY_RUN_RESULT=" + json.dumps({
            "new_count": len(added_summary),
            "moved_count": len(moved_to_approved),
            "added": added_summary,
        }, ensure_ascii=False))
        return

    if new_posts:
        run(["git", "add", "assets/threads", "data/threads_posts.json"])
        if run(["git", "status", "--porcelain"]).strip():
            run(["git", "commit", "-m", f"Daily sync: add {len(added_summary)} new Threads posts"])
            run(["git", "push", "origin", "main"])

    # Rewrite MauDoTap cleanly with ONLY unapproved rows (unhidden!)
    if ws_pending.max_row > 1:
        ws_pending.delete_rows(2, ws_pending.max_row - 1)
    for row_data in list(reversed(rows_to_prepend)) + pending_rows_keep:
        ws_pending.append(row_data)
    for r_idx in range(2, ws_pending.max_row + 1):
        ws_pending.row_dimensions[r_idx].hidden = False

    # Prepend moved TRUE rows to top of DaDuyet (unhidden!)
    if moved_to_approved:
        ws_approved.insert_rows(2, amount=len(moved_to_approved))
        for offset, row_data in enumerate(moved_to_approved):
            r_idx = 2 + offset
            for c_idx, val in enumerate(row_data, start=1):
                ws_approved.cell(row=r_idx, column=c_idx, value=val)
    for r_idx in range(2, ws_approved.max_row + 1):
        ws_approved.row_dimensions[r_idx].hidden = False

    wb.save(CURRENT_XLSX)
    run([
        "gdrive", "mutate", "update", SHEET_ID, CURRENT_XLSX,
        "--mime-type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ])
    print("SYNC_RESULT=" + json.dumps({
        "new_count": len(added_summary),
        "moved_count": len(moved_to_approved),
        "added": added_summary,
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
