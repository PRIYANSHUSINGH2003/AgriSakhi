/** Canonical multilingual contract used by UI, API, STT and TTS. */
export const LANGUAGE_STORAGE_KEY = 'agrisakhi.language';
export const DEFAULT_LANGUAGE = 'en-IN';

export const LANGUAGES = [
  { code:'en-IN', base:'en', label:'English', nativeLabel:'English', speech:'en-IN' },
  { code:'hi-IN', base:'hi', label:'Hindi', nativeLabel:'हिन्दी', speech:'hi-IN' },
  { code:'pa-IN', base:'pa', label:'Punjabi', nativeLabel:'ਪੰਜਾਬੀ', speech:'pa-IN' },
  { code:'mr-IN', base:'mr', label:'Marathi', nativeLabel:'मराठी', speech:'mr-IN' },
  { code:'bn-IN', base:'bn', label:'Bengali', nativeLabel:'বাংলা', speech:'bn-IN' },
  { code:'ta-IN', base:'ta', label:'Tamil', nativeLabel:'தமிழ்', speech:'ta-IN' },
  { code:'te-IN', base:'te', label:'Telugu', nativeLabel:'తెలుగు', speech:'te-IN' },
  { code:'kn-IN', base:'kn', label:'Kannada', nativeLabel:'ಕನ್ನಡ', speech:'kn-IN' },
  { code:'gu-IN', base:'gu', label:'Gujarati', nativeLabel:'ગુજરાતી', speech:'gu-IN' },
  { code:'ml-IN', base:'ml', label:'Malayalam', nativeLabel:'മലയാളം', speech:'ml-IN' },
  { code:'or-IN', base:'or', label:'Odia', nativeLabel:'ଓଡ଼ିଆ', speech:'or-IN' },
];

export const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map((item) => [item.code, item]));

export function normalizeLanguage(value) {
  if (!value) return DEFAULT_LANGUAGE;
  const raw = String(value).trim().replace(/_/g, '-').toLowerCase();
  const exact = LANGUAGES.find((item) => item.code.toLowerCase() === raw);
  if (exact) return exact.code;
  const base = raw.split('-')[0];
  return LANGUAGES.find((item) => item.base === base)?.code ?? DEFAULT_LANGUAGE;
}

export function languageByCode(value) {
  return LANGUAGE_MAP[normalizeLanguage(value)] || LANGUAGE_MAP[DEFAULT_LANGUAGE];
}

export function speechLocale(value) {
  return languageByCode(value).speech;
}

export function readStoredLanguage() {
  try { return normalizeLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)); }
  catch { return DEFAULT_LANGUAGE; }
}

export function persistLanguage(value) {
  const normalized = normalizeLanguage(value);
  try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized); } catch { /* private mode */ }
  return normalized;
}

export function getLanguageDirection() { return 'ltr'; }
