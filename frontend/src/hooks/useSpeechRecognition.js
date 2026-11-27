import { useState, useEffect, useRef, useCallback } from 'react';

export function useSpeechRecognition({ language = 'en-IN', onResult } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognition = typeof window !== 'undefined'
    ? (window.SpeechRecognition || window.webkitSpeechRecognition)
    : null;

  const isSupported = Boolean(SpeechRecognition);

  useEffect(() => {
    if (!isSupported) {
      setError({
        type: 'unsupported',
        message: 'Your browser does not support voice recognition. Please use Google Chrome or type your complaint manually.'
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      setPermissionDenied(false);
    };

    recognition.onresult = (event) => {
      let finalStr = '';
      let interimStr = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalStr += result[0].transcript + ' ';
        } else {
          interimStr += result[0].transcript;
        }
      }

      setInterimTranscript(interimStr);
      if (finalStr) {
        setTranscript((prev) => {
          const updated = (prev ? prev.trim() + ' ' : '') + finalStr.trim();
          if (onResult) onResult(updated);
          return updated;
        });
      }
    };

    recognition.onerror = (event) => {
      console.warn('SpeechRecognition error:', event.error);
      if (event.error === 'not-allowed') {
        setPermissionDenied(true);
        setError({
          type: 'permission_denied',
          message: 'Microphone permission was denied. Please allow microphone access in your browser settings or use manual typing.'
        });
      } else if (event.error === 'no-speech') {
        setError({
          type: 'no_speech',
          message: 'Maaf kijiye, main aapki baat clearly samajh nahi paaya. Kripya dobara boliye ya text type kijiye.'
        });
      } else if (event.error === 'audio-capture') {
        setError({
          type: 'no_microphone',
          message: 'No microphone found on your device. Please plug in a microphone or type your complaint.'
        });
      } else {
        setError({
          type: event.error,
          message: `Speech recognition issue: ${event.error}. Please retry or type manually.`
        });
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
    };

    return () => {
      try {
        recognition.stop();
      } catch (e) {
        // cleanup safe
      }
    };
  }, [isSupported, language, onResult]);

  const startListening = useCallback(() => {
    setError(null);
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.lang = language;
      recognitionRef.current.start();
    } catch (e) {
      console.warn('Already started or error starting recognition:', e);
    }
  }, [language]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (e) {
      console.warn('Error stopping recognition:', e);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  return {
    isSupported,
    isListening,
    transcript,
    setTranscript,
    interimTranscript,
    error,
    permissionDenied,
    startListening,
    stopListening,
    resetTranscript,
  };
}
