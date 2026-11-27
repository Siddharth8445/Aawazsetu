import React, { useState } from 'react';
import { Keyboard, Send } from 'lucide-react';

export function TextInputFallback({ onSubmit, isAnalyzing }) {
  const [typedText, setTypedText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!typedText.trim()) return;
    onSubmit(typedText.trim());
  };

  return (
    <div className="bg-slate-50/80 rounded-xl border border-slate-200 p-3 mt-3">
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Keyboard className="w-3.5 h-3.5 text-slate-500" />
          <span>Prefer typing or have microphone issues?</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder="Type your complaint in Hindi or English (e.g., Sadak par bada gaddha hai)..."
            className="flex-1 text-xs sm:text-sm px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={!typedText.trim() || isAnalyzing}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <span>Send</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </form>
    </div>
  );
}
