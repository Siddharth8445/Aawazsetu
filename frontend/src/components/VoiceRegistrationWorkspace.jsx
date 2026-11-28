import React from 'react';
import { 
  AlertCircle, 
  Sparkles, 
  Loader2, 
  ShieldAlert, 
  CheckCircle,
  HelpCircle,
  Info
} from 'lucide-react';
import { MicButton } from './MicButton';
import { EditableTranscript } from './EditableTranscript';
import { TextInputFallback } from './TextInputFallback';
import { ConversationPanel } from './ConversationPanel';
import { AnalysisCard } from './AnalysisCard';
import { ReviewConfirmCard } from './ReviewConfirmCard';
import { SuccessCard } from './SuccessCard';

export function VoiceRegistrationWorkspace({
  step,
  language,
  isSupported,
  isListening,
  transcript,
  interimTranscript,
  speechError,
  permissionDenied,
  apiError,
  isAnalyzing,
  isSubmitting,
  analysis,
  savedComplaint,
  isSpeaking,
  hindiVoiceAvailable,
  onMicClick,
  onTranscriptChange,
  onResetTranscript,
  onAnalyze,
  onProvideLocation,
  onSelectCategory,
  onProceedToReview,
  onConfirmRegistration,
  onResetFlow,
  onSpeak,
  onViewHistory
}) {
  return (
    <div className="space-y-4">
      {/* Failure Alerts */}
      {speechError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-rose-800 shadow-2xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold uppercase tracking-wider">{speechError.type}</p>
            <p className="mt-0.5 leading-relaxed">{speechError.message}</p>
          </div>
        </div>
      )}

      {apiError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start justify-between gap-3 text-xs text-amber-800 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Backend Connection Issue</p>
              <p className="mt-0.5 leading-relaxed">{apiError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onAnalyze(transcript)}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Two-Column Desktop Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Input Studio (~5 cols on lg/xl) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Voice & Text Studio
              </span>
              <span className="text-[11px] font-semibold text-sky-600 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-100">
                Mode: {language === 'hi-IN' ? 'हिंदी' : language === 'en-IN' ? 'English' : 'Hinglish'}
              </span>
            </div>

            {/* Mic Button */}
            <MicButton
              isListening={isListening}
              onClick={onMicClick}
              disabled={!isSupported || permissionDenied}
              isProcessing={isAnalyzing}
            />

            {/* Editable Transcript */}
            <EditableTranscript
              transcript={transcript}
              interimTranscript={interimTranscript}
              onChange={onTranscriptChange}
              onReset={onResetTranscript}
              onAnalyze={() => onAnalyze(transcript)}
              isAnalyzing={isAnalyzing}
              isListening={isListening}
            />

            {/* Manual Text Fallback */}
            <TextInputFallback
              onSubmit={(typed) => {
                onTranscriptChange(typed);
                onAnalyze(typed);
              }}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </div>

        {/* Right Column: Live Conversation, Understanding & Confirmation (~7 cols on lg/xl) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Conversation Dialogue Panel */}
          <ConversationPanel
            citizenText={transcript}
            analysis={analysis}
            isSpeaking={isSpeaking}
            hindiVoiceAvailable={hindiVoiceAvailable}
            onSpeak={onSpeak}
          />

          {/* Loading Skeleton */}
          {isAnalyzing && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-2xs">
              <Loader2 className="w-8 h-8 text-sky-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-700">
                AwaazSetu Deterministic Engine analyzing complaint...
              </p>
              <p className="text-[11px] text-slate-400">
                Categorizing civic domain, evaluating safety urgency & verifying actionable landmark
              </p>
            </div>
          )}

          {/* State 1: Analyzed Card */}
          {step === 'analyzed' && analysis && !isAnalyzing && (
            <AnalysisCard
              analysis={analysis}
              onSpeak={onSpeak}
              isSpeaking={isSpeaking}
              hindiVoiceAvailable={hindiVoiceAvailable}
              onProvideLocation={onProvideLocation}
              onSelectCategory={onSelectCategory}
              onProceedToReview={onProceedToReview}
            />
          )}

          {/* State 2: Review & Explicit Confirmation */}
          {step === 'review' && analysis && (
            <ReviewConfirmCard
              draft={analysis}
              onConfirm={onConfirmRegistration}
              onCancel={onResetFlow}
              isSubmitting={isSubmitting}
            />
          )}

          {/* State 3: Success Screen with Copy Reference ID */}
          {step === 'success' && savedComplaint && (
            <SuccessCard
              complaint={savedComplaint}
              onViewHistory={onViewHistory}
              onRegisterAnother={onResetFlow}
            />
          )}
        </div>
      </div>
    </div>
  );
}
