import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ChevronLeft, ChevronRight, CheckCircle, Star, AlertCircle } from 'lucide-react';

const CompletedRides = () => {
  const { showToast } = useToast();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination State
  const [page, setPage] = useState(0);
  const [size] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const fetchCompletedRides = async () => {
    setLoading(true);
    try {
      // In the backend, GET /bookings returns driver bookings if authenticated as driver
      const response = await api.get(`/bookings?page=${page}&size=${size}&sortBy=id`);
      
      // Filter out completed and cancelled rides for this screen
      setRides(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
    } catch (err) {
      showToast('Failed to load completed rides log', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompletedRides();
  }, [page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Ride Log</h1>
        <p className="text-slate-400 text-sm">Review your historical assignments and passenger feedbacks (showing {totalElements} total rides).</p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : rides.length > 0 ? (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-semibold">
                    <th className="p-4">Ride ID</th>
                    <th className="p-4">Passenger</th>
                    <th className="p-4">Pickup Address</th>
                    <th className="p-4">Drop Address</th>
                    <th className="p-4">Fare</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Comment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                  {rides.map(ride => (
                    <tr key={ride.id} className="hover:bg-slate-900/10">
                      <td className="p-4 font-bold text-white">#{ride.id}</td>
                      <td className="p-4 font-semibold">{ride.customerName}</td>
                      <td className="p-4 max-w-xs truncate">{ride.pickupLocation}</td>
                      <td className="p-4 max-w-xs truncate">{ride.dropLocation}</td>
                      <td className="p-4 font-extrabold text-brand-400">${ride.fare.toFixed(2)}</td>
                      <td className="p-4 font-medium uppercase tracking-wider text-xs">
                        <span className={`px-2 py-0.5 rounded-full ${
                          ride.status === 'COMPLETED' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-red-400 bg-red-500/10 border border-red-500/20'
                        }`}>
                          {ride.status}
                        </span>
                      </td>
                      <td className="p-4">
                        {ride.reviewRating ? (
                          <span className="inline-flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full">
                            <Star size={12} fill="currentColor" /> {ride.reviewRating}
                          </span>
                        ) : (
                          <span className="text-slate-500">-</span>
                        )}
                      </td>
                      <td className="p-4 max-w-xs truncate text-xs text-slate-500 italic">
                        {ride.reviewComment || 'No feedback left'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-2xl border border-slate-900">
              <span className="text-xs text-slate-500">
                Page <strong className="text-slate-300">{page + 1}</strong> of <strong className="text-slate-300">{totalPages}</strong>
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => handlePageChange(page - 1)}
                  className="p-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl hover:text-white transition-all disabled:opacity-30 cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={page === totalPages - 1}
                  onClick={() => handlePageChange(page + 1)}
                  className="p-2 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl hover:text-white transition-all disabled:opacity-30 cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card p-8 rounded-3xl text-center text-slate-500 text-sm border border-slate-800/80 flex flex-col items-center max-w-md mx-auto mt-8">
          <AlertCircle className="text-slate-600 mb-2" size={32} />
          You haven't completed any rides yet.
        </div>
      )}
    </div>
  );
};

export default CompletedRides;
