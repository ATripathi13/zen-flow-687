import React, { useState } from 'react';
import { Play, Clock, User, MapPin } from 'lucide-react';

const TodayClass = () => {
  const [isStarting, setIsStarting] = useState(false);

  // TODO: Connect to the backend API when ready.
  // const fetchTodayClass = async () => {
  //   try {
  //     const response = await fetch('/api/home');
  //     const data = await response.json();
  //     setTodayClass(data.todayClass);
  //   } catch (error) {
  //     console.error('Error fetching today class:', error);
  //   }
  // };

  // Using mock data for now
  const todayClass = {
    title: "HIIT Cardio Blast",
    instructor: "Sarah Johnson",
    duration: 45,
    time: "6:00 PM",
    difficulty: "Intermediate",
    location: "Studio A",
    description: "High-intensity interval training to boost your cardio and burn calories effectively."
  };

  const handleStartClass = () => {
    setIsStarting(true);
    // TODO: Navigate to class or start class functionality
    setTimeout(() => {
      setIsStarting(false);
    }, 2000);
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Today's Class</h2>
      
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold mb-2">{todayClass.title}</h3>
            <p className="text-indigo-100 text-sm mb-4">{todayClass.description}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1 text-xs font-medium">
            {todayClass.difficulty}
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <User size={16} className="text-indigo-200" />
            <span className="text-sm">{todayClass.instructor}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock size={16} className="text-indigo-200" />
            <span className="text-sm">{todayClass.duration} min</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock size={16} className="text-indigo-200" />
            <span className="text-sm">{todayClass.time}</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin size={16} className="text-indigo-200" />
            <span className="text-sm">{todayClass.location}</span>
          </div>
        </div>
        
        <button
          onClick={handleStartClass}
          disabled={isStarting}
          className="w-full bg-white text-indigo-600 font-semibold py-3 px-6 rounded-xl hover:bg-indigo-50 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-75 disabled:cursor-not-allowed"
        >
          {isStarting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-indigo-600 border-t-transparent"></div>
              <span>Starting...</span>
            </>
          ) : (
            <>
              <Play size={20} />
              <span>Start Class</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TodayClass;