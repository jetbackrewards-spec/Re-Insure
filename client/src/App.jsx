import React, { useState } from 'react';
import axios from 'axios';
import Home from './pages/Home';
import SubmitRefund from './pages/SubmitRefund';
import MyRequests from './pages/MyRequests';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);

  const handleLogout = () => {
    setUserId(null);
    setUser(null);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'submit':
        return <SubmitRefund userId={userId} onBack={() => setCurrentPage('home')} />;
      case 'requests':
        return <MyRequests userId={userId} onBack={() => setCurrentPage('home')} />;
      case 'home':
      default:
        return (
          <Home
            userId={userId}
            user={user}
            onNavigate={setCurrentPage}
            onLogout={handleLogout}
            onUserSet={(id, userData) => {
              setUserId(id);
              setUser(userData);
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      {renderPage()}
    </div>
  );
}

export default App;
