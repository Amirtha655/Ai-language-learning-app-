import React, { useState, useRef, useEffect } from 'react';

interface SpeechExerciseProps {
  paragraph: string;
  expectedWords: string[];
  onComplete: (results: SpeechResults) => void;
  language: string;
}

interface SpeechResults {
  spokenText: string;
  correctWords: string[];
  incorrectWords: string[];
  missedWords: string[];
  accuracy: number;
}

export const SpeechExercise: React.FC<SpeechExerciseProps> = ({
  paragraph,
  expectedWords,
  onComplete,
  language
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [results, setResults] = useState<SpeechResults | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognition();
      
      // Configure speech recognition
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      // Set language based on lesson language
      switch (language.toLowerCase()) {
        case 'spanish':
          recognitionRef.current.lang = 'es-ES';
          break;
        case 'french':
          recognitionRef.current.lang = 'fr-FR';
          break;
        case 'german':
          recognitionRef.current.lang = 'de-DE';
          break;
        default:
          recognitionRef.current.lang = 'en-US';
      }

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Update transcript with both final and interim results
        setTranscript(finalTranscript || interimTranscript);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [language]);

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      setTranscript('');
      setResults(null);
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
      
      // Auto-analyze results after a short delay to ensure transcript is captured
      setTimeout(() => {
        analyzeResults();
      }, 1000);
    }
  };

  const analyzeResults = () => {
    const currentTranscript = transcript.trim();
    console.log('Analyzing transcript:', currentTranscript);
    console.log('Expected words:', expectedWords);
    
    if (!currentTranscript) {
      console.log('No transcript available - showing fallback results');
      // Show fallback results even if no transcript
      const speechResults: SpeechResults = {
        spokenText: 'No speech detected',
        correctWords: [],
        incorrectWords: [],
        missedWords: expectedWords,
        accuracy: 0
      };
      setResults(speechResults);
      onComplete(speechResults);
      return;
    }

    // Normalize text for comparison
    const normalizeText = (text: string) => 
      text.toLowerCase()
          .replace(/[¿¡.,!?;:]/g, '')
          .replace(/\s+/g, ' ')
          .trim();

    const spokenWords = normalizeText(currentTranscript).split(' ').filter(word => word.length > 0);
    const expectedNormalized = expectedWords.map(word => normalizeText(word));
    
    console.log('Spoken words:', spokenWords);
    console.log('Expected normalized:', expectedNormalized);
    
    const correctWords: string[] = [];
    const incorrectWords: string[] = [];
    const missedWords: string[] = [];

    // Check which expected words were spoken correctly
    expectedNormalized.forEach((expectedWord, index) => {
      const found = spokenWords.some(spokenWord => 
        spokenWord === expectedWord || 
        spokenWord.includes(expectedWord) ||
        expectedWord.includes(spokenWord) ||
        Math.abs(spokenWord.length - expectedWord.length) <= 2 // Allow for slight variations
      );
      
      if (found) {
        correctWords.push(expectedWords[index]);
      } else {
        missedWords.push(expectedWords[index]);
      }
    });

    // Check for incorrectly pronounced words (words not in expected list)
    spokenWords.forEach(spokenWord => {
      if (spokenWord.length > 1 && !expectedNormalized.some(expected => 
        expected === spokenWord || 
        expected.includes(spokenWord) ||
        spokenWord.includes(expected) ||
        Math.abs(spokenWord.length - expected.length) <= 2
      )) {
        incorrectWords.push(spokenWord);
      }
    });

    const accuracy = expectedWords.length > 0 ? Math.round((correctWords.length / expectedWords.length) * 100) : 0;

    const speechResults: SpeechResults = {
      spokenText: currentTranscript,
      correctWords,
      incorrectWords,
      missedWords,
      accuracy
    };

    console.log('Speech results:', speechResults);
    setResults(speechResults);
    onComplete(speechResults);
  };

  if (!isSupported) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-semibold mb-2">🎤 Speech Recognition Not Available</h3>
        <p className="text-red-700 text-sm">
          Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari for the best experience.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Paragraph to read */}
      <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400">
        <h3 className="text-blue-800 font-semibold mb-3">📖 Read this aloud:</h3>
        <p className="text-xl text-blue-900 leading-relaxed font-medium">
          {paragraph}
        </p>
      </div>

      {/* Recording controls */}
      <div className="text-center space-y-4">
        <div className="flex justify-center space-x-4">
          <button
            onClick={startRecording}
            disabled={isRecording}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              isRecording 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isRecording ? '🎤 Recording...' : '🎤 Start Recording'}
          </button>
          
          <button
            onClick={stopRecording}
            disabled={!isRecording}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              !isRecording 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            ⏹️ Stop
          </button>
        </div>

        {isRecording && (
          <div className="flex items-center justify-center space-x-2 text-red-600">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Listening...</span>
          </div>
        )}
      </div>

      {/* Transcript display */}
      {(transcript || !isRecording) && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold text-gray-700 mb-2">What you said:</h4>
          <p className="text-gray-800 italic">
            {transcript ? `"${transcript}"` : 'No speech detected yet...'}
          </p>
          
          {!results && !isRecording && (
            <button
              onClick={analyzeResults}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Analyze Pronunciation
            </button>
          )}
        </div>
      )}

      {/* Results display */}
      {results && (
        <div className="bg-white border rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">📊 Pronunciation Results</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-bold ${
              results.accuracy >= 80 ? 'bg-green-100 text-green-800' :
              results.accuracy >= 60 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {results.accuracy}% Accuracy
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Correct words */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">
                ✅ Correct ({results.correctWords.length})
              </h4>
              <div className="space-y-1">
                {results.correctWords.map((word, index) => (
                  <span key={index} className="inline-block bg-green-200 text-green-800 px-2 py-1 rounded text-sm mr-1 mb-1">
                    {word}
                  </span>
                ))}
              </div>
            </div>

            {/* Missed words */}
            {results.missedWords.length > 0 && (
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-800 mb-2">
                  ❌ Missed ({results.missedWords.length})
                </h4>
                <div className="space-y-1">
                  {results.missedWords.map((word, index) => (
                    <span key={index} className="inline-block bg-red-200 text-red-800 px-2 py-1 rounded text-sm mr-1 mb-1">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Incorrect words */}
            {results.incorrectWords.length > 0 && (
              <div className="bg-orange-50 p-4 rounded-lg">
                <h4 className="font-semibold text-orange-800 mb-2">
                  ⚠️ Unclear ({results.incorrectWords.length})
                </h4>
                <div className="space-y-1">
                  {results.incorrectWords.map((word, index) => (
                    <span key={index} className="inline-block bg-orange-200 text-orange-800 px-2 py-1 rounded text-sm mr-1 mb-1">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Feedback message */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-blue-800">
              {results.accuracy >= 90 ? '🎉 Excellent pronunciation! You\'re doing great!' :
               results.accuracy >= 70 ? '👍 Good job! Keep practicing the missed words.' :
               results.accuracy >= 50 ? '📚 Not bad! Focus on the words you missed and try again.' :
               '💪 Keep practicing! Try speaking more slowly and clearly.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
