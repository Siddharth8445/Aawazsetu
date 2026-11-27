import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Building2, 
  Volume2, 
  ShieldAlert, 
  ArrowRight,
  Layers,
  HelpCircle,
  VolumeX,
  Info
} from 'lucide-react';

export function AnalysisCard({
  analysis,
  onSpeak,
  isSpeaking,
  hindiVoiceAvailable,
  onProvideLocation,
  onSelectCategory,
  onProceedToReview
}) {
  const [followUpAnswer, setFollowUpAnswer] = useState('');

  if (!analysis) return null;

  const handleFollowUpSubmit = (e) => {
    e.preventDefault();
    if (!followUpAnswer.trim()) return;
    onProvideLocation(followUpAnswer.trim());
    setFollowUpAnswer('');
  };

  const allCategories = [
    "Garbage collection",
    "Potholes/roads",
    "Streetlight",
    "Water leakage",
    "Drainage/sanitation"
  ];

  const isDevanagari = analysis.detected_script === 'devanagari';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden my-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-600 to-teal-600 px-5 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4" />
          <h3 className="text-sm font-semibold tracking-wide">Analysis & Understanding</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full font-medium">
            Confidence: {Math.round((analysis.confidence || 0.8) * 100)}%
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Title & Category Chips */}
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h4 className="text-base font-bold text-slate-900">{analysis.title}</h4>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">Script: {analysis.detected_script}</p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-800 border border-sky-200">
              {analysis.category}
            </span>
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${
              analysis.urgency === 'High'
                ? 'bg-rose-100 text-rose-800 border-rose-200'
                : 'bg-slate-100 text-slate-800 border-slate-200'
            }`}>
              Urgency: {analysis.urgency}
            </span>
            {analysis.days_unresolved && (
              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Unresolved for {analysis.days_unresolved} days
              </span>
            )}
          </div>
        </div>

        {/* Urgency Justification if High */}
        {analysis.urgency === 'High' && analysis.urgency_reason && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span><strong>Safety cue detected:</strong> {analysis.urgency_reason}</span>
          </div>
        )}

        {/* Location & Department Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className={`p-3 rounded-xl border ${
            analysis.location 
              ? 'bg-slate-50 border-slate-200' 
              : 'bg-amber-50/80 border-amber-200 text-amber-900'
          }`}>
            <div className="flex items-center gap-1.5 font-semibold mb-1">
              <MapPin className="w-3.5 h-3.5 text-sky-600" />
              <span>Location / Landmark (Named Place)</span>
            </div>
            <p className="font-medium">
              {analysis.location ? (
                analysis.location
              ) : (
                <span className="text-amber-700 italic flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 inline" /> Missing named sector, colony, or landmark
                </span>
              )}
            </p>
          </div>

          <div className="p-3 rounded-xl border bg-slate-50 border-slate-200">
            <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1">
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Suggested Civic Department</span>
            </div>
            <p className="font-medium text-slate-800">{analysis.suggested_department}</p>
          </div>
        </div>

        {/* Ambiguous Input Handling */}
        {analysis.is_ambiguous && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <HelpCircle className="w-4 h-4 text-amber-700" />
              <span>Multiple issues detected. Please pick your primary complaint:</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {analysis.candidate_categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition-colors shadow-xs"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Unrelated / Category Selection Required */}
        {analysis.requires_category_selection && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Please choose a civic category for your grievance:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-sky-50 hover:border-sky-300 transition-colors shadow-xs"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Missing Location Follow-up Banner */}
        {analysis.requires_followup && analysis.missing_fields.includes("location") && (
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-sky-900 uppercase tracking-wide">
                    Follow-up Question (AwaazSetu Assistant)
                  </p>
                  <p className="text-sm font-medium text-slate-800 mt-0.5">
                    "{analysis.follow_up_prompt}"
                  </p>
                </div>
              </div>

              {/* Speech synthesis button or voice unavailable badge */}
              {isDevanagari && !hindiVoiceAvailable ? (
                <span className="text-[10px] text-slate-500 bg-slate-100 border border-slate-200 px-2 py-1 rounded flex items-center gap-1 shrink-0">
                  <VolumeX className="w-3 h-3 text-slate-400" />
                  <span>Hindi voice not on OS; shown as text</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSpeak(analysis.follow_up_prompt, isDevanagari ? 'hi-IN' : 'en-IN')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 border transition-all ${
                    isSpeaking
                      ? 'bg-sky-600 text-white border-sky-600 animate-pulse'
                      : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  <Volume2 className="w-3 h-3" />
                  <span>{isSpeaking ? 'Speaking...' : 'Listen'}</span>
                </button>
              )}
            </div>

            <form onSubmit={handleFollowUpSubmit} className="flex gap-2 pt-1">
              <input
                type="text"
                value={followUpAnswer}
                onChange={(e) => setFollowUpAnswer(e.target.value)}
                placeholder="E.g. Sector 62, Noida, market ke paas / लाजपत नगर मार्केट"
                className="flex-1 text-xs px-3 py-2 rounded-lg border border-sky-200 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                type="submit"
                disabled={!followUpAnswer.trim()}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold disabled:opacity-40"
              >
                Set Location
              </button>
            </form>
          </div>
        )}

        {/* Persistent Notice */}
        <div className="flex items-center gap-2 p-2.5 bg-slate-100 rounded-lg text-[11px] text-slate-600 border border-slate-200">
          <ShieldAlert className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
        </div>

        {/* Proceed to Review Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onProceedToReview}
            disabled={!analysis.location || analysis.requires_category_selection || analysis.is_ambiguous}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Proceed to Review & Confirm</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
