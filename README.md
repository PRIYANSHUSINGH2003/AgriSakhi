# AgriSakhi

Offline-first Multimodal Agentic Advisor for Smallholder Farmers

## Overview
AgriSakhi is an offline-first, multilingual, agentic AI advisor that converts local voice/text questions into grounded, actionable farm decisions. It orchestrates weather, irrigation physics (FAO-56), crop calendars, market trends, scheme rules, and disease triage through tool-calling and multilingual retrieval. The system prioritizes trust via citations, confidence thresholds, and conservative fallbacks, working even with zero connectivity. Built fully on public datasets and quantized on-device models, AgriSakhi meets farmers where they are—on basic Android devices, IVR/WhatsApp, and low-bandwidth PWAs—turning high-stakes uncertainty into step-by-step plans.

## Structure
- `backend/` - FastAPI, agentic pipeline, models, tools, tests
- `mobile/` - Android app
- `web/` - PWA client
- `demo/` - Scenarios and screenshots
- `docs/` - Architecture, datasets, licenses
- `docker/` - Docker Compose files

## Quick Start
See each subdirectory for details. This repo is a work in progress for Capital One Launchpad 2025 Hackathon.

## Expanded Structure
```
agrisakhi/
  README.md
  backend/
	 README.md
	 app.py
	 requirements.txt
  frontend/
	 README.md
  data/
  models/
  docs/
```

## Setup Instructions

### Backend
1. Open terminal in `backend` folder.
2. Create virtual environment:
	```powershell
	python -m venv venv
	.\venv\Scripts\activate
	```
3. Install dependencies:
	```powershell
	pip install -r requirements.txt
	```
4. Run Flask server:
	```powershell
	python app.py
	```

### Frontend (React Example)
1. Open terminal in `frontend` folder.
2. Run:
	```powershell
	npx create-react-app .
	npm install axios
	npm start
	```

## Data & Models
- Place public datasets in `data/`.
- Save ML models/scripts in `models/`.

## Documentation
- Add presentation and snapshots in `docs/`.

## API Example
POST `/api/query` with `{ "query": "When should I irrigate?" }`

## License
MIT
