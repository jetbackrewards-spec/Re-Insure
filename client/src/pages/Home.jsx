import React, { useState } from 'react';
import axios from 'axios';

function Home({ userId, user, onNavigate, onLogout, onUserSet }) {
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isSignup) {
        const res = await axios.post('/api/auth/signup', {
          email,
          password,
          name,
        });
        onUserSet(res.data.userId, { email, name });
      } else {
        // Login logic (simplified)
        onUserSet(1, { email, name: 'User' });
      }
      setShowLogin(false);
      setEmail('');
      setPassword('');
      setName('');
    } catch (error) {
      alert('Error: ' + error.response?.data?.error || error.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-4">
        <h1 className="text-2xl font-bold text-green-500">Re-Insure</h1>
        {userId ? (
          <button
            onClick={onLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() => setShowLogin(true)}
            className="bg-green-500 hover:bg-green-600 text-black px-4 py-2 rounded font-semibold"
          >
            Login
          </button>
        )}
      </header>

      {/* Main content */}
      <div className="px-5 pb-10">
        <div className="text-center mt-6 mb-8">
          <div className="text-5xl mb-3">✈️</div>
          <h1 className="text-3xl font-bold text-green-500">Re-Insure</h1>
          <p className="text-purple-400 mt-1 font-medium">Protect. Travel. Get Rewarded.</p>
        </div>

        {/* How It Works */}
        <div className="bg-gray-900 rounded-2xl p-5 mb-6 border border-gray-800">
          <h2 className="text-center text-xl font-semibold text-green-500 mb-5">How It Works</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">1</div>
              <p className="text-green-500 pt-1">Purchase travel insurance through our EKTA partner link</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">2</div>
              <p className="text-green-500 pt-1">Complete your trip and save your confirmation</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">3</div>
              <p className="text-green-500 pt-1">Submit your details for a <strong>10% refund</strong>!</p>
            </div>
          </div>
        </div>

        {/* Cashback Banner */}
        <div className="border-2 border-yellow-400 rounded-2xl p-6 mb-6 text-center">
          <div className="text-4xl mb-2">🎁</div>
          <h2 className="text-2xl font-bold text-yellow-400">Get 10% Cashback</h2>
          <p className="text-yellow-200 mt-1">on every completed trip</p>
        </div>

        {/* Main CTA */}
        <a
          href="https://ektatraveling.tpk.ro/XH6fu75a"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full bg-green-500 text-black font-bold text-lg py-4 rounded-2xl text-center mb-4"
        >
          ✈️ Purchase Insurance
        </a>

        {/* Bottom buttons */}
        {userId ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigate('submit')}
              className="bg-purple-600 hover:bg-purple-700 py-4 rounded-2xl font-semibold flex flex-col items-center gap-1"
            >
              <span className="text-xl">📄</span>
              Submit Refund
            </button>
            <button
              onClick={() => onNavigate('requests')}
              className="bg-purple-600 hover:bg-purple-700 py-4 rounded-2xl font-semibold flex flex-col items-center gap-1"
            >
              <span className="text-xl">📋</span>
              My Requests
            </button>
          </div>
        ) : (
          <div className="text-center text-gray-400">
            <p>Login to submit refund requests and track your cashback</p>
          </div>
        )}
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-2xl p-6 w-80 border border-gray-800">
            <h2 className="text-xl font-bold text-green-500 mb-4">
              {isSignup ? 'Sign Up' : 'Login'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignup && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              />
              <button
                type="submit"
                className="w-full bg-green-500 text-black font-bold py-2 rounded hover:bg-green-600"
              >
                {isSignup ? 'Sign Up' : 'Login'}
              </button>
            </form>
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-green-500 text-sm mt-3 hover:underline"
            >
              {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign up"}
            </button>
            <button
              onClick={() => setShowLogin(false)}
              className="w-full text-gray-400 mt-4 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
