# AgriSakhi — Upgraded Offline-First Farm Decision Companion

AgriSakhi is an offline-first, multilingual agricultural decision-support application for smallholder farmers. This upgraded version replaces the original demo stubs with a production-oriented architecture:

- Offline PWA shell + bundled advisory fallback
- FastAPI backend with typed schemas and a deterministic agent/router
- Local SQLite history + queued events
- Crop/region/soil/weather context extraction
- FAO-56-inspired irrigation calculation when weather inputs are available
- Market price service with transparent demo/live-source modes
- Scheme discovery with verified-source fields
- Safer disease/leaf visual triage endpoint (not a medical-style diagnosis claim)
- Optional OpenAI-compatible LLM integration, disabled by default
- Browser speech recognition and speech synthesis
- Image upload + preview
- Responsive modern dashboard UI for phones, tablets and desktops
- Clear source, freshness, confidence and escalation metadata
- Automated backend tests

## Important safety principle

AgriSakhi is a decision-support tool, not a replacement for local agricultural officers/KVKs. Pesticide and disease guidance is intentionally conservative. The app should not invent a chemical dose, identify a disease with certainty from weak evidence, or present stale market/weather data as current.

## Run locally

### Backend

```bash
python -m venv backend/.venv
# Windows: backend\\.venv\\Scripts\\activate
# Linux/macOS: source backend/.venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to `http://127.0.0.1:8000`.

## Optional LLM

Copy `.env.example` to `.env` in `backend` and configure an OpenAI-compatible endpoint:

```env
AGRISAKHI_LLM_BASE_URL=https://api.openai.com/v1
AGRISAKHI_LLM_API_KEY=...
AGRISAKHI_LLM_MODEL=your-model
```

Without these variables the backend remains fully functional using local rules/tools.

## Optional live data

The market service can be pointed at an authenticated data.gov.in-compatible endpoint. The app always marks live vs cached vs demo data in the response metadata.

## Offline behavior

The PWA precaches its application shell through a service worker and stores recent conversations in IndexedDB/localStorage. When the backend is unavailable, the frontend falls back to a local advisory engine for common intents (irrigation, basic crop care, market-awareness prompts, and scheme navigation). Service workers and Cache Storage are the standard browser mechanisms for resilient offline apps. 

## Sources used for product design

- India Meteorological Department: Agromet advisory services and KALP emphasize location-specific, timely, actionable weather-to-farm recommendations and farmer-first language.
- ICAR: Kharif agro-advisories emphasize region-specific crop, weather, pest and management guidance and regional-language delivery.
- Open Government Data (India): the AGMARKNET-generated mandi dataset contains daily minimum, maximum and modal wholesale prices.

See `docs/research-notes.md` for a traceable design audit.
