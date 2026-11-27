import React from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';

export function MicButton({ isListening, onClick, disabled, isProcessing }) {
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative">
        {/* Pulsing visual cue while listening */}
        {isListening && (
          <div className="absolute inset-0 rounded-full bg-rose-500/20 mic-recording-pulse" />
        )}
        
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={isListening ? "Stop listening" : "Start speaking complaint"}
          className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-md ${
            disabled
              ? 'bg-slate-300 cursor-not-allowed opacity-60'
              : isListening
              ? 'bg-rose-600 hover:bg-rose-700 text-white ring-4 ring-rose-200'
              : 'bg-gradient-to-tr from-sky-600 to-teal-500 hover:from-sky-700 hover:to-teal-600 text-white hover:scale-105 active:scale-95'
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-10 h-10 animate-spin" />
          ) : isListening ? (
            <Square className="w-9 h-9 fill-current" />
          ) : (
            <Mic className="w-10 h-10 stroke-[2.2]" />
          )}
        </button>
      </div>

      <div className="mt-3 text-center">
        <p className={`text-sm font-semibold tracking-wide ${isListening ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
          {isListening ? 'Listening... Bolna jari rakhein' : 'Tap to Speak / Bolne ke liye dabayein'}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {isListening ? 'Tap button again when done' : 'Hindi, Hinglish or English'}
        </p>
      </div>
    </div>
  );
}
