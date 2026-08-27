import React, { useId } from 'react';

/**
 * Local-first language registry.
 * Keep this independent of /api/info so the language control can render
 * even when the backend is slow, offline, or temporarily unavailable.
 */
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

export const DEFAULT_LANGUAGE = 'en-IN';

export function normalizeLanguage(value) {
  if (!value) return DEFAULT_LANGUAGE;
  const raw = String(value).trim();
  const exact = LANGUAGES.find((item) => item.code === raw);
  if (exact) return exact.code;

  // Accept common variants such as "hi", "en_US", or browser locales.
  const base = raw.replace('_', '-').toLowerCase().split('-')[0];
  const byBase = LANGUAGES.find((item) => item.code.toLowerCase().startsWith(`${base}-`));
  return byBase?.code ?? DEFAULT_LANGUAGE;
}

const LanguageSelector = ({ value, onChange, disabled = false }) => {
  const generatedId = useId();
  const id = `language-${generatedId.replace(/:/g, '')}`;
  const selected = normalizeLanguage(value);

  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-green-800">
        Language / भाषा
      </label>

      <div className="relative w-full">
        <select
          id={id}
          name="language"
          value={selected}
          disabled={disabled}
          onChange={(event) => onChange(normalizeLanguage(event.target.value))}
          className="w-full appearance-auto rounded-xl border border-green-300 bg-white px-4 py-3 pr-10 text-base font-medium text-slate-800 shadow-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-200 disabled:cursor-not-allowed disabled:bg-slate-100"
          aria-label="Select application and response language"
        >
          {LANGUAGES.map((language) => (
            <option key={language.code} value={language.code}>
              {language.label} — {language.nativeLabel}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {LANGUAGES.find((item) => item.code === selected)?.label ?? 'English'} response + voice input
      </p>
    </div>
  );
};

export default LanguageSelector;
