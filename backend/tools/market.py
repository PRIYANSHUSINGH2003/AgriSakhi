import csv
from pathlib import Path
from datetime import datetime

DATA = Path(__file__).resolve().parents[1] / "data" / "market_prices.csv"

def lookup(crop: str | None, region: str | None) -> dict:
    crop = (crop or "wheat").lower()
    region = (region or "Uttar Pradesh").lower()
    matches = []
    if DATA.exists():
        with DATA.open(encoding="utf-8") as f:
            for row in csv.DictReader(f):
                if row["commodity"].lower() == crop and (row["state"].lower() == region or row["market"].lower() == region):
                    matches.append(row)
    if not matches:
        return {
            "title": "Market awareness",
            "summary": "No local live mandi record is configured for this crop/region. Check the official mandi feed before making a selling decision.",
            "steps": ["Compare at least two nearby mandis.", "Check modal price plus transport/commission before selling.", "Do not treat a cached/demo value as today’s price."],
            "confidence": 0.35, "freshness": "unavailable"
        }
    matches.sort(key=lambda r: r["date"], reverse=True)
    latest = matches[0]
    return {
        "title": "Mandi price snapshot",
        "summary": f"{latest['commodity'].title()} in {latest['market']} shows a modal price of ₹{latest['modal_price']}/quintal dated {latest['date']}.",
        "steps": ["Use the modal price as a reference, not a guaranteed farm-gate price.", "Factor in quality, distance, handling and commission.", "Refresh the official source before a same-day sale decision."],
        "confidence": 0.62, "freshness": latest["date"]
    }
