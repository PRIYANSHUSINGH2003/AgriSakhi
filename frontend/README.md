# AgriSakhi Frontend (React + Vite + Tailwind)

Multilingual, accessible frontend for AgriSakhi — an agentic AI agriculture advisor. Farmers can ask questions (text/voice), choose language/crop/region/soil/weather, and receive structured, cited advice. Built for the Capital One Launchpad 2025 Hackathon.

---

## Highlights
- Clean, responsive UI with Tailwind CSS (v4 via `@tailwindcss/postcss`)
- Query flow with Language, Crop, Region, Soil, Weather controls
- Structured advice card with icons and bullet lists (LLM, Irrigation, Market, Finance, Disease)
- Extracted context and source citations as badges
- Listen button:
  - Uses browser Speech Synthesis API (natural voice) as primary
  - Falls back to backend TTS (base64 WAV) if speech synthesis unavailable
- Recent questions history (client-side)
- Accessible components with ARIA labels and keyboard-friendly interactions

---

## Requirements
- Node.js 18+
- pnpm (recommended) or npm/yarn
- AgriSakhi backend running locally (FastAPI on http://127.0.0.1:8000)

---

## Getting Started
From this folder:

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview the production build
pnpm preview
```

Open the printed local URL (e.g., http://127.0.0.1:5173) in your browser.

---

## Backend Assumptions
The frontend calls the FastAPI backend at `http://127.0.0.1:8000`:
- GET `/api/health` — health check
- GET `/api/info` — options for crops/regions/soils/weathers
- POST `/api/query` — main advice endpoint (returns formatted answer + metadata)
- POST `/api/tts` — fallback TTS (base64 WAV). Primary is the browser's Speech Synthesis API.

If your backend runs on a different host/port, update the hardcoded URLs in:
- `src/App.jsx` (info/health)
- `src/components/QueryForm.jsx` (query)
- `src/components/ResultCard.jsx` (tts fallback)

---

## Tech Stack
- React + Vite
- Tailwind CSS v4 via PostCSS plugin
- Axios for HTTP requests
- react-hot-toast for notifications
- React Icons for UI icons

Tailwind setup used here requires no `tailwind.config.js` for basic usage:
- `postcss.config.mjs` contains `@tailwindcss/postcss`
- `src/index.css` imports Tailwind with `@import "tailwindcss";`

---

## Project Structure
```
frontend/
  index.html
  vite.config.js
  postcss.config.mjs
  src/
    main.jsx
    App.jsx
    index.css
    components/
      QueryForm.jsx
      ResultCard.jsx
      History.jsx
      LanguageSelector.jsx
      Loader.jsx
      Badge.jsx
      Button.jsx
      Card.jsx
      CardSection.jsx
      FormField.jsx
      InfoRow.jsx
      InfoSection.jsx
      NavLink.jsx
      Section.jsx
      StatCard.jsx
      TestimonialCard.jsx
```

Key components:
- QueryForm: controls for language, crop/region, soil, weather; text input; voice input via Web Speech (webkitSpeechRecognition where supported)
- ResultCard: parses formatted answer into structured sections with icons; Listen button (speech synthesis primary, WAV fallback)
- History: stores and displays recent questions locally
- LanguageSelector: exposes language codes like `en-IN`, `hi-IN`, etc.

---

## Usage Flow
1. Ensure backend is running: `uvicorn app.main:app --reload` from `backend/`
2. Start frontend: `pnpm dev`
3. In the UI:
   - Choose Language (e.g., English/Hindi)
   - Optionally set Crop, Region, Soil, Weather (or leave Auto)
   - Type your question (e.g., “price of wheat in Delhi?”)
   - Submit to get advised sections with citations
   - Click Listen to hear the advice. The app prefers your browser’s voices; falls back to backend WAV if unavailable.

---

## Accessibility & i18n
- Screen reader labels and keyboard navigation are enabled on form controls and buttons
- The language code sent to backend is returned in the response and reused by the speech synthesis layer
- Voice input uses the browser’s `webkitSpeechRecognition`/`SpeechRecognition` where available

---

## Troubleshooting
- Empty data or errors in Finance/Market:
  - The demo uses CSV stubs. Some regions may not have direct matches; a generic fallback list appears for Finance
- Listen is silent or errors:
  - Some browsers block autoplay; click once in the page before using Listen
  - If no voice matches your selected language, the app tries a close match or falls back to WAV
- CORS or Network errors:
  - Confirm backend is on http://127.0.0.1:8000 and reachable
  - Health endpoint: open http://127.0.0.1:8000/api/health in the browser
- Styling issues:
  - Ensure the dev server is running; Tailwind v4 compiles via PostCSS plugin configured in `postcss.config.mjs`

---

## Scripts
- `pnpm dev` — Start the Vite dev server
- `pnpm build` — Build production assets
- `pnpm preview` — Preview the production build

---

## License & Credits
- Demo data mapped from public sources (ICAR, Agmarknet style, State schemes)
- Built for hackathon demonstration; not intended for production without replacing stubs and adding guardrails
