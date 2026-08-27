import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Loader from './Loader';
import LanguageSelector from './LanguageSelector';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import FormField from './FormField';
import CardSection from './CardSection';
import { toast } from 'react-hot-toast';
import {
  DEFAULT_LANGUAGE,
  normalizeLanguage,
  persistLanguage,
  readStoredLanguage,
} from '../lib/language';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const QueryForm = ({ onResult, crops = [], regions = [] }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [crop, setCrop] = useState('Auto');
  const [region, setRegion] = useState('Auto');
  const [soil, setSoil] = useState('Auto');
  const [weather, setWeather] = useState('Auto');
  const recognitionRef = useRef(null);

  useEffect(() => {
    setLanguage(readStoredLanguage());
  }, []);

  const handleLanguageChange = (nextLanguage) => {
    const normalized = persistLanguage(normalizeLanguage(nextLanguage));
    setLanguage(normalized);

    if (recognitionRef.current) {
      recognitionRef.current.lang = normalized;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    setLoading(true);
    toast.loading('Fetching advice...', { id: 'query' });

    try {
      const payload = {
        query: cleanQuery,
        language: normalizeLanguage(language),
      };

      if (crop !== 'Auto') payload.crop = crop;
      if (region !== 'Auto') payload.region = region;
      if (soil !== 'Auto') payload.soil = soil;
      if (weather !== 'Auto') payload.weather = weather;

      const response = await axios.post(`${API_BASE_URL}/api/query`, payload, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' },
      });

      onResult(response.data, cleanQuery);
      toast.success('Advice received!', { id: 'query' });
    } catch (error) {
      const message = error?.response?.data?.detail || error?.message || 'Could not reach AgriSakhi.';
      onResult(
        {
          answer: `AgriSakhi is temporarily unavailable. Your language selection (${normalizeLanguage(language)}) is saved.\n\n${message}`,
          language: normalizeLanguage(language),
          risk_flag: 'Backend unavailable. Retry when the local service is running.',
        },
        cleanQuery,
      );
      toast.error('Failed to fetch advice. Check that the backend is running.', { id: 'query' });
    } finally {
      setLoading(false);
      toast.dismiss('query');
    }
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      toast.error('Voice input is not supported in this browser.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript;
        if (transcript) setQuery(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
    }

    recognitionRef.current.lang = normalizeLanguage(language);
    setListening(true);
    recognitionRef.current.start();
  };

  return (
    <Card className="mx-auto mt-6 w-full max-w-xl rounded-2xl border border-green-100 bg-white/95 p-5 shadow-2xl sm:p-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center gap-3">
          <svg className="h-9 w-9 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="text-2xl font-bold tracking-tight text-green-700 sm:text-3xl">Ask AgriSakhi</span>
          <Badge color="blue">AI Agent</Badge>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <CardSection title="Language">
            <FormField>
              <LanguageSelector value={language} onChange={handleLanguageChange} disabled={loading} />
            </FormField>
          </CardSection>

          <CardSection title="Crop & Region">
            <FormField>
              <div className="flex w-full flex-col gap-2">
                <select value={crop} onChange={(event) => setCrop(event.target.value)} className="w-full rounded-xl border border-green-300 px-3 py-3 focus:ring-2 focus:ring-green-200" aria-label="Select crop">
                  {(crops.length ? crops : ['Auto']).map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <select value={region} onChange={(event) => setRegion(event.target.value)} className="w-full rounded-xl border border-green-300 px-3 py-3 focus:ring-2 focus:ring-green-200" aria-label="Select region">
                  {(regions.length ? regions : ['Auto']).map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
            </FormField>
          </CardSection>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <CardSection title="Soil Type">
            <FormField>
              <select value={soil} onChange={(event) => setSoil(event.target.value)} className="w-full rounded-xl border border-green-300 px-3 py-3 focus:ring-2 focus:ring-green-200" aria-label="Select soil type">
                {['Auto', 'loamy', 'clay', 'sandy', 'black', 'red'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FormField>
          </CardSection>

          <CardSection title="Weather">
            <FormField>
              <select value={weather} onChange={(event) => setWeather(event.target.value)} className="w-full rounded-xl border border-green-300 px-3 py-3 focus:ring-2 focus:ring-green-200" aria-label="Select weather">
                {['Auto', 'monsoon', 'summer', 'winter', 'rainy', 'dry'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FormField>
          </CardSection>
        </div>

        <CardSection title="Your Question">
          <FormField>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                id="query"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type your agriculture question..."
                className="min-w-0 flex-1 rounded-xl border-2 border-green-300 bg-white px-4 py-3 text-base shadow-sm outline-none focus:ring-2 focus:ring-green-200 sm:text-lg"
                required
                autoFocus
                aria-label="Agriculture question input"
              />
              <Button
                type="button"
                onClick={handleVoiceInput}
                color="green"
                size="sm"
                className={`flex items-center justify-center rounded-full border-2 border-green-400 bg-green-50 p-3 hover:bg-green-100 ${listening ? 'animate-pulse border-green-600' : ''}`}
                aria-label={`Start voice input in ${language}`}
                disabled={loading || listening}
              >
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18v2m0-2a6 6 0 006-6V9a6 6 0 10-12 0v3a6 6 0 006 6z" />
                </svg>
              </Button>
            </div>
          </FormField>
        </CardSection>

        <Button type="submit" color="green" size="lg" className="mt-1 w-full" disabled={loading} aria-busy={loading}>
          {loading ? 'Getting Advice…' : 'Get Advice'}
        </Button>

        {loading && <Loader />}
      </form>
    </Card>
  );
};

export default QueryForm;
