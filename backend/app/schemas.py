from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field, ConfigDict

class FarmContext(BaseModel):
    model_config = ConfigDict(extra="ignore")
    crop: str | None = None
    region: str | None = None
    soil: str | None = None
    weather: str | None = None
    growth_stage: str | None = None
    farm_area_acres: float | None = Field(default=None, ge=0)
    language: str = "en-IN"

class QueryRequest(FarmContext):
    query: str = Field(min_length=1, max_length=2000)

class Citation(BaseModel):
    label: str
    source: str
    url: str | None = None
    freshness: str = "offline"
    note: str | None = None

class AdvisoryCard(BaseModel):
    key: str
    title: str
    summary: str
    steps: list[str] = []
    severity: str = "info"
    confidence: float = Field(ge=0, le=1)
    citation: Citation | None = None

class QueryResponse(BaseModel):
    request_id: str
    answer: str
    extracted: FarmContext
    intent: str
    cards: list[AdvisoryCard]
    citations: list[Citation]
    confidence: float = Field(ge=0, le=1)
    mode: str
    generated_at: datetime
    risk_flags: list[str] = []
    escalation: str

class DiagnosisResponse(BaseModel):
    request_id: str
    mode: str
    confidence: float
    visual_findings: list[str]
    possible_categories: list[str]
    next_steps: list[str]
    risk_flags: list[str]
    citations: list[Citation]
    generated_at: datetime

class HealthResponse(BaseModel):
    status: str
    mode: str
    version: str
    time: datetime
