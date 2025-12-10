import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import AsanaDisplay from '../components/AsanaDisplay';
import Timer from '../components/Timer';
import BreathingAnimation from '../components/BreathingAnimation';
import SessionControls from '../components/SessionControls';

const Session = () => {
  const [sessionState, setSessionState] = useState({
    isActive: false,
    isPaused: false,
    currentAsanaIndex: 0,
    sessionDuration: 1800, // 30 minutes in seconds
    elapsedTime: 0,
    showBreathing: false
  });

  // TODO: Connect to the backend API when ready.
  // const fetchSessionData = async () => {
  //   try {
  //     const response = await fetch('/api/session');
  //     const data = await response.json();
  //     setSessionData(data);
  //   } catch (error) {
  //     console.error('Error fetching session data:', error);
  //   }
  // };

  // Mock session data
  const sessionData = {
    id: 1,
    title: 'Morning Flow Session',
    instructor: 'Emma Wilson',
    difficulty: 'Intermediate',
    totalAsanas: 12,
    asanas: [
      {
        id: 1,
        name: 'Mountain Pose',
        sanskritName: 'Tadasana',
        duration: 60,
        instructions: 'Stand tall with feet hip-width apart. Engage your core and reach the crown of your head toward the ceiling.',
        benefits: ['Improves posture', 'Strengthens legs', 'Increases awareness'],
        image: '/api/placeholder/400/300'
      },
      {
        id: 2,
        name: 'Downward Facing Dog',
        sanskritName: 'Adho Mukha Svanasana',
        duration: 90,
        instructions: 'Start on hands and knees, tuck toes under, lift hips up and back. Create an inverted V-shape.',
        benefits: ['Strengthens arms', 'Stretches hamstrings', 'Energizes body'],
        image: '/api/placeholder/400/300'
      },
      {
        id: 3,
        name: 'Warrior I',
        sanskritName: 'Virabhadrasana I',
        duration: 45,
        instructions: 'Step left foot back, turn it out 45 degrees. Bend right knee over ankle, reach arms up.',
        benefits: ['Strengthens legs', 'Opens hips', 'Builds confidence'],
        image: '/api/placeholder/400/300'
      },
      {
        id: 4,
        name: 'Tree Pose',
        sanskritName: 'Vrksasana',
        duration: 60,
        instructions: 'Balance on left foot, place right foot on inner left thigh. Hands at heart center or overhead.',
        benefits: ['Improves balance', 'Strengthens legs', 'Enhances focus'],
        image: '/api/placeholder/400/300'
      }
    ]
  };

  const currentAsana = sessionData.asanas[sessionState.currentAsanaIndex];
  const progress = (sessionState.elapsedTime / sessionState.sessionDuration) * 100;

  const handleSessionStateChange = (newState) => {
    setSessionState(prev => ({ ...prev, ...newState }));
  };

  const goToNextAsana = () => {
    if (sessionState.currentAsanaIndex < sessionData.asanas.length - 1) {
      setSessionState(prev => ({
        ...prev,
        currentAsanaIndex: prev.currentAsanaIndex + 1
      }));
    }
  };

  const goToPreviousAsana = () => {
    if (sessionState.currentAsanaIndex > 0) {
      setSessionState(prev => ({
        ...prev,
        currentAsanaIndex: prev.currentAsanaIndex - 1
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        {/* Session Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-1">
                {sessionData.title}
              </h1>
              <p className="text-gray-600 text-sm">
                with {sessionData.instructor} • {sessionData.difficulty} • {sessionData.totalAsanas} poses
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Overall Progress</div>
              <div className="text-lg font-semibold text-green-600">
                {sessionState.currentAsanaIndex + 1} / {sessionData.totalAsanas}
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((sessionState.currentAsanaIndex + 1) / sessionData.totalAsanas) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Asana Display */}
          <div className="lg:col-span-2">
            <AsanaDisplay 
              asana={currentAsana}
              onNext={goToNextAsana}
              onPrevious={goToPreviousAsana}
              canGoNext={sessionState.currentAsanaIndex < sessionData.asanas.length - 1}
              canGoPrevious={sessionState.currentAsanaIndex > 0}
            />
          </div>
          
          {/* Right Column - Timer, Breathing, Controls */}
          <div className="lg:col-span-1 space-y-6">
            <Timer 
              duration={currentAsana?.duration || 60}
              isActive={sessionState.isActive}
              isPaused={sessionState.isPaused}
              onComplete={goToNextAsana}
            />
            
            {sessionState.showBreathing && (
              <BreathingAnimation isActive={sessionState.isActive && !sessionState.isPaused} />
            )}
            
            <SessionControls 
              sessionState={sessionState}
              onStateChange={handleSessionStateChange}
              onNext={goToNextAsana}
              onPrevious={goToPreviousAsana}
              canGoNext={sessionState.currentAsanaIndex < sessionData.asanas.length - 1}
              canGoPrevious={sessionState.currentAsanaIndex > 0}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Session;