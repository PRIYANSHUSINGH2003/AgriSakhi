# AgriSakhi Multilingual + Voice Fix

## Root causes found
1. Language was treated primarily as a UI selector; rule-based backend outputs were only fully localized for English/Hindi/Punjabi/Marathi, while other supported locales fell back to English.
2. Voice transcription used raw browser output, causing common agronomy terms such as `wheat` to be transcribed as `weight`.
3. The voice recognition instance was reused across language changes, which could retain a stale locale in some browsers.
4. Text-to-speech requested a locale but did not choose a matching installed voice when one was available.
5. Backend imports mixed package-root and working-directory assumptions, making `uvicorn app.main:app` fail from `backend/` with `No module named 'backend'`.
6. The general intent path implicitly produced irrigation advice even when the question was not irrigation-specific.

## Changes
- Canonical 11-locale registry shared by UI, API, speech recognition and speech synthesis.
- Local-first language persistence; `/api/info` can never blank the language selector.
- Context-aware agronomy transcript normalization with conservative replacements only.
- Voice alternatives and confidence review UI before submission.
- Matching browser TTS voice selection with locale/base-language fallback.
- Full deterministic localization packs for all 11 supported locales in offline/rule mode.
- Market, scheme and plant-health services now receive the requested locale.
- Package-relative backend imports so root-package test/startup imports remain consistent.
- General questions no longer silently become irrigation advice.

## Validation
- Backend import check: passed.
- Backend tests: 6 passed.
- 11-language `/api/query` contract check: 11/11 returned the requested locale and localized irrigation card title.
- Frontend production build was not completed in this sandbox because the npm dependency install exceeded the execution window; run `npm install` then `npm run build` locally.
