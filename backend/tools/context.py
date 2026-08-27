import re
from backend.app.schemas import FarmContext

CROPS = ["wheat", "rice", "maize", "cotton", "sugarcane", "soybean", "tomato", "potato", "mustard", "chickpea"]
REGIONS = ["Delhi", "Punjab", "Haryana", "Uttar Pradesh", "Maharashtra", "Karnataka", "Tamil Nadu", "Madhya Pradesh", "Rajasthan", "Bihar", "West Bengal"]
SOILS = ["loamy", "clay", "sandy", "black", "red"]
WEATHER = ["monsoon", "summer", "winter", "rainy", "dry", "hot", "humid", "cloudy"]
STAGES = ["sowing", "seedling", "vegetative", "flowering", "fruiting", "grain filling", "harvest"]

ALIASES = {
    "paddy": "rice", "dhan": "rice", "gehu": "wheat", "makka": "maize", "bhutta": "maize",
    "sarson": "mustard", "chana": "chickpea", "aloo": "potato", "tamatar": "tomato",
    "up": "Uttar Pradesh", "mp": "Madhya Pradesh"
}

def _find(text: str, values: list[str]) -> str | None:
    lower = text.lower()
    for value in sorted(values, key=len, reverse=True):
        if re.search(rf"(?<![a-z]){re.escape(value.lower())}(?![a-z])", lower):
            return value
    for alias, canonical in ALIASES.items():
        if re.search(rf"(?<![a-z]){re.escape(alias)}(?![a-z])", lower):
            return canonical
    return None

def extract(query: str, context: FarmContext) -> FarmContext:
    text = query.strip()
    return context.model_copy(update={
        "crop": context.crop or _find(text, CROPS),
        "region": context.region or _find(text, REGIONS),
        "soil": context.soil or _find(text, SOILS),
        "weather": context.weather or _find(text, WEATHER),
        "growth_stage": context.growth_stage or _find(text, STAGES),
    })

def infer_intent(query: str) -> str:
    q = query.lower()
    if any(k in q for k in ["price", "mandi", "market", "sell", "rate", "भाव", "मंडी"]): return "market"
    if any(k in q for k in ["scheme", "subsidy", "loan", "insurance", "pm kisan", "योजना", "सब्सिडी"]): return "scheme"
    if any(k in q for k in ["water", "irrigat", " सिंचाई", "irrigation", "पानी"]): return "irrigation"
    if any(k in q for k in ["disease", "leaf", "pest", "insect", "yellow", "spot", "कीट", "रोग"]): return "disease"
    if any(k in q for k in ["weather", "rain", "बारिश", "मौसम"]): return "weather"
    if any(k in q for k in ["fertilizer", "nutrient", "urea", "खाद"]): return "nutrient"
    return "general"
