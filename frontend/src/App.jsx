import React, { useState } from 'react';
import { 
  Volume2, 
  AlertCircle, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle,
  FileText,
  Activity,
  Layers,
  Info
} from 'lucide-react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { MicButton } from './components/MicButton';
import { EditableTranscript } from './components/EditableTranscript';
import { LanguageToggle } from './components/LanguageToggle';
import { TextInputFallback } from './components/TextInputFallback';
import { AnalysisCard } from './components/AnalysisCard';

export default function App() {
  const [language, setLanguage] = useState('en-IN'); // en-IN (Romanized/Hinglish) or hi-IN (Hindi Devanagari)
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [confirmedComplaint, setConfirmedComplaint] = useState(null);

  const {
    isSupported,
    isListening,
    transcript,
    setTranscript,
    interimTranscript,
    error: speechError,
    permissionDenied,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ language });

  const {
    isSpeaking,
    speak,
    stop: stopSpeaking
  } = useSpeechSynthesis();

  // Handle Speech Toggle
  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      setApiError(null);
      startListening();
    }
  };

  // Analyze text via backend API
  const handleAnalyzeText = async (textToAnalyze) => {
    const queryText = (textToAnalyze || transcript).trim();
    if (!queryText) return;

    setIsAnalyzing(true);
    setApiError(null);

    try {
      const response = await fetch('/api/complaints/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: queryText,
          language: language === 'hi-IN' ? 'hindi' : 'hinglish'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Analysis failed');
      }

      const data = await response.json();
      setAnalysis(data);

      // If location is missing and assistant provided a follow-up prompt, optionally voice it
      if (data.requires_followup && data.follow_up_prompt) {
        speak(data.follow_up_prompt, data.detected_script === 'devanagari' ? 'hi-IN' : 'en-IN');
      }
    } catch (err) {
      console.error('API Error:', err);
      setApiError(err.message || 'Could not connect to AwaazSetu API. Please make sure backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // User provides missing location in follow-up
  const handleProvideLocation = (locationText) => {
    if (!analysis) return;
    const updatedLocation = locationText.trim();
    setAnalysis(prev => ({
      ...prev,
      location: updatedLocation,
      requires_followup: false,
      missing_fields: prev.missing_fields.filter(f => f !== 'location'),
      title: `${prev.title.split(' - ')[0]} - ${updatedLocation}`
    }));
  };

  // Temporary stub for Phase 5 review step
  const handleProceedToReview = () => {
    alert(`Complaint ready for confirmation in Phase 5: \nCategory: ${analysis.category}\nLocation: ${analysis.location || 'Pending'}\nUrgency: ${analysis.urgency}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Top Banner / Disclaimer */}
      <div className="w-full bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 text-center border-b border-slate-800 flex items-center justify-center gap-1.5">
        <Info className="w-3 h-3 text-sky-400" />
        <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
      </div>

      {/* Main Container */}
      <main className="w-full max-w-2xl px-4 py-6 flex-1 flex flex-col">
        {/* App Header */}
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-semibold mb-2">
            <Activity className="w-3.5 h-3.5" />
            <span>Build for Bharat - Scaler x Wispr Flow</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Awaaz<span className="text-sky-600">Setu</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            "Your Voice. Your Complaint. Your Community."
          </p>
        </header>

        {/* Welcome Greeting Card */}
        <section className="bg-gradient-to-r from-sky-600 to-teal-600 text-white p-4 sm:p-5 rounded-2xl shadow-sm mb-5">
          <div className="flex items-start gap-3">
            <Volume2 className="w-6 h-6 shrink-0 mt-0.5 text-sky-200" />
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Namaste! Aap apni civic problem bolkar complaint register kar sakte hain.
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-1">
                Speak naturally in Hindi, Hinglish, or English. You can review and edit every word before finalizing.
              </p>
            </div>
          </div>
        </section>

        {/* Language Switcher */}
        <div className="mb-4">
          <LanguageToggle
            currentLang={language}
            onLanguageChange={(newLang) => {
              setLanguage(newLang);
              if (isListening) stopListening();
            }}
          />
        </div>

        {/* Error Messages */}
        {speechError && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 mb-4 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{speechError.type.toUpperCase()}</p>
              <p>{speechError.message}</p>
            </div>
          </div>
        )}

        {apiError && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-start gap-2.5 text-xs text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Backend Connection Issue</p>
              <p>{apiError}</p>
            </div>
          </div>
        )}

        {/* Voice Input Section */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs mb-4">
          <MicButton
            isListening={isListening}
            onClick={handleMicClick}
            disabled={!isSupported || permissionDenied}
            isProcessing={isAnalyzing}
          />

          <EditableTranscript
            transcript={transcript}
            interimTranscript={interimTranscript}
            onChange={(val) => setTranscript(val)}
            onReset={resetTranscript}
            onAnalyze={() => handleAnalyzeText(transcript)}
            isAnalyzing={isAnalyzing}
            isListening={isListening}
          />

          <TextInputFallback
            onSubmit={(typed) => {
              setTranscript(typed);
              handleAnalyzeText(typed);
            }}
            isAnalyzing={isAnalyzing}
          />
        </section>

        {/* Analysis Output Section */}
        {analysis && (
          <AnalysisCard
            analysis={analysis}
            onSpeak={(text, lang) => speak(text, lang)}
            isSpeaking={isSpeaking}
            onProvideLocation={handleProvideLocation}
            onProceedToReview={handleProceedToReview}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="w-full py-4 text-center text-xs text-slate-500 border-t border-slate-200">
        <p>AwaazSetu Civic Assistance Platform &bull; Offline-first Deterministic AI &bull; No Paid API Required</p>
      </footer>
    </div>
  );
}
