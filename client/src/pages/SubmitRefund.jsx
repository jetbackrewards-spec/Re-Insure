import React, { useState } from 'react';
import axios from 'axios';

function SubmitRefund({ userId, onBack }) {
  const [formData, setFormData] = useState({
    name: '',
    bookingId: '',
    paypalEmail: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/refunds/submit', {
        userId,
        ...formData,
      });
      alert('✅ Refund request submitted successfully!');
      onBack();
    } catch (error) {
      alert('❌ Error: ' + error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center gap-4 p-4 border-b border-gray-800">
        <button onClick={onBack} className="text-2xl text-green-500">←</button>
        <h1 className="text-xl font-bold text-green-500">Submit Refund</h1>
      </header>

      <div className="p-5 max-w-md mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-green-500 font-medium mb-1">Your Name *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-green-500 font-medium mb-1">Booking ID *</label>
            <input
              type="text"
              name="bookingId"
              required
              placeholder="Enter your Booking ID"
              value={formData.bookingId}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-green-500 font-medium mb-1">PayPal Email *</label>
            <input
              type="email"
              name="paypalEmail"
              required
              placeholder="Enter your PayPal email"
              value={formData.paypalEmail}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-green-500 font-medium mb-1">Upload Confirmation</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 text-black font-bold py-3 rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? '⏳ Submitting...' : '✅ Submit Refund Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SubmitRefund;
