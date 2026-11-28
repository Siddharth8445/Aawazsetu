import React, { useState } from 'react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardOverview } from './components/DashboardOverview';
import { VoiceRegistrationWorkspace } from './components/VoiceRegistrationWorkspace';
import { ComplaintHistory } from './components/ComplaintHistory';

export default function App() {
  const [currentTab, setCurrentTab] = useState('dashboard'); // 'dashboard', 'new-complaint', 'history'
  const [language, setLanguage] = useState('hinglish'); // 'hi-IN', 'hinglish', or 'en-IN'
  const [step, setStep] = useState('input'); // 'input', 'analyzed', 'review', 'success'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [savedComplaint, setSavedComplaint] = useState(null);

  const recognitionLang = language === 'en-IN' ? 'en-IN' : 'hi-IN'; // Hindi and Hinglish use Hindi recognition; it copes better with mixed speech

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

      // Spoken reply if follow-up required
      if (data.requires_followup && data.follow_up_prompt) {
        speak(data.follow_up_prompt, data.detected_script === 'devanagari' ? 'hi-IN' : 'en-IN');
      }
    } catch (err) {
      console.error('API Error:', err);
      setApiError(err.message || 'Could not connect to AwaazSetu API. Please make sure backend is running on http://127.0.0.1:8000.');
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

  const handleResetFlow = () => {
    resetTranscript();
    setAnalysis(null);
    setSavedComplaint(null);
    setStep('input');
    setApiError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex">
      {/* 1. Left Sidebar Navigation (~240px) */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'new-complaint' && step === 'success') {
            handleResetFlow();
          }
        }}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* 2. Main Layout Container (Offset by sidebar on md+) */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-60">
        {/* Top Bar with Server Status and Language Selector */}
        <TopBar
          currentTab={currentTab}
          language={language}
          onLanguageChange={(newLang) => {
            setLanguage(newLang);
            if (isListening) stopListening();
          }}
          onOpenMobile={() => setMobileSidebarOpen(true)}
        />

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && (
            <DashboardOverview
              onNavigateNewComplaint={() => {
                handleResetFlow();
                setCurrentTab('new-complaint');
              }}
              onNavigateHistory={() => setCurrentTab('history')}
            />
          )}

          {currentTab === 'new-complaint' && (
            <VoiceRegistrationWorkspace
              step={step}
              language={language}
              isSupported={isSupported}
              isListening={isListening}
              transcript={transcript}
              interimTranscript={interimTranscript}
              speechError={speechError}
              permissionDenied={permissionDenied}
              apiError={apiError}
              isAnalyzing={isAnalyzing}
              isSubmitting={isSubmitting}
              analysis={analysis}
              savedComplaint={savedComplaint}
              isSpeaking={isSpeaking}
              hindiVoiceAvailable={hindiVoiceAvailable}
              onMicClick={handleMicClick}
              onTranscriptChange={(val) => setTranscript(val)}
              onResetTranscript={resetTranscript}
              onAnalyze={handleAnalyzeText}
              onProvideLocation={handleProvideLocation}
              onSelectCategory={handleSelectCategory}
              onProceedToReview={handleProceedToReview}
              onConfirmRegistration={handleConfirmRegistration}
              onResetFlow={handleResetFlow}
              onSpeak={speak}
              onViewHistory={() => setCurrentTab('history')}
            />
          )}

          {currentTab === 'history' && (
            <ComplaintHistory
              onNavigateNewComplaint={() => {
                handleResetFlow();
                setCurrentTab('new-complaint');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
