import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Users, Car, ClipboardList, DollarSign, Activity, ArrowRight, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalDrivers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeRides: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminStats = async () => {
    try {
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);

      const bookingsRes = await api.get('/admin/bookings?page=0&size=5&sortBy=id');
      setRecentBookings(bookingsRes.data.content || []);
    } catch (err) {
      showToast('Failed to load administrative stats', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: <DollarSign size={24} />,
      color: 'from-emerald-500 to-teal-600',
      shadowColor: 'rgba(16, 185, 129, 0.2)',
    },
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: <Users size={24} />,
      color: 'from-blue-500 to-indigo-600',
      shadowColor: 'rgba(59, 130, 246, 0.2)',
    },
    {
      title: 'Total Drivers',
      value: stats.totalDrivers,
      icon: <Car size={24} />,
      color: 'from-violet-500 to-purple-600',
      shadowColor: 'rgba(139, 92, 246, 0.2)',
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: <ClipboardList size={24} />,
      color: 'from-orange-500 to-amber-600',
      shadowColor: 'rgba(249, 115, 22, 0.2)',
    },
    {
      title: 'Active Rides',
      value: stats.activeRides,
      icon: <Activity size={24} />,
      color: 'from-pink-500 to-rose-600',
      shadowColor: 'rgba(236, 72, 153, 0.2)',
    },
  ];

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
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">System Admin Dashboard</h1>
        <p className="text-slate-400 text-sm">Overview metrics and client configurations.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
        {statCards.map((card, idx) => (
          <div 
            key={idx} 
            className="glass-card p-6 rounded-3xl relative overflow-hidden border border-slate-800/80 hover:scale-[1.02] transition-transform duration-300"
            style={{ boxShadow: `0 10px 30px -10px ${card.shadowColor}` }}
          >
            <div className={`w-12 h-12 bg-gradient-to-r ${card.color} text-white rounded-2xl flex items-center justify-center mb-4`}>
              {card.icon}
            </div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{card.title}</p>
            <p className="text-2xl font-black text-white mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Rides Table */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-800/80">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">Recent Rides</h3>
            <Link to="/admin/bookings" className="text-brand-400 hover:text-brand-300 text-xs font-semibold inline-flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {recentBookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 font-semibold uppercase">
                    <th className="p-3">ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Driver</th>
                    <th className="p-3">Fare</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-900/10">
                      <td className="p-3 font-bold text-white">#{b.id}</td>
                      <td className="p-3">{b.customerName}</td>
                      <td className="p-3">{b.driverName || <span className="text-slate-500 italic">None</span>}</td>
                      <td className="p-3 font-bold text-brand-400">${b.fare.toFixed(2)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusStyle(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">No bookings registered yet.</p>
          )}
        </div>

        {/* Management Shortcuts */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Operations Menu</h3>
            <p className="text-slate-400 text-xs mb-6">Navigate to administrative modules to edit clients, drivers, and fleet settings.</p>
            
            <div className="space-y-3">
              <Link 
                to="/admin/customers" 
                className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 hover:border-brand-500/30 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl"><Users size={16} /></div>
                  <span className="text-sm font-semibold text-slate-200">Customer Management</span>
                </div>
                <ArrowRight size={16} className="text-slate-500" />
              </Link>

              <Link 
                to="/admin/drivers" 
                className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 hover:border-brand-500/30 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl"><Car size={16} /></div>
                  <span className="text-sm font-semibold text-slate-200">Driver Management</span>
                </div>
                <ArrowRight size={16} className="text-slate-500" />
              </Link>

              <Link 
                to="/admin/bookings" 
                className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-800 hover:border-brand-500/30 rounded-2xl transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 text-orange-400 rounded-xl"><ClipboardList size={16} /></div>
                  <span className="text-sm font-semibold text-slate-200">All Bookings Log</span>
                </div>
                <ArrowRight size={16} className="text-slate-500" />
              </Link>
            </div>
          </div>

          <div className="mt-8 p-4 bg-brand-500/10 border border-brand-500/20 rounded-2xl flex items-center gap-3">
            <TrendingUp size={20} className="text-brand-400" />
            <span className="text-xs text-slate-400">Database and servers running normally.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
