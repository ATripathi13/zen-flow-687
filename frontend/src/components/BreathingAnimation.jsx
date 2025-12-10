import React, { useState, useEffect } from 'react';
import { Wind, Heart } from 'lucide-react';

const BreathingAnimation = ({ isActive }) => {
  const [breathPhase, setBreathPhase] = useState('inhale'); // 'inhale', 'hold', 'exhale', 'pause'
  const [cycleCount, setCycleCount] = useState(0);
  const [showInstructions, setShowInstructions] = useState(true);
  
  // 4-7-8 breathing pattern (4s inhale, 7s hold, 8s exhale, 2s pause)
  const breathingPattern = {
    inhale: 4000,
    hold: 7000,
    exhale: 8000,
    pause: 2000
  };
  
  const phaseMessages = {
    inhale: 'Breathe In',
    hold: 'Hold',
    exhale: 'Breathe Out',
    pause: 'Pause'
  };
  
  const phaseColors = {
    inhale: 'from-blue-400 to-cyan-500',
    hold: 'from-purple-400 to-blue-500',
    exhale: 'from-green-400 to-blue-400',
    pause: 'from-gray-300 to-gray-400'
  };

  useEffect(() => {
    if (!isActive) return;

    const runBreathingCycle = () => {
      const phases = ['inhale', 'hold', 'exhale', 'pause'];
      let currentPhaseIndex = 0;
      
      const nextPhase = () => {
        const currentPhase = phases[currentPhaseIndex];
        setBreathPhase(currentPhase);
        
        setTimeout(() => {
          currentPhaseIndex = (currentPhaseIndex + 1) % phases.length;
          if (currentPhaseIndex === 0) {
            setCycleCount(prev => prev + 1);
          }
          nextPhase();
        }, breathingPattern[currentPhase]);
      };
      
      nextPhase();
    };

    runBreathingCycle();
  }, [isActive]);

  const getAnimationScale = () => {
    switch (breathPhase) {
      case 'inhale':
        return 'scale-150';
      case 'hold':
        return 'scale-150';
      case 'exhale':
        return 'scale-75';
      case 'pause':
        return 'scale-75';
      default:
        return 'scale-100';
    }
  };

  const getAnimationDuration = () => {
    return `duration-[${breathingPattern[breathPhase]}ms]`;
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Wind className="text-blue-500 mr-3" size={24} />
          <h2 className="text-xl font-bold text-gray-800">Breathing Guide</h2>
        </div>
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
        >
          {showInstructions ? 'Hide' : 'Show'} Guide
        </button>
      </div>
      
      {/* Breathing Animation Circle */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative w-32 h-32 mb-4">
          <div 
            className={`absolute inset-0 rounded-full bg-gradient-to-r ${phaseColors[breathPhase]} transition-all ease-in-out ${getAnimationScale()}`}
            style={{ transitionDuration: `${breathingPattern[breathPhase]}ms` }}
          >
            <div className="absolute inset-2 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center">
              <Heart 
                className={`text-white transition-all duration-1000 ${
                  breathPhase === 'inhale' || breathPhase === 'hold' ? 'scale-125' : 'scale-75'
                }`} 
                size={32} 
              />
            </div>
          </div>
        </div>
        
        {/* Breathing Instruction */}
        <div className="text-center">
          <div className={`text-2xl font-bold mb-2 transition-colors duration-500 ${
            breathPhase === 'inhale' ? 'text-blue-600' :
            breathPhase === 'hold' ? 'text-purple-600' :
            breathPhase === 'exhale' ? 'text-green-600' :
            'text-gray-500'
          }`}>
            {phaseMessages[breathPhase]}
          </div>
          
          {isActive && (
            <div className="text-sm text-gray-600">
              Cycle {cycleCount + 1}
            </div>
          )}
        </div>
      </div>
      
      {/* Breathing Instructions */}
      {showInstructions && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3">4-7-8 Breathing Pattern</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                <span>Inhale for 4 seconds</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                <span>Hold for 7 seconds</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span>Exhale for 8 seconds</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                <span>Pause for 2 seconds</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-800 mb-2">Benefits</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Reduces stress and anxiety</li>
              <li>• Improves focus and concentration</li>
              <li>• Enhances pose stability</li>
              <li>• Promotes relaxation</li>
            </ul>
          </div>
        </div>
      )}
      
      {/* Status */}
      <div className="mt-4 text-center">
        {isActive ? (
          <div className="text-sm text-green-600 font-medium">
            ✨ Breathing guide active
          </div>
        ) : (
          <div className="text-sm text-gray-500">
            Start your session to begin breathing guidance
          </div>
        )}
      </div>
    </div>
  );
};

export default BreathingAnimation;