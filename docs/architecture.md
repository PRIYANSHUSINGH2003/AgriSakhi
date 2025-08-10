# AgriSakhi Architecture

## Overview
AgriSakhi is an agentic AI-powered advisor for Indian agriculture, designed for the Capital One Launchpad Hackathon. It combines:
- Multi-modal input (text, voice)
- Agentic pipeline (query extraction, tool invocation, LLM reasoning)
- Retrieval-augmented grounding (public datasets)
- Explainable, cited, and risk-aware advice

## System Components
- **Frontend**: React + Tailwind, modern UI, voice/text input, advice display
- **Backend**: FastAPI, modular tools, model stubs, agentic orchestration
- **Models**: LLM, ASR, TTS, disease classifier (stubs, ready for extension)
- **Tools**: Irrigation, market, finance, disease (demo logic)
- **Data**: Public datasets for market, weather, soil, schemes

## Data Flow
1. User submits query (text/voice, selects crop/region or auto)
2. Backend extracts entities, calls domain tools and LLM
3. Tools use public datasets for grounding
4. LLM composes advice, adds citations and risk flags
5. Frontend displays advice, context, sources, and warnings

## Extensibility
- Plug in real ML models and datasets
- Add more tools (pest, harvest, policy)
- Support more languages and modalities
