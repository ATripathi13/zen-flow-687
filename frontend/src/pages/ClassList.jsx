import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import ClassCard from '../components/ClassCard';
import DaySelector from '../components/DaySelector';

const ClassList = () => {
  const [selectedDay, setSelectedDay] = useState('monday');

  // TODO: Connect to the backend API when ready.
  // const fetchClasses = async (day) => {
  //   try {
  //     const response = await fetch(`/api/classes?day=${day}`);
  //     const data = await response.json();
  //     setClasses(data.classes);
  //   } catch (error) {
  //     console.error('Error fetching classes:', error);
  //   }
  // };

  // Using mock data for now
  const allClasses = {
    monday: [
      {
        id: 1,
        title: 'Morning Yoga Flow',
        instructor: 'Emma Wilson',
        time: '07:00',
        duration: 60,
        difficulty: 'Beginner',
        capacity: 15,
        enrolled: 12,
        type: 'Yoga',
        description: 'Start your week with gentle yoga movements and breathing exercises.'
      },
      {
        id: 2,
        title: 'HIIT Cardio',
        instructor: 'Mike Chen',
        time: '18:00',
        duration: 45,
        difficulty: 'Intermediate',
        capacity: 20,
        enrolled: 18,
        type: 'HIIT',
        description: 'High-intensity interval training to boost your cardio fitness.'
      },
      {
        id: 3,
        title: 'Strength Building',
        instructor: 'Sarah Johnson',
        time: '19:30',
        duration: 50,
        difficulty: 'Advanced',
        capacity: 12,
        enrolled: 10,
        type: 'Strength',
        description: 'Build muscle and increase strength with targeted exercises.'
      }
    ],
    tuesday: [
      {
        id: 4,
        title: 'Pilates Core',
        instructor: 'Lisa Park',
        time: '08:00',
        duration: 45,
        difficulty: 'Intermediate',
        capacity: 16,
        enrolled: 14,
        type: 'Pilates',
        description: 'Focus on core strength and stability through Pilates movements.'
      },
      {
        id: 5,
        title: 'Dance Cardio',
        instructor: 'Ana Rodriguez',
        time: '17:30',
        duration: 55,
        difficulty: 'Beginner',
        capacity: 25,
        enrolled: 20,
        type: 'Dance',
        description: 'Fun dance routines that will get your heart pumping.'
      }
    ],
    wednesday: [
      {
        id: 6,
        title: 'Vinyasa Yoga',
        instructor: 'Emma Wilson',
        time: '07:30',
        duration: 75,
        difficulty: 'Intermediate',
        capacity: 18,
        enrolled: 15,
        type: 'Yoga',
        description: 'Flow through dynamic yoga sequences that build strength and flexibility.'
      },
      {
        id: 7,
        title: 'CrossTraining',
        instructor: 'Mike Chen',
        time: '19:00',
        duration: 60,
        difficulty: 'Advanced',
        capacity: 15,
        enrolled: 13,
        type: 'CrossTraining',
        description: 'Varied functional movements for total body conditioning.'
      }
    ],
    thursday: [
      {
        id: 8,
        title: 'Meditation & Mindfulness',
        instructor: 'David Kim',
        time: '06:30',
        duration: 30,
        difficulty: 'Beginner',
        capacity: 20,
        enrolled: 16,
        type: 'Meditation',
        description: 'Cultivate inner peace and mental clarity through guided meditation.'
      },
      {
        id: 9,
        title: 'Functional Fitness',
        instructor: 'Sarah Johnson',
        time: '18:30',
        duration: 45,
        difficulty: 'Intermediate',
        capacity: 14,
        enrolled: 11,
        type: 'Functional',
        description: 'Real-world movements that improve daily life activities.'
      }
    ],
    friday: [
      {
        id: 10,
        title: 'Power Yoga',
        instructor: 'Emma Wilson',
        time: '07:00',
        duration: 60,
        difficulty: 'Advanced',
        capacity: 16,
        enrolled: 14,
        type: 'Yoga',
        description: 'Vigorous yoga practice that builds heat and strength.'
      },
      {
        id: 11,
        title: 'Zumba Party',
        instructor: 'Ana Rodriguez',
        time: '19:00',
        duration: 60,
        difficulty: 'Beginner',
        capacity: 30,
        enrolled: 25,
        type: 'Dance',
        description: 'End your week with energetic Latin dance moves and music.'
      }
    ],
    saturday: [
      {
        id: 12,
        title: 'Outdoor Bootcamp',
        instructor: 'Mike Chen',
        time: '09:00',
        duration: 60,
        difficulty: 'Intermediate',
        capacity: 20,
        enrolled: 17,
        type: 'Bootcamp',
        description: 'Take your workout outdoors with challenging bootcamp exercises.'
      },
      {
        id: 13,
        title: 'Restorative Yoga',
        instructor: 'Lisa Park',
        time: '16:00',
        duration: 90,
        difficulty: 'Beginner',
        capacity: 12,
        enrolled: 8,
        type: 'Yoga',
        description: 'Gentle, relaxing yoga practice perfect for weekend recovery.'
      }
    ]
  };

  const selectedClasses = allClasses[selectedDay] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Available Classes
          </h1>
          <p className="text-gray-600">Choose from our variety of fitness and wellness classes</p>
        </div>
        
        <div className="mb-8">
          <DaySelector selectedDay={selectedDay} onDaySelect={setSelectedDay} />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {selectedClasses.map((classItem) => (
            <ClassCard key={classItem.id} classData={classItem} />
          ))}
        </div>
        
        {selectedClasses.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No classes scheduled</h3>
            <p className="text-gray-500">Check back later or try another day</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassList;