import React, { useState } from 'react';
import { 
  CheckCircle, 
  Copy, 
  Check, 
  Info, 
  ArrowRight, 
  RotateCcw,
  ShieldAlert
} from 'lucide-react';

export function SuccessCard({ 
  complaint, 
  onViewHistory, 
  onRegisterAnother 
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(complaint.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 text-center shadow-md space-y-5 animate-in fade-in duration-300">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
        <CheckCircle className="w-8 h-8" />
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Complaint Successfully Recorded
        </span>
        <h3 className="text-2xl font-black text-slate-900 mt-2">
          AwaazSetu Reference ID Generated
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Your complaint has been validated and persisted locally. Share this reference ID for tracking.
        </p>

        {/* Reference ID Pill with Copy button */}
        <div className="mt-4 inline-flex items-center gap-3 px-5 py-3 bg-sky-50 border-2 border-sky-300 rounded-2xl shadow-xs">
          <span className="font-mono text-xl sm:text-2xl font-extrabold text-sky-900 tracking-wider">
            {complaint.id}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy ID'}</span>
          </button>
        </div>
      </div>

      {/* Structured Summary Box */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-200">
          <div>
            <span className="text-slate-400 block text-[10px] font-semibold uppercase">Category</span>
            <span className="font-bold text-slate-800">{complaint.category}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] font-semibold uppercase">Urgency</span>
            <span className="font-bold text-slate-800">{complaint.urgency}</span>
          </div>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Title</span>
          <span className="font-medium text-slate-900">{complaint.title}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Location (as provided)</span>
          <span className="font-semibold text-slate-900">{complaint.location}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Department</span>
          <span className="text-slate-700">{complaint.department}</span>
        </div>
      </div>

      {/* Mandatory Notice */}
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium text-left flex items-start gap-2 max-w-lg mx-auto">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onViewHistory}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors"
        >
          View in History Table
        </button>
        <button
          type="button"
          onClick={onRegisterAnother}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Report Another Problem</span>
        </button>
      </div>
    </div>
  );
}
