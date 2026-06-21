import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Shield, Clock, Star, ArrowRight } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[90vh] flex flex-col justify-center items-center px-4 py-16">
      {/* Hero Section */}
      <div className="max-w-4xl text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500/10 text-brand-400 border border-brand-500/20 rounded-full text-sm font-medium mb-6 animate-pulse-glow">
          <Star size={16} /> College Placement Showcase Project
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
          Smart Cab Booking <br />
          <span className="text-gradient">Management System</span>
        </h1>
        
        <p className="text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed">
          Welcome to <strong className="text-slate-200">CabGo</strong>, a secure, role-based, full-stack application. Fast ride matching, dynamic driver status updates, rating recalculations, and administrative control.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          {user ? (
            <Link 
              to={user.role === 'ADMIN' ? '/admin' : user.role === 'DRIVER' ? '/driver' : '/customer'}
              className="btn-gradient px-8 py-4 rounded-2xl flex items-center justify-center gap-2 text-lg font-semibold"
            >
              Go to Dashboard <ArrowRight size={20} />
            </Link>
          ) : (
            <>
              <Link 
                to="/register" 
                className="btn-gradient px-8 py-4 rounded-2xl flex items-center justify-center gap-2 text-lg font-semibold"
              >
                Register Now <ArrowRight size={20} />
              </Link>
              <Link 
                to="/login" 
                className="px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white rounded-2xl text-lg font-semibold transition-all duration-300 flex items-center justify-center"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="glass-card p-8 rounded-3xl">
          <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mb-6">
            <Car size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Fast Booking</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Instantly request rides. The system automatically searches for and pairs you with the highest-rated available driver.
          </p>
        </div>

        <div className="glass-card p-8 rounded-3xl">
          <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
            <Clock size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Real-time Lifecycle</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Monitor state changes (Pending, Accepted, Ongoing, Completed, Cancelled) dynamically from your dashboard.
          </p>
        </div>

        <div className="glass-card p-8 rounded-3xl">
          <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mb-6">
            <Shield size={24} />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Role Security</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Secured using JWT Auth. Enforces strict boundary configurations between customer, driver, and admin interfaces.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
