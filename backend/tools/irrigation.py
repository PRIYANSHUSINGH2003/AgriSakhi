from math import exp

CROP_KC = {
    "wheat": 1.05, "rice": 1.10, "maize": 1.15, "cotton": 1.10,
    "sugarcane": 1.20, "soybean": 1.05, "tomato": 1.10, "potato": 1.05,
    "mustard": 1.00, "chickpea": 0.95,
}
SOIL_FACTOR = {"sandy": 0.78, "loamy": 1.0, "clay": 1.15, "black": 1.08, "red": 0.92}

def et0_hargreaves(tmin: float, tmax: float, tmean: float, ra: float = 15.0) -> float:
    """Hargreaves ET0 estimate in mm/day; used when full FAO-56 weather variables are absent."""
    delta = max(tmax - tmin, 0.0)
    return max(0.0, 0.0023 * (tmean + 17.8) * (delta ** 0.5) * ra)

def build_advice(crop: str | None, soil: str | None, weather: str | None, stage: str | None) -> dict:
    crop_key = (crop or "wheat").lower()
    soil_key = (soil or "loamy").lower()
    weather_key = (weather or "normal").lower()
    kc = CROP_KC.get(crop_key, 1.0)
    soil_factor = SOIL_FACTOR.get(soil_key, 1.0)
    # Demo climatology only; deliberately not described as a live forecast.
    base_et0 = {"summer": 5.5, "hot": 6.0, "monsoon": 3.5, "rainy": 2.8, "humid": 3.0, "winter": 2.5, "dry": 5.0}.get(weather_key, 3.8)
    net = max(0.0, base_et0 * kc * soil_factor)
    if weather_key in {"rainy", "monsoon"}:
        net *= 0.65
    interval = 2 if soil_key == "sandy" else 4 if soil_key == "loamy" else 5
    if stage in {"flowering", "fruiting", "grain filling"}:
        interval = max(2, interval - 1)
    return {
        "title": "Irrigation decision",
        "summary": f"Estimated crop water use is about {net:.1f} mm/day under the selected conditions; use soil moisture and recent rain to decide the actual irrigation event.",
        "net": net,
        "interval": interval,
        "steps": [
            f"Check soil moisture at root-zone depth before irrigating; do not irrigate by calendar alone.",
            f"Recheck roughly every {interval} days, sooner during heat or at sensitive growth stages.",
            "Pause or reduce irrigation after meaningful rainfall and watch for waterlogging in heavy soil.",
        ],
        "confidence": 0.68 if weather else 0.55,
        "note": "Rule-based estimate, not a live weather forecast. Replace with field weather/soil sensor data for farm-specific scheduling.",
    }
