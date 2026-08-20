import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Routes />
    </div>
  );
}

function Routes() {
  const [currentPage, setCurrentPage] = useState('home');
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken'));

  const handleLogout = () => {
    setAdminToken(null);
    localStorage.removeItem('adminToken');
    setCurrentPage('home');
  };

  if (adminToken) {
    return (
      <AdminDashboard token={adminToken} onLogout={handleLogout} />
    );
  }

  switch (currentPage) {
    case 'admin-login':
      return <AdminLogin onLogin={(token) => {
        setAdminToken(token);
        localStorage.setItem('adminToken', token);
      }} onBack={() => setCurrentPage('home')} />;
    case 'home':
    default:
      return <Home onNavigateToAdmin={() => setCurrentPage('admin-login')} />;
  }
}

function Home({ onNavigateToAdmin }) {
  const [currentStep, setCurrentStep] = useState('form');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bookingId: '',
    tripCost: '',
    paypalEmail: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [requestId, setRequestId] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    submitData.append('bookingId', formData.bookingId);
    submitData.append('tripCost', formData.tripCost);
    submitData.append('paypalEmail', formData.paypalEmail);
    if (file) submitData.append('document', file);

    try {
      const res = await axios.post('/api/refunds/submit', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setRequestId(res.data.requestId);
      setSubmitSuccess(true);
      setCurrentStep('success');
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const cashback = formData.tripCost ? (parseFloat(formData.tripCost) * 0.1).toFixed(2) : '0.00';

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center justify-between p-4 border-b border-gray-800">
        <h1 className="text-2xl font-bold text-green-500">Re-Insure</h1>
        <button
          onClick={onNavigateToAdmin}
          className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded"
        >
          Admin
        </button>
      </header>

      <div className="px-5 pb-10 max-w-md mx-auto">
        {currentStep === 'form' && (
          <>
            <div className="text-center mt-6 mb-8">
              <div className="text-5xl mb-3">✈️</div>
              <h1 className="text-3xl font-bold text-green-500">Re-Insure</h1>
              <p className="text-purple-400 mt-1 font-medium">Protect. Travel. Get Rewarded.</p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-5 mb-6 border border-gray-800">
              <h2 className="text-center text-xl font-semibold text-green-500 mb-5">How It Works</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">1</div>
                  <p className="text-green-500 pt-1">Purchase travel insurance</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">2</div>
                  <p className="text-green-500 pt-1">Complete your trip</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500 text-black font-bold flex items-center justify-center flex-shrink-0">3</div>
                  <p className="text-green-500 pt-1">Submit your details for <strong>10% cashback</strong>!</p>
                </div>
              </div>
            </div>

            <div className="border-2 border-yellow-400 rounded-2xl p-6 mb-6 text-center">
              <div className="text-4xl mb-2">🎁</div>
              <h2 className="text-2xl font-bold text-yellow-400">Get 10% Cashback</h2>
              <p className="text-yellow-200 mt-1">on every completed trip</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 bg-gray-900 rounded-2xl p-6 border border-gray-800">
              <div>
                <label className="block text-green-500 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-green-500 font-medium mb-1">Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-green-500 font-medium mb-1">Booking ID *</label>
                <input
                  type="text"
                  name="bookingId"
                  required
                  placeholder="e.g., BK123456"
                  value={formData.bookingId}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-green-500 font-medium mb-1">Trip Cost (USD) *</label>
                <input
                  type="number"
                  name="tripCost"
                  required
                  step="0.01"
                  placeholder="100.00"
                  value={formData.tripCost}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:border-green-500"
                />
                {formData.tripCost && (
                  <p className="text-yellow-400 text-sm mt-1">💰 Cashback: ${cashback}</p>
                )}
              </div>

              <div>
                <label className="block text-green-500 font-medium mb-1">PayPal Email *</label>
                <input
                  type="email"
                  name="paypalEmail"
                  required
                  placeholder="paypal@email.com"
                  value={formData.paypalEmail}
                  onChange={handleChange}
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-green-500 font-medium mb-1">Upload Confirmation (PDF/Image)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-gray-400"
                />
                {file && <p className="text-green-500 text-sm mt-1">✅ {file.name}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-500 text-black font-bold py-3 rounded hover:bg-green-600 disabled:opacity-50"
              >
                {loading ? '⏳ Submitting...' : '✈️ Submit Refund Request'}
              </button>
            </form>
          </>
        )}

        {currentStep === 'success' && (
          <div className="text-center mt-10">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-500 mb-3">Request Submitted!</h2>
            <p className="text-gray-300 mb-4">Your refund request has been received.</p>
            <div className="bg-gray-900 rounded-2xl p-4 mb-6 border border-gray-800">
              <p className="text-sm text-gray-400 mb-2">Request ID:</p>
              <p className="text-lg font-mono text-green-500">{requestId}</p>
            </div>
            <p className="text-gray-300 mb-6">Our team will review your submission and process your 10% cashback within 7-14 days.</p>
            <button
              onClick={() => {
                setCurrentStep('lookup');
              }}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded mb-3"
            >
              📋 Check Request Status
            </button>
            <button
              onClick={() => {
                setCurrentStep('form');
                setFormData({ name: '', email: '', bookingId: '', tripCost: '', paypalEmail: '' });
                setFile(null);
              }}
              className="w-full bg-green-500 hover:bg-green-600 text-black font-bold py-3 rounded"
            >
              ✈️ Submit Another Request
            </button>
          </div>
        )}

        {currentStep === 'lookup' && (
          <LookupRequest onBack={() => setCurrentStep('success')} />
        )}
      </div>
    </div>
  );
}

function LookupRequest({ onBack }) {
  const [lookupData, setLookupData] = useState({ name: '', bookingId: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    try {
      const res = await axios.post('/api/refunds/lookup', lookupData);
      setResult(res.data);
    } catch (error) {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-10">
      <button
        onClick={onBack}
        className="text-green-500 mb-4 hover:underline"
      >
        ← Back
      </button>
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
        <h2 className="text-xl font-bold text-green-500 mb-4">📋 Check Request Status</h2>
        <form onSubmit={handleLookup} className="space-y-4">
          <div>
            <label className="block text-green-500 font-medium mb-1">Your Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={lookupData.name}
              onChange={(e) => setLookupData({ ...lookupData, name: e.target.value })}
              required
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-green-500 font-medium mb-1">Booking ID</label>
            <input
              type="text"
              placeholder="Enter your Booking ID"
              value={lookupData.bookingId}
              onChange={(e) => setLookupData({ ...lookupData, bookingId: e.target.value })}
              required
              className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 text-black font-bold py-2 rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? '⏳ Searching...' : '🔍 Look Up Request'}
          </button>
        </form>

        {searched && result && (
          <div className="mt-4 bg-green-950/30 border border-green-800 rounded p-4">
            <p className="text-green-400"><strong>Status:</strong> {result.status.toUpperCase()}</p>
            <p className="text-gray-300"><strong>Booking ID:</strong> {result.bookingId}</p>
            <p className="text-gray-300"><strong>Cashback Amount:</strong> ${result.cashbackAmount.toFixed(2)}</p>
            <p className="text-gray-400 text-sm mt-2">Submitted: {new Date(result.submittedAt).toLocaleDateString()}</p>
            {result.status === 'approved' && (
              <p className="text-yellow-400 mt-2">💰 Your refund has been approved! Check your PayPal account.</p>
            )}
          </div>
        )}

        {searched && !result && (
          <div className="mt-4 bg-red-950/30 border border-red-800 rounded p-4">
            <p className="text-red-400">❌ No request found with this name and booking ID.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminLogin({ onLogin, onBack }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('/api/admin/login', { email, password });
      onLogin(res.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <button
          onClick={onBack}
          className="text-green-500 mb-4 hover:underline"
        >
          ← Back
        </button>
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
          <h1 className="text-2xl font-bold text-green-500 mb-6 text-center">Admin Login</h1>
          {error && <div className="bg-red-900/30 border border-red-800 rounded p-3 mb-4 text-red-400">{error}</div>}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-green-500 font-medium mb-1">Email</label>
              <input
                type="email"
                placeholder="admin@re-insure.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-green-500 font-medium mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-500 text-black font-bold py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {loading ? '⏳ Logging in...' : '🔐 Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard({ token, onLogout }) {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    fetchRefunds();
  }, []);

  const fetchRefunds = async () => {
    try {
      const res = await axios.get('/api/admin/refunds', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRefunds(res.data);
    } catch (error) {
      alert('Error fetching refunds: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await axios.put(
        `/api/admin/refunds/${selectedRefund.id}/approve`,
        { notes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('✅ Refund approved!');
      setSelectedRefund(null);
      setNotes('');
      fetchRefunds();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleReject = async () => {
    try {
      await axios.put(
        `/api/admin/refunds/${selectedRefund.id}/reject`,
        { notes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('❌ Refund rejected!');
      setSelectedRefund(null);
      setNotes('');
      fetchRefunds();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const filteredRefunds = filterStatus === 'all' ? refunds : refunds.filter(r => r.status === filterStatus);

  if (!selectedRefund) {
    return (
      <div className="min-h-screen bg-black text-white">
        <header className="flex items-center justify-between p-4 border-b border-gray-800">
          <h1 className="text-2xl font-bold text-green-500">📊 Admin Dashboard</h1>
          <button
            onClick={onLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
          >
            Logout
          </button>
        </header>

        <div className="p-6 max-w-6xl mx-auto">
          <div className="flex gap-4 mb-6">
            {['all', 'pending', 'approved', 'rejected'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded font-medium ${
                  filterStatus === status
                    ? 'bg-green-500 text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                ({refunds.filter(r => status === 'all' || r.status === status).length})
              </button>
            ))}
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : filteredRefunds.length === 0 ? (
            <p className="text-gray-400">No refund requests</p>
          ) : (
            <div className="grid gap-4">
              {filteredRefunds.map((refund) => (
                <div
                  key={refund.id}
                  onClick={() => setSelectedRefund(refund)}
                  className="bg-gray-900 border border-gray-800 rounded-lg p-4 cursor-pointer hover:border-green-500 transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-lg">{refund.name}</p>
                      <p className="text-gray-400">Booking: {refund.bookingId}</p>
                      <p className="text-green-400">💰 ${refund.cashbackAmount.toFixed(2)} cashback</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        refund.status === 'approved' ? 'text-green-400' :
                        refund.status === 'rejected' ? 'text-red-400' :
                        'text-yellow-400'
                      }`}>
                        {refund.status.toUpperCase()}
                      </p>
                      <p className="text-gray-500 text-sm">{new Date(refund.submittedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center gap-4 p-4 border-b border-gray-800">
        <button
          onClick={() => {
            setSelectedRefund(null);
            setNotes('');
          }}
          className="text-green-500 text-2xl hover:text-green-400"
        >
          ←
        </button>
        <h1 className="text-2xl font-bold text-green-500">Refund Details</h1>
      </header>

      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4">
          <div>
            <p className="text-gray-400 text-sm">Name</p>
            <p className="text-lg font-semibold">{selectedRefund.name}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-400 text-sm">Email</p>
              <p>{selectedRefund.email}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Booking ID</p>
              <p className="font-mono">{selectedRefund.bookingId}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-400 text-sm">Trip Cost</p>
              <p className="text-lg">${selectedRefund.tripCost.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Cashback (10%)</p>
              <p className="text-lg text-green-400">${selectedRefund.cashbackAmount.toFixed(2)}</p>
            </div>
          </div>
          <div>
            <p className="text-gray-400 text-sm">PayPal Email</p>
            <p>{selectedRefund.paypalEmail}</p>
          </div>
          <div>
            <p className="text-gray-400 text-sm">Status</p>
            <p className={`text-lg font-semibold ${
              selectedRefund.status === 'approved' ? 'text-green-400' :
              selectedRefund.status === 'rejected' ? 'text-red-400' :
              'text-yellow-400'
            }`}>
              {selectedRefund.status.toUpperCase()}
            </p>
          </div>
          {selectedRefund.documentPath && (
            <div>
              <p className="text-gray-400 text-sm mb-2">📄 Uploaded Document</p>
              <a
                href={`/${selectedRefund.documentPath}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-500 hover:underline"
              >
                View File
              </a>
            </div>
          )}

          {selectedRefund.status === 'pending' && (
            <>
              <div>
                <label className="block text-green-500 font-medium mb-2">Admin Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes before approving/rejecting..."
                  className="w-full bg-black border border-gray-700 rounded px-3 py-2 text-white"
                  rows="3"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleApprove}
                  className="flex-1 bg-green-500 text-black font-bold py-3 rounded hover:bg-green-600"
                >
                  ✅ Approve & Send Refund
                </button>
                <button
                  onClick={handleReject}
                  className="flex-1 bg-red-600 text-white font-bold py-3 rounded hover:bg-red-700"
                >
                  ❌ Reject
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
