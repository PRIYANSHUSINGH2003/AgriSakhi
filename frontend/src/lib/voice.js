import { languageByCode, speechLocale } from './language';

// Browser speech engines often produce small ASR substitutions for crop names.
// Only auto-correct when the replacement is an agriculture vocabulary token; never
// perform broad fuzzy rewriting of the farmer's sentence.
const AGRI_REPLACEMENTS = [
  [/\bweight\b/gi, 'wheat'],
  [/\bweit\b/gi, 'wheat'],
  [/\brise\b/gi, 'rice'],
  [/\bmice\b/gi, 'maize'],
  [/\bparty\b/gi, 'paddy'],
  [/\bpotatoe\b/gi, 'potato'],
  [/\btomatoe\b/gi, 'tomato'],
  [/\bsarso\b/gi, 'mustard'],
  [/\bchana\b/gi, 'chickpea'],
  [/\bgehu\b/gi, 'wheat'],
  [/\bdhan\b/gi, 'rice'],
  [/\bmakka\b/gi, 'maize'],
];

export function normalizeTranscript(text, context = {}) {
  let value = String(text || '').trim().replace(/\s+/g, ' ');
  if (!value) return '';

  // Context-aware correction prevents the classic “wheat” → “weight” failure.
  if (String(context.crop || '').toLowerCase() === 'wheat') {
    value = value.replace(/\bweight\b/gi, 'wheat');
  }
  if (String(context.crop || '').toLowerCase() === 'rice') {
    value = value.replace(/\brise\b/gi, 'rice');
  }
  for (const [pattern, replacement] of AGRI_REPLACEMENTS) value = value.replace(pattern, replacement);
  return value;
}

export function createRecognition(SR, locale) {
  const recognition = new SR();
  recognition.lang = speechLocale(locale);
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 5;
  return recognition;
}

export function bestTranscript(event, context) {
  const results = Array.from(event?.results?.[0] || [])
    .filter((item) => item?.transcript)
    .map((item) => ({ text: item.transcript.trim(), confidence: Number(item.confidence) || 0 }));
  if (!results.length) return { text: '', confidence: 0, alternatives: [] };

  // Prefer the highest-confidence alternative, but normalize only safe agronomy terms.
  results.sort((a, b) => b.confidence - a.confidence);
  return {
    text: normalizeTranscript(results[0].text, context),
    confidence: results[0].confidence,
    alternatives: results.slice(0, 5).map((x) => normalizeTranscript(x.text, context)),
  };
}

export function getSpeechSupport(locale) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = 'speechSynthesis' in window;
  return {
    recognition: Boolean(SR),
    synthesis: synth,
    locale: speechLocale(locale),
    language: languageByCode(locale),
  };
}

export function pickVoice(locale, voices = []) {
  const wanted = speechLocale(locale).toLowerCase();
  const base = languageByCode(locale).base.toLowerCase();
  return voices.find((v) => String(v.lang).toLowerCase() === wanted)
    || voices.find((v) => String(v.lang).toLowerCase().startsWith(`${base}-`))
    || voices.find((v) => String(v.lang).toLowerCase() === base)
    || null;
}
