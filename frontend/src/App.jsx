import React, { useState, useEffect } from 'react';
import QueryForm from './components/QueryForm';
import ResultCard from './components/ResultCard';
import History from './components/History';
import Section from './components/Section';
import NavLink from './components/NavLink';
import TestimonialCard from './components/TestimonialCard';
import StatCard from './components/StatCard';
import { FaRobot, FaMicrophone, FaLanguage, FaCloudSun, FaSeedling, FaUsers, FaGlobeAsia, FaComments } from 'react-icons/fa';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';

function App() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [crops, setCrops] = useState([]);
  const [regions, setRegions] = useState([]);
  const [health, setHealth] = useState('');

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/info').then(res => {
      setCrops(['Auto', ...res.data.crops]);
      setRegions(['Auto', ...res.data.regions]);
    });
    axios.get('http://127.0.0.1:8000/api/health').then(res => {
      setHealth(res.data.status === 'ok' ? '🟢 System Ready' : '🔴 System Issue');
    }).catch(() => setHealth('🔴 System Issue'));
  }, []);

  const handleResult = (fullResponse, query) => {
    setResult(fullResponse);
    setHistory(prev => [{ query, answer: fullResponse.answer }, ...prev].slice(0, 5));
  };

  const handleSelectHistory = (item) => {
    setResult({ answer: item.answer });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-white to-green-200 flex flex-row">
      <Toaster position="top-center" toastOptions={{
        style: { background: '#f0fdf4', color: '#166534', fontWeight: 'bold' },
        success: { iconTheme: { primary: '#22c55e', secondary: '#f0fdf4' } },
        error: { iconTheme: { primary: '#dc2626', secondary: '#f0fdf4' } },
      }} />
      {/* Sidebar for branding and navigation */}
      <aside className="hidden md:flex flex-col w-72 min-h-screen justify-between bg-gradient-to-b from-green-500/80 to-green-700/80 text-white py-10 px-7 shadow-2xl border-r-4 border-green-300/30 backdrop-blur-xl relative">
        {/* Vertical accent bar */}
        <div className="absolute left-0 top-8 bottom-8 w-1 bg-gradient-to-b from-green-300 via-green-400 to-green-600 rounded-full opacity-80"></div>
        <div>
          {/* Logo/Icon */}
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-white/20 rounded-full p-2 shadow-lg">
              <svg className="h-9 w-9 text-green-100" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </span>
            <span className="text-3xl font-extrabold tracking-tight drop-shadow-lg">AgriSakhi</span>
          </div>
          <p className="text-base font-medium mb-6 text-green-100/90">AI-powered agriculture advisor</p>
          <div className="text-green-100 font-semibold mb-4 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
            {health}
          </div>
          <nav className="mt-10">
            <ul className="space-y-3">
              <li><NavLink href="#query">Ask a Question</NavLink></li>
              <li><NavLink href="#history">Recent Questions</NavLink></li>
              <li><NavLink href="#about">About</NavLink></li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-green-300/30 mt-10 pt-6 text-green-200 text-xs text-center">
          &copy; 2025 AgriSakhi Hackathon<br/>Made with <span className="text-green-300">&#10084;</span>
        </div>
      </aside>
      {/* Main content area */}
      <div className="flex-1 flex flex-col items-center px-2 py-8">
        {/* Hero Section */}
        <Section
          title="AgriSakhi"
          icon={<FaSeedling className="text-white drop-shadow-lg" />}
          bg="hero"
          center
          className="w-full max-w-5xl mx-auto mb-10 mt-4 text-white"
        >
          <p className="text-lg md:text-2xl text-green-50 font-medium mb-2">Empowering Farmers with AI-driven Advice</p>
          <div className="mt-2 text-green-100 font-semibold">{health}</div>
        </Section>
        {/* Feature Highlights */}
        <Section
          title="Why AgriSakhi?"
          icon={<FaRobot className="text-green-600" />}
          bg="green"
          center
          className="w-full max-w-5xl mx-auto mb-10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-4">
            <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow hover:shadow-lg transition">
              <FaRobot className="text-3xl text-green-500 mb-2" />
              <span className="font-bold text-green-700">AI-Powered</span>
              <span className="text-sm text-gray-600 mt-1 text-center">Get instant, expert advice for your crops and region.</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow hover:shadow-lg transition">
              <FaMicrophone className="text-3xl text-green-500 mb-2" />
              <span className="font-bold text-green-700">Voice Input</span>
              <span className="text-sm text-gray-600 mt-1 text-center">Ask questions by speaking in your language.</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow hover:shadow-lg transition">
              <FaLanguage className="text-3xl text-green-500 mb-2" />
              <span className="font-bold text-green-700">Multi-Language</span>
              <span className="text-sm text-gray-600 mt-1 text-center">Supports multiple Indian languages for accessibility.</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow hover:shadow-lg transition">
              <FaCloudSun className="text-3xl text-green-500 mb-2" />
              <span className="font-bold text-green-700">Context Aware</span>
              <span className="text-sm text-gray-600 mt-1 text-center">Advice adapts to weather, soil, and market data.</span>
            </div>
          </div>
        </Section>
        <main className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-5xl">
          <section id="query" className="col-span-1">
            <QueryForm onResult={handleResult} crops={crops} regions={regions} />
          </section>
          <section className="col-span-1 flex flex-col gap-8 items-center">
            <div className="w-full max-w-xl">
              <ResultCard result={result} />
            </div>
            <div id="history" className="w-full max-w-md">
              <History items={history} onSelect={handleSelectHistory} />
            </div>
          </section>
        </main>
        {/* Impact Stats Section */}
        <Section
          title="Our Impact"
          icon={<FaUsers className="text-green-600" />}
          bg="white"
          center
          className="w-full max-w-5xl mx-auto mt-16 mb-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
            <StatCard
              value="10,000+"
              label="Farmers Helped"
              icon={<FaUsers />}
            />
            <StatCard
              value="12"
              label="Languages Supported"
              icon={<FaGlobeAsia />}
            />
            <StatCard
              value="50,000+"
              label="Advice Given"
              icon={<FaComments />}
            />
          </div>
        </Section>
        {/* Testimonials Section */}
        <Section
          title="What Our Users Say"
          icon={<FaSeedling className="text-green-600" />}
          bg="white"
          center
          className="w-full max-w-5xl mx-auto mt-16 mb-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-4">
            <TestimonialCard
              quote="AgriSakhi helped me choose the right crop for my region and increased my yield!"
              name="Ravi Kumar"
              role="Farmer, Punjab"
              avatar="https://randomuser.me/api/portraits/men/32.jpg"
            />
            <TestimonialCard
              quote="The voice input feature is so easy to use, even for my parents."
              name="Sunita Devi"
              role="Farmer, Maharashtra"
              avatar="https://randomuser.me/api/portraits/women/44.jpg"
            />
            <TestimonialCard
              quote="I love getting instant advice in my own language."
              name="Amit Singh"
              role="Farmer, Uttar Pradesh"
              avatar="https://randomuser.me/api/portraits/men/65.jpg"
            />
          </div>
        </Section>
        <Section
          title="About AgriSakhi"
          icon={<FaSeedling className="text-green-600" />}
          bg="gray"
          center
          className="w-full max-w-5xl mx-auto mt-16 mb-4"
        >
          <span className="font-semibold">AgriSakhi</span> is an open innovation project for the Capital One Launchpad Hackathon.<br/>
          Empowering farmers with AI-driven, accessible advice for a better tomorrow.
        </Section>
      </div>
    </div>
  );
}

export default App;
