import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Trash2, ShieldAlert, Star, Check, X } from 'lucide-react';

const DriversManagement = () => {
  const { showToast } = useToast();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/admin/drivers');
      setDrivers(response.data);
    } catch (err) {
      showToast('Failed to load drivers database', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete driver "${name}"?`)) return;
    try {
      await api.delete(`/admin/drivers/${id}`);
      showToast(`Driver "${name}" deleted successfully`, 'success');
      setDrivers(drivers.filter(d => d.id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete driver', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Driver Database</h1>
        <p className="text-slate-400 text-sm">Monitor system driver listings, availability statuses, ratings, and vehicle details.</p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : drivers.length > 0 ? (
        <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-semibold">
                  <th className="p-4">Driver ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Contacts</th>
                  <th className="p-4">License</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Vehicles</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                {drivers.map(driver => (
                  <tr key={driver.id} className="hover:bg-slate-900/10">
                    <td className="p-4 font-bold text-white">#{driver.id}</td>
                    <td className="p-4 font-semibold">{driver.name}</td>
                    <td className="p-4">
                      <div className="flex flex-col text-xs">
                        <span>{driver.email}</span>
                        <span className="text-slate-500 mt-0.5">{driver.phone}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs">{driver.licenseNumber}</td>
                    <td className="p-4">
                      {driver.available ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <Check size={12} /> ONLINE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
                          <X size={12} /> OFFLINE
                        </span>
                      )}
                    </td>
                    <td className="p-4 max-w-[150px] truncate text-xs">
                      {driver.vehicles && driver.vehicles.length > 0 ? (
                        <div className="flex flex-col">
                          <span className="font-semibold">{driver.vehicles[0].vehicleModel}</span>
                          <span className="text-slate-500 text-[10px]">{driver.vehicles[0].vehicleNumber}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">No Cab</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full">
                        <Star size={12} fill="currentColor" /> {driver.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(driver.id, driver.name)}
                        className="p-2 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl transition-all cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card p-8 rounded-3xl text-center text-slate-500 text-sm border border-slate-800/80 flex flex-col items-center max-w-md mx-auto">
          <ShieldAlert className="text-slate-600 mb-2" size={32} />
          No registered driver accounts found.
        </div>
      )}
    </div>
  );
};

export default DriversManagement;
