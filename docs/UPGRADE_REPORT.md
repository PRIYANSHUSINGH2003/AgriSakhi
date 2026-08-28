# AgriSakhi Upgrade Report

## Architecture

The upgraded project is deliberately split into typed API schemas, storage, an agent/router, domain tools, optional model adapters and a PWA frontend. The app remains functional with no LLM credentials and no live APIs.

## Problems fixed

### Backend

- Removed wildcard CORS + credentials combination.
- Removed request parsing from raw `Request` objects for the main query route; Pydantic validates input.
- Added request IDs and structured response contracts.
- Added centralized context extraction and intent routing.
- Added local SQLite history.
- Replaced the LLM stub with an optional OpenAI-compatible adapter that is strictly grounded in tool output.
- Reworked irrigation into a transparent estimate using crop coefficients + a Hargreaves ET0 fallback, with explicit limitations.
- Reworked market lookup to expose stale/unavailable state instead of presenting a demo number as current.
- Reworked scheme lookup into source-aware navigation rather than a promise of entitlement.
- Reworked disease handling into conservative symptom/image triage; it deliberately avoids claiming a definitive diagnosis.
- Added upload type/size checks.
- Added automated tests.

### Frontend

- Removed hard-coded API URLs from feature code; requests now use relative `/api` paths.
- Added offline PWA service worker + manifest.
- Added device-local history.
- Added offline client-side advisory fallback when the backend cannot be reached.
- Added responsive sidebar/mobile navigation.
- Added farmer-first quick prompts and clearer information hierarchy.
- Added confidence, risk and source/freshness UI.
- Added browser voice input/output.
- Added image upload + plant-health triage action.
- Removed unsupported impact metrics and fabricated testimonials from the primary interface.

## New product features

1. Evidence-aware answer cards
2. Market freshness states
3. Plant photo triage
4. Offline local fallback
5. Local conversation memory
6. Safety/escalation messaging
7. Optional grounded LLM mode
8. Multilingual voice locale selection
9. Farm context fields for crop/region/soil/weather
10. PWA install/offline shell

## Known limitations

- A true plant-disease classifier still requires a validated model and representative Indian field dataset; this package does not fake one.
- Live weather remains a source integration point. The demo refuses to fabricate a forecast.
- Live mandi prices require an authenticated/configured data source. The sample file is explicitly historical/reference data.
- Offline mode can answer common advisory patterns but cannot know new local weather, price or scheme updates.
- Browser speech recognition support varies by browser/device.
- The React build was not executed in the sandbox because npm packages were not available locally and outbound registry access is disabled; run `npm install && npm run build` on a connected development machine.
