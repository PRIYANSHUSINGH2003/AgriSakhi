# AgriSakhi — Models

This directory is the home for machine learning model artifacts, configs, and training assets for AgriSakhi. It accompanies the serving layer implemented in `backend/models/` and is intended for organizing research, fine-tuning, and deployment-ready weights.

While the hackathon demo ships with lightweight stubs, this folder describes how to evolve them into production-grade components.

---

## Goals
- Central place to manage ML models and assets that power the agentic assistant:
  - LLM (reasoning + response generation)
  - ASR (speech-to-text)
  - TTS (text-to-speech)
  - Disease (plant health detection; future vision model)
- Provide clear interfaces and deployment guidance so models can be swapped without app changes.

---

## Recommended Structure
```
models/
  llm/
    README.md
    configs/
      default.yaml
    checkpoints/
      # Place fine-tuned LLM adapters / LoRA weights / prompts
    prompts/
      system.txt
      examples.jsonl
  asr/
    README.md
    configs/
      whisper-small.yaml
    checkpoints/
      # Speech model weights (e.g., Whisper variants)
  tts/
    README.md
    configs/
      en-IN.yaml
      hi-IN.yaml
    voices/
      # Voice clones / speaker embeddings (if any)
  disease/
    README.md
    configs/
      resnet.yaml
    checkpoints/
      # Vision model weights for disease detection (future)
  common/
    tokenizers/
    normalizers/
  notebooks/
    # Training / evaluation notebooks
  assets/
    # Label maps, phoneme dicts, example audio/images
```

---

## Serving Interfaces (mirrored by `backend/models`)
Implement the following minimal Python interfaces. These contracts are used by the API layer and allow hot-swapping implementations.

### LLM
```python
# backend/models/llm.py

def answer_query(query: str) -> str:
    """Return a grounded, concise answer string for the user query."""
    ...
```
- Optionally accept additional structured context (crop, region, soil, weather) if you add it to the signature. Keep the return type as `str` for drop-in compatibility.

### ASR
```python
# backend/models/asr.py

def transcribe_audio(audio_bytes: bytes) -> str:
    """Transcribe audio (wav/ogg/webm) into text."""
    ...
```
- Expect raw bytes; detect format or standardize uploads to WAV/PCM 16k mono in the API.

### TTS
```python
# backend/models/tts.py

def synthesize_speech(text: str) -> bytes:
    """Return playable WAV bytes (16-bit PCM, 16 kHz, mono recommended)."""
    ...
```
- The API base64-encodes these bytes; the frontend falls back to this if browser speech synthesis is unavailable.

### Disease (future)
```python
# backend/models/disease.py

def diagnose(image_bytes: bytes) -> dict:
    """Return detection results (e.g., {"label": str, "conf": float})."""
    ...
```

---

## Configuration & Environment
Use environment variables or YAML configs to select models at runtime:
- `LLM_MODEL_PATH` — HF hub ID or local path
- `ASR_MODEL_NAME` — e.g., `whisper-small`, `faster-whisper-medium`
- `TTS_VOICE` — voice/language code (e.g., `en-IN`, `hi-IN`)
- `DISEASE_MODEL_PATH` — local path to vision checkpoint

Load and pass these into `backend/models/*` implementations. Keep heavy initialization out of the request path (lazy load or startup hooks).

---

## Training Notes
- LLM: start with instruction-tuned open models; add domain prompts and few-shot examples. Consider LoRA/QLoRA for efficiency.
- ASR: Whisper family or other on-device models; evaluate on target languages (hi-IN, bn-IN, ta-IN, etc.).
- TTS: Choose TTS with Indian language coverage; prepare speaker embeddings if cloning is needed.
- Disease: Curate labeled images (crop/disease/stage/region); begin with transfer learning on ResNet/EfficientNet; consider mobile-friendly exports.

Track experiments in `notebooks/` and config files; store best checkpoints in `checkpoints/`.

---

## Performance & Optimization
- Quantization (bitsandbytes/gguf/onnx) for LLM
- Batched/streaming ASR on the server if required
- On-device speech synthesis where possible for low latency
- Caching common results (market prices/schemes) in the API layer

---

## Safety & Compliance
- Apply content filters for harmful/unsafe outputs; add PII redaction if accepting personal data.
- Keep license compliance for models and datasets (cite sources; respect usage terms).

---

## Testing
Unit tests should cover deterministic behavior of wrappers:
- LLM: prompt formatting, citation tags preserved
- ASR: short audio snippets → expected text
- TTS: bytes decode to valid WAV headers; duration > 0
- Disease: sample images → expected label distribution

Integrate with `backend/tests/` or create a dedicated `models/tests/` suite.

---

## Deployment
- Package serving wrappers in `backend/models/` and point them to weights under `models/` via env vars.
- Keep large files out of Git; store in artifact storage (e.g., Git LFS, cloud bucket).
- Add a download script for cold-start environments.

---

## Roadmap
- Replace backend stubs with real implementations
- Add multi-language voices and on-device TTS fallback
- Introduce streaming ASR and barge-in handling
- Add disease vision pipeline and image upload endpoint
- Continuous evaluation with field data and feedback loops

---

## Notes
- For the hackathon demo, the API contracts are stable; you can iterate on models independently as long as you respect interfaces.
- Coordinate changes with the frontend (e.g., language codes) to keep speech synthesis consistent.
