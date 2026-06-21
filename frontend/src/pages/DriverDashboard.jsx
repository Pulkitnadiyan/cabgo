import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, Navigation, DollarSign, Check, Play, Square, X, Compass, ToggleLeft, ToggleRight } from 'lucide-react';

const DriverDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [driverProfile, setDriverProfile] = useState(null);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDriverData = async () => {
    try {
      const profileRes = await api.get('/drivers/profile');
      setDriverProfile(profileRes.data);

      const ridesRes = await api.get('/bookings/list');
      setRides(ridesRes.data);
    } catch (err) {
      showToast('Failed to load driver data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriverData();
  }, []);

  const handleToggleAvailability = async () => {
    if (!driverProfile) return;
    try {
      const updatedAvailable = !driverProfile.available;
      const res = await api.put('/drivers/profile', {
        ...driverProfile,
        available: updatedAvailable
      });
      setDriverProfile(res.data);
      showToast(updatedAvailable ? "You are now ONLINE and available for rides" : "You are now OFFLINE", "success");
    } catch (err) {
      showToast('Failed to update availability status', 'error');
    }
  };

  const handleAcceptRide = async (id) => {
    try {
      await api.put(`/bookings/${id}/accept`);
      showToast('Ride accepted successfully!', 'success');
      fetchDriverData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to accept ride', 'error');
    }
  };

  const handleStartRide = async (id) => {
    try {
      await api.put(`/bookings/${id}/start`);
      showToast('Ride started! Drive safely.', 'success');
      fetchDriverData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to start ride', 'error');
    }
  };

  const handleCompleteRide = async (id) => {
    try {
      await api.put(`/bookings/${id}/complete`);
      showToast('Ride completed! You are now available for new bookings.', 'success');
      fetchDriverData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to complete ride', 'error');
    }
  };

  const handleRejectRide = async (id) => {
    if (!window.confirm('Reject this request?')) return;
    try {
      await api.put(`/bookings/${id}/cancel`);
      showToast('Request rejected successfully', 'success');
      fetchDriverData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reject request', 'error');
    }
  };

  // Filter rides
  const pendingRides = rides.filter(r => r.status === 'PENDING');
  const activeRides = rides.filter(r => r.status === 'ACCEPTED' || r.status === 'ONGOING');

  const getStatusStyle = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'ACCEPTED': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'ONGOING': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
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
      {/* Top Header Card */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border border-slate-800/80">
        <div>
          <h1 className="text-3xl font-bold text-white">Driver Portal</h1>
          <p className="text-slate-400 text-sm">Welcome, {driverProfile?.name}. License: {driverProfile?.licenseNumber}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-yellow-500 text-sm font-bold bg-yellow-500/10 px-2.5 py-0.5 rounded-lg">
              ★ {driverProfile?.rating.toFixed(1)} Rating
            </span>
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="flex items-center gap-4 bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
          <span className="text-sm font-semibold text-slate-300">Duty Status</span>
          <button 
            onClick={handleToggleAvailability}
            className="flex items-center gap-2 transition-all duration-300 focus:outline-none cursor-pointer"
          >
            {driverProfile?.available ? (
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <span>ONLINE</span>
                <ToggleRight size={36} className="text-emerald-500" />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-500 font-bold text-sm">
                <span>OFFLINE</span>
                <ToggleLeft size={36} className="text-slate-600" />
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Active Rides */}
      {activeRides.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-white mb-4">Active Ride</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeRides.map(ride => (
              <div key={ride.id} className="glass-card p-6 rounded-3xl border border-brand-500/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/5 rounded-full blur-2xl"></div>

                <div className="flex justify-between items-start mb-6">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${getStatusStyle(ride.status)}`}>
                    {ride.status}
                  </span>
                  <span className="text-sm font-bold text-white">Ride #{ride.id}</span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="text-yellow-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">PICKUP LOCATION</p>
                      <p className="text-sm text-slate-200 font-medium">{ride.pickupLocation}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="text-brand-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">DROP DESTINATION</p>
                      <p className="text-sm text-slate-200 font-medium">{ride.dropLocation}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-4 mb-6 flex justify-between items-center text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs">CUSTOMER</span>
                    <span className="text-slate-200 font-bold">{ride.customerName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-xs">REVENUE</span>
                    <span className="text-brand-400 font-extrabold text-base">${ride.fare.toFixed(2)}</span>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex gap-3">
                  {ride.status === 'ACCEPTED' ? (
                    <button
                      onClick={() => handleStartRide(ride.id)}
                      className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-all duration-300 cursor-pointer"
                    >
                      <Play size={14} /> Start Passenger Ride
                    </button>
                  ) : (
                    <button
                      onClick={() => handleCompleteRide(ride.id)}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-all duration-300 cursor-pointer"
                    >
                      <Square size={14} /> Complete Ride
                    </button>
                  )}
                  <button
                    onClick={() => handleRejectRide(ride.id)}
                    className="p-2.5 bg-slate-900 border border-slate-800 hover:bg-red-500/10 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-xl transition-all duration-300 cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ride Requests */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-white mb-4">New Ride Requests</h2>
        {pendingRides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingRides.map(request => (
              <div key={request.id} className="glass-card p-6 rounded-3xl border border-slate-850">
                <div className="flex justify-between items-start mb-6">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    PENDING
                  </span>
                  <span className="text-sm font-bold text-white">Request #{request.id}</span>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="text-yellow-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">FROM</p>
                      <p className="text-sm text-slate-200 font-medium">{request.pickupLocation}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="text-brand-500 shrink-0 mt-1" size={16} />
                    <div>
                      <p className="text-xs text-slate-500 font-semibold">TO</p>
                      <p className="text-sm text-slate-200 font-medium">{request.dropLocation}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-4 mb-6 flex justify-between items-center text-sm">
                  <div>
                    <span className="text-slate-400 block text-xs">PASSENGER</span>
                    <span className="text-slate-200 font-bold">{request.customerName}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-xs">FARE</span>
                    <span className="text-brand-400 font-extrabold text-base">${request.fare.toFixed(2)}</span>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAcceptRide(request.id)}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
                  >
                    <Check size={14} /> Accept Request
                  </button>
                  <button
                    onClick={() => handleRejectRide(request.id)}
                    className="py-2 px-3 bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 rounded-3xl border border-slate-800 text-center max-w-md mx-auto">
            <Compass className="text-slate-600 mx-auto mb-4 animate-spin" style={{ animationDuration: '8s' }} size={40} />
            <h3 className="text-lg font-bold text-white mb-2">Waiting for Requests</h3>
            <p className="text-slate-400 text-sm">
              {driverProfile?.available 
                ? "You are online. When a customer books a ride in your area, details will appear here." 
                : "You are currently offline. Turn on Duty Status to receive ride requests."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;
