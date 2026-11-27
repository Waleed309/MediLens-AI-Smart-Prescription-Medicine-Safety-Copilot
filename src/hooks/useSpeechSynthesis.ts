import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/prescription';

interface UseSpeechSynthesisResult {
  isSupported: boolean;
  isSpeaking: boolean;
  error: string | null;
  speak: (text: string, language: Language) => void;
  stop: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisResult {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, language: Language) => {
      if (!isSupported) {
        setError('Speech synthesis is not supported in this browser.');
        return;
      }
      setError(null);
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLangCode = language === 'ur' ? 'ur-PK' : 'en-US';
      utterance.lang = targetLangCode;
      utterance.rate = 0.94;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const prefix = language === 'ur' ? 'ur' : 'en';
        const matched =
          voices.find((v) => v.lang.toLowerCase() === targetLangCode.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (matched) {
          utterance.voice = matched;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    },
    [isSupported]
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return { isSupported, isSpeaking, error, speak, stop };
}
