import React from 'react';
import Navbar from '../components/Navbar';
import ProfileForm from '../components/ProfileForm';
import ScheduleForm from '../components/ScheduleForm';
import StreakDisplay from '../components/StreakDisplay';

const Profile = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Profile Settings
          </h1>
          <p className="text-gray-600">Manage your account details and practice preferences</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <ProfileForm />
            <ScheduleForm />
          </div>
          <div className="lg:col-span-1">
            <StreakDisplay />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;