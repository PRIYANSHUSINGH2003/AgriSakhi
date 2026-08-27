from backend.tools.context import extract, infer_intent
from backend.app.schemas import FarmContext

def test_extract_aliases():
    ctx=extract("mere paddy crop ke liye Punjab me paani kab dena hai", FarmContext(language="hi-IN"))
    assert ctx.crop == "rice"
    assert ctx.region == "Punjab"

def test_market_intent():
    assert infer_intent("wheat mandi price today") == "market"

def test_scheme_intent():
    assert infer_intent("PM Kisan scheme") == "scheme"
