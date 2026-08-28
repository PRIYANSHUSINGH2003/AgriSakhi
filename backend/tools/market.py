import csv
from pathlib import Path
from datetime import datetime
from ..services.localization import pack

DATA = Path(__file__).resolve().parents[1] / "data" / "market_prices.csv"

def lookup(crop: str | None, region: str | None, language: str = "en-IN") -> dict:
    crop = (crop or "wheat").lower()
    region = (region or "Uttar Pradesh").lower()
    p = pack(language)
    matches = []
    if DATA.exists():
        with DATA.open(encoding="utf-8") as f:
            for row in csv.DictReader(f):
                if row["commodity"].lower() == crop and (row["state"].lower() == region or row["market"].lower() == region):
                    matches.append(row)
    if not matches:
        return {
            "title": "Market awareness",
            "summary": p["market_summary"],
            "steps": ["Compare at least two nearby mandis.", "Check modal price plus transport/commission before selling.", "Do not treat a cached/demo value as today’s price."],
            "confidence": 0.35, "freshness": "unavailable"
        }
    matches.sort(key=lambda r: r["date"], reverse=True)
    latest = matches[0]
    return {
        "title": "Mandi price snapshot",
        "summary": p["market_price"].format(commodity=latest["commodity"].title(), market=latest["market"], price=latest["modal_price"], date=latest["date"]),
        "steps": ["Use the modal price as a reference, not a guaranteed farm-gate price.", "Factor in quality, distance, handling and commission.", "Refresh the official source before a same-day sale decision."],
        "confidence": 0.62, "freshness": latest["date"]
    }
