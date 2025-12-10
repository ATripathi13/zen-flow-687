import React, { useState, useEffect } from 'react';
import { Clock, Play, Pause } from 'lucide-react';

const Timer = ({ duration, isActive, isPaused, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    setTimeLeft(duration);
    setHasStarted(false);
  }, [duration]);

  useEffect(() => {
    let interval = null;

    if (isActive && !isPaused && timeLeft > 0) {
      setHasStarted(true);
      interval = setInterval(() => {
        setTimeLeft(timeLeft => {
          if (timeLeft <= 1) {
            onComplete && onComplete();
            return 0;
          }
          return timeLeft - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, isPaused, timeLeft, onComplete]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = hasStarted ? ((duration - timeLeft) / duration) * 100 : 0;
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const getTimerColor = () => {
    const percentage = (timeLeft / duration) * 100;
    if (percentage <= 10) return 'text-red-500';
    if (percentage <= 30) return 'text-orange-500';
    return 'text-green-500';
  };

  const getRingColor = () => {
    const percentage = (timeLeft / duration) * 100;
    if (percentage <= 10) return '#ef4444';
    if (percentage <= 30) return '#f97316';
    return '#10b981';
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center mb-6">
        <Clock className="text-green-500 mr-3" size={24} />
        <h2 className="text-xl font-bold text-gray-800">Pose Timer</h2>
      </div>
      
      {/* Circular Progress Timer */}
      <div className="flex flex-col items-center">
        <div className="relative w-32 h-32 mb-6">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="#e5e7eb"
              strokeWidth="6"
              fill="transparent"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke={getRingColor()}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          
          {/* Timer Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-2xl font-bold ${getTimerColor()}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {isActive && !isPaused ? 'Active' : isPaused ? 'Paused' : 'Ready'}
            </div>
          </div>
        </div>
        
        {/* Progress Info */}
        <div className="w-full space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Duration</span>
            <span className="font-medium text-gray-800">{formatTime(duration)}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-green-600">{Math.round(progress)}%</span>
          </div>
          
          {/* Linear Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        
        {/* Status Messages */}
        {timeLeft === 0 && hasStarted && (
          <div className="mt-4 p-3 bg-green-100 border border-green-200 rounded-lg text-center w-full">
            <div className="text-green-700 font-medium text-sm">
              🎉 Pose completed! Moving to next asana...
            </div>
          </div>
        )}
        
        {timeLeft <= 10 && timeLeft > 0 && hasStarted && (
          <div className="mt-4 p-3 bg-orange-100 border border-orange-200 rounded-lg text-center w-full">
            <div className="text-orange-700 font-medium text-sm">
              ⏰ Get ready! {timeLeft} seconds remaining
            </div>
          </div>
        )}
        
        {isPaused && hasStarted && (
          <div className="mt-4 p-3 bg-blue-100 border border-blue-200 rounded-lg text-center w-full">
            <div className="text-blue-700 font-medium text-sm flex items-center justify-center">
              <Pause size={16} className="mr-2" />
              Session paused
            </div>
          </div>
        )}
        
        {isActive && !isPaused && hasStarted && (
          <div className="mt-4 p-3 bg-green-100 border border-green-200 rounded-lg text-center w-full">
            <div className="text-green-700 font-medium text-sm flex items-center justify-center">
              <Play size={16} className="mr-2" />
              Hold the pose, breathe deeply
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Timer;