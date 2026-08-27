import httpx
from backend.app.config import Settings

async def generate_grounded_answer(settings: Settings, query: str, context_text: str, language: str) -> str | None:
    if not settings.llm_enabled:
        return None
    url = settings.llm_base_url.rstrip("/") + "/chat/completions"
    system = (
        "You are AgriSakhi, a cautious farm decision-support assistant. "
        "Use only the supplied context. Never invent live weather, prices, schemes, pesticide doses or disease certainty. "
        "If evidence is missing, say so and give a verification step. Use plain farmer-friendly language. "
        f"Answer in language/locale {language}."
    )
    payload = {"model": settings.llm_model, "messages": [{"role": "system", "content": system}, {"role": "user", "content": f"Question: {query}\n\nVerified context:\n{context_text}"}], "temperature": 0.1}
    headers = {"Authorization": f"Bearer {settings.llm_api_key}", "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status()
            return response.json()["choices"][0]["message"]["content"].strip()
    except Exception:
        return None
