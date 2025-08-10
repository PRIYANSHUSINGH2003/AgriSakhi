# AgriSakhi API Reference

## Endpoints

### POST `/api/query`
- **Description:** Get agentic advice for an agriculture query.
- **Request:**
  ```json
  { "query": "When should I irrigate wheat in Delhi during monsoon?", "crop": "wheat", "region": "Delhi" }
  ```
  (crop/region optional, "Auto" by default)
- **Response:**
  ```json
  {
    "answer": "AgriSakhi's advice for ...",
    "extracted": { "crop": "wheat", "region": "Delhi", "soil": "loamy", "weather": "monsoon" },
    "citations": { ... },
    "risk_flag": "..."
  }
  ```

### GET `/api/health`
- **Description:** Health check.
- **Response:** `{ "status": "ok" }`

### GET `/api/info`
- **Description:** Get available crops, regions, soils, weathers.
- **Response:** `{ "crops": [...], "regions": [...], ... }`

### POST `/api/asr`
- **Description:** Transcribe audio (demo).
- **Request:** Binary audio bytes
- **Response:** `{ "transcript": "..." }`

### POST `/api/tts`
- **Description:** Synthesize speech (demo).
- **Request:** `{ "text": "..." }`
- **Response:** `{ "audio": "..." }`
