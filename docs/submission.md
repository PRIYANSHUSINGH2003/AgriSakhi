# Capital One Launchpad 2025 — Submission Content (AgriSakhi)

Project title: AgriSakhi — Agentic AI Agriculture Advisor

Theme: The Challenge — Exploring and Building Agentic AI Solutions for a High-Impact Area of Society: Agriculture

Idea for submission: Agentic AI assistant that provides grounded, multilingual agriculture advice to farmers based on crop, region, soil, and weather context, orchestrating tools for irrigation schedules, market prices, finance schemes, and disease diagnosis.

Project description:
- Problem statement: Farmers need timely, localized, trustworthy advice in their language. Data is fragmented (market, weather, soil, government schemes). Many lack digital literacy and access to experts.
- Objective: Deliver an agentic AI “Sakhi” that can understand questions (voice/text), adapt to context (language, region, soil, weather), use tools to fetch grounded data, and present safe, cited advice.
- Solution details:
  - Frontend (React + Vite + Tailwind): Elegant, accessible UI with language selector, crop/region/soil/weather controls, structured results, citations, badges, and a Listen button (browser speech synthesis primary, backend WAV fallback).
  - Backend (FastAPI): /api/query orchestrates tool calls and formats advice into sections; /api/tts returns base64 WAV; /api/asr is stub; /api/info lists available options; /api/health.
  - Tools (Python): irrigation.py (region-aware soil/weather fallback), market.py (CSV demo of Agmarknet-style prices), finance.py (robust CSV with header normalization and region aliases), disease.py (stub).
  - Data: Demo CSVs in backend/data/*.csv. Normalization for region names (e.g., UP → uttar_pradesh).
  - Safety: Risk notice appended; citations included for each tool used.
- Methodology: Agentic decomposition → parse context → call tools → aggregate → format with citations → present with voice support.
- Scope: Pilot-ready for demonstration; easily extended with real APIs (Agmarknet, state portals) and additional tools (image-based disease detection).
- Additional details: Health/status endpoints, responsive UI, recent history, accessibility.

Frameworks/Tools tags:
- Frontend: React, Vite, Tailwind CSS, Axios, react-hot-toast
- Backend: FastAPI, Python, Uvicorn
- Voice: Web Speech API, WAV fallback
- Data: CSV, Pandas (optional)

Snapshots: Please capture screenshots of the UI (Home, Query Form, Advice Card, Extracted Context, Sources & Tools) and upload as JPG/PNG (<=3MB each, 16:9 recommended).

Video link: PLACEHOLDER — Paste your YouTube/Vimeo URL here (demo walkthrough of query → advice → listen).

Presentation: See docs/AgriSakhi_Presentation.md (upload as PDF/Slides)

Demo link: PLACEHOLDER — If you deploy frontend and backend, include the live URL here.

Repository link: PLACEHOLDER — Paste your public repo URL here (GitHub/Bitbucket). If private, invite @Challenges-HackerEarth.

Source code (upload): You can zip the agrisakhi/ folder or link to the repository releases.

Instructions:
- Backend
  - cd agrisakhi/backend
  - pip install -r requirements.txt
  - uvicorn app.main:app --reload
- Frontend
  - cd agrisakhi/frontend
  - pnpm install
  - pnpm dev
- Open the app and ask: “price of wheat in Delhi?”

Synopsis title: AgriSakhi — Multilingual, Agentic AI Advice for Farmers

Synopsis description:
AgriSakhi is an agentic AI advisor that provides context-aware agriculture guidance to farmers in multiple Indian languages. It orchestrates domain tools for irrigation, market prices, finance schemes, and plant health, grounding LLM responses with data and citing sources. The solution prioritizes accessibility (simple UI, voice input/output) and safety (risk notices). It is structured for rapid pilots using CSV stubs and can be upgraded to production-grade data sources and TTS/ASR services.

Synopsis attachment upload: Use docs/AgriSakhi_Presentation.md (export to PDF) or include this repository link.
