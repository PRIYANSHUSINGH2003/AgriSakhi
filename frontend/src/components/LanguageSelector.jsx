import React from 'react';

const languages = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'bn-IN', label: 'Bengali' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'mr-IN', label: 'Marathi' },
  { code: 'gu-IN', label: 'Gujarati' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'ml-IN', label: 'Malayalam' },
];

const LanguageSelector = ({ value, onChange }) => (
  <div className="mb-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
    <label htmlFor="language" className="sr-only">Language</label>
    <select
      id="language"
      value={value}
      onChange={e => onChange(e.target.value)}
      className="border border-green-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-400 w-full"
    >
      {languages.map(lang => (
        <option key={lang.code} value={lang.code}>{lang.label}</option>
      ))}
    </select>
  </div>
);

export default LanguageSelector;
