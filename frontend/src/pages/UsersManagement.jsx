import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Trash2, AlertTriangle, ShieldAlert } from 'lucide-react';

const UsersManagement = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/admin/customers');
      setCustomers(response.data);
    } catch (err) {
      showToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete customer "${name}"?`)) return;
    try {
      await api.delete(`/admin/customers/${id}`);
      showToast(`Customer "${name}" deleted successfully`, 'success');
      setCustomers(customers.filter(c => c.id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete customer', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Customer Directory</h1>
        <p className="text-slate-400 text-sm">View registered passenger accounts and manage customer access.</p>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : customers.length > 0 ? (
        <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/40 text-slate-400 text-xs font-semibold">
                  <th className="p-4">Customer ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                {customers.map(customer => (
                  <tr key={customer.id} className="hover:bg-slate-900/10">
                    <td className="p-4 font-bold text-white">#{customer.id}</td>
                    <td className="p-4 font-semibold">{customer.name}</td>
                    <td className="p-4">{customer.email}</td>
                    <td className="p-4">{customer.phone}</td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(customer.id, customer.name)}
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
          No registered customer accounts found.
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
