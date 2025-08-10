# AgriSakhi Backend (FastAPI)

Agentic AI service for agriculture advice used by the AgriSakhi frontend. It orchestrates domain tools (irrigation, market, finance, disease) and composes grounded, multilingual responses with citations and a safety notice.

This backend is designed for the Capital One Launchpad 2025 Hackathon demo and ships with CSV-backed stubs and simple rules that can be replaced with production-grade data sources.

---

## Features
- FastAPI service with CORS enabled for the local frontend
- Single orchestrator endpoint `/api/query` that:
  - Accepts natural language questions and optional context (crop, region, soil, weather, language)
  - Looks up irrigation, market price, finance schemes, and disease (stub)
  - Returns a single formatted advice string plus structured metadata (extracted context, citations, risk flag)
- Text-to-Speech fallback endpoint `/api/tts` returning base64 WAV audio (the frontend primarily uses the browser speech synthesis API)
- ASR stub `/api/asr` for future voice input support
- Health and info endpoints for diagnostics and UI option lists

---

## Directory Structure
- `app/`
  - `main.py` — FastAPI app, routes, orchestration
- `models/`
  - `llm.py` — LLM stub
  - `asr.py` — ASR stub
  - `tts.py` — Generates a short valid WAV tone (fallback only)
- `tools/`
  - `irrigation.py` — Region-aware irrigation advice (CSV lookup + fallback)
  - `market.py` — Market price lookup from sample CSV
  - `finance.py` — Robust CSV parser for state schemes with header normalization and region aliases
  - `disease.py` — Placeholder diagnosis (stub)
- `data/` — Sample CSV datasets used by tools
- `tests/` — Basic tests (extensible)

Note: A legacy `backend/app.py` (Flask) exists but is not used. Run the FastAPI app in `app/main.py`.

---

## Requirements
- Python 3.9+
- `pip install -r requirements.txt`

Dependencies (key):
- fastapi, uvicorn
- python-multipart (for future file uploads)
- pandas, transformers, torch (not required for the current stubs but included for future work)

---

## Running the Backend
From this directory:

```
# Install dependencies
pip install -r requirements.txt

# Run FastAPI (dev)
uvicorn app.main:app --reload
```

- The API will be available at: http://127.0.0.1:8000
- CORS is open to simplify the local demo.

---

## Endpoints

### Health
- `GET /api/health`
- Returns `{ "status": "ok" }`

### Info (UI options)
- `GET /api/info`
- Returns available crops, regions, soils, and weathers (demo lists)

Example:
```
{
  "crops": ["wheat", "rice", ...],
  "regions": ["Delhi", "Punjab", ...],
  "soils": ["loamy", "clay", ...],
  "weathers": ["monsoon", "summer", ...]
}
```

### Query (main orchestrator)
- `POST /api/query`
- Body (JSON):
```
{
  "query": "price of wheat in Delhi",
  "crop": "Auto" | "wheat" | ...,        # optional
  "region": "Auto" | "Delhi" | ...,      # optional
  "soil": "Auto" | "loamy" | ...,        # optional
  "weather": "Auto" | "summer" | ...,    # optional
  "language": "en-IN" | "hi-IN" | ...    # optional, default en-IN
}
```
- Returns (JSON):
```
{
  "answer": "AgriSakhi's advice for '...':\n\nLLM Advice: ...\n\nIrrigation Advice: ...\n\nMarket Price: ...\n\nFinance Options:\n- ...\n[Source: PM-KISAN, State Agri Portal]\n\nDisease Diagnosis: ...\n\nNote: ...",
  "extracted": { "crop": "...", "region": "...", "soil": "...", "weather": "..." },
  "language": "en-IN",
  "citations": {
    "irrigation": "ICAR Water Management Advisory",
    "market": "Agmarknet Portal",
    "finance": "PM-KISAN, State Agri Portal",
    "disease": "ICAR Plant Health Advisory",
    "llm": "LLM (stub, not grounded)"
  },
  "risk_flag": "Note: This is a demo..."
}
```

Notes:
- If context values are `Auto`/missing, simple extraction/lookup kicks in (e.g., default crop = wheat, region = Delhi; soil/weather lookups via CSV by region if available).
- Finance list is compiled from `data/schemes_sample.csv` with flexible header handling and region normalization (e.g., "UP" → "uttar_pradesh", "Tamil Nadu" → "tamilnadu").

### TTS (fallback)
- `POST /api/tts`
- Body: `{ "text": "..." }`
- Returns: `{ "audio": "<base64 wav>" }`

The frontend prefers the browser Speech Synthesis API for natural voice. This endpoint is a fallback and returns a short, valid WAV tone (demo only).

### ASR (stub)
- `POST /api/asr`
- Body: raw audio bytes (future)
- Returns: `{ "transcript": "..." }`

---

## Tools & Data

### Irrigation (`tools/irrigation.py`)
- Uses `data/soil_types_sample.csv` and `data/weather_sample.csv` to infer soil/weather by region if not provided
- Attempts to load `data/irrigation_sample.csv` (if present) else returns a demo schedule string

### Market (`tools/market.py`)
- Loads `data/market_prices_sample.csv`
- Matches on commodity + (market or state) and returns the latest price by date

### Finance (`tools/finance.py`)
- Loads `data/schemes_sample.csv`
- Robust to headers: supports `State` and `Scheme Name`, and uses `Key Benefits`/`Objective` when `Amount` is absent
- Normalizes input region names for matching; falls back to a few generic entries if none match

### Disease (`tools/disease.py`)
- Placeholder rules; returns "No disease detected." for demo

---

## Dev Notes
- CORS is configured to allow all origins for the local demo; tighten for production
- The advice string is formatted for readability and then parsed by the frontend into structured sections with icons and lists
- TTS returns base64-encoded WAV; the frontend primarily uses browser speech synthesis (with language code from the query response)

---

## Testing
- Basic test files exist under `tests/` (extensible)
- Example:
```
# from backend/
pytest
```

You may need to install `pytest` manually if it’s not in `requirements.txt`.

---

## Known Limitations & Roadmap
- LLM is a stub; replace `models/llm.py` with a grounded model
- TTS is a tone generator; integrate a real TTS (e.g., cloud or open-source) and stream audio
- Data sources are CSV demos; connect to production APIs (Agmarknet, state portals)
- Add guardrails (PII/safety filters), logging, metrics, caching, and async fan-out for tool calls

---

## License & Credits
- Demo datasets: ICAR advisories, Agmarknet-style samples, state schemes (compiled)
- This backend is provided for hackathon demonstration purposes.
