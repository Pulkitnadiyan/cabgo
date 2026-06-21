import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ChevronLeft, ChevronRight, Calendar, MapPin, Star, AlertCircle } from 'lucide-react';

const MyBookings = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Sorting State
  const [page, setPage] = useState(0);
  const [size] = useState(5); // Default size 5 as requested
  const [sortBy, setSortBy] = useState('id');
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const fetchPaginatedBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/bookings?page=${page}&size=${size}&sortBy=${sortBy}`);
      setBookings(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
    } catch (err) {
      showToast('Failed to load ride history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaginatedBookings();
  }, [page, sortBy]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'ACCEPTED': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'ONGOING': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'CANCELLED': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Ride History</h1>
          <p className="text-slate-400 text-sm">View and sort your historical cab bookings (showing {totalElements} total bookings).</p>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(0); }}
            className="glass-input px-4 py-2 text-sm text-slate-200 bg-slate-900 cursor-pointer"
          >
            <option value="id">Booking Date (Newest)</option>
            <option value="fare">Fare Amount</option>
            <option value="distance">Distance</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : bookings.length > 0 ? (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-semibold">
                    <th className="p-4">Booking ID</th>
                    <th className="p-4">Pickup Location</th>
                    <th className="p-4">Drop Location</th>
                    <th className="p-4">Distance</th>
                    <th className="p-4">Fare</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Driver Assigned</th>
                    <th className="p-4">Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-900/10">
                      <td className="p-4 font-bold text-white">#{booking.id}</td>
                      <td className="p-4 max-w-xs truncate">{booking.pickupLocation}</td>
                      <td className="p-4 max-w-xs truncate">{booking.dropLocation}</td>
                      <td className="p-4 font-medium">{booking.distance.toFixed(1)} km</td>
                      <td className="p-4 font-extrabold text-brand-400">${booking.fare.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${getStatusStyle(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="p-4">{booking.driverName || <span className="text-slate-500 italic">None</span>}</td>
                      <td className="p-4">
                        {booking.reviewRating ? (
                          <div className="flex flex-col">
                            <span className="inline-flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full w-fit">
                              <Star size={12} fill="currentColor" /> {booking.reviewRating}
                            </span>
                            <span className="text-[10px] text-slate-500 mt-1 max-w-[120px] truncate">{booking.reviewComment}</span>
                          </div>
                        ) : (
                          <span className="text-slate-500 text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-slate-950 px-4 py-3 rounded-2xl border border-slate-900">
              <span className="text-xs text-slate-500">
                Showing page <strong className="text-slate-300">{page + 1}</strong> of <strong className="text-slate-300">{totalPages}</strong>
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
          No historical bookings found on your account.
        </div>
      )}
    </div>
  );
};

export default MyBookings;
