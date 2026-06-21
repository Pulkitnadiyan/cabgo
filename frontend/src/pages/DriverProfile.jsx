import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Phone, Mail, FileText, Car, Save, Plus, BadgeCheck } from 'lucide-react';

const DriverProfile = () => {
  const { updateUserProfile } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    licenseNumber: '',
    email: '',
    available: true,
  });

  const [vehicleForm, setVehicleForm] = useState({
    vehicleNumber: '',
    vehicleType: 'SEDAN',
    vehicleModel: '',
  });

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [submittingVehicle, setSubmittingVehicle] = useState(false);

  const fetchProfileAndVehicles = async () => {
    try {
      const profileRes = await api.get('/drivers/profile');
      setFormData({
        name: profileRes.data.name,
        phone: profileRes.data.phone,
        licenseNumber: profileRes.data.licenseNumber,
        email: profileRes.data.email,
        available: profileRes.data.available,
      });

      const vehiclesRes = await api.get('/drivers/vehicles');
      setVehicles(vehiclesRes.data);
    } catch (err) {
      showToast('Failed to load profile details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndVehicles();
  }, []);

  const handleProfileChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleVehicleChange = (e) => {
    setVehicleForm({ ...vehicleForm, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.licenseNumber) {
      showToast('Profile fields cannot be blank', 'error');
      return;
    }

    setSubmittingProfile(true);
    try {
      const response = await api.put('/drivers/profile', {
        name: formData.name,
        phone: formData.phone,
        licenseNumber: formData.licenseNumber,
        available: formData.available,
      });
      updateUserProfile({ name: response.data.name, phone: response.data.phone });
      showToast('Driver profile updated successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSubmittingProfile(false);
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    const { vehicleNumber, vehicleType, vehicleModel } = vehicleForm;

    if (!vehicleNumber || !vehicleModel) {
      showToast('Please fill in all vehicle fields', 'error');
      return;
    }

    setSubmittingVehicle(true);
    try {
      const res = await api.post('/drivers/vehicles', vehicleForm);
      showToast('Vehicle added successfully!', 'success');
      setVehicles([...vehicles, res.data]);
      setVehicleForm({ vehicleNumber: '', vehicleType: 'SEDAN', vehicleModel: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add vehicle', 'error');
    } finally {
      setSubmittingVehicle(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Driver Profile & Vehicle Settings</h1>
        <p className="text-slate-400 text-sm">Configure your personal information, licensing details, and active vehicle fleet.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Settings */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800/80">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <User className="text-brand-500" /> Personal Credentials
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Email Address (Read-Only)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-600">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="glass-input w-full pl-10 pr-4 py-3 text-sm opacity-50 bg-slate-950/60 cursor-not-allowed text-slate-400 border-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Driver Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleProfileChange}
                  className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Phone size={18} />
                  </div>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleProfileChange}
                    className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">License Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <FileText size={18} />
                  </div>
                  <input
                    type="text"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleProfileChange}
                    className="glass-input w-full pl-10 pr-4 py-3 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingProfile}
              className="btn-gradient w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              {submittingProfile ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Save Changes <Save size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Vehicle Management */}
        <div className="space-y-8">
          {/* Add Vehicle Form */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800/80">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Car className="text-brand-500" /> Register New Cab
            </h2>

            <form onSubmit={handleAddVehicle} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Vehicle Number Plate</label>
                <input
                  type="text"
                  name="vehicleNumber"
                  value={vehicleForm.vehicleNumber}
                  onChange={handleVehicleChange}
                  placeholder="e.g. MH-12-AB-1234"
                  className="glass-input w-full px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Vehicle Model</label>
                  <input
                    type="text"
                    name="vehicleModel"
                    value={vehicleForm.vehicleModel}
                    onChange={handleVehicleChange}
                    placeholder="e.g. Toyota Camry"
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Vehicle Type</label>
                  <select
                    name="vehicleType"
                    value={vehicleForm.vehicleType}
                    onChange={handleVehicleChange}
                    className="glass-input w-full px-4 py-2.5 text-sm text-slate-200 bg-slate-900"
                  >
                    <option value="SEDAN">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="HATCHBACK">Hatchback</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingVehicle}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-all cursor-pointer disabled:opacity-50"
              >
                {submittingVehicle ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    Add Vehicle <Plus size={14} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Active Fleet List */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800/80">
            <h3 className="text-lg font-bold text-white mb-4">Registered Cabs</h3>
            {vehicles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {vehicles.map(v => (
                  <div key={v.id} className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl flex items-start gap-3">
                    <Car className="text-slate-500 mt-1 shrink-0" size={18} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">{v.vehicleModel}</h4>
                      <p className="text-xs text-slate-500 font-mono mt-1">{v.vehicleNumber}</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 text-[10px] font-bold rounded-md">
                        {v.vehicleType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-4">No vehicles registered yet. Please register your cab above.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverProfile;
