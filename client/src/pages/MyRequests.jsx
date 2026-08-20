import React, { useState, useEffect } from 'react';
import axios from 'axios';

function MyRequests({ userId, onBack }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get(`/api/refunds/${userId}`);
        setRequests(res.data);
      } catch (error) {
        console.error('Error fetching requests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [userId]);

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="flex items-center gap-4 p-4 border-b border-gray-800">
        <button onClick={onBack} className="text-2xl text-green-500">←</button>
        <h1 className="text-xl font-bold text-green-500">My Refund Requests</h1>
      </header>

      <div className="p-5">
        {loading ? (
          <p>Loading...</p>
        ) : requests.length === 0 ? (
          <p className="text-gray-400">No refund requests yet.</p>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req.id} className="bg-gray-900 border border-gray-800 rounded p-4">
                <p className="font-semibold">Booking ID: {req.bookingId}</p>
                <p className="text-gray-400">Amount: ${req.amount.toFixed(2)}</p>
                <p className="text-yellow-400">Status: {req.status}</p>
                <p className="text-sm text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRequests;
