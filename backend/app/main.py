from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from tools.irrigation import calculate_irrigation_schedule
from tools.market import get_market_price
from tools.finance import get_finance_options
from tools.disease import diagnose_disease
from models.llm import answer_query
from models.asr import transcribe_audio
from models.tts import synthesize_speech
import base64

app = FastAPI(title="AgriSakhi Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/query")
async def query(request: Request):
    data = await request.json()
    user_query = data.get("query", "")
    crop = data.get("crop")
    region = data.get("region")
    soil = data.get("soil")
    weather = data.get("weather")
    language = data.get("language", "en-IN")

    # Fallback extraction if not provided
    crops = ["wheat", "rice", "maize", "cotton", "sugarcane", "soybean"]
    regions = ["Delhi", "Punjab", "Maharashtra", "UP", "Karnataka", "Tamil Nadu"]
    soils = ["loamy", "clay", "sandy", "black", "red"]
    weathers = ["monsoon", "summer", "winter", "rainy", "dry"]
    if not crop or crop == "Auto":
        crop = next((c for c in crops if c in user_query.lower()), "wheat")
    if not region or region == "Auto":
        region = next((r for r in regions if r.lower() in user_query.lower()), "Delhi")
    if not soil or soil == "Auto":
        soil = next((s for s in soils if s in user_query.lower()), None)
    if not weather or weather == "Auto":
        weather = next((w for w in weathers if w in user_query.lower()), None)

    # Use improved irrigation logic (region-aware)
    try:
        irrigation = calculate_irrigation_schedule(crop, soil, weather, region=region)
    except Exception as e:
        irrigation = f"Error: {str(e)}"
    try:
        market = get_market_price(crop, region)
    except Exception as e:
        market = f"Error: {str(e)}"
    try:
        finance_options = get_finance_options(crop, region)
        finance = "\n".join([
            f"- {opt['scheme']}: {opt['amount']} (Eligibility: {opt['eligibility']})"
            for opt in finance_options
        ])
    except Exception as e:
        finance = f"Error: {str(e)}"
    try:
        disease = diagnose_disease(user_query)
    except Exception as e:
        disease = f"Error: {str(e)}"
    try:
        llm_response = answer_query(user_query)
    except Exception as e:
        llm_response = f"Error: {str(e)}"

    # Citations and risk flags
    citations = {
        "irrigation": "ICAR Water Management Advisory",
        "market": "Agmarknet Portal",
        "finance": "PM-KISAN, State Agri Portal",
        "disease": "ICAR Plant Health Advisory",
        "llm": "LLM (stub, not grounded)"
    }
    risk_flag = "Note: This is a demo. Data may be incomplete or generic. For critical decisions, consult your local KVK or agri officer."

    # Ensure extracted context fields are always strings
    def safe_field(val):
        return val if val else "Not specified"

    response = (
        f"LLM Advice: {llm_response} [Source: {citations['llm']}]\n\n"
        f"Irrigation Advice: {irrigation} [Source: {citations['irrigation']}]\n\n"
        f"Market Price: {market} [Source: {citations['market']}]\n\n"
        f"Finance Options:\n{finance}\n[Source: {citations['finance']}]\n\n"
        f"Disease Diagnosis: {disease} [Source: {citations['disease']}]\n\n"
        f"{risk_flag}"
    )
    return {
        "answer": f"AgriSakhi's advice for '{user_query}':\n\n{response}",
        "extracted": {
            "crop": safe_field(crop),
            "region": safe_field(region),
            "soil": safe_field(soil),
            "weather": safe_field(weather)
        },
        "language": language,
        "citations": citations,
        "risk_flag": risk_flag
    }

# Health check endpoint
@app.get("/api/health")
async def health():
    return {"status": "ok"}

# Info endpoint for available crops, regions, soils, weathers
@app.get("/api/info")
async def info():
    return {
        "crops": ["wheat", "rice", "maize", "cotton", "sugarcane", "soybean"],
        "regions": ["Delhi", "Punjab", "Maharashtra", "UP", "Karnataka", "Tamil Nadu"],
        "soils": ["loamy", "clay", "sandy", "black", "red"],
        "weathers": ["monsoon", "summer", "winter", "rainy", "dry"]
    }

# ASR endpoint: transcribe audio
@app.post("/api/asr")
async def asr(request: Request):
    data = await request.body()
    transcript = transcribe_audio(data)
    return {"transcript": transcript}

# TTS endpoint: synthesize speech
@app.post("/api/tts")
async def tts(request: Request):
    data = await request.json()
    text = data.get("text", "")
    audio_bytes = synthesize_speech(text)
    audio_b64 = base64.b64encode(audio_bytes).decode("ascii")
    return {"audio": audio_b64}
