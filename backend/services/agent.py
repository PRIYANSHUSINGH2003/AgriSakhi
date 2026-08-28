from datetime import datetime, timezone
from uuid import uuid4
from ..app.schemas import QueryRequest, QueryResponse, AdvisoryCard, Citation, FarmContext
from ..tools.context import extract, infer_intent
from ..tools.irrigation import build_advice
from ..tools.market import lookup as market_lookup
from ..tools.schemes import lookup as scheme_lookup
from ..tools.disease import symptom_triage
from .llm import generate_grounded_answer
from .localization import pack
from ..app.languages import normalize_language
from ..app.config import Settings

ICAR = Citation(label='ICAR advisory guidance', source='Indian Council of Agricultural Research', url='https://icar.gov.in/', freshness='reference')
IMD = Citation(label='IMD agromet advisory', source='India Meteorological Department', url='https://mausam.imd.gov.in/responsive/agromet_adv_ser_block_past_lo.php', freshness='reference')
OGD = Citation(label='AGMARKNET/OGD market data', source='Open Government Data Platform India', url='https://www.data.gov.in/catalog/current-daily-price-various-commodities-various-markets-mandi', freshness='live when configured')

async def run_agent(settings: Settings, request: QueryRequest) -> QueryResponse:
    request_id = uuid4().hex[:12]
    language = normalize_language(request.language)
    ctx = extract(request.query, FarmContext.model_validate(request.model_dump(exclude={'query'}, exclude_none=True)))
    ctx = ctx.model_copy(update={'language': language})
    intent = infer_intent(request.query)
    cards: list[AdvisoryCard] = []
    citations=[ICAR]
    risk=[]
    words=request.query.lower()
    p=pack(language)

    if intent == 'irrigation':
        data = build_advice(ctx.crop, ctx.soil, ctx.weather, ctx.growth_stage)
        title = p['irrigation_title']
        summary = p['irrigation_summary'].format(net=data['net'] if 'net' in data else float(data['summary'].split('about ')[1].split(' mm/day')[0]), interval=data['interval'] if 'interval' in data else 4)
        steps = [s.format(interval=data.get('interval',4)) for s in p['irrigation_steps']]
        cards.append(AdvisoryCard(key='irrigation', title=title, summary=summary, steps=steps, confidence=data['confidence'], citation=ICAR))
        if ctx.weather: citations.append(IMD)

    if intent == 'market' or any(k in words for k in ['price','mandi','market','sell','rate','भाव','मंडी']):
        data=market_lookup(ctx.crop, ctx.region, language)
        citation=OGD.model_copy(update={'freshness': data.get('freshness','unavailable')})
        title=p['market_title']
        steps=p['market_steps']
        cards.append(AdvisoryCard(key='market', title=title, summary=data['summary'], steps=steps, confidence=data['confidence'], citation=citation))
        citations.append(citation)

    if intent == 'scheme' or any(k in words for k in ['scheme','subsidy','loan','insurance','pm kisan','योजना','सब्सिडी']):
        data=scheme_lookup(ctx.region, language)
        scheme_cite=Citation(label='Official scheme verification', source='Government portals; verify current rule before applying', freshness='reference')
        cards.append(AdvisoryCard(key='scheme', title=p['scheme_title'], summary=data['summary'], steps=data['steps'], confidence=data['confidence'], citation=scheme_cite))
        citations.append(scheme_cite)

    if intent == 'disease':
        data=symptom_triage(request.query, language)
        disease_cite=Citation(label='ICAR plant-health reference', source='ICAR', url='https://icar.gov.in/', freshness='reference', note='Symptom triage only')
        cards.append(AdvisoryCard(key='disease', title=p['disease_title'], summary=' '.join(data['visual_findings']), steps=data['next_steps'], severity='warning', confidence=data['confidence'], citation=disease_cite))
        citations.append(disease_cite)
        risk.extend(data['risk_flags'])

    if intent == 'weather':
        cards.append(AdvisoryCard(key='weather', title=p['weather_title'], summary='Use the local IMD/agromet bulletin for the current forecast; this app does not fabricate a live forecast.', steps=['Check rain probability before irrigation/fertilizer application.','Protect harvest-ready produce when heavy rain is forecast.','Use district/state agromet advisories for location-specific action.'], confidence=0.72, citation=IMD))
        citations.append(IMD)

    if intent == 'nutrient':
        cards.append(AdvisoryCard(key='nutrient', title=p['nutrient_title'], summary=p['nutrient_summary'], steps=p['nutrient_steps'], confidence=0.78, citation=ICAR))

    if not cards:
        cards.append(AdvisoryCard(key='general', title='AgriSakhi', summary=p['fallback'], steps=['Add crop, region and the symptom or decision you are facing.','Avoid high-stakes spraying or spending decisions until the evidence is verified.'], confidence=0.35, citation=ICAR))

    context_text='\n'.join([f'{c.title}: {c.summary}; {" ".join(c.steps)}' for c in cards])
    llm = await generate_grounded_answer(settings, request.query, context_text, language)
    if llm:
        answer=llm
        mode='hybrid'
    else:
        primary=cards[0] if cards else None
        if primary:
            answer=primary.summary + '\n\n' + '\n'.join(f'• {s}' for s in primary.steps)
        else:
            answer=p['fallback']
        mode='offline-rules'

    unique=[]
    seen=set()
    for c in citations:
        key=(c.label,c.source)
        if key not in seen:
            unique.append(c); seen.add(key)
    conf=max((c.confidence for c in cards), default=0.35)
    risk.append('For high-stakes crop-loss, pesticide or disease decisions, confirm with a local KVK/agri officer.')
    return QueryResponse(request_id=request_id, answer=answer, extracted=ctx, intent=intent, cards=cards, citations=unique, confidence=round(conf,2), mode=mode, generated_at=datetime.now(timezone.utc), risk_flags=risk, escalation='Consult a local KVK/agriculture officer when the image/symptoms are uncertain or the financial impact is high.', response_language=language)
