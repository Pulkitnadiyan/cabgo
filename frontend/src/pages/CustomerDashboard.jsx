import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Car, MapPin, DollarSign, Calendar, Star, Send, X, AlertTriangle, CheckCircle2 } from 'lucide-react';

const CustomerDashboard = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState(null);
  
  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/list');
      setBookings(response.data);
    } catch (err) {
      showToast('Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelRide = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this ride?')) return;
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      showToast('Ride cancelled successfully', 'success');
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel ride', 'error');
    }
  };

  const handleOpenReviewModal = (bookingId) => {
    setSelectedBookingId(bookingId);
    setRating(5);
    setComment('');
    setShowReviewModal(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Please add a comment', 'error');
      return;
    }

    setReviewLoading(true);
    try {
      await api.post(`/bookings/${selectedBookingId}/review`, { rating, comment });
      showToast('Thank you for your review!', 'success');
      setShowReviewModal(false);
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  // Separate active and historical bookings
  const activeBookings = bookings.filter(b => 
    b.status === 'PENDING' || b.status === 'ACCEPTED' || b.status === 'ONGOING'
  );
  
  const completedBookings = bookings.filter(b => 
    b.status === 'COMPLETED' || b.status === 'CANCELLED'
  );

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

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Dashboard</h1>
          <p className="text-slate-400 text-sm">Welcome back! Manage and track your rides.</p>
        </div>
        <Link to="/customer/book" className="btn-gradient px-6 py-3 rounded-xl font-semibold flex items-center gap-2">
          <Car size={18} /> Book a Ride
        </Link>
      </div>

      {/* Active Booking Card */}
      {activeBookings.length > 0 ? (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <CheckCircle2 className="text-brand-500" /> Active Ride Request
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeBookings.map(ride => (
              <div key={ride.id} className="glass-card p-6 rounded-3xl relative overflow-hidden border border-brand-500/20">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/5 rounded-full blur-2xl"></div>
                
                <div className="flex justify-between items-start mb-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${getStatusStyle(ride.status)}`}>
                    {ride.status}
                  </span>
                  <span className="text-lg font-bold text-white">#{ride.id}</span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="text-yellow-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">PICKUP</p>
                      <p className="text-sm text-slate-200 font-medium">{ride.pickupLocation}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="text-brand-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">DROP</p>
                      <p className="text-sm text-slate-200 font-medium">{ride.dropLocation}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-4 mb-6 flex justify-between items-center text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs">ASSIGNED DRIVER</span>
                    <span className="text-slate-200 font-bold">{ride.driverName || 'Finding Driver...'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-xs">FARE ESTIMATE</span>
                    <span className="text-brand-400 font-extrabold text-base">${ride.fare.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCancelRide(ride.id)}
                  className="w-full py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 font-semibold text-xs cursor-pointer"
                >
                  <X size={14} /> Cancel Ride
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card p-8 rounded-3xl border border-slate-800 text-center max-w-md mx-auto mb-10">
          <Car className="text-brand-500 mx-auto mb-4" size={40} />
          <h3 className="text-lg font-bold text-white mb-2">No Active Rides</h3>
          <p className="text-slate-400 text-sm mb-6">Need a cab? Easily book a ride to your destination in just a few clicks.</p>
          <Link to="/customer/book" className="btn-gradient inline-flex px-6 py-2.5 rounded-xl font-semibold text-sm">
            Request Now
          </Link>
        </div>
      )}

      {/* Ride History */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">Ride History</h2>
        {completedBookings.length > 0 ? (
          <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-semibold">
                    <th className="p-4">Ride ID</th>
                    <th className="p-4">Route</th>
                    <th className="p-4">Fare</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Driver</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                  {completedBookings.map(ride => (
                    <tr key={ride.id} className="hover:bg-slate-900/20">
                      <td className="p-4 font-bold text-white">#{ride.id}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-500">From: {ride.pickupLocation}</span>
                          <span className="text-xs text-slate-500">To: {ride.dropLocation}</span>
                        </div>
                      </td>
                      <td className="p-4 font-extrabold text-brand-400">${ride.fare.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${getStatusStyle(ride.status)}`}>
                          {ride.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-medium text-slate-400">{ride.driverName || 'N/A'}</td>
                      <td className="p-4 text-center">
                        {ride.status === 'COMPLETED' && (
                          ride.reviewRating ? (
                            <span className="inline-flex items-center gap-1 text-yellow-400 text-xs font-bold bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-0.5 rounded-full">
                              <Star size={12} fill="currentColor" /> {ride.reviewRating} Star
                            </span>
                          ) : (
                            <button
                              onClick={() => handleOpenReviewModal(ride.id)}
                              className="px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 hover:text-yellow-300 rounded-lg text-xs font-semibold transition-all duration-300 cursor-pointer"
                            >
                              Rate Driver
                            </button>
                          )
                        )}
                        {ride.status === 'CANCELLED' && <span className="text-xs text-slate-500 font-semibold">Cancelled</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="glass-card p-6 rounded-3xl text-center text-slate-400 text-sm border border-slate-800/80">
            No completed rides found in your history.
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 rounded-3xl border border-slate-800 shadow-2xl relative">
            <button 
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1 hover:bg-slate-800/50 rounded-lg"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold text-white mb-2">Rate Your Driver</h3>
            <p className="text-slate-400 text-xs mb-6">How was your ride experience? Let us know.</p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Select Rating</label>
                <div className="flex gap-2 text-yellow-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star size={28} fill={star <= rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Feedback Comment</label>
                <textarea
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share details about the cleanliness, drive speed, safety..."
                  className="glass-input w-full p-3 text-sm"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={reviewLoading}
                className="btn-gradient w-full py-2.5 rounded-xl flex items-center justify-center gap-2 font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {reviewLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    Submit Review <Send size={14} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
