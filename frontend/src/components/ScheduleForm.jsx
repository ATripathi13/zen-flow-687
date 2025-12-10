import React, { useState } from 'react';
import { Clock, Calendar, Plus, Trash2, Save } from 'lucide-react';

const ScheduleForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [scheduleData, setScheduleData] = useState({
    preferredTimes: [
      { day: 'monday', time: '07:00', duration: 60, enabled: true },
      { day: 'wednesday', time: '18:00', duration: 45, enabled: true },
      { day: 'friday', time: '07:00', duration: 60, enabled: true }
    ],
    timezone: 'America/New_York',
    reminderMinutes: 30,
    autoSchedule: true
  });

  const daysOfWeek = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' }
  ];

  const timezones = [
    { value: 'America/New_York', label: 'Eastern Time' },
    { value: 'America/Chicago', label: 'Central Time' },
    { value: 'America/Denver', label: 'Mountain Time' },
    { value: 'America/Los_Angeles', label: 'Pacific Time' }
  ];

  const handleTimeSlotChange = (index, field, value) => {
    setScheduleData(prev => ({
      ...prev,
      preferredTimes: prev.preferredTimes.map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const addTimeSlot = () => {
    setScheduleData(prev => ({
      ...prev,
      preferredTimes: [...prev.preferredTimes, {
        day: 'monday',
        time: '09:00',
        duration: 45,
        enabled: true
      }]
    }));
  };

  const removeTimeSlot = (index) => {
    setScheduleData(prev => ({
      ...prev,
      preferredTimes: prev.preferredTimes.filter((_, i) => i !== index)
    }));
  };

  const handleGeneralChange = (field, value) => {
    setScheduleData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // TODO: Connect to the backend API when ready.
    // try {
    //   const response = await fetch('/api/profile/schedule', {
    //     method: 'PUT',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(scheduleData),
    //   });
    //   const result = await response.json();
    //   setSuccessMessage('Schedule updated successfully!');
    // } catch (error) {
    //   console.error('Error updating schedule:', error);
    // }
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMessage('Schedule updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    }, 1000);
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center mb-6">
        <Calendar className="text-indigo-500 mr-3" size={24} />
        <h2 className="text-xl font-bold text-gray-800">Practice Schedule</h2>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-100 border border-green-200 text-green-700 rounded-lg">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Preferred Practice Times */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-medium text-gray-700">Preferred Practice Times</label>
            <button
              type="button"
              onClick={addTimeSlot}
              className="flex items-center space-x-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium transition-colors"
            >
              <Plus size={16} />
              <span>Add Time</span>
            </button>
          </div>
          
          <div className="space-y-3">
            {scheduleData.preferredTimes.map((slot, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={slot.enabled}
                  onChange={(e) => handleTimeSlotChange(index, 'enabled', e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                
                <select
                  value={slot.day}
                  onChange={(e) => handleTimeSlotChange(index, 'day', e.target.value)}
                  className="px-3 py-2 rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  disabled={!slot.enabled}
                >
                  {daysOfWeek.map(day => (
                    <option key={day.value} value={day.value}>{day.label}</option>
                  ))}
                </select>
                
                <input
                  type="time"
                  value={slot.time}
                  onChange={(e) => handleTimeSlotChange(index, 'time', e.target.value)}
                  className="px-3 py-2 rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  disabled={!slot.enabled}
                />
                
                <select
                  value={slot.duration}
                  onChange={(e) => handleTimeSlotChange(index, 'duration', parseInt(e.target.value))}
                  className="px-3 py-2 rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
                  disabled={!slot.enabled}
                >
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                </select>
                
                {scheduleData.preferredTimes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTimeSlot(index)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Timezone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
          <select
            value={scheduleData.timezone}
            onChange={(e) => handleGeneralChange('timezone', e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          >
            {timezones.map(tz => (
              <option key={tz.value} value={tz.value}>{tz.label}</option>
            ))}
          </select>
        </div>

        {/* Reminder Settings */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
            <Clock size={16} className="mr-2" />
            Reminder Time
          </label>
          <select
            value={scheduleData.reminderMinutes}
            onChange={(e) => handleGeneralChange('reminderMinutes', parseInt(e.target.value))}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
          >
            <option value={5}>5 minutes before</option>
            <option value={15}>15 minutes before</option>
            <option value={30}>30 minutes before</option>
            <option value={60}>1 hour before</option>
            <option value={120}>2 hours before</option>
          </select>
        </div>

        {/* Auto Schedule */}
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={scheduleData.autoSchedule}
            onChange={(e) => handleGeneralChange('autoSchedule', e.target.checked)}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <div>
            <label className="text-sm font-medium text-gray-700">Auto-schedule classes</label>
            <p className="text-xs text-gray-500">Automatically book classes based on your preferred times</p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            ) : (
              <Save size={20} />
            )}
            <span>{isLoading ? 'Saving...' : 'Save Schedule'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ScheduleForm;