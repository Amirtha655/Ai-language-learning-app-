import React, { useState, useEffect } from 'react';

interface Language {
  code: string;
  name: string;
}

interface TranslationResult {
  original_text: string;
  translated_text: string;
  source_language: string;
  target_language: string;
  confidence?: number;
}

export const Translator: React.FC = () => {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('en');
  const [languages, setLanguages] = useState<Language[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);

  // Load supported languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/translator/languages');
        const data = await response.json();
        const langArray = Object.entries(data.languages).map(([code, name]) => ({
          code,
          name: name as string
        }));
        setLanguages(langArray);
      } catch (error) {
        console.error('Failed to load languages:', error);
        // Fallback languages
        setLanguages([
          { code: 'auto', name: 'Auto-detect' },
          { code: 'en', name: 'English' },
          { code: 'es', name: 'Spanish' },
          { code: 'fr', name: 'French' },
          { code: 'de', name: 'German' },
          { code: 'it', name: 'Italian' },
          { code: 'pt', name: 'Portuguese' },
          { code: 'zh', name: 'Chinese' },
          { code: 'ja', name: 'Japanese' },
          { code: 'ko', name: 'Korean' }
        ]);
      }
    };

    fetchLanguages();
  }, []);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/translator/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: sourceText,
          source_language: sourceLang,
          target_language: targetLang
        })
      });

      if (!response.ok) {
        throw new Error('Translation failed');
      }

      const result: TranslationResult = await response.json();
      setTranslatedText(result.translated_text);
      setConfidence(result.confidence || null);
    } catch (error) {
      console.error('Translation error:', error);
      setTranslatedText('Translation failed. Please try again.');
      setConfidence(null);
    } finally {
      setIsLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang !== 'auto') {
      setSourceLang(targetLang);
      setTargetLang(sourceLang);
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const clearText = () => {
    setSourceText('');
    setTranslatedText('');
    setConfidence(null);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">🌐 AI Translator</h2>
        <p className="text-gray-600">Translate text between different languages instantly</p>
      </div>

      {/* Language Selection */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={swapLanguages}
          disabled={sourceLang === 'auto'}
          className="mx-4 p-2 text-gray-500 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Swap languages"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </button>

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {languages.filter(lang => lang.code !== 'auto').map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Translation Areas */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Source Text</label>
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Enter text to translate..."
            className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
          <div className="text-sm text-gray-500 mt-1">
            {sourceText.length} characters
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Translation</label>
          <div className="relative">
            <textarea
              value={translatedText}
              readOnly
              placeholder="Translation will appear here..."
              className="w-full h-32 p-3 border border-gray-300 rounded-lg bg-gray-50 resize-none"
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>
          {confidence && (
            <div className="text-sm text-gray-500 mt-1">
              Confidence: {(confidence * 100).toFixed(1)}%
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={clearText}
          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Clear
        </button>

        <div className="space-x-3">
          <button
            onClick={handleTranslate}
            disabled={!sourceText.trim() || isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </div>

      {/* Quick Examples */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-800 mb-2">Quick Examples:</h3>
        <div className="flex flex-wrap gap-2">
          {[
            'Hello, how are you?',
            'Good morning',
            'Thank you very much',
            'Where is the library?',
            'I love learning languages'
          ].map((example, index) => (
            <button
              key={index}
              onClick={() => setSourceText(example)}
              className="px-3 py-1 text-sm bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:border-blue-300"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
