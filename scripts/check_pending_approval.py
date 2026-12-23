#!/usr/bin/env python3
"""
Check live Google Sheet (`MauDoTap` + `DaDuyet`) for approved and pending items.
"""

import datetime
import json
import urllib.request

SHEET_ID = "1O6LhB7IQQ8SQcjK4RM5uZMoD7jrj0DzU0h66fTJFJWs"


def fetch_tab(tab_name):
    url = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet={tab_name}"
    raw = urllib.request.urlopen(url, timeout=20).read().decode("utf-8")
    data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
    return data.get("table", {}).get("rows", [])


def cell_val(row, idx):
    cells = row.get("c") or []
    if idx >= len(cells) or not cells[idx]:
        return ""
    v = cells[idx].get("v")
    if v is None:
        return ""
    if isinstance(v, bool):
        return v
    if isinstance(v, str) and v.startswith("Date(") and cells[idx].get("f"):
        return cells[idx]["f"]
    return v


def is_approved(val):
    if val is True or val == 1:
        return True
    s = str(val or "").strip().lower()
    return s in {"true", "x", "duyet", "duyệt", "co", "có", "ok", "1", "yes"}


def main():
    vn_today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=7)).strftime("%Y-%m-%d")
    pending_rows = fetch_tab("MauDoTap")
    try:
        approved_tab_rows = fetch_tab("DaDuyet")
    except Exception:
        approved_tab_rows = []

    pending_today = []
    pending_older = []
    approved_codes = set()

    for row in approved_tab_rows:
        if is_approved(cell_val(row, 0)):
            code = str(cell_val(row, 1)).strip()
            if code:
                approved_codes.add(code)

    for row in pending_rows:
        approved = is_approved(cell_val(row, 0))
        code = str(cell_val(row, 1)).strip()
        name = str(cell_val(row, 2)).strip()
        price = str(cell_val(row, 5)).strip()
        date_str = str(cell_val(row, 13)).strip()

        if not code and not name:
            continue
        if approved:
            approved_codes.add(code)
            continue
        if name.startswith("[Bài "):
            continue

        item = {"code": code, "date": date_str, "name": name, "price": price}
        if date_str == vn_today:
            pending_today.append(item)
        else:
            pending_older.append(item)

    print(json.dumps({
        "vn_today": vn_today,
        "approved_count": len(approved_codes),
        "pending_today_count": len(pending_today),
        "pending_today": pending_today,
        "pending_older_count": len(pending_older),
        "pending_older_sample": pending_older[:8],
        "sheet_url": f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit",
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
