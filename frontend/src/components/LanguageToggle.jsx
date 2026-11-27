import React from 'react';
import { Languages } from 'lucide-react';

export function LanguageToggle({ currentLang, onLanguageChange }) {
  const languages = [
    { code: 'hi-IN', label: 'हिंदी (Hindi)', note: 'Devanagari' },
    { code: 'en-IN', label: 'Hinglish / English', note: 'Romanized' }
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
      <div className="flex items-center gap-2 text-slate-700 text-sm font-medium">
        <Languages className="w-4 h-4 text-sky-600" />
        <span>Voice Recognition Language:</span>
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        {languages.map((lang) => {
          const isActive = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onLanguageChange(lang.code)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lang.label} <span className="opacity-75 text-[10px]">({lang.note})</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
