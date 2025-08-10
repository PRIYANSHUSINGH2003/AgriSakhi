
import React, { useState } from 'react';
import Card from './Card';
import Badge from './Badge';
import InfoSection from './InfoSection';
import InfoRow from './InfoRow';
import Button from './Button';
import axios from 'axios';
import { FaRobot, FaTint, FaChartLine, FaMoneyBillWave, FaLeaf, FaVolumeUp, FaExclamationTriangle, FaBook, FaSearch } from 'react-icons/fa';

const icons = {
  llm: <FaRobot className="inline text-green-700" />,
  irrigation: <FaTint className="inline text-blue-500" />,
  market: <FaChartLine className="inline text-yellow-600" />,
  finance: <FaMoneyBillWave className="inline text-green-600" />,
  disease: <FaLeaf className="inline text-green-700" />,
};

// Parse the formatted answer text from the backend into structured sections
function parseAdvice(answerText) {
  if (!answerText) return {};
  // Remove the leading title line: "AgriSakhi's advice for '...'" if present
  const parts = answerText.split(/\n\n/);
  let text = answerText;
  if (parts.length > 1 && parts[0].startsWith("AgriSakhi's advice for")) {
    text = parts.slice(1).join('\n\n');
  }
  const pick = (label) => {
    const re = new RegExp(label + ':\\s*([\\s\\S]*?)\\s*\\[Source:', 'i');
    const m = text.match(re);
    return m ? m[1].trim() : '';
  };
  const llm = pick('LLM Advice');
  const irrigation = pick('Irrigation Advice');
  const market = pick('Market Price');
  const disease = pick('Disease Diagnosis');

  // Finance block: lines after "Finance Options:" up to the [Source: ...]
  let finance = [];
  const fm = text.match(/Finance Options:\s*([\s\S]*?)\n\[Source:/i);
  if (fm) {
    finance = fm[1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('- '))
      .map((l) => l.replace(/^-\s*/, '').trim());
  }
  return { llm, irrigation, market, finance, disease };
}

const ResultCard = ({ result }) => {
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);

  if (!result || !result.answer) return null;

  const sections = parseAdvice(result.answer);
  const hasStructured = sections.llm || sections.irrigation || sections.market || (sections.finance && sections.finance.length) || sections.disease;

  const handleListen = async () => {
    setTtsLoading(true);
    setTtsError('');
    setAudioUrl(null);
    const speakText = result.answer;

    // Prefer browser Speech Synthesis if available
    const synth = window.speechSynthesis;
    if (synth && typeof SpeechSynthesisUtterance !== 'undefined') {
      try {
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(speakText);
        // Try to use the language from backend if provided
        const lang = result.language || 'en-IN';
        utter.lang = lang;
        utter.rate = 1.0;
        utter.pitch = 1.0;
        const voices = synth.getVoices();
        if (voices && voices.length) {
          const langVoice = voices.find(v => v.lang === lang) || voices.find(v => v.lang.startsWith(lang.split('-')[0])) || null;
          if (langVoice) utter.voice = langVoice;
        }
        utter.onend = () => setTtsLoading(false);
        utter.onerror = () => {
          setTtsLoading(false);
          setTtsError('Speech synthesis error.');
        };
        synth.speak(utter);
        return;
      } catch (e) {
        // fall through to backend TTS
      }
    }

    // Fallback to backend TTS (WAV)
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/tts', { text: speakText });
      const audioData = res.data.audio; // base64 string
      const byteCharacters = atob(audioData);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setTtsLoading(false);
      const audio = new Audio(url);
      audio.play();
    } catch (err) {
      setTtsError('Could not generate audio.');
      setTtsLoading(false);
    }
  };

  return (
    <Card className="mt-8 max-w-xl mx-auto flex flex-col gap-6 p-8 bg-white/95 shadow-2xl rounded-2xl border border-green-100">
      <InfoSection title="AgriSakhi's Advice" icon={<FaBook className="h-6 w-6 text-green-600" />}>
        <div className="flex flex-col gap-4 w-full">
          {/* Structured rendering for a clean, beautiful layout */}
          {hasStructured ? (
            <div className="space-y-3">
              {sections.llm && (
                <InfoRow label="LLM" value={sections.llm} icon={<FaRobot className="text-green-700" />} />
              )}
              {sections.irrigation && (
                <InfoRow label="Irrigation" value={sections.irrigation} icon={<FaTint className="text-blue-500" />} />
              )}
              {sections.market && (
                <InfoRow label="Market" value={sections.market} icon={<FaChartLine className="text-yellow-600" />} />
              )}
              {sections.finance && sections.finance.length > 0 && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <FaMoneyBillWave className="text-green-600" />
                    <span className="font-semibold text-green-800">Finance Options</span>
                  </div>
                  <ul className="list-disc pl-5 text-green-700 space-y-1">
                    {sections.finance.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {sections.disease && (
                <InfoRow label="Disease" value={sections.disease} icon={<FaLeaf className="text-green-700" />} />
              )}
            </div>
          ) : (
            // Fallback to raw text if parsing fails for any reason
            <p className="text-gray-900 text-lg whitespace-pre-line leading-relaxed w-full text-left" aria-live="polite">{result.answer}</p>
          )}

          {/* Listen button */}
          <div className="flex justify-start">
            <Button
              onClick={handleListen}
              color="green"
              size="md"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-200 to-green-400 text-green-900 rounded-xl hover:from-green-300 hover:to-green-500 border border-green-300 shadow-md"
              disabled={ttsLoading}
              aria-label="Listen to advice"
              title="Listen to advice"
            >
              <FaVolumeUp className="h-5 w-5" /> {ttsLoading ? 'Loading...' : 'Listen'}
            </Button>
          </div>
        </div>
        {ttsError && <div className="text-red-600 text-sm mt-2">{ttsError}</div>}
        {audioUrl && <audio src={audioUrl} autoPlay hidden />}
      </InfoSection>

      {result.extracted && (
        <InfoSection title="Extracted Context" icon={<FaSearch className="inline text-green-700" />}>
          <div className="flex flex-wrap gap-3 mt-2">
            <Badge color="blue">Crop: {result.extracted.crop ? result.extracted.crop : 'Not specified'}</Badge>
            <Badge color="yellow">Region: {result.extracted.region ? result.extracted.region : 'Not specified'}</Badge>
            <Badge color="gray">Soil: {result.extracted.soil ? result.extracted.soil : 'Not specified'}</Badge>
            <Badge color="green">Weather: {result.extracted.weather ? result.extracted.weather : 'Not specified'}</Badge>
          </div>
        </InfoSection>
      )}

      {result.citations && (
        <InfoSection title="Sources & Tools" icon={<FaBook className="inline text-green-700" />}>
          <div className="flex flex-wrap gap-3 mt-2">
            {Object.entries(result.citations).map(([k, v]) => (
              <Badge key={k} color="green">{icons[k] || ''} {k}: {v}</Badge>
            ))}
          </div>
        </InfoSection>
      )}

      {result.risk_flag && (
        <InfoSection title="Notice" icon={<FaExclamationTriangle className="inline text-red-600" />}>
          <Badge color="red">{result.risk_flag}</Badge>
        </InfoSection>
      )}
    </Card>
  );
};

export default ResultCard;
