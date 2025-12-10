import React, { useState } from 'react';
import { Clock, User, Users, Star, MapPin, Calendar } from 'lucide-react';

const ClassCard = ({ classData }) => {
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  const {
    id,
    title,
    instructor,
    time,
    duration,
    difficulty,
    capacity,
    enrolled,
    type,
    description
  } = classData;

  const availableSpots = capacity - enrolled;
  const enrollmentPercentage = (enrolled / capacity) * 100;

  const getDifficultyColor = (level) => {
    const colors = {
      'Beginner': 'bg-green-100 text-green-700 border-green-200',
      'Intermediate': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'Advanced': 'bg-red-100 text-red-700 border-red-200'
    };
    return colors[level] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getTypeColor = (classType) => {
    const colors = {
      'Yoga': 'from-green-400 to-blue-500',
      'HIIT': 'from-orange-400 to-red-500',
      'Strength': 'from-red-400 to-pink-500',
      'Pilates': 'from-purple-400 to-pink-500',
      'Dance': 'from-pink-400 to-purple-500',
      'CrossTraining': 'from-gray-400 to-gray-600',
      'Meditation': 'from-indigo-400 to-purple-500',
      'Functional': 'from-blue-400 to-indigo-500',
      'Bootcamp': 'from-yellow-400 to-orange-500'
    };
    return colors[classType] || 'from-gray-400 to-gray-500';
  };

  const handleEnroll = async () => {
    if (availableSpots <= 0 || isEnrolled) return;
    
    setIsEnrolling(true);
    
    // TODO: Connect to the backend API when ready.
    // try {
    //   const response = await fetch('/api/classes/enroll', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({ classId: id }),
    //   });
    //   const result = await response.json();
    //   setIsEnrolled(true);
    // } catch (error) {
    //   console.error('Error enrolling in class:', error);
    // }
    
    // Simulate API call
    setTimeout(() => {
      setIsEnrolling(false);
      setIsEnrolled(true);
    }, 1000);
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Header with gradient */}
      <div className={`h-2 bg-gradient-to-r ${getTypeColor(type)}`}></div>
      
      <div className="p-6">
        {/* Class Type Badge */}
        <div className="flex items-center justify-between mb-4">
          <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
            {type}
          </span>
          <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getDifficultyColor(difficulty)}`}>
            {difficulty}
          </span>
        </div>
        
        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
        </div>
        
        {/* Class Details */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center text-sm text-gray-600">
            <User size={16} className="mr-2 text-indigo-500" />
            <span>{instructor}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Clock size={16} className="mr-2 text-indigo-500" />
            <span>{time} • {duration} minutes</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Users size={16} className="mr-2 text-indigo-500" />
            <span>{enrolled}/{capacity} enrolled</span>
            {availableSpots <= 3 && availableSpots > 0 && (
              <span className="ml-2 text-xs text-orange-600 font-medium">Only {availableSpots} spots left!</span>
            )}
          </div>
        </div>
        
        {/* Enrollment Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-gray-600">Class Capacity</span>
            <span className="text-xs text-gray-600">{Math.round(enrollmentPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                enrollmentPercentage >= 90 
                  ? 'bg-red-400' 
                  : enrollmentPercentage >= 70 
                  ? 'bg-yellow-400' 
                  : 'bg-green-400'
              }`}
              style={{ width: `${enrollmentPercentage}%` }}
            ></div>
          </div>
        </div>
        
        {/* Action Button */}
        <button
          onClick={handleEnroll}
          disabled={isEnrolling || isEnrolled || availableSpots <= 0}
          className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${
            isEnrolled
              ? 'bg-green-100 text-green-700 border border-green-200 cursor-default'
              : availableSpots <= 0
              ? 'bg-gray-100 text-gray-500 border border-gray-200 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700'
          } disabled:opacity-75`}
        >
          {isEnrolling ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Enrolling...</span>
            </>
          ) : isEnrolled ? (
            <>
              <Calendar size={16} />
              <span>Enrolled</span>
            </>
          ) : availableSpots <= 0 ? (
            <span>Class Full</span>
          ) : (
            <>
              <Calendar size={16} />
              <span>Enroll Now</span>
            </>
          )}
        </button>
        
        {isEnrolled && (
          <div className="mt-3 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-700 text-center">
              ✅ You're enrolled! Check your schedule for details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassCard;