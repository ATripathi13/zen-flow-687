import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Calendar, Trophy, User } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">FL</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              FitLearn
            </span>
          </div>
          
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 transition-colors">
              <Home size={20} />
              <span className="hidden md:inline">Home</span>
            </Link>
            <Link to="/schedule" className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 transition-colors">
              <Calendar size={20} />
              <span className="hidden md:inline">Schedule</span>
            </Link>
            <Link to="/progress" className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 transition-colors">
              <Trophy size={20} />
              <span className="hidden md:inline">Progress</span>
            </Link>
            <Link to="/profile" className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 transition-colors">
              <User size={20} />
              <span className="hidden md:inline">Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;