#!/usr/bin/env python3
"""
Check the live Google Sheet for unapproved (FALSE) product posts so the 23:00 daily reminder
can notify the seller accurately without false alarms.
"""

import datetime
import json
import urllib.request

SHEET_ID = "1O6LhB7IQQ8SQcjK4RM5uZMoD7jrj0DzU0h66fTJFJWs"
URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet=MauDoTap"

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
    raw = urllib.request.urlopen(URL, timeout=20).read().decode("utf-8")
    data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
    rows = data.get("table", {}).get("rows", [])

    pending_today = []
    pending_older = []
    approved_count = 0

    for row in rows:
        approved = is_approved(cell_val(row, 0))
        code = str(cell_val(row, 1)).strip()
        name = str(cell_val(row, 2)).strip()
        price = str(cell_val(row, 5)).strip()
        date_str = str(cell_val(row, 13)).strip()

        if not code and not name:
            continue
        if approved:
            approved_count += 1
            continue
        # Ignore explicitly marked non-product interaction posts
        if name.startswith("[Bài "):
            continue

        item = {"code": code, "date": date_str, "name": name, "price": price}
        if date_str == vn_today:
            pending_today.append(item)
        else:
            pending_older.append(item)

    print(json.dumps({
        "vn_today": vn_today,
        "approved_count": approved_count,
        "pending_today_count": len(pending_today),
        "pending_today": pending_today,
        "pending_older_count": len(pending_older),
        "pending_older_sample": pending_older[:8],
        "sheet_url": f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit",
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
