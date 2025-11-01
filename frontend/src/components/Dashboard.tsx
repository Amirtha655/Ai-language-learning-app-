import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { RootState } from '../store/store';
import { getUserState } from '../store/slices/rlSlice';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

export const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { currentDifficulty, recentAccuracy, streakCount, mistakePattern } = useSelector((state: RootState) => state.rl);
  const { analytics } = useSelector((state: RootState) => state.progress);

  useEffect(() => {
    if (user) {
      dispatch(getUserState(user.id) as any);
    }
  }, [dispatch, user]);

  const progressData = {
    labels: analytics?.progress_trend?.map((item: any) => item.date) || [],
    datasets: [
      {
        label: 'Accuracy',
        data: analytics?.progress_trend?.map((item: any) => item.accuracy * 100) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const mistakeData = {
    labels: ['Grammar', 'Vocabulary', 'Pronunciation', 'Listening'],
    datasets: [
      {
        data: [
          mistakePattern?.grammar || 0,
          mistakePattern?.vocabulary || 0,
          mistakePattern?.pronunciation || 0,
          mistakePattern?.listening || 0,
        ],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#8b5cf6'],
        borderWidth: 0,
      },
    ],
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty < 0.3) return 'Beginner';
    if (difficulty < 0.6) return 'Intermediate';
    return 'Advanced';
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return '🔥🔥🔥';
    if (streak >= 14) return '🔥🔥';
    if (streak >= 7) return '🔥';
    return '⭐';
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-600">Track your language learning progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Level</p>
              <p className="text-2xl font-bold text-blue-600">
                {getDifficultyLabel(currentDifficulty)}
              </p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${currentDifficulty * 100}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent Accuracy</p>
              <p className="text-2xl font-bold text-green-600">
                {Math.round(recentAccuracy * 100)}%
              </p>
            </div>
            <div className="text-3xl">🎯</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-orange-600">
                {streakCount} days
              </p>
            </div>
            <div className="text-3xl">{getStreakEmoji(streakCount)}</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Points</p>
              <p className="text-2xl font-bold text-purple-600">
                {user?.total_points || 0}
              </p>
            </div>
            <div className="text-3xl">💎</div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <h3 className="text-lg font-semibold mb-4">Progress Over Time</h3>
          <div className="h-64">
            <Line
              data={progressData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                      callback: (value) => `${value}%`,
                    },
                  },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Mistake Analysis */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
        >
          <h3 className="text-lg font-semibold mb-4">Areas to Focus On</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={mistakeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                  },
                },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
      >
        <h3 className="text-lg font-semibold mb-4">Personalized Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mistakePattern?.grammar > 3 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center mb-2">
                <span className="text-red-600 mr-2">📚</span>
                <h4 className="font-semibold text-red-800">Focus on Grammar</h4>
              </div>
              <p className="text-sm text-red-700">
                You've made several grammar mistakes. Try some grammar exercises!
              </p>
            </div>
          )}

          {recentAccuracy > 0.8 && currentDifficulty < 0.7 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center mb-2">
                <span className="text-green-600 mr-2">🚀</span>
                <h4 className="font-semibold text-green-800">Ready for Challenge</h4>
              </div>
              <p className="text-sm text-green-700">
                Great accuracy! You're ready for more challenging exercises.
              </p>
            </div>
          )}

          {streakCount >= 7 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center mb-2">
                <span className="text-yellow-600 mr-2">🔥</span>
                <h4 className="font-semibold text-yellow-800">On Fire!</h4>
              </div>
              <p className="text-sm text-yellow-700">
                Amazing streak! Keep up the consistent practice.
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:bg-blue-700 transition-colors"
        >
          Start Learning Session 🎓
        </motion.button>
      </motion.div>
    </div>
  );
};
