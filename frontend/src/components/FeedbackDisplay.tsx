import React from 'react';
import { motion } from 'framer-motion';

interface FeedbackDisplayProps {
  feedback: any;
  isCorrect: boolean | null;
  correctAnswer?: any;
}

export const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({
  feedback,
  isCorrect,
  correctAnswer,
}) => {
  const renderFeedbackContent = () => {
    switch (feedback.type) {
      case 'hint':
        return (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
            <div className="flex items-center">
              <div className="text-yellow-600 mr-3">💡</div>
              <div>
                <h4 className="font-semibold text-yellow-800">Hint</h4>
                <p className="text-yellow-700">{feedback.content}</p>
              </div>
            </div>
          </div>
        );

      case 'micro_lesson':
        return (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
            <div className="flex items-start">
              <div className="text-blue-600 mr-3 mt-1">📚</div>
              <div>
                <h4 className="font-semibold text-blue-800 mb-2">{feedback.title}</h4>
                <p className="text-blue-700 mb-3">{feedback.content}</p>
                {feedback.interactive && (
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                    Got it!
                  </button>
                )}
              </div>
            </div>
          </div>
        );

      case 'practice_drill':
        return (
          <div className="bg-purple-50 border-l-4 border-purple-400 p-4 rounded-r-lg">
            <div className="flex items-start">
              <div className="text-purple-600 mr-3 mt-1">🎯</div>
              <div>
                <h4 className="font-semibold text-purple-800 mb-2">Practice Time</h4>
                <p className="text-purple-700 mb-3">Let's practice {feedback.target_skill}</p>
                <div className="space-y-2">
                  {feedback.exercises?.slice(0, 2).map((exercise: any, index: number) => (
                    <div key={index} className="p-3 bg-white rounded border">
                      <p className="text-sm">{exercise.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'encouragement':
        return (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
            <div className="flex items-center">
              <div className="text-green-600 mr-3">🎉</div>
              <div>
                <h4 className="font-semibold text-green-800">Great Job!</h4>
                <p className="text-green-700">{feedback.content}</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4"
    >
      {/* Correctness Indicator */}
      <div className={`p-4 rounded-lg text-center ${
        isCorrect 
          ? 'bg-green-100 text-green-800 border border-green-300'
          : 'bg-red-100 text-red-800 border border-red-300'
      }`}>
        <div className="text-2xl mb-2">
          {isCorrect ? '✅' : '❌'}
        </div>
        <p className="font-semibold">
          {isCorrect ? 'Correct!' : 'Not quite right'}
        </p>
        {!isCorrect && correctAnswer && (
          <p className="mt-2 text-sm">
            Correct answer: <span className="font-medium">{correctAnswer}</span>
          </p>
        )}
      </div>

      {/* RL-Generated Feedback */}
      {feedback && renderFeedbackContent()}

      {/* Celebration Animation for Correct Answers */}
      {isCorrect && feedback?.animation === 'celebration' && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          className="text-center"
        >
          <div className="text-6xl">🎊</div>
        </motion.div>
      )}
    </motion.div>
  );
};
