# AgriSakhi — Submission Pack (Capital One Launchpad 2025)

This document contains everything you need to fill the mandatory fields on the hackathon dashboard. You can also upload this file itself as the Synopsis attachment (and/or export to PDF).

---

## 1) Synopsis title
AgriSakhi — Multilingual, Agentic AI Advice for Farmers

---

## 2) Synopsis description
AgriSakhi is an agentic AI advisor that delivers grounded, localized agriculture guidance to farmers in their preferred language. It understands natural-language questions (voice or text), adapts to crop, region, soil, and weather context, and orchestrates domain tools to assemble cited, safe-by-design advice.

Problem: Farmers need timely and trustworthy recommendations for irrigation, crop care, disease management, market prices, and financing. Information is fragmented across portals, hard to access in local languages, and often not context-aware.

Solution: The AgriSakhi backend (FastAPI) acts as an orchestrator that calls domain tools—irrigation schedule, market price lookup, finance schemes, and disease heuristics (demo)—and composes a readable, sourced answer. The frontend (React + Vite + Tailwind) provides a clean, accessible interface with language selection, a guided query form, and a structured results card with icons and bullet lists. Voice output uses the browser’s Speech Synthesis API primarily, with a backend WAV fallback for compatibility. Each response includes citations and a safety notice.

Scope & Methodology: For the demo, tools consume curated CSVs (soil, weather, market, schemes) with resilient parsing and region normalization (e.g., “UP” → “uttar_pradesh”, “Tamil Nadu” → “tamilnadu”). Defaults and fallbacks ensure graceful behavior across regions and crops. The system is designed for rapid pilots and can be upgraded to real APIs, grounded LLMs, and production TTS/ASR. Roadmap items include image-based disease diagnosis, improved guardrails, and performance/caching at scale.

Impact: AgriSakhi reduces friction for farmers to get context-aware, language-accessible advice; it increases trust through citations and structured presentation, enabling better decisions on irrigation, crop care, and scheme uptake.

---

## 3) Instructions (how to run locally)

Prerequisites
- Python 3.9+
- Node.js 18+
- pnpm (recommended) or npm/yarn

Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# Base URL: http://127.0.0.1:8000
# Health check: http://127.0.0.1:8000/api/health  -> {"status":"ok"}
```

Frontend (React + Vite)
```bash
cd frontend
pnpm install
pnpm dev
# Open the printed local URL (e.g., http://127.0.0.1:5173)
```

Usage
- Choose Language and optionally Crop/Region/Soil/Weather (or leave Auto)
- Ask a question (e.g., “price of wheat in Delhi?”)
- Review advice sections (LLM, Irrigation, Market, Finance, Disease) with citations
- Click Listen for speech output (browser speech synthesis primary; backend WAV fallback)

Notes
- Demo tools use CSVs; some combinations may show generic fallbacks
- If backend port/host differs, update URLs in:
  - `frontend/src/App.jsx` (info/health)
  - `frontend/src/components/QueryForm.jsx` (query)
  - `frontend/src/components/ResultCard.jsx` (tts fallback)

---

## 4) Synopsis attachment upload (what to upload)
You may upload any of the following:
- This file: `agrisakhi/docs/submission.md` (or export to PDF first)
- The slide deck: `agrisakhi/docs/AgriSakhi_Presentation.md` (export to PDF as below)

Export the slide deck to PDF
- VSCode extension “Markdown PDF”: Right-click → Export (pdf)
- Pandoc:
  ```bash
  pandoc agrisakhi/docs/AgriSakhi_Presentation.md -o agrisakhi/docs/AgriSakhi_Presentation.pdf
  ```
- Node tool:
  ```bash
  npx md-to-pdf agrisakhi/docs/AgriSakhi_Presentation.md
  ```

---

## 5) Upload all source files (zip/pdf) — packaging steps

Zip the source (Windows PowerShell)
```powershell
# From the parent directory containing the `agrisakhi` folder
Compress-Archive -Path .\agrisakhi\* -DestinationPath .\agrisakhi_source.zip -Force
```
Upload:
- `agrisakhi_source.zip` (all source)
- `agrisakhi/docs/AgriSakhi_Presentation.pdf` (presentation)
- Optionally: `agrisakhi/docs/submission.md` (this file) as synopsis attachment

---

## 6) Quick copy-paste blocks

Synopsis title
```
AgriSakhi — Multilingual, Agentic AI Advice for Farmers
```

Synopsis description
```
AgriSakhi is an agentic AI advisor that delivers grounded, localized agriculture guidance to farmers in their preferred language. It understands natural-language questions (voice or text), adapts to crop, region, soil, and weather context, and orchestrates domain tools to assemble cited, safe-by-design advice.

Problem: Farmers need timely and trustworthy recommendations for irrigation, crop care, disease management, market prices, and financing. Information is fragmented across portals, hard to access in local languages, and often not context-aware.

Solution: The AgriSakhi backend (FastAPI) acts as an orchestrator that calls domain tools—irrigation schedule, market price lookup, finance schemes, and disease heuristics (demo)—and composes a readable, sourced answer. The frontend (React + Vite + Tailwind) provides a clean, accessible interface with language selection, a guided query form, and a structured results card with icons and bullet lists. Voice output uses the browser’s Speech Synthesis API primarily, with a backend WAV fallback for compatibility. Each response includes citations and a safety notice.

Scope & Methodology: For the demo, tools consume curated CSVs (soil, weather, market, schemes) with resilient parsing and region normalization (e.g., “UP” → “uttar_pradesh”, “Tamil Nadu” → “tamilnadu”). Defaults and fallbacks ensure graceful behavior across regions and crops. The system is designed for rapid pilots and can be upgraded to real APIs, grounded LLMs, and production TTS/ASR. Roadmap items include image-based disease diagnosis, improved guardrails, and performance/caching at scale.

Impact: AgriSakhi reduces friction for farmers to get context-aware, language-accessible advice; it increases trust through citations and structured presentation, enabling better decisions on irrigation, crop care, and scheme uptake.
```

Instructions
```
Backend
  cd backend
  pip install -r requirements.txt
  uvicorn app.main:app --reload

Frontend
  cd frontend
  pnpm install
  pnpm dev
```

Synopsis attachment upload
- Upload `agrisakhi/docs/AgriSakhi_Presentation.pdf` or `agrisakhi/docs/submission.md` (this file) as the attachment.
