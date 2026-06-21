import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, LogOut, User as UserIcon, Calendar, ClipboardList, ShieldAlert, PlusCircle, CheckCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) => 
    `flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
      isActive(path) 
        ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' 
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
    }`;

  return (
    <nav className="sticky top-4 z-50 max-w-7xl mx-auto px-4 w-full">
      <div className="glass-card bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 px-6 py-4 rounded-2xl flex items-center justify-between shadow-xl">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
          <div className="p-2 bg-brand-500 rounded-xl text-white">
            <Car size={24} />
          </div>
          <span>Cab<span className="text-brand-500">Go</span></span>
        </Link>

        {/* Navigation Links based on Roles */}
        <div className="hidden md:flex items-center gap-2">
          {user.role === 'CUSTOMER' && (
            <>
              <Link to="/customer" className={linkClass('/customer')}>
                <Calendar size={18} /> Dashboard
              </Link>
              <Link to="/customer/book" className={linkClass('/customer/book')}>
                <PlusCircle size={18} /> Book Ride
              </Link>
              <Link to="/customer/bookings" className={linkClass('/customer/bookings')}>
                <ClipboardList size={18} /> My Bookings
              </Link>
              <Link to="/customer/profile" className={linkClass('/customer/profile')}>
                <UserIcon size={18} /> Profile
              </Link>
            </>
          )}

          {user.role === 'DRIVER' && (
            <>
              <Link to="/driver" className={linkClass('/driver')}>
                <Calendar size={18} /> Dashboard
              </Link>
              <Link to="/driver/completed" className={linkClass('/driver/completed')}>
                <CheckCircle size={18} /> Completed Rides
              </Link>
              <Link to="/driver/profile" className={linkClass('/driver/profile')}>
                <UserIcon size={18} /> Profile
              </Link>
            </>
          )}

          {user.role === 'ADMIN' && (
            <>
              <Link to="/admin" className={linkClass('/admin')}>
                <ShieldAlert size={18} /> Admin Dashboard
              </Link>
              <Link to="/admin/customers" className={linkClass('/admin/customers')}>
                <UserIcon size={18} /> Customers
              </Link>
              <Link to="/admin/drivers" className={linkClass('/admin/drivers')}>
                <Car size={18} /> Drivers
              </Link>
              <Link to="/admin/bookings" className={linkClass('/admin/bookings')}>
                <ClipboardList size={18} /> Bookings
              </Link>
            </>
          )}
        </div>

        {/* User Info and Logout */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-sm font-medium text-slate-200">{user.name}</span>
            <span className="text-xs text-brand-400 capitalize font-medium">{user.role?.toLowerCase() || ''}</span>
          </div>

          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-slate-950 border border-slate-800 hover:border-red-500/30 hover:bg-red-500/10 text-slate-300 hover:text-red-400 rounded-xl transition-all duration-300 cursor-pointer"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
