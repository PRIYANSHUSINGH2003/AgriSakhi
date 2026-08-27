import csv
from pathlib import Path
DATA = Path(__file__).resolve().parents[1] / "data" / "schemes.csv"
ALIASES = {"up": "uttar pradesh", "mp": "madhya pradesh", "tamil nadu": "tamil nadu"}

def lookup(region: str | None) -> dict:
    target = (region or "").strip().lower()
    target = ALIASES.get(target, target)
    rows=[]
    with DATA.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            state = row["state"].lower()
            if state == "all" or (target and state == target): rows.append(row)
    rows = rows[:4]
    steps = [f"{r['scheme']}: {r['benefit']} — verify current eligibility on the official portal." for r in rows]
    return {
        "title": "Scheme navigator",
        "summary": f"Found {len(rows)} relevant national/state scheme records for {region or 'your region'}.",
        "steps": steps or ["Select your state to narrow scheme results."],
        "confidence": 0.50 if rows else 0.25,
        "rows": rows,
    }
