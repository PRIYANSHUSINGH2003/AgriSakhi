from io import BytesIO
from PIL import Image, ImageStat

CITATION_NOTE = "Visual triage is intentionally conservative; confirm uncertain cases with a local KVK/agriculture officer."

def analyze_image(image_bytes: bytes) -> dict:
    try:
        img = Image.open(BytesIO(image_bytes)).convert("RGB")
        img.thumbnail((256, 256))
        stat = ImageStat.Stat(img)
        r, g, b = stat.mean
        # Lightweight visual triage: detects dominant yellowing/browning patterns but never claims a disease.
        yellow_index = (r + g) / 2 - b
        brown_index = r - (g + b) / 2
        findings=[]
        categories=[]
        if yellow_index > 28 and g > b + 18:
            findings.append("Image contains a relatively strong yellow/green imbalance.")
            categories.extend(["chlorosis / nutrient stress", "aging or environmental stress"])
        if brown_index > 30:
            findings.append("Image contains noticeable brown/red tones that can occur with damaged tissue.")
            categories.extend(["necrosis / tissue damage", "pest or fungal symptom pattern"])
        if not findings:
            findings.append("No strong color-based symptom pattern was detected by the offline triage model.")
            categories.append("uncertain / needs closer inspection")
        return {
            "visual_findings": findings,
            "possible_categories": list(dict.fromkeys(categories)),
            "confidence": 0.52 if len(findings) > 0 else 0.30,
            "next_steps": ["Retake a close, well-lit photo of both leaf sides and the stem.", "Record crop, age, recent rain/irrigation and visible pests.", "Avoid applying a pesticide solely from this result; confirm the diagnosis first."],
            "risk_flags": [CITATION_NOTE],
        }
    except Exception as exc:
        return {
            "visual_findings": ["The image could not be analyzed safely."],
            "possible_categories": ["unknown"],
            "confidence": 0.0,
            "next_steps": ["Upload a clear JPG/PNG leaf image."],
            "risk_flags": [f"Image processing error: {exc}", CITATION_NOTE],
        }

def symptom_triage(text: str) -> dict:
    q = text.lower()
    findings=[]
    cats=[]
    if any(k in q for k in ["yellow", "chlorotic", "pale"]):
        findings.append("Yellowing can have multiple causes including nutrient stress, waterlogging, root stress or disease.")
        cats.extend(["nutrient stress", "water/root stress", "disease symptom pattern"])
    if any(k in q for k in ["spot", "lesion", "blight"]):
        findings.append("Leaf spots/lesions can be caused by fungal, bacterial or environmental damage; pattern and spread matter.")
        cats.append("leaf-spot disease pattern")
    if any(k in q for k in ["aphid", "caterpillar", "whitefly", "insect", "कीड़ा", "कीट"]):
        findings.append("Visible insects change the likely cause; inspect leaf undersides and growing points.")
        cats.append("pest pressure")
    if not findings:
        findings.append("The symptom description is not specific enough for a safe disease conclusion.")
        cats.append("uncertain")
    return {
        "visual_findings": findings,
        "possible_categories": list(dict.fromkeys(cats)),
        "confidence": 0.48 if len(cats) > 1 else 0.30,
        "next_steps": ["Upload a clear photo and mention crop, growth stage and location.", "Check both sides of leaves and inspect for insects/webbing; confirm the cause before treatment.", "Use a verified local advisory before any pesticide application."],
        "risk_flags": [CITATION_NOTE],
    }
