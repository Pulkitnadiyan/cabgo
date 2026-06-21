import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Customer Pages
import CustomerDashboard from './pages/CustomerDashboard';
import BookRide from './pages/BookRide';
import MyBookings from './pages/MyBookings';
import CustomerProfile from './pages/CustomerProfile';

// Driver Pages
import DriverDashboard from './pages/DriverDashboard';
import CompletedRides from './pages/CompletedRides';
import DriverProfile from './pages/DriverProfile';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import UsersManagement from './pages/UsersManagement';
import DriversManagement from './pages/DriversManagement';
import BookingsManagement from './pages/BookingsManagement';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans">
            {/* Navigation Header */}
            <div className="py-4">
              <Navbar />
            </div>

            {/* Main Layout Area */}
            <main className="flex-grow w-full">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Customer Secured Routes */}
                <Route path="/customer" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/customer/book" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER']}>
                    <BookRide />
                  </ProtectedRoute>
                } />
                <Route path="/customer/bookings" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER']}>
                    <MyBookings />
                  </ProtectedRoute>
                } />
                <Route path="/customer/profile" element={
                  <ProtectedRoute allowedRoles={['CUSTOMER']}>
                    <CustomerProfile />
                  </ProtectedRoute>
                } />

                {/* Driver Secured Routes */}
                <Route path="/driver" element={
                  <ProtectedRoute allowedRoles={['DRIVER']}>
                    <DriverDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/driver/completed" element={
                  <ProtectedRoute allowedRoles={['DRIVER']}>
                    <CompletedRides />
                  </ProtectedRoute>
                } />
                <Route path="/driver/profile" element={
                  <ProtectedRoute allowedRoles={['DRIVER']}>
                    <DriverProfile />
                  </ProtectedRoute>
                } />

                {/* Admin Secured Routes */}
                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/customers" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <UsersManagement />
                  </ProtectedRoute>
                } />
                <Route path="/admin/drivers" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <DriversManagement />
                  </ProtectedRoute>
                } />
                <Route path="/admin/bookings" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <BookingsManagement />
                  </ProtectedRoute>
                } />

                {/* Catch-all Redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="py-6 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 font-medium">
              &copy; {new Date().getFullYear()} CabGo Technologies. All rights reserved.
            </footer>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
