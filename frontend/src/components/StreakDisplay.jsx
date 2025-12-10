import React from 'react';
import { Flame, Trophy, Target, TrendingUp, Calendar, Award } from 'lucide-react';

const StreakDisplay = () => {
  // TODO: Connect to the backend API when ready.
  // const fetchStreakData = async () => {
  //   try {
  //     const response = await fetch('/api/profile/streak');
  //     const data = await response.json();
  //     setStreakData(data);
  //   } catch (error) {
  //     console.error('Error fetching streak data:', error);
  //   }
  // };

  // Using mock data for now
  const streakData = {
    currentStreak: 7,
    longestStreak: 21,
    totalClasses: 89,
    thisWeekClasses: 4,
    thisMonthClasses: 16,
    weeklyGoal: 5,
    monthlyGoal: 20,
    achievements: [
      { id: 1, title: 'Week Warrior', description: '7 day streak', icon: '🔥', date: '2024-01-15' },
      { id: 2, title: 'Consistency King', description: '50 total classes', icon: '👑', date: '2024-01-10' },
      { id: 3, title: 'Early Bird', description: '10 morning classes', icon: '🌅', date: '2024-01-05' }
    ]
  };

  const weeklyProgress = (streakData.thisWeekClasses / streakData.weeklyGoal) * 100;
  const monthlyProgress = (streakData.thisMonthClasses / streakData.monthlyGoal) * 100;

  const getStreakColor = (streak) => {
    if (streak >= 14) return 'from-red-500 to-orange-500';
    if (streak >= 7) return 'from-orange-500 to-yellow-500';
    if (streak >= 3) return 'from-yellow-500 to-green-500';
    return 'from-blue-500 to-indigo-500';
  };

  const getStreakEmoji = (streak) => {
    if (streak >= 14) return '🔥';
    if (streak >= 7) return '⚡';
    if (streak >= 3) return '💪';
    return '🌱';
  };

  return (
    <div className="space-y-6">
      {/* Current Streak Card */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center mb-4">
          <Flame className="text-orange-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Current Streak</h2>
        </div>
        
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r ${getStreakColor(streakData.currentStreak)} text-white mb-4`}>
            <div className="text-3xl font-bold">{streakData.currentStreak}</div>
          </div>
          <div className="text-lg font-semibold text-gray-800 mb-1">
            {streakData.currentStreak} Day Streak {getStreakEmoji(streakData.currentStreak)}
          </div>
          <div className="text-sm text-gray-600">Keep it up! You're doing great!</div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-indigo-50 rounded-lg">
            <Trophy className="text-indigo-500 mx-auto mb-2" size={20} />
            <div className="text-lg font-semibold text-indigo-600">{streakData.longestStreak}</div>
            <div className="text-xs text-indigo-700">Best Streak</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Target className="text-purple-500 mx-auto mb-2" size={20} />
            <div className="text-lg font-semibold text-purple-600">{streakData.totalClasses}</div>
            <div className="text-xs text-purple-700">Total Classes</div>
          </div>
        </div>
      </div>

      {/* Progress Goals */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center mb-4">
          <TrendingUp className="text-green-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Progress Goals</h2>
        </div>
        
        <div className="space-y-4">
          {/* Weekly Goal */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 flex items-center">
                <Calendar size={16} className="mr-2" />
                This Week
              </span>
              <span className="text-sm text-gray-600">{streakData.thisWeekClasses}/{streakData.weeklyGoal}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${Math.min(weeklyProgress, 100)}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-500 mt-1">{Math.round(weeklyProgress)}% complete</div>
          </div>
          
          {/* Monthly Goal */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 flex items-center">
                <Calendar size={16} className="mr-2" />
                This Month
              </span>
              <span className="text-sm text-gray-600">{streakData.thisMonthClasses}/{streakData.monthlyGoal}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-purple-400 to-pink-500 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${Math.min(monthlyProgress, 100)}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-500 mt-1">{Math.round(monthlyProgress)}% complete</div>
          </div>
        </div>
      </div>

      {/* Recent Achievements */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center mb-4">
          <Award className="text-yellow-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Recent Achievements</h2>
        </div>
        
        <div className="space-y-3">
          {streakData.achievements.map((achievement) => (
            <div key={achievement.id} className="flex items-center p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-100">
              <div className="text-2xl mr-3">{achievement.icon}</div>
              <div className="flex-1">
                <div className="font-medium text-gray-800">{achievement.title}</div>
                <div className="text-sm text-gray-600">{achievement.description}</div>
              </div>
              <div className="text-xs text-gray-500">
                {new Date(achievement.date).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-3 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-lg text-center">
          <div className="text-sm font-medium text-indigo-800">🎯 Next Achievement</div>
          <div className="text-xs text-indigo-600">Complete 3 more classes to unlock "Dedicated Learner"</div>
        </div>
      </div>
    </div>
  );
};

export default StreakDisplay;