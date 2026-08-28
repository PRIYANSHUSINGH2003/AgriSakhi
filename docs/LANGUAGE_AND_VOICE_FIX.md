# AgriSakhi Multilingual + Voice Revision

## Root causes fixed

1. Language options were coupled to `/api/info`, so a transient API failure could leave the selector incomplete or blank.
2. The frontend stored language only inside the query context, so UI copy, speech recognition and text-to-speech could drift apart.
3. Backend schemas accepted arbitrary language strings without canonicalization.
4. Rule-based/offline responses were always English, even when the user selected Hindi or Punjabi.
5. Speech recognition used the raw language value and did not protect the user from common transcription mistakes.
6. History did not remember the response locale.
7. `/api/info` exposed fewer languages than the frontend registry.

## Revised behavior

- Local-first 11-language registry.
- `en-IN` is the canonical default.
- `hi`, `hi_IN`, browser-style variants, etc. normalize to the canonical locale.
- Language selection is persisted in localStorage.
- HTML document locale follows the selected language.
- SpeechRecognition and speechSynthesis use the corresponding speech locale.
- Voice transcript is shown for review before submission.
- `maxAlternatives=3` is enabled and the highest-confidence transcript is selected when available.
- Offline fallback preserves the requested locale and has deterministic Hindi output.
- Backend `QueryRequest.language` is normalized by Pydantic.
- `/api/info` returns the full same 11-language registry.
- Query responses expose `response_language`.
- Diagnosis responses expose `response_language`.
- Selecting a language during an active recognition session aborts the old recognition session to prevent locale drift.
- Duplicate history questions are collapsed to keep device memory useful.

## Run

From project root:

```bat
backend\.venv\Scripts\activate
python -m uvicorn backend.app.main:app --reload --port 8000
```

Then:

```bat
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal.

## Validation performed

- Python compile check passed.
- Backend pytest: 6 passed.
- Language normalization verified for `hi`, `hi_IN`, `HI-in`, `pa`, and unknown fallback.
- Frontend production build was not executed in this sandbox because `node_modules` are not installed locally and external npm registry access is unavailable.
