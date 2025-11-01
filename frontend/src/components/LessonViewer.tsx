import React, { useState } from 'react';
import { Lesson, Exercise } from '../data/lessons.ts';
import { RealTimeFeedback } from './RealTimeFeedback.tsx';
import { SpeechExercise } from './SpeechExercise.tsx';

interface LessonViewerProps {
  lesson: Lesson;
  onComplete: () => void;
  onBack: () => void;
}

export const LessonViewer: React.FC<LessonViewerProps> = ({ lesson, onComplete, onBack }) => {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<any>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [streak, setStreak] = useState(7);
  const [userLevel, setUserLevel] = useState('Beginner');
  const [userProgress, setUserProgress] = useState(3);

  const currentExercise = lesson.exercises[currentExerciseIndex];
  const progress = ((currentExerciseIndex + 1) / lesson.exercises.length) * 100;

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
          current_difficulty: 0.5,
          user_id: 'demo-user'
        })
      });

      if (response.ok) {
        const result = await response.json();
        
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
        setIsCorrect(result.is_correct);
        
        if (result.is_correct) {
          setStreak(prev => prev + 1);
          setCompletedExercises(prev => new Set([...prev, currentExerciseIndex]));
        }
      }
    } catch (error) {
      console.error('Error evaluating answer:', error);
      // Fallback feedback
      const correct = userAnswer.toLowerCase().trim() === currentExercise.correctAnswer.toLowerCase().trim();
      setIsCorrect(correct);
      setFeedback({
        isCorrect: correct,
        message: correct ? 'Correct!' : `The correct answer is: "${currentExercise.correctAnswer}"`,
        points: correct ? 15 : 5,
        encouragement: correct ? 'Great job!' : 'Keep practicing!'
      });
      
      if (correct) {
        setCompletedExercises(prev => new Set([...prev, currentExerciseIndex]));
      }
    }
    
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (currentExerciseIndex < lesson.exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
      resetExercise();
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
      resetExercise();
    }
  };

  const resetExercise = () => {
    setUserAnswer('');
    setShowFeedback(false);
    setIsSubmitted(false);
    setFeedback(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const ProgressBar = ({ progress, maxProgress = 10, color = 'blue' }: { progress: number; maxProgress?: number; color?: string }) => (
    <div className="flex-1 bg-gray-200 rounded-full h-2">
      <div 
        className={`bg-${color}-600 h-2 rounded-full transition-all duration-500`}
        style={{ width: `${(progress / maxProgress) * 100}%` }}
      />
    </div>
  );

  const renderExercise = () => {
    switch (currentExercise.type) {
      case 'multiple-choice':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                {currentExercise.question}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentExercise.options?.map((option, index) => (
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
                      <div className="text-blue-600 font-bold text-sm">[SELECTED]</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 'translation':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Translate this:
              </h2>
              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400 mb-8">
                <p className="text-2xl text-blue-800 font-medium">
                  "{currentExercise.question}"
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
          </div>
        );

      case 'pronunciation':
      case 'reading':
        return (
          <div className="space-y-6">
            <SpeechExercise
              paragraph={currentExercise.paragraph || currentExercise.question}
              expectedWords={currentExercise.expectedWords || []}
              language={lesson.language}
              onComplete={(results) => {
                const accuracy = results.accuracy;
                const correct = accuracy >= 70; // 70% accuracy threshold
                setIsCorrect(correct);
                setFeedback({
                  isCorrect: correct,
                  message: correct ? 
                    `Great pronunciation! ${accuracy}% accuracy` : 
                    `Keep practicing! ${accuracy}% accuracy. Focus on: ${results.missedWords.join(', ')}`,
                  points: Math.round(accuracy / 10),
                  encouragement: correct ? 'Excellent speaking!' : 'Keep practicing your pronunciation!'
                });
                setShowFeedback(true);
                setIsSubmitted(true);
                
                if (correct) {
                  setCompletedExercises(prev => new Set([...prev, currentExerciseIndex]));
                }
              }}
            />
          </div>
        );

      case 'fill-blank':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                Fill in the blank:
              </h2>
              <div className="bg-green-50 p-6 rounded-lg border-l-4 border-green-400 mb-8">
                <p className="text-xl text-green-800 font-medium">
                  {currentExercise.question}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Your answer:
              </label>
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your answer here..."
                disabled={isSubmitted}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 text-lg"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <p className="text-lg font-medium">{currentExercise.question}</p>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isSubmitted}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              placeholder="Type your answer here..."
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Header with Progress */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <button
                onClick={onBack}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back to Lessons
              </button>
              <div className="text-xl font-bold text-blue-600">🧠 AI LangLearn</div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="text-orange-500">🔥</span>
                <span className="font-semibold">{streak} day streak</span>
              </div>
              <span className="text-sm text-gray-500">
                {lesson.language} • {lesson.level}
              </span>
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
              <span className="text-sm font-medium text-gray-600">Lesson Progress:</span>
              <ProgressBar progress={currentExerciseIndex + 1} maxProgress={lesson.exercises.length} color="green" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Lesson Info */}
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h1 className="text-2xl font-bold mb-2">{lesson.title}</h1>
            <p className="text-gray-600 mb-4">{lesson.description}</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Exercise {currentExerciseIndex + 1} of {lesson.exercises.length}
            </p>
          </div>

          {/* Exercise Content */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            {renderExercise()}
            
            {/* Submit Button - only show for non-speech exercises */}
            {!showFeedback && currentExercise.type !== 'pronunciation' && currentExercise.type !== 'reading' && (
              <div className="text-center pt-6">
                <button
                  onClick={handleSubmit}
                  disabled={!userAnswer.trim() || isSubmitted}
                  className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg"
                >
                  Submit Answer
                </button>
              </div>
            )}

            {/* Navigation Buttons (after submission) */}
            {showFeedback && (
              <div className="flex justify-center space-x-4 pt-6">
                <button
                  onClick={handleNext}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {currentExerciseIndex < lesson.exercises.length - 1 ? 'Next Exercise' : 'Complete Lesson'}
                </button>
                <button
                  onClick={resetExercise}
                  className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Exercise Progress Dots */}
            <div className="flex justify-center space-x-2 pt-6">
              {lesson.exercises.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full ${
                    index === currentExerciseIndex
                      ? 'bg-blue-600'
                      : completedExercises.has(index)
                      ? 'bg-green-500'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Hints Section */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-medium text-yellow-800 mb-2">💡 Explanation:</h3>
            <p className="text-sm text-yellow-700">{currentExercise.explanation}</p>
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
