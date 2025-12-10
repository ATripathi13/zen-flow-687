import React from 'react';
import Navbar from '../components/Navbar';
import StreakSummary from '../components/StreakSummary';
import TodayClass from '../components/TodayClass';
import ScheduledTime from '../components/ScheduledTime';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <TodayClass />
            <ScheduledTime />
          </div>
          <div className="lg:col-span-1">
            <StreakSummary />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;