import React from 'react';
import { Flame, Target, Calendar } from 'lucide-react';

const StreakSummary = () => {
  // TODO: Connect to the backend API when ready.
  // const fetchStreakData = async () => {
  //   try {
  //     const response = await fetch('/api/home');
  //     const data = await response.json();
  //     setStreakData(data.streak);
  //   } catch (error) {
  //     console.error('Error fetching streak data:', error);
  //   }
  // };

  // Using mock data for now
  const streakData = {
    currentStreak: 7,
    longestStreak: 21,
    totalClasses: 89,
    weeklyGoal: 5,
    weeklyCompleted: 4
  };

  const progressPercentage = (streakData.weeklyCompleted / streakData.weeklyGoal) * 100;

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
        <Flame className="text-orange-500 mr-2" size={24} />
        Your Progress
      </h2>
      
      <div className="space-y-6">
        {/* Current Streak */}
        <div className="text-center p-4 bg-gradient-to-r from-orange-100 to-red-100 rounded-xl">
          <div className="text-3xl font-bold text-orange-600 mb-1">{streakData.currentStreak}</div>
          <div className="text-sm text-orange-700">Day Streak 🔥</div>
        </div>

        {/* Weekly Progress */}
        <div className="">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Weekly Goal</span>
            <span className="text-sm text-gray-800">{streakData.weeklyCompleted}/{streakData.weeklyGoal}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-indigo-50 rounded-lg">
            <Target className="text-indigo-500 mx-auto mb-2" size={20} />
            <div className="text-lg font-semibold text-indigo-600">{streakData.longestStreak}</div>
            <div className="text-xs text-indigo-700">Best Streak</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Calendar className="text-purple-500 mx-auto mb-2" size={20} />
            <div className="text-lg font-semibold text-purple-600">{streakData.totalClasses}</div>
            <div className="text-xs text-purple-700">Total Classes</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreakSummary;