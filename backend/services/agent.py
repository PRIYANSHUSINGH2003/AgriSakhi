from datetime import datetime, timezone
from uuid import uuid4
from backend.app.schemas import QueryRequest, QueryResponse, AdvisoryCard, Citation, FarmContext
from backend.tools.context import extract, infer_intent
from backend.tools.irrigation import build_advice
from backend.tools.market import lookup as market_lookup
from backend.tools.schemes import lookup as scheme_lookup
from backend.tools.disease import symptom_triage
from backend.services.llm import generate_grounded_answer
from backend.app.config import Settings

ICAR = Citation(label="ICAR advisory guidance", source="Indian Council of Agricultural Research", url="https://icar.gov.in/", freshness="reference")
IMD = Citation(label="IMD agromet advisory", source="India Meteorological Department", url="https://mausam.imd.gov.in/responsive/agromet_adv_ser_block_past_lo.php", freshness="reference")
OGD = Citation(label="AGMARKNET/OGD market data", source="Open Government Data Platform India", url="https://www.data.gov.in/catalog/current-daily-price-various-commodities-various-markets-mandi", freshness="live when configured")

async def run_agent(settings: Settings, request: QueryRequest) -> QueryResponse:
    request_id = uuid4().hex[:12]
    ctx = extract(request.query, FarmContext.model_validate(request.model_dump(exclude={"query"})))
    intent = infer_intent(request.query)
    cards: list[AdvisoryCard] = []
    citations=[ICAR]
    risk=[]

    if intent in {"irrigation", "general"}:
        data = build_advice(ctx.crop, ctx.soil, ctx.weather, ctx.growth_stage)
        cards.append(AdvisoryCard(key="irrigation", title=data["title"], summary=data["summary"], steps=data["steps"], confidence=data["confidence"], citation=ICAR))
        if ctx.weather: citations.append(IMD)
    if intent == "market" or "price" in request.query.lower():
        data=market_lookup(ctx.crop, ctx.region)
        citation=OGD.model_copy(update={"freshness": data.get("freshness", "unavailable")})
        cards.append(AdvisoryCard(key="market", title=data["title"], summary=data["summary"], steps=data["steps"], confidence=data["confidence"], citation=citation))
        citations.append(citation)
    if intent == "scheme" or any(k in request.query.lower() for k in ["scheme", "subsidy", "loan", "insurance", "pm kisan"]):
        data=scheme_lookup(ctx.region)
        scheme_cite=Citation(label="Official scheme verification", source="Government portals; verify current rule before applying", freshness="reference")
        cards.append(AdvisoryCard(key="scheme", title=data["title"], summary=data["summary"], steps=data["steps"], confidence=data["confidence"], citation=scheme_cite))
        citations.append(scheme_cite)
    if intent == "disease":
        data=symptom_triage(request.query)
        disease_cite=Citation(label="ICAR plant-health reference", source="ICAR", url="https://icar.gov.in/", freshness="reference", note="Symptom triage only")
        cards.append(AdvisoryCard(key="disease", title="Plant-health triage", summary=" ".join(data["visual_findings"]), steps=data["next_steps"], severity="warning", confidence=data["confidence"], citation=disease_cite))
        citations.append(disease_cite)
        risk.extend(data["risk_flags"])
    if intent == "weather":
        weather_card=AdvisoryCard(key="weather", title="Weather-to-action guidance", summary="Use the local IMD/agromet bulletin for the current forecast; this demo does not fabricate a live forecast.", steps=["Check rain probability before irrigation/fertilizer application.", "Protect harvest-ready produce when heavy rain is forecast.", "Use district/state agromet advisories for location-specific action."], confidence=0.72, citation=IMD)
        cards.append(weather_card)
        citations.append(IMD)
    if intent == "nutrient":
        cards.append(AdvisoryCard(key="nutrient", title="Nutrient check", summary="Do not infer a fertilizer dose from leaf color alone. Nutrient deficiencies can look similar to water stress and disease.", steps=["Check soil-test results if available.", "Review recent fertilizer history and irrigation.", "Confirm crop/stage-specific dose from an official/local agronomy source."], confidence=0.78, citation=ICAR))

    context_text="\n".join([f"{c.title}: {c.summary}; {' '.join(c.steps)}" for c in cards])
    llm = await generate_grounded_answer(settings, request.query, context_text, ctx.language)
    if llm:
        answer=llm
        mode="hybrid"
    else:
        primary=cards[0] if cards else None
        answer=(primary.summary + "\n\n" + "\n".join(f"• {s}" for s in primary.steps)) if primary else "I need a bit more detail (crop, region and the issue you are seeing) to give a safe recommendation."
        mode="offline-rules"

    unique=[]
    seen=set()
    for c in citations:
        key=(c.label,c.source)
        if key not in seen: unique.append(c); seen.add(key)
    conf=max((c.confidence for c in cards), default=0.35)
    risk.append("For high-stakes crop-loss, pesticide or disease decisions, confirm with a local KVK/agri officer.")
    return QueryResponse(request_id=request_id, answer=answer, extracted=ctx, intent=intent, cards=cards, citations=unique, confidence=round(conf,2), mode=mode, generated_at=datetime.now(timezone.utc), risk_flags=risk, escalation="Consult a local KVK/agriculture officer when the image/symptoms are uncertain or the financial impact is high.")
