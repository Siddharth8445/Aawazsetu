import React from 'react';
import { Edit3, RotateCcw, Sparkles } from 'lucide-react';

export function EditableTranscript({
  transcript,
  interimTranscript,
  onChange,
  onReset,
  onAnalyze,
  isAnalyzing,
  isListening
}) {
  const displayText = transcript + (interimTranscript ? ' ' + interimTranscript : '');
  const hasText = Boolean(displayText.trim());

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider">
          <Edit3 className="w-3.5 h-3.5 text-sky-600" />
          <span>Speech Transcript (Aapki Awaaz)</span>
        </div>
        {hasText && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="relative">
        <textarea spellCheck={false}
          rows={3}
          value={transcript}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            isListening
              ? 'Listening to your speech... Bolte rahiye...'
              : 'Your spoken complaint will appear here. You can also tap and edit any words directly...'
          }
          className="w-full text-slate-800 text-sm leading-relaxed p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-none transition-all"
        />

        {interimTranscript && (
          <div className="text-xs text-sky-600 italic bg-sky-50/70 p-2 rounded-md mt-1 border border-sky-100">
            Hearing: {interimTranscript}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-2">
        <p className="text-[11px] text-slate-500">
          Tip: You can edit any misheard words before analysis.
        </p>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={!hasText || isAnalyzing || isListening}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold shadow-xs transition-all ${
            !hasText || isAnalyzing || isListening
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-sky-600 hover:bg-sky-700 text-white hover:shadow-md active:scale-98'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isAnalyzing ? 'Analyzing Complaint...' : 'Analyze Complaint'}</span>
        </button>
      </div>
    </div>
  );
}
