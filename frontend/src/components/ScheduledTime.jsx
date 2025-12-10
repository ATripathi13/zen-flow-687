import React from 'react';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

const ScheduledTime = () => {
  // TODO: Connect to the backend API when ready.
  // const fetchSchedule = async () => {
  //   try {
  //     const response = await fetch('/api/home');
  //     const data = await response.json();
  //     setSchedule(data.schedule);
  //   } catch (error) {
  //     console.error('Error fetching schedule:', error);
  //   }
  // };

  // Using mock data for now
  const upcomingClasses = [
    {
      id: 1,
      title: "Morning Yoga Flow",
      time: "7:00 AM",
      date: "Tomorrow",
      instructor: "Emma Wilson",
      duration: 60,
      type: "Yoga"
    },
    {
      id: 2,
      title: "Strength Training",
      time: "5:30 PM",
      date: "Thursday",
      instructor: "Mike Chen",
      duration: 50,
      type: "Strength"
    },
    {
      id: 3,
      title: "Dance Cardio",
      time: "6:00 PM",
      date: "Friday",
      instructor: "Lisa Park",
      duration: 45,
      type: "Dance"
    }
  ];

  const getTypeColor = (type) => {
    const colors = {
      'Yoga': 'bg-green-100 text-green-700',
      'Strength': 'bg-red-100 text-red-700',
      'Dance': 'bg-pink-100 text-pink-700',
      'HIIT': 'bg-orange-100 text-orange-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <Calendar className="text-indigo-500 mr-2" size={24} />
          Upcoming Classes
        </h2>
        <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center space-x-1 transition-colors">
          <span>View All</span>
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="space-y-4">
        {upcomingClasses.map((classItem) => (
          <div key={classItem.id} className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{classItem.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(classItem.type)}`}>
                  {classItem.type}
                </span>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Clock size={14} />
                  <span>{classItem.time}</span>
                </div>
                <span>•</span>
                <span>{classItem.date}</span>
                <span>•</span>
                <span>{classItem.instructor}</span>
                <span>•</span>
                <span>{classItem.duration} min</span>
              </div>
            </div>
            
            <div className="ml-4">
              <button className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Join
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-indigo-800">Next Class Reminder</h3>
            <p className="text-sm text-indigo-600">Morning Yoga Flow in 14 hours</p>
          </div>
          <div className="text-2xl">🧘‍♀️</div>
        </div>
      </div>
    </div>
  );
};

export default ScheduledTime;