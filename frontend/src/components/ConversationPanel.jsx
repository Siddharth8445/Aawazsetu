import React from 'react';
import { User, Bot, Volume2, VolumeX, Sparkles } from 'lucide-react';

export function ConversationPanel({ 
  citizenText, 
  analysis, 
  isSpeaking, 
  hindiVoiceAvailable, 
  onSpeak 
}) {
  if (!citizenText && !analysis) {
    return (
      <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6 text-center space-y-3 text-slate-500 text-xs">
        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-sky-600 shadow-2xs">
          <Sparkles className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-slate-700 text-sm">Live Conversational Intelligence</h4>
        <p className="max-w-sm mx-auto leading-relaxed">
          Speak your grievance on the left. The assistant will transcribe, understand, and display structured extraction here in real-time.
        </p>
      </div>
    );
  }

  const isDevanagari = analysis?.detected_script === 'devanagari';

  return (
    <div className="space-y-3 mb-4">
      {/* Citizen Speech Bubble */}
      {citizenText && (
        <div className="flex items-start gap-2.5 justify-end">
          <div className="bg-sky-600 text-white p-3.5 rounded-2xl rounded-tr-xs shadow-xs max-w-md text-xs leading-relaxed font-medium">
            <span className="text-[10px] text-sky-200 uppercase tracking-wider block font-bold mb-0.5">
              Citizen (Aapki Awaaz)
            </span>
            "{citizenText}"
          </div>
          <div className="w-8 h-8 rounded-full bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* Assistant Response Bubble */}
      {analysis && (
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-100 border border-teal-200 text-teal-800 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="bg-white border border-slate-200 p-3.5 rounded-2xl rounded-tl-xs shadow-xs max-w-md text-xs space-y-2">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
              <span className="text-[10px] text-teal-700 font-bold uppercase tracking-wider">
                AwaazSetu Assistant
              </span>
              {analysis.follow_up_prompt && (
                isDevanagari && !hindiVoiceAvailable ? (
                  <span className="text-[9px] text-slate-400 flex items-center gap-1">
                    <VolumeX className="w-3 h-3" />
                    <span>Audio text-only</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSpeak(analysis.follow_up_prompt, isDevanagari ? 'hi-IN' : 'en-IN')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-sky-600 hover:text-sky-800"
                  >
                    <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse text-sky-600' : ''}`} />
                    <span>{isSpeaking ? 'Speaking...' : 'Listen'}</span>
                  </button>
                )
              )}
            </div>

            <p className="text-slate-800 font-medium leading-relaxed">
              {analysis.follow_up_prompt ? (
                `"${analysis.follow_up_prompt}"`
              ) : (
                `Samajh gaya. Aapki complaint "${analysis.category}" category mein identify ho gayi hai.`
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
