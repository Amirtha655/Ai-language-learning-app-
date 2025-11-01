import React from 'react';
import { motion } from 'framer-motion';

interface DifficultyIndicatorProps {
  currentDifficulty: number;
  exerciseDifficulty: number;
}

export const DifficultyIndicator: React.FC<DifficultyIndicatorProps> = ({
  currentDifficulty,
  exerciseDifficulty,
}) => {
  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty < 0.3) return 'Beginner';
    if (difficulty < 0.6) return 'Intermediate';
    return 'Advanced';
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 0.3) return 'bg-green-500';
    if (difficulty < 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-4">
        <div className="text-sm font-medium text-gray-600">Your Level:</div>
        <div className="flex items-center space-x-2">
          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${getDifficultyColor(currentDifficulty)}`}
              initial={{ width: 0 }}
              animate={{ width: `${currentDifficulty * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="text-sm font-semibold">
            {getDifficultyLabel(currentDifficulty)}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="text-sm font-medium text-gray-600">Exercise:</div>
        <div className="flex items-center space-x-2">
          <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${getDifficultyColor(exerciseDifficulty)}`}
              style={{ width: `${exerciseDifficulty * 100}%` }}
            />
          </div>
          <span className="text-sm font-semibold">
            {getDifficultyLabel(exerciseDifficulty)}
          </span>
        </div>
      </div>
    </div>
  );
};
