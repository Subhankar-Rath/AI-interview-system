import { useRef, useState, useCallback, useEffect } from 'react';

export default function useSpeech() {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [supported, setSupported] = useState(true);

  // Stable refs — never recreated
  const recognitionRef = useRef(null);
  const finalRef = useRef('');
  const isListeningRef = useRef(false); // mirrors isListening for use inside callbacks

  // Create the recognition object exactly once
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; ++i) {
        if (e.results[i].isFinal) {
          finalRef.current += e.results[i][0].transcript + ' ';
        } else {
          interim += e.results[i][0].transcript;
        }
      }
      setTranscript(finalRef.current + interim);
    };

    // Auto-restart when the engine cuts out (common in Chrome)
    rec.onend = () => {
      if (isListeningRef.current) {
        try { rec.start(); } catch (_) {}
      }
    };

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        isListeningRef.current = false;
        setIsListening(false);
      }
    };

    recognitionRef.current = rec;

    return () => {
      isListeningRef.current = false;
      try { rec.stop(); } catch (_) {}
    };
  }, []); // ← empty deps: create once, never recreate

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    finalRef.current = '';
    setTranscript('');
    isListeningRef.current = true;
    setIsListening(true);
    try { recognitionRef.current.start(); } catch (_) {}
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    isListeningRef.current = false;
    setIsListening(false);
    try { recognitionRef.current.stop(); } catch (_) {}
  }, []);

  const clearTranscript = useCallback(() => {
    finalRef.current = '';
    setTranscript('');
  }, []);

  return { transcript, isListening, supported, startListening, stopListening, clearTranscript };
}
