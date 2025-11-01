import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface SpeechRecognitionProps {
  targetPhrase: string;
  onResult: (result: { transcript: string; confidence: number; accuracy: number }) => void;
  disabled?: boolean;
}

export const SpeechRecognition: React.FC<SpeechRecognitionProps> = ({
  targetPhrase,
  onResult,
  disabled = false,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError('Speech recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'es-ES'; // Spanish - would be dynamic based on target language

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event: any) => {
      const result = event.results[0];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;
      
      setTranscript(transcript);
      setConfidence(confidence);

      if (result.isFinal) {
        const accuracy = calculateAccuracy(transcript, targetPhrase);
        onResult({ transcript, confidence, accuracy });
        setIsListening(false);
      }
    };

    recognition.onerror = (event: any) => {
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [targetPhrase, onResult]);

  const calculateAccuracy = (spoken: string, target: string): number => {
    // Simple word-based accuracy calculation
    const spokenWords = spoken.toLowerCase().split(' ');
    const targetWords = target.toLowerCase().split(' ');
    
    let matches = 0;
    const maxLength = Math.max(spokenWords.length, targetWords.length);
    
    for (let i = 0; i < Math.min(spokenWords.length, targetWords.length); i++) {
      if (spokenWords[i] === targetWords[i]) {
        matches++;
      }
    }
    
    return matches / maxLength;
  };

  const startListening = () => {
    if (recognitionRef.current && !disabled) {
      setTranscript('');
      setConfidence(0);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  if (error) {
    return (
      <div className="text-center p-6 bg-red-50 rounded-lg border border-red-200">
        <div className="text-red-600 mb-2">🎤❌</div>
        <p className="text-red-700">{error}</p>
        <p className="text-sm text-red-600 mt-2">
          Please use a supported browser or type your answer instead.
        </p>
      </div>
    );
  }

  return (
    <div className="text-center space-y-4">
      {/* Microphone Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={isListening ? stopListening : startListening}
        disabled={disabled}
        className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-colors ${
          isListening
            ? 'bg-red-500 text-white animate-pulse'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {isListening ? '🔴' : '🎤'}
      </motion.button>

      {/* Status Text */}
      <p className="text-sm text-gray-600">
        {isListening ? 'Listening... Speak now!' : 'Click to start recording'}
      </p>

      {/* Live Transcript */}
      {transcript && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-gray-50 rounded-lg border"
        >
          <p className="text-sm text-gray-600 mb-1">You said:</p>
          <p className="font-medium">{transcript}</p>
          {confidence > 0 && (
            <div className="mt-2 flex items-center space-x-2">
              <span className="text-xs text-gray-500">Confidence:</span>
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden max-w-24">
                <div
                  className="h-full bg-green-500"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">{Math.round(confidence * 100)}%</span>
            </div>
          )}
        </motion.div>
      )}

      {/* Pronunciation Tips */}
      <div className="text-xs text-gray-500 max-w-md mx-auto">
        <p>💡 Tip: Speak clearly and at a normal pace for best results</p>
      </div>
    </div>
  );
};
