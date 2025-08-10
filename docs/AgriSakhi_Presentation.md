# AgriSakhi — Agentic AI Agriculture Advisor

Capital One Launchpad 2025 Hackathon

Tagline: Empowering farmers with context-aware, multilingual AI advice

---

## Slide 1 — Problem & Opportunity
- Agriculture impacts livelihoods of 50%+ of India’s workforce
- Farmers need timely, localized, and trustworthy advice
  - What to plant, how to irrigate, when to fertilize, disease diagnosis
  - Market prices, finance schemes, and weather dependence
- Barriers: language, digital literacy, fragmented data, trust and access
- Opportunity: Agentic AI system that adapts to language, region, soil, and weather; orchestrates tools to ground answers

---

## Slide 2 — Vision & Objectives
- Vision: A multilingual, agentic AI “Sakhi” (companion) for farmers
- Objectives:
  - Natural language Q&A with voice input and output (ASR/TTS)
  - Context-aware grounding (crop, region, soil, weather)
  - Tool use for market price, irrigation schedule, finance schemes
  - Safe-by-default responses with citations and risk notices
  - Lightweight, offline-friendly building blocks (CSV stubs) for rapid deployment

---

## Slide 3 — Solution Overview
- Frontend: React + Vite + Tailwind for a clean, accessible UI
- Backend: FastAPI service orchestrating models and tools
- Agentic loop (demo):
  1) Parse query + user selections (crop/region/soil/weather/language)
  2) Call tools: irrigation, market, finance, disease (stub)
  3) Compose grounded advice with citations and safety note
  4) Expose TTS and ASR endpoints (demo stubs) and health/info APIs

---

## Slide 4 — Architecture
- UI (React, Tailwind): Query form, Results, History, Language selector
- API (FastAPI):
  - /api/query — orchestrates tool calls and formats advice
  - /api/tts — returns base64 WAV (fallback); FE prefers Web Speech API
  - /api/asr — stub for speech-to-text
  - /api/info, /api/health — metadata and readiness
- Tools (Python):
  - irrigation.py — region-aware lookup (soil/weather CSVs) + rules
  - market.py — market price lookup (Agmarknet-style CSV demo)
  - finance.py — robust CSV parser (State/Scheme headers) + region aliases
  - disease.py — placeholder rules (stub)

---

## Slide 5 — Agentic Behaviors (Demo)
- Intent + context extraction from query and form controls
- Tool selection & sequencing (irrigation → market → finance → disease)
- Evidence aggregation and citation mapping
- Safety layer: risk flag + conservative defaults if data missing

---

## Slide 6 — Data & Grounding
- Demo CSVs:
  - market_prices_sample.csv
  - soil_types_sample.csv
  - weather_sample.csv
  - schemes_sample.csv (State, Scheme Name, Eligibility, Key Benefits)
- Normalization:
  - Region aliases (e.g., "UP" → "uttar_pradesh", "Tamil Nadu" → "tamilnadu")
  - Case-insensitive matching and safe fallbacks
- Output structured with citations per tool

---

## Slide 7 — Key Features
- Multilingual UI and voice (browser speech synthesis; backend TTS fallback)
- Context-aware advice across irrigation, market, finance, disease
- Clean, readable advice formatting with icons and bullet lists
- Quick health/info endpoints for diagnostics
- Recent history for last queries

---

## Slide 8 — UX Highlights
- Simple query flow with language, crop, region, soil, weather
- Accessible: keyboard support, ARIA labels, readable color contrast
- Toast notifications for status (fetching, success/error)
- Structured result layout: LLM, Irrigation, Market, Finance, Disease

---

## Slide 9 — Tech Stack & Tools
- Frontend: React, Vite, Tailwind CSS, Axios, react-hot-toast
- Voice: Web Speech API (primary), backend WAV fallback
- Backend: FastAPI, Uvicorn, Python 3
- Data Handling: csv/DictReader with resilient header mapping
- Utilities: Pandas (optional), Node.js + pnpm

---

## Slide 10 — API Summary
- POST /api/query: { query, crop, region, soil, weather, language }
  - Returns: { answer, extracted, citations, language, risk_flag }
- POST /api/tts: { text } → { audio: base64(wav) } (fallback path)
- POST /api/asr: bytes → { transcript } (stub)
- GET /api/info: options for crops/regions/soils/weathers
- GET /api/health: { status: ok }

---

## Slide 11 — Security, Privacy, Safety
- No PII required; client-side voice by default
- CORS restricted to demo environment
- Risk disclaimer in every response
- Ready to integrate guardrails (PII filters, prompt safety) for prod

---

## Slide 12 — Testing & Quality
- Unit tests for API/tool stubs (extensible)
- Manual test plan: query flows, language selection, data fallbacks
- Linting & type hints suggested for scale-up

---

## Slide 13 — Performance & Scale (Road to Prod)
- Replace CSVs with real APIs (Agmarknet, State portals)
- Cache results (market, schemes) with TTL
- Async I/O for parallel tool calls
- Progressive enhancements for low bandwidth devices

---

## Slide 14 — Roadmap
- Phase 1: Pilot with 2–3 states; refine UX and data mappings
- Phase 2: Add image-based disease diagnosis + ground truth sources
- Phase 3: Workflow automations (alerts, schemes eligibility assistant)
- Phase 4: Partner with KVKs, FPOs; multilingual outreach

---

## Slide 15 — Impact & Success Metrics
- Adoption: DAU/MAU from pilot regions
- Outcomes: yield improvement proxies, irrigation savings, scheme uptake
- Trust: feedback ratings, repeat usage, advice comprehension

---

## Slide 16 — Business & Sustainability
- Open innovation core; partnerships with public agencies
- SaaS for agri-input retailers/banks for premium analytics
- Grants/CSR for regional deployments

---

## Slide 17 — Risks & Mitigations
- Data quality → citations, fallbacks, human-in-the-loop
- Language coverage → browser voices + optional cloud TTS
- Connectivity → lightweight front-end, offline-first exploration

---

## Slide 18 — Demo & Instructions
- Backend
  - cd agrisakhi/backend
  - pip install -r requirements.txt
  - uvicorn app.main:app --reload
- Frontend
  - cd agrisakhi/frontend
  - pnpm install
  - pnpm dev
- Open app and ask: “price of wheat in Delhi?”

---

## Slide 19 — Screenshots (Placeholders)
- Home + Query Form (Language/Crop/Region)
- Advice Card (LLM, Irrigation, Market, Finance, Disease)
- Extracted Context, Sources & Tools, Listen button

---

## Slide 20 — Team & Credits
- Team: Priyanshu Singh — Hackathon contributors
- Credits: ICAR advisories, Agmarknet data, State portals (demo mapping)

---

## Slide 21 — Appendix
- Repo structure overview
- Extensibility notes for additional tools and languages
