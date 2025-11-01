import React, { useState } from 'react';
import { RealTimeFeedback } from './RealTimeFeedback.tsx';

interface Exercise {
  id: number;
  type: 'translation' | 'multiple_choice' | 'speaking';
  content: {
    sentence?: string;
    options?: string[];
    audio_url?: string;
  };
  correctAnswer: string;
  difficulty: number;
}

interface ExerciseInterfaceProps {
  exercise?: Exercise;
  sessionId?: number;
  onComplete?: (correct: boolean) => void;
}

export const ExerciseInterface: React.FC<ExerciseInterfaceProps> = ({
  exercise,
  sessionId,
  onComplete,
}) => {
  // Default exercises for demo
  const exercises: Exercise[] = [
    {
      id: 1,
      type: 'translation',
      content: { sentence: 'Hello, how are you?' },
      correctAnswer: 'Hola, ¿cómo estás?',
      difficulty: 0.6
    },
    {
      id: 2,
      type: 'multiple_choice',
      content: { 
        sentence: 'What is \'cat\' in Spanish?',
        options: ['A. perro', 'B. gato', 'C. pájaro', 'D. pez']
      },
      correctAnswer: 'B. gato',
      difficulty: 0.4
    }
  ];

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const defaultExercise = exercises[currentExerciseIndex];

  const currentExercise = exercise || defaultExercise;
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [streak, setStreak] = useState(7);
  const [userLevel, setUserLevel] = useState('Intermediate');
  const [userProgress, setUserProgress] = useState(8);
  const [exerciseProgress, setExerciseProgress] = useState(6);

  const handleSubmit = async () => {
    if (!userAnswer.trim() || isSubmitted) return;

    setIsSubmitted(true);
    
    try {
      // Call backend feedback API
      const response = await fetch('http://localhost:8000/api/feedback/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_answer: userAnswer,
          correct_answer: currentExercise.correctAnswer,
          exercise_type: currentExercise.type,
          current_difficulty: currentExercise.difficulty,
          user_id: 'demo-user'
        })
      });

      if (response.ok) {
        const result = await response.json();
        
        // Convert backend response to frontend format
        const feedbackData = {
          isCorrect: result.is_correct,
          message: result.message,
          points: result.points,
          encouragement: result.encouragement,
          difficultyChange: result.difficulty_change ? {
            from: result.difficulty_change.from_level,
            to: result.difficulty_change.to_level,
            fromLevel: result.difficulty_change.from_numeric,
            toLevel: result.difficulty_change.to_numeric
          } : undefined
        };

        setFeedback(feedbackData);
        
        // Update streak and progress
        if (result.is_correct) {
          setStreak(prev => prev + 1);
          setExerciseProgress(prev => Math.min(10, prev + 1));
        }
        
        if (onComplete) {
          setTimeout(() => onComplete(result.is_correct), 4000);
        }
      }
    } catch (error) {
      console.error('Error evaluating answer:', error);
      // Fallback feedback
      const isCorrect = userAnswer.toLowerCase().trim() === currentExercise.correctAnswer.toLowerCase().trim();
      setFeedback({
        isCorrect,
        message: isCorrect ? 'Correct!' : `The correct answer is: "${currentExercise.correctAnswer}"`,
        points: isCorrect ? 15 : 5,
        encouragement: isCorrect ? 'Great job!' : 'Keep practicing!'
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const resetExercise = () => {
    setUserAnswer('');
    setFeedback(null);
    setIsSubmitted(false);
  };

  const nextExercise = () => {
    setCurrentExerciseIndex(prev => (prev + 1) % exercises.length);
    resetExercise();
  };

  const renderMultipleChoice = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          {currentExercise.content.sentence}
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {currentExercise.content.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => setUserAnswer(option)}
            disabled={isSubmitted}
            className={`p-4 text-left border-2 rounded-lg transition-all duration-200 ${
              userAnswer === option
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">{option}</span>
              {userAnswer === option && (
                <div className="text-blue-600 font-bold">[SELECTED]</div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const ProgressBar = ({ progress, maxProgress = 10, color = 'blue' }: { progress: number; maxProgress?: number; color?: string }) => (
    <div className="flex-1 bg-gray-200 rounded-full h-2">
      <div 
        className={`bg-${color}-600 h-2 rounded-full transition-all duration-500`}
        style={{ width: `${(progress / maxProgress) * 100}%` }}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <div className="text-xl font-bold text-blue-600">🧠 AI LangLearn</div>
              <span className="text-gray-600">Exercise</span>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="text-orange-500">🔥</span>
                <span className="font-semibold">{streak} day streak</span>
              </div>
              <button className="text-gray-600 hover:text-gray-800">Logout</button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicators */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-gray-600">Your Level: {userLevel}</span>
              <ProgressBar progress={userProgress} color="blue" />
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-gray-600">Exercise:</span>
              <ProgressBar progress={exerciseProgress} color="green" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Exercise Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8">
            
            {/* Exercise Content */}
            <div className="space-y-6">
              {currentExercise.type === 'translation' ? (
                <>
                  <div className="text-center">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                      Translate this sentence:
                    </h2>
                    <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400 mb-8">
                      <p className="text-2xl text-blue-800 font-medium">
                        "{currentExercise.content.sentence}"
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Enter your translation:
                    </label>
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Enter your translation..."
                      disabled={isSubmitted}
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none h-24 disabled:bg-gray-100 text-lg"
                    />
                    <div className="text-sm text-gray-500">
                      {userAnswer.length} characters • Press Enter to submit
                    </div>
                  </div>
                </>
              ) : (
                renderMultipleChoice()
              )}

              {/* Submit Button */}
              <div className="text-center pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={!userAnswer.trim() || isSubmitted}
                  className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg"
                >
                  Submit Answer
                </button>
              </div>

              {/* Navigation Buttons (after submission) */}
              {isSubmitted && (
                <div className="flex justify-center space-x-4 pt-2">
                  <button
                    onClick={nextExercise}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Next Exercise
                  </button>
                  <button
                    onClick={resetExercise}
                    className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* Exercise Type Indicator */}
              <div className="text-center pt-4">
                <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
                  <span>Exercise {currentExerciseIndex + 1} of {exercises.length}</span>
                  <span>•</span>
                  <span className="capitalize">{currentExercise.type.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hints Section */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-medium text-yellow-800 mb-2">💡 Hints:</h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              {currentExercise.type === 'translation' ? (
                <>
                  <li>• Pay attention to the greeting format</li>
                  <li>• Remember Spanish question marks (¿ ?)</li>
                  <li>• Consider formal vs informal "you"</li>
                </>
              ) : (
                <>
                  <li>• Think about common household animals</li>
                  <li>• "Gato" is the Spanish word for cat</li>
                  <li>• "Perro" means dog, "pájaro" means bird</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Real-time Feedback */}
      <RealTimeFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />
    </div>
  );
};
