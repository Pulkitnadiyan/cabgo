import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { MapPin, Navigation, DollarSign, Send, Star, AlertCircle } from 'lucide-react';

const BookRide = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    pickupLocation: '',
    dropLocation: '',
    distance: '',
    driverId: '', // Optional dropdown
  });
  
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loadingDrivers, setLoadingDrivers] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/drivers?sortBy=rating');
      // Filter out only available drivers on the frontend UI selection list
      const available = response.data.filter(d => d.available);
      setAvailableDrivers(available);
    } catch (err) {
      showToast('Could not load driver listings', 'error');
    } finally {
      setLoadingDrivers(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    const { pickupLocation, dropLocation, distance, driverId } = formData;

    if (!pickupLocation || !dropLocation || !distance) {
      showToast('Please fill in pickup, drop, and distance fields', 'error');
      return;
    }

    if (isNaN(distance) || parseFloat(distance) <= 0) {
      showToast('Please enter a valid positive distance', 'error');
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        pickupLocation,
        dropLocation,
        distance: parseFloat(distance),
      };
      if (driverId) {
        payload.driverId = parseInt(driverId);
      }

      await api.post('/bookings', payload);
      showToast('Cab request created successfully!', 'success');
      navigate('/customer');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to request ride', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const estimatedFare = formData.distance ? parseFloat(formData.distance) * 15.0 : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Book a Cab</h1>
        <p className="text-slate-400 text-sm">Enter your route details to get matched with an available cab.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Booking Form */}
        <div className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-slate-800/80">
          <form onSubmit={handleBooking} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Pickup Location</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={18} className="text-yellow-500" />
                </div>
                <input
                  type="text"
                  name="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={handleChange}
                  placeholder="Enter pickup address, building, or landmark"
                  className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Drop Destination</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <MapPin size={18} className="text-brand-500" />
                </div>
                <input
                  type="text"
                  name="dropLocation"
                  value={formData.dropLocation}
                  onChange={handleChange}
                  placeholder="Enter drop destination address"
                  className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Estimated Distance (km)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Navigation size={18} />
                  </div>
                  <input
                    type="number"
                    name="distance"
                    value={formData.distance}
                    onChange={handleChange}
                    placeholder="e.g. 10"
                    className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Select Driver (Optional)</label>
                <select
                  name="driverId"
                  value={formData.driverId}
                  onChange={handleChange}
                  className="glass-input w-full px-4 py-3 text-sm text-slate-200 bg-slate-900"
                >
                  <option value="">Auto-Assign Best Rating</option>
                  {availableDrivers.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.rating.toFixed(1)} ★) - {d.vehicles?.[0]?.vehicleModel || 'No vehicle'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {estimatedFare > 0 && (
              <div className="p-4 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex justify-between items-center text-sm">
                <span className="text-slate-300 font-semibold flex items-center gap-1">
                  <DollarSign size={16} /> Estimated Fare:
                </span>
                <span className="text-brand-400 font-extrabold text-xl">${estimatedFare.toFixed(2)}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={bookingLoading}
              className="btn-gradient w-full py-3.5 rounded-xl flex items-center justify-center gap-2 font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {bookingLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Confirm Booking <Send size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Sidebar info / Active Drivers list */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800/80 h-fit">
          <h3 className="text-lg font-bold text-white mb-4">Available Drivers</h3>
          {loadingDrivers ? (
            <div className="flex justify-center py-4">
              <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : availableDrivers.length > 0 ? (
            <div className="space-y-4">
              {availableDrivers.map(d => (
                <div key={d.id} className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{d.name}</h4>
                    <p className="text-xs text-slate-500">{d.vehicles?.[0]?.vehicleModel || 'No vehicle registered'}</p>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded-lg">
                    <Star size={12} fill="currentColor" /> {d.rating.toFixed(1)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-900 flex gap-2 text-slate-500 text-xs text-center items-center justify-center">
              <AlertCircle size={16} /> No drivers online right now.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookRide;
