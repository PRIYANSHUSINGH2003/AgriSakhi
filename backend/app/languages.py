from __future__ import annotations

LANGUAGES = {
    'en-IN': {'base':'en','label':'English','native_label':'English'},
    'hi-IN': {'base':'hi','label':'Hindi','native_label':'हिन्दी'},
    'pa-IN': {'base':'pa','label':'Punjabi','native_label':'ਪੰਜਾਬੀ'},
    'mr-IN': {'base':'mr','label':'Marathi','native_label':'मराठी'},
    'bn-IN': {'base':'bn','label':'Bengali','native_label':'বাংলা'},
    'ta-IN': {'base':'ta','label':'Tamil','native_label':'தமிழ்'},
    'te-IN': {'base':'te','label':'Telugu','native_label':'తెలుగు'},
    'kn-IN': {'base':'kn','label':'Kannada','native_label':'ಕನ್ನಡ'},
    'gu-IN': {'base':'gu','label':'Gujarati','native_label':'ગુજરાતી'},
    'ml-IN': {'base':'ml','label':'Malayalam','native_label':'മലയാളം'},
    'or-IN': {'base':'or','label':'Odia','native_label':'ଓଡ଼ିଆ'},
}
DEFAULT_LANGUAGE = 'en-IN'


def normalize_language(value: str | None) -> str:
    if not value:
        return DEFAULT_LANGUAGE
    raw = str(value).strip().replace('_', '-').lower()
    for code in LANGUAGES:
        if raw == code.lower():
            return code
    base = raw.split('-')[0]
    for code, item in LANGUAGES.items():
        if item['base'] == base:
            return code
    return DEFAULT_LANGUAGE


def available_languages() -> list[dict[str, str]]:
    return [{'code': code, **item} for code, item in LANGUAGES.items()]
