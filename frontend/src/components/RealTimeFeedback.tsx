import React, { useState, useEffect } from 'react';

interface FeedbackData {
  isCorrect: boolean;
  message: string;
  points: number;
  difficultyChange?: {
    from: string;
    to: string;
    fromLevel: number;
    toLevel: number;
  };
  encouragement?: string;
}

interface RealTimeFeedbackProps {
  feedback: FeedbackData | null;
  onClose: () => void;
  autoClose?: boolean;
  duration?: number;
}

export const RealTimeFeedback: React.FC<RealTimeFeedbackProps> = ({
  feedback,
  onClose,
  autoClose = true,
  duration = 4000
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (feedback) {
      setIsVisible(true);
      if (feedback.isCorrect) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }

      if (autoClose) {
        const timer = setTimeout(() => {
          setIsVisible(false);
          setTimeout(onClose, 300);
        }, duration);
        return () => clearTimeout(timer);
      }
    }
  }, [feedback, autoClose, duration, onClose]);

  if (!feedback) return null;

  const DifficultyBar = ({ level, maxLevel = 10, label }: { level: number; maxLevel?: number; label: string }) => (
    <div className="flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-600">{label}</span>
      <div className="flex-1 bg-gray-200 rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${(level / maxLevel) * 100}%` }}
        />
      </div>
      <span className="text-sm text-gray-500">{level}/{maxLevel}</span>
    </div>
  );

  const ConfettiParticle = ({ delay }: { delay: number }) => (
    <div 
      className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-bounce"
      style={{
        left: `${Math.random() * 100}%`,
        animationDelay: `${delay}ms`,
        animationDuration: '2s'
      }}
    />
  );

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300 ${
      isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
    }`}>
      <div className={`max-w-md w-full mx-4 bg-white rounded-xl shadow-2xl transform transition-all duration-300 ${
        isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
      }`}>
        
        {/* Confetti Effect */}
        {showConfetti && feedback.isCorrect && (
          <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <ConfettiParticle key={i} delay={i * 100} />
            ))}
          </div>
        )}

        {/* Header */}
        <div className={`text-center py-6 px-6 rounded-t-xl ${
          feedback.isCorrect 
            ? 'bg-gradient-to-r from-green-400 to-green-600 text-white' 
            : 'bg-gradient-to-r from-red-400 to-red-600 text-white'
        }`}>
          <div className="text-4xl mb-2">
            {feedback.isCorrect ? '✅' : '❌'}
          </div>
          <h2 className="text-2xl font-bold">
            {feedback.isCorrect ? 'Correct!' : 'Not Quite Right'}
          </h2>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {/* Encouragement Message */}
          <div className={`p-4 rounded-lg border-l-4 ${
            feedback.isCorrect 
              ? 'bg-green-50 border-green-400' 
              : 'bg-orange-50 border-orange-400'
          }`}>
            <div className="flex items-start">
              <div className="text-2xl mr-3">
                {feedback.isCorrect ? '🎉' : '💡'}
              </div>
              <div>
                <p className="font-semibold text-gray-800 mb-1">
                  {feedback.isCorrect ? 'Great Job!' : 'Keep Learning!'}
                </p>
                <p className="text-gray-600">
                  {feedback.encouragement || feedback.message}
                </p>
                {feedback.isCorrect && (
                  <div className="text-2xl mt-2">🎊</div>
                )}
              </div>
            </div>
          </div>

          {/* Difficulty Change */}
          {feedback.difficultyChange && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-blue-800 mb-3">
                Difficulty {feedback.isCorrect ? 'increased' : 'adjusted'} from {feedback.difficultyChange.from} to {feedback.difficultyChange.to}!
              </p>
              
              <div className="space-y-2">
                <DifficultyBar 
                  level={feedback.difficultyChange.fromLevel} 
                  label="Previous" 
                />
                <div className="flex justify-center">
                  <div className="text-blue-600 animate-bounce">↓</div>
                </div>
                <DifficultyBar 
                  level={feedback.difficultyChange.toLevel} 
                  label="Current" 
                />
              </div>
            </div>
          )}

          {/* Points Earned */}
          {feedback.points > 0 && (
            <div className="text-center">
              <div className={`inline-flex items-center px-4 py-2 rounded-full ${
                feedback.isCorrect 
                  ? 'bg-yellow-100 text-yellow-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                <span className="text-lg mr-2">⭐</span>
                <span className="font-bold">+{feedback.points} points earned!</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center space-x-3 pt-4">
            <button
              onClick={() => {
                setIsVisible(false);
                setTimeout(onClose, 300);
              }}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Demo component to test the feedback
export const FeedbackDemo: React.FC = () => {
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);

  const showCorrectFeedback = () => {
    setFeedback({
      isCorrect: true,
      message: "Perfect translation!",
      points: 15,
      difficultyChange: {
        from: "Intermediate",
        to: "Advanced",
        fromLevel: 6,
        toLevel: 8
      },
      encouragement: "Great job! You're making excellent progress!"
    });
  };

  const showIncorrectFeedback = () => {
    setFeedback({
      isCorrect: false,
      message: "The correct answer is 'Hola, ¿cómo estás?'",
      points: 5,
      encouragement: "Don't worry! Learning takes practice. Try focusing on verb conjugations."
    });
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Real-time Feedback Demo</h2>
      <div className="space-y-3">
        <button
          onClick={showCorrectFeedback}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700"
        >
          Show Correct Answer Feedback
        </button>
        <button
          onClick={showIncorrectFeedback}
          className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
        >
          Show Incorrect Answer Feedback
        </button>
      </div>

      <RealTimeFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />
    </div>
  );
};
