# Product + code audit notes

## Repository findings

The original repository described an offline-first multilingual agentic advisor, but its backend implementation still used a single orchestrator that called demo CSV tools and a stub LLM, stub ASR and tone-only TTS. The original disease tool was placeholder text matching and the frontend hard-coded `http://127.0.0.1:8000`. The original landing page also displayed unsupported impact/testimonial claims. See the public repository and source files used during the audit.

## Real-world design constraints used

1. **Location-specific and actionable guidance**: IMD's agromet advisory material emphasizes translating location-specific weather information into timely field actions, risk signals, simple language and farmer-first usability.
2. **Crop + weather + pest + management context**: ICAR's Kharif advisories emphasize region-specific, research-backed crop management, weather, pests, harvesting and storage advice, with regional-language delivery.
3. **Mandi price provenance**: the Open Government Data agriculture-market catalog states that its daily min/max/modal wholesale price data is generated through the AGMARKNET portal.
4. **Offline web architecture**: standard PWA service-worker + Cache Storage mechanisms are used so the application shell can remain available after first load; recent history is additionally stored on the device.

## Key upgrades

- Removed unsupported user-count and fabricated testimonials from the primary product surface.
- Replaced `allow_origins=["*"]` + credentials with configurable origins and no credential sharing by default.
- Replaced hardcoded frontend API URL with Vite proxy/relative API calls.
- Added explicit live/cached/unavailable freshness states for market advice.
- Added a conservative visual triage flow rather than pretending simple text rules are a disease model.
- Added request IDs, confidence, citations, risk flags and escalation metadata.
- Added local SQLite history and a deterministic offline rules engine.
- Added optional external LLM adapter with strict grounding instructions instead of making LLM mandatory.
- Added typed API schemas and automated tests.
- Added responsive mobile navigation and mobile-first layouts.
- Added service worker + manifest for PWA behavior.
