from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict, field_validator
from .languages import normalize_language

class FarmContext(BaseModel):
    model_config = ConfigDict(extra='ignore')
    crop: str | None = None
    region: str | None = None
    soil: str | None = None
    weather: str | None = None
    growth_stage: str | None = None
    farm_area_acres: float | None = Field(default=None, ge=0)
    language: str = 'en-IN'

    @field_validator('language', mode='before')
    @classmethod
    def canonical_language(cls, value):
        return normalize_language(value)

class QueryRequest(FarmContext):
    query: str = Field(min_length=1, max_length=2000)

class Citation(BaseModel):
    label: str
    source: str
    url: str | None = None
    freshness: str = 'offline'
    note: str | None = None

class AdvisoryCard(BaseModel):
    key: str
    title: str
    summary: str
    steps: list[str] = Field(default_factory=list)
    severity: str = 'info'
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
    risk_flags: list[str] = Field(default_factory=list)
    escalation: str
    response_language: str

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
    response_language: str

class HealthResponse(BaseModel):
    status: str
    mode: str
    version: str
    time: datetime
