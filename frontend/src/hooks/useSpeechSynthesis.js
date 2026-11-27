import { useState, useEffect, useCallback, useRef } from 'react';

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [hindiVoiceAvailable, setHindiVoiceAvailable] = useState(true);
  const synthRef = useRef(null);
  const voicesRef = useRef([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      synthRef.current = window.speechSynthesis;

      const updateVoices = () => {
        const voices = synthRef.current.getVoices();
        voicesRef.current = voices;
        const hasHindi = voices.some(v => v.lang.toLowerCase().startsWith('hi'));
        setHindiVoiceAvailable(hasHindi);
      };

      updateVoices();
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = updateVoices;
      }
    }
  }, []);

  const speak = useCallback((text, lang = 'hi-IN') => {
    if (!synthRef.current || !text) return;

    synthRef.current.cancel();

    // Check voice support for Hindi
    if (lang.toLowerCase().startsWith('hi') && !hindiVoiceAvailable) {
      console.warn('Hindi voice pack not found in browser/OS; skipping synthesized audio.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    // Pick matching voice if available
    const matchingVoice = voicesRef.current.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis error:', e);
      setIsSpeaking(false);
    };

    synthRef.current.speak(utterance);
  }, [hindiVoiceAvailable]);

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    hindiVoiceAvailable,
    speak,
    stop,
  };
}
