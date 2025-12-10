import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Profile from './pages/Profile';
import ClassList from './pages/ClassList';
import Session from './pages/Session';

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/classes" element={<ClassList />} />
        <Route path="/session" element={<Session />} />
      </Routes>
    </div>
  );
}

export default App;