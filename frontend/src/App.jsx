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
  Info,
  ListFilter,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { MicButton } from './components/MicButton';
import { EditableTranscript } from './components/EditableTranscript';
import { LanguageToggle } from './components/LanguageToggle';
import { TextInputFallback } from './components/TextInputFallback';
import { AnalysisCard } from './components/AnalysisCard';
import { ReviewConfirmCard } from './components/ReviewConfirmCard';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState('register'); // 'register' or 'dashboard'
  const [language, setLanguage] = useState('hinglish'); // 'hi-IN', 'hinglish', or 'en-IN'
  const [step, setStep] = useState('input'); // 'input', 'analyzed', 'review', 'success'
  
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [savedComplaint, setSavedComplaint] = useState(null);

  const recognitionLang = language === 'hi-IN' ? 'hi-IN' : 'en-IN';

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
  } = useSpeechRecognition({ language: recognitionLang });

  const {
    isSpeaking,
    hindiVoiceAvailable,
    speak,
    stop: stopSpeaking
  } = useSpeechSynthesis();

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      setApiError(null);
      startListening();
    }
  };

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
          language: language === 'hi-IN' ? 'hindi' : (language === 'en-IN' ? 'english' : 'hinglish')
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Analysis request failed');
      }

      const data = await response.json();
      setAnalysis(data);
      setStep('analyzed');

      // Voice prompt if follow-up required
      if (data.requires_followup && data.follow_up_prompt) {
        speak(data.follow_up_prompt, data.detected_script === 'devanagari' ? 'hi-IN' : 'en-IN');
      }
    } catch (err) {
      console.error('API Error:', err);
      setApiError(err.message || 'Could not connect to AwaazSetu API. Please make sure the backend server is running on http://127.0.0.1:8000.');
    } finally {
      setIsAnalyzing(false);
    }
  };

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

  const handleSelectCategory = (cat) => {
    if (!analysis) return;
    setAnalysis(prev => ({
      ...prev,
      category: cat,
      is_ambiguous: false,
      requires_category_selection: false,
      requires_followup: Boolean(!prev.location)
    }));
  };

  const handleProceedToReview = () => {
    setStep('review');
  };

  const handleConfirmRegistration = async (confirmedData) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(confirmedData)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to save complaint');
      }

      const saved = await res.json();
      setSavedComplaint(saved);
      setStep('success');
    } catch (err) {
      setApiError(err.message || 'Could not persist complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    resetTranscript();
    setAnalysis(null);
    setSavedComplaint(null);
    setStep('input');
    setApiError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Disclaimer Bar */}
      <div className="w-full bg-slate-900 text-slate-300 text-[11px] py-1.5 px-4 text-center border-b border-slate-800 flex items-center justify-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-sky-400" />
        <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
      </div>

      <main className="w-full max-w-2xl px-4 py-6 flex-1 flex flex-col">
        {/* Header */}
        <header className="text-center mb-5">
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold border-b-2 text-center transition-all ${
              activeTab === 'register'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Register Complaint (Voice/Text)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold border-b-2 text-center transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'dashboard'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListFilter className="w-4 h-4" />
            <span>Complaint History & Tracking</span>
          </button>
        </div>

        {/* Tab 1: Register Complaint */}
        {activeTab === 'register' && (
          <div className="space-y-4">
            {/* Welcome Greeting Card */}
            {step === 'input' && (
              <section className="bg-gradient-to-r from-sky-600 to-teal-600 text-white p-4 sm:p-5 rounded-2xl shadow-sm">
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
            )}

            {/* Language Switcher */}
            {step === 'input' && (
              <LanguageToggle
                currentLang={language}
                onLanguageChange={(newLang) => {
                  setLanguage(newLang);
                  if (isListening) stopListening();
                }}
              />
            )}

            {/* Error Alerts */}
            {speechError && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">{speechError.type.toUpperCase()}</p>
                  <p className="mt-0.5 leading-relaxed">{speechError.message}</p>
                </div>
              </div>
            )}

            {apiError && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start justify-between gap-2.5 text-xs text-amber-800">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Backend Connection Issue</p>
                    <p className="mt-0.5">{apiError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAnalyzeText()}
                  className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-semibold shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Step 1: Voice Input & Editable Transcript */}
            {step === 'input' && (
              <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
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
            )}

            {/* Step 2: Analyzed & Follow-up State */}
            {step === 'analyzed' && analysis && (
              <AnalysisCard
                analysis={analysis}
                onSpeak={(text, lang) => speak(text, lang)}
                isSpeaking={isSpeaking}
                hindiVoiceAvailable={hindiVoiceAvailable}
                onProvideLocation={handleProvideLocation}
                onSelectCategory={handleSelectCategory}
                onProceedToReview={handleProceedToReview}
              />
            )}

            {/* Step 3: Review & Explicit Confirmation */}
            {step === 'review' && analysis && (
              <ReviewConfirmCard
                draft={analysis}
                onConfirm={handleConfirmRegistration}
                onCancel={handleReset}
                isSubmitting={isSubmitting}
              />
            )}

            {/* Step 4: Success State */}
            {step === 'success' && savedComplaint && (
              <div className="bg-white rounded-2xl border border-emerald-200 p-6 text-center shadow-md space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Complaint Registered Successfully!
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Your complaint has been saved in AwaazSetu with reference code:
                  </p>
                  <div className="mt-3 inline-block px-4 py-2 bg-sky-50 border border-sky-200 rounded-xl font-mono text-lg font-extrabold text-sky-800">
                    {savedComplaint.id}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-1.5">
                  <p><strong>Title:</strong> {savedComplaint.title}</p>
                  <p><strong>Category:</strong> {savedComplaint.category}</p>
                  <p><strong>Location:</strong> {savedComplaint.location}</p>
                  <p><strong>Department:</strong> {savedComplaint.department}</p>
                  <p><strong>Urgency:</strong> {savedComplaint.urgency}</p>
                  <p><strong>Status:</strong> <span className="text-emerald-700 font-semibold">{savedComplaint.status}</span></p>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium text-left flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>Saved in AwaazSetu. Not yet submitted to any government department.</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('dashboard')}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs"
                  >
                    View in History Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs"
                  >
                    + Register Another Complaint
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: History Dashboard */}
        {activeTab === 'dashboard' && (
          <Dashboard
            onNewComplaintClick={() => {
              handleReset();
              setActiveTab('register');
            }}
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
