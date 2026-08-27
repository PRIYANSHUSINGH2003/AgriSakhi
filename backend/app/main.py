from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.app.config import get_settings
from backend.app.schemas import QueryRequest, QueryResponse, DiagnosisResponse, HealthResponse
from backend.services.agent import run_agent
from backend.services.storage import Storage
from backend.tools.context import CROPS, REGIONS, SOILS, WEATHER, STAGES
from backend.tools.disease import analyze_image

settings=get_settings()
storage=Storage(settings.database_path)
app=FastAPI(title="AgriSakhi API", version="2.0.0", description="Offline-first farm decision-support API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors, allow_credentials=False, allow_methods=["GET","POST","OPTIONS"], allow_headers=["*"])

@app.get("/api/health", response_model=HealthResponse)
async def health():
    return HealthResponse(status="ok", mode="hybrid-ready" if settings.llm_enabled else "offline-rules", version="2.0.0", time=datetime.now(timezone.utc))

@app.get("/api/info")
async def info():
    return {"crops": CROPS, "regions": REGIONS, "soils": SOILS, "weathers": WEATHER, "growth_stages": STAGES,
            "languages": [{"code":"en-IN","label":"English"},{"code":"hi-IN","label":"हिन्दी"},{"code":"pa-IN","label":"ਪੰਜਾਬੀ"},{"code":"mr-IN","label":"मराठी"},{"code":"bn-IN","label":"বাংলা"},{"code":"ta-IN","label":"தமிழ்"},{"code":"te-IN","label":"తెలుగు"},{"code":"kn-IN","label":"ಕನ್ನಡ"}],
            "features": {"offline_fallback": True, "image_triage": True, "llm": settings.llm_enabled}}

@app.post("/api/query", response_model=QueryResponse)
async def query(payload: QueryRequest):
    response=await run_agent(settings, payload)
    storage.save_conversation(response.request_id, payload.query, response.model_dump(mode="json"))
    return response

@app.get("/api/history")
async def history(limit: int=12):
    return {"items": storage.recent(max(1,min(limit,50)))}

@app.post("/api/diagnose", response_model=DiagnosisResponse)
async def diagnose(file: UploadFile=File(...), crop: str|None=None, language: str="en-IN"):
    if file.content_type not in {"image/jpeg","image/png","image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG or WebP image")
    data=await file.read()
    if len(data) > 7*1024*1024:
        raise HTTPException(status_code=413, detail="Image must be smaller than 7 MB")
    result=analyze_image(data)
    from backend.app.schemas import Citation
    cite=Citation(label="ICAR plant-health reference", source="ICAR", url="https://icar.gov.in/", freshness="reference", note="Offline visual triage")
    return DiagnosisResponse(request_id=uuid4().hex[:12], mode="offline-visual-triage", confidence=result["confidence"], visual_findings=result["visual_findings"], possible_categories=result["possible_categories"], next_steps=result["next_steps"], risk_flags=result["risk_flags"], citations=[cite], generated_at=datetime.now(timezone.utc))

@app.exception_handler(Exception)
async def unhandled(_, exc):
    return JSONResponse(status_code=500, content={"detail":"AgriSakhi could not complete the request safely.", "error_type": exc.__class__.__name__})
