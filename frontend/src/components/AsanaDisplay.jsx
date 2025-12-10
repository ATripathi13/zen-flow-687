import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info, Heart } from 'lucide-react';

const AsanaDisplay = ({ asana, onNext, onPrevious, canGoNext, canGoPrevious }) => {
  const [showDetails, setShowDetails] = useState(false);

  if (!asana) {
    return (
      <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🧘‍♀️</div>
          <h3 className="text-xl font-semibold text-gray-700">No asana selected</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-white/20 shadow-lg overflow-hidden">
      {/* Asana Image */}
      <div className="relative h-64 md:h-80 bg-gradient-to-br from-green-100 to-blue-100">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl opacity-50">🧘‍♀️</div>
        </div>
        
        {/* Navigation Arrows */}
        <button
          onClick={onPrevious}
          disabled={!canGoPrevious}
          className={`absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full backdrop-blur-sm transition-all duration-200 ${
            canGoPrevious 
              ? 'bg-white/80 text-gray-700 hover:bg-white shadow-lg' 
              : 'bg-gray-200/50 text-gray-400 cursor-not-allowed'
          }`}
        >
          <ChevronLeft size={24} />
        </button>
        
        <button
          onClick={onNext}
          disabled={!canGoNext}
          className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full backdrop-blur-sm transition-all duration-200 ${
            canGoNext 
              ? 'bg-white/80 text-gray-700 hover:bg-white shadow-lg' 
              : 'bg-gray-200/50 text-gray-400 cursor-not-allowed'
          }`}
        >
          <ChevronRight size={24} />
        </button>
        
        {/* Info Toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className={`absolute top-4 right-4 p-2 rounded-full backdrop-blur-sm transition-all duration-200 ${
            showDetails 
              ? 'bg-blue-500 text-white' 
              : 'bg-white/80 text-gray-700 hover:bg-white'
          } shadow-lg`}
        >
          <Info size={20} />
        </button>
      </div>
      
      {/* Asana Information */}
      <div className="p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-800 mb-1">{asana.name}</h2>
          <p className="text-green-600 font-medium text-sm italic">{asana.sanskritName}</p>
        </div>
        
        {/* Instructions */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-2">Instructions</h3>
          <p className="text-gray-600 leading-relaxed">{asana.instructions}</p>
        </div>
        
        {/* Details Panel */}
        {showDetails && (
          <div className="border-t border-gray-200 pt-6 space-y-4">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                <Heart className="text-red-500 mr-2" size={18} />
                Benefits
              </h3>
              <ul className="list-disc list-inside space-y-1">
                {asana.benefits.map((benefit, index) => (
                  <li key={index} className="text-gray-600 text-sm">{benefit}</li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-800 mb-2">Hold Duration</h4>
              <div className="text-2xl font-bold text-green-600">
                {asana.duration} seconds
              </div>
            </div>
          </div>
        )}
        
        {/* Quick Navigation */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
          <button
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              canGoPrevious
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>
          
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Hold for</div>
            <div className="text-lg font-bold text-green-600">{asana.duration}s</div>
          </div>
          
          <button
            onClick={onNext}
            disabled={!canGoNext}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              canGoNext
                ? 'bg-gradient-to-r from-green-500 to-blue-600 text-white hover:from-green-600 hover:to-blue-700'
                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
            }`}
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AsanaDisplay;