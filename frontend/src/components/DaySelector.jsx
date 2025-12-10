import React from 'react';
import { Calendar } from 'lucide-react';

const DaySelector = ({ selectedDay, onDaySelect }) => {
  const days = [
    { value: 'monday', label: 'Monday', short: 'Mon' },
    { value: 'tuesday', label: 'Tuesday', short: 'Tue' },
    { value: 'wednesday', label: 'Wednesday', short: 'Wed' },
    { value: 'thursday', label: 'Thursday', short: 'Thu' },
    { value: 'friday', label: 'Friday', short: 'Fri' },
    { value: 'saturday', label: 'Saturday', short: 'Sat' }
  ];

  const getCurrentDate = (dayValue) => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const targetDay = days.findIndex(day => day.value === dayValue) + 1; // +1 because Monday = 1
    
    let daysToAdd = targetDay - currentDay;
    if (daysToAdd < 0) {
      daysToAdd += 7; // Next week
    }
    
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysToAdd);
    
    return targetDate.getDate();
  };

  const getSelectedDayLabel = () => {
    const day = days.find(day => day.value === selectedDay);
    return day ? day.label : 'Select Day';
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center mb-4">
        <Calendar className="text-indigo-500 mr-3" size={24} />
        <h2 className="text-xl font-bold text-gray-800">Select Day</h2>
        <div className="ml-auto text-sm text-gray-600">
          Current: <span className="font-medium text-indigo-600">{getSelectedDayLabel()}</span>
        </div>
      </div>
      
      {/* Desktop View - Horizontal Tabs */}
      <div className="hidden md:flex space-x-2">
        {days.map((day) => {
          const isSelected = selectedDay === day.value;
          const dateNumber = getCurrentDate(day.value);
          
          return (
            <button
              key={day.value}
              onClick={() => onDaySelect(day.value)}
              className={`flex-1 py-3 px-4 rounded-xl text-center transition-all duration-200 border-2 ${
                isSelected
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-500 shadow-lg transform scale-105'
                  : 'bg-white/50 text-gray-700 border-gray-200 hover:border-indigo-300 hover:bg-white/80 hover:text-indigo-600'
              }`}
            >
              <div className="font-semibold text-sm">{day.short}</div>
              <div className={`text-xs mt-1 ${
                isSelected ? 'text-indigo-100' : 'text-gray-500'
              }`}>
                {dateNumber}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Mobile View - Dropdown */}
      <div className="md:hidden">
        <select
          value={selectedDay}
          onChange={(e) => onDaySelect(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-gray-700"
        >
          {days.map((day) => (
            <option key={day.value} value={day.value}>
              {day.label} - {getCurrentDate(day.value)}
            </option>
          ))}
        </select>
      </div>
      
      {/* Classes Count Info */}
      <div className="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Classes available on {getSelectedDayLabel().toLowerCase()}</span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs text-gray-600">Available</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <span className="text-xs text-gray-600">Filling Up</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-xs text-gray-600">Nearly Full</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DaySelector;