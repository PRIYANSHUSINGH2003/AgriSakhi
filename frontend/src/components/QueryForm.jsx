import React, { useState, useRef } from 'react';
import axios from 'axios';
import Loader from './Loader';
import LanguageSelector from './LanguageSelector';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import FormField from './FormField';
import CardSection from './CardSection';
import { toast } from 'react-hot-toast';

const QueryForm = ({ onResult, crops = [], regions = [] }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState('en-IN');
  const [crop, setCrop] = useState('Auto');
  const [region, setRegion] = useState('Auto');
  const [soil, setSoil] = useState('Auto');
  const [weather, setWeather] = useState('Auto');
  const recognitionRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    toast.loading('Fetching advice...', { id: 'query' });
    try {
      const payload = { query };
      if (crop !== 'Auto') payload.crop = crop;
      if (region !== 'Auto') payload.region = region;
      // Update API URL to FastAPI default port and add soil, weather, language
      const apiUrl = 'http://127.0.0.1:8000/api/query';
      if (soil !== 'Auto') payload.soil = soil;
      if (weather !== 'Auto') payload.weather = weather;
      payload.language = language;
      const res = await axios.post(apiUrl, payload);
      onResult(res.data, query);
      toast.success('Advice received!', { id: 'query' });
    } catch (err) {
      onResult({ answer: 'Error: Could not fetch response.' }, query);
      toast.error('Failed to fetch advice.', { id: 'query' });
    }
    setLoading(false);
    toast.dismiss('query');
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input is not supported in this browser.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setListening(false);
      };
      recognitionRef.current.onerror = () => {
        setListening(false);
      };
      recognitionRef.current.onend = () => {
        setListening(false);
      };
    }
    recognitionRef.current.lang = language;
    setListening(true);
    recognitionRef.current.start();
  };

  return (
    <Card className="max-w-xl mx-auto mt-6 p-8 bg-white/90 shadow-2xl rounded-2xl border border-green-100">
      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <div className="flex items-center gap-4 mb-6">
          <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          <span className="font-bold text-3xl text-green-700 tracking-tight">Ask AgriSakhi</span>
          <Badge color="blue" className="ml-2">AI Agent</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSection title="Language">
            <FormField>
              <LanguageSelector value={language} onChange={setLanguage} />
            </FormField>
          </CardSection>
          <CardSection title="Crop & Region">
            <FormField>
              <div className="flex flex-col md:flex-row gap-2 w-full">
                <select value={crop} onChange={e => setCrop(e.target.value)} className="border border-green-300 rounded px-3 py-2 focus:ring-2 focus:ring-green-400 w-full md:w-1/2" aria-label="Select crop">
                  {crops.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={region} onChange={e => setRegion(e.target.value)} className="border border-green-300 rounded px-3 py-2 focus:ring-2 focus:ring-green-400 w-full md:w-1/2" aria-label="Select region">
                  {regions.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            </FormField>
          </CardSection>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSection title="Soil Type">
            <FormField>
              <select value={soil} onChange={e => setSoil(e.target.value)} className="border border-green-300 rounded px-3 py-2 w-full focus:ring-2 focus:ring-green-400" aria-label="Select soil type">
                {['Auto','loamy','clay','sandy','black','red'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
          </CardSection>
          <CardSection title="Weather">
            <FormField>
              <select value={weather} onChange={e => setWeather(e.target.value)} className="border border-green-300 rounded px-3 py-2 w-full focus:ring-2 focus:ring-green-400" aria-label="Select weather">
                {['Auto','monsoon','summer','winter','rainy','dry'].map(w => <option key={w} value={w}>{w}</option>)}
              </select>
            </FormField>
          </CardSection>
        </div>
        <CardSection title="Your Question" className="mt-4">
          <FormField>
            <div className="flex gap-3 items-center">
              <input
                id="query"
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Type your agriculture question..."
                className="border-2 border-green-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-400 text-lg flex-1 shadow-sm bg-white"
                required
                autoFocus
                aria-label="Agriculture question input"
              />
              <Button
                type="button"
                onClick={handleVoiceInput}
                color="green"
                size="sm"
                className={`rounded-full p-3 border-2 border-green-400 bg-green-50 hover:bg-green-100 flex items-center justify-center ${listening ? 'animate-pulse border-green-600' : ''}`}
                aria-label="Start voice input"
                disabled={loading || listening}
              >
                <svg className="h-7 w-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18v2m0-2a6 6 0 006-6V9a6 6 0 10-12 0v3a6 6 0 006 6z" /></svg>
              </Button>
            </div>
          </FormField>
        </CardSection>
        <Button
          type="submit"
          color="green"
          size="lg"
          className="w-full mt-2"
          disabled={loading}
          aria-busy={loading}
        >
          Get Advice
        </Button>
        {loading && <Loader />}
      </form>
    </Card>
  );
};

export default QueryForm;
