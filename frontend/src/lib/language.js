export const LANGUAGE_STORAGE_KEY = 'agrisakhi.language';
export const DEFAULT_LANGUAGE = 'en-IN';

export const LANGUAGES = [
  { code: 'en-IN', label: 'English', nativeLabel: 'English', speech: 'en-IN' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी', speech: 'hi-IN' },
  { code: 'bn-IN', label: 'Bengali', nativeLabel: 'বাংলা', speech: 'bn-IN' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు', speech: 'te-IN' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ்', speech: 'ta-IN' },
  { code: 'mr-IN', label: 'Marathi', nativeLabel: 'मराठी', speech: 'mr-IN' },
  { code: 'gu-IN', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speech: 'gu-IN' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speech: 'kn-IN' },
  { code: 'ml-IN', label: 'Malayalam', nativeLabel: 'മലയാളം', speech: 'ml-IN' },
  { code: 'pa-IN', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speech: 'pa-IN' },
  { code: 'or-IN', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', speech: 'or-IN' },
];

export function normalizeLanguage(value) {
  if (!value) return DEFAULT_LANGUAGE;
  const raw = String(value).trim();
  const exact = LANGUAGES.find((item) => item.code === raw);
  if (exact) return exact.code;
  const base = raw.replace('_', '-').toLowerCase().split('-')[0];
  return LANGUAGES.find((item) => item.code.toLowerCase().startsWith(`${base}-`))?.code ?? DEFAULT_LANGUAGE;
}

export function readStoredLanguage() {
  try {
    return normalizeLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function persistLanguage(value) {
  const normalized = normalizeLanguage(value);
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
  } catch {
    // Storage may be blocked; UI still works.
  }
  return normalized;
}
