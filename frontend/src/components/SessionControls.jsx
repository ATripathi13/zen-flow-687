import React from 'react';
import { Play, Pause, Square, RotateCcw, Settings, Wind, Volume2, VolumeX } from 'lucide-react';

const SessionControls = ({ 
  sessionState, 
  onStateChange, 
  onNext, 
  onPrevious, 
  canGoNext, 
  canGoPrevious 
}) => {
  const {
    isActive,
    isPaused,
    showBreathing,
    currentAsanaIndex
  } = sessionState;

  const [volume, setVolume] = React.useState(50);
  const [isMuted, setIsMuted] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);

  const handlePlayPause = () => {
    if (!isActive) {
      onStateChange({ isActive: true, isPaused: false });
    } else if (isPaused) {
      onStateChange({ isPaused: false });
    } else {
      onStateChange({ isPaused: true });
    }
  };

  const handleStop = () => {
    onStateChange({ 
      isActive: false, 
      isPaused: false, 
      currentAsanaIndex: 0 
    });
  };

  const handleRestart = () => {
    onStateChange({ 
      isActive: true, 
      isPaused: false, 
      currentAsanaIndex: 0 
    });
  };

  const toggleBreathing = () => {
    onStateChange({ showBreathing: !showBreathing });
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const getPlayPauseIcon = () => {
    if (!isActive || isPaused) {
      return <Play size={24} />;
    }
    return <Pause size={24} />;
  };

  const getPlayPauseLabel = () => {
    if (!isActive) return 'Start Session';
    if (isPaused) return 'Resume';
    return 'Pause';
  };

  return (
    <div className="space-y-4">
      {/* Main Controls */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Session Controls</h2>
        
        {/* Primary Control Buttons */}
        <div className="flex justify-center space-x-3 mb-6">
          <button
            onClick={handlePlayPause}
            className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-4 rounded-full hover:from-green-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {getPlayPauseIcon()}
          </button>
          
          <button
            onClick={handleStop}
            disabled={!isActive}
            className={`p-4 rounded-full transition-all duration-200 ${
              isActive 
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-lg hover:shadow-xl transform hover:scale-105' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Square size={24} />
          </button>
          
          <button
            onClick={handleRestart}
            className="bg-orange-500 text-white p-4 rounded-full hover:bg-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <RotateCcw size={24} />
          </button>
        </div>
        
        {/* Control Labels */}
        <div className="text-center mb-6">
          <div className="text-lg font-semibold text-gray-800 mb-1">
            {getPlayPauseLabel()}
          </div>
          <div className="text-sm text-gray-600">
            {isActive && !isPaused ? 'Session is running' : 
             isPaused ? 'Session is paused' : 'Ready to start'}
          </div>
        </div>
        
        {/* Secondary Controls */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className={`flex items-center justify-center space-x-2 p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              canGoPrevious
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <span>← Previous</span>
          </button>
          
          <button
            onClick={onNext}
            disabled={!canGoNext}
            className={`flex items-center justify-center space-x-2 p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              canGoNext
                ? 'bg-indigo-500 text-white hover:bg-indigo-600'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <span>Next →</span>
          </button>
        </div>
      </div>
      
      {/* Additional Features */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <h3 className="font-semibold text-gray-800 mb-4">Features</h3>
        
        <div className="space-y-3">
          {/* Breathing Guide Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Wind className="text-blue-500" size={18} />
              <span className="text-sm font-medium text-gray-700">Breathing Guide</span>
            </div>
            <button
              onClick={toggleBreathing}
              className={`w-12 h-6 rounded-full transition-all duration-200 relative ${
                showBreathing ? 'bg-blue-500' : 'bg-gray-300'
              }`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-200 ${
                showBreathing ? 'left-7' : 'left-1'
              }`}></div>
            </button>
          </div>
          
          {/* Volume Control */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isMuted ? (
                <VolumeX className="text-gray-500" size={18} />
              ) : (
                <Volume2 className="text-green-500" size={18} />
              )}
              <span className="text-sm font-medium text-gray-700">Sound</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleMute}
                className="p-1 text-gray-600 hover:text-gray-800 transition-colors"
              >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="w-16 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                disabled={isMuted}
              />
            </div>
          </div>
          
          {/* Settings */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Settings className="text-gray-500" size={18} />
              <span className="text-sm font-medium text-gray-700">Settings</span>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              {showSettings ? 'Hide' : 'Show'}
            </button>
          </div>
          
          {/* Settings Panel */}
          {showSettings && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Auto-advance poses</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Voice guidance</span>
                <input type="checkbox" className="rounded" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Background music</span>
                <input type="checkbox" className="rounded" defaultChecked />
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Session Status */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-lg">
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-1">Session Status</div>
          <div className={`text-lg font-semibold ${
            isActive && !isPaused ? 'text-green-600' :
            isPaused ? 'text-orange-600' :
            'text-gray-600'
          }`}>
            {isActive && !isPaused ? '🟢 Active' :
             isPaused ? '🟡 Paused' :
             '⚪ Stopped'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionControls;