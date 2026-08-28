import csv
from pathlib import Path
from ..services.localization import pack
DATA = Path(__file__).resolve().parents[1] / "data" / "schemes.csv"
ALIASES = {"up": "uttar pradesh", "mp": "madhya pradesh", "tamil nadu": "tamil nadu"}

def lookup(region: str | None, language: str = "en-IN") -> dict:
    target = (region or "").strip().lower()
    p = pack(language)
    target = ALIASES.get(target, target)
    rows=[]
    with DATA.open(encoding="utf-8") as f:
        for row in csv.DictReader(f):
            state = row["state"].lower()
            if state == "all" or (target and state == target): rows.append(row)
    rows = rows[:4]
    steps = [f"{r['scheme']}: {r['benefit']} — verify current eligibility on the official portal." for r in rows]
    return {
        "title": p["scheme_title"],
        "summary": p["scheme_summary"],
        "steps": (p["scheme_steps"] + steps)[:5] if rows else p["scheme_steps"][:2],
        "confidence": 0.50 if rows else 0.25,
        "rows": rows,
    }
