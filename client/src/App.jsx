import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CustomerPortal from './pages/CustomerPortal';
import AIChat from './pages/AIChat';
import ComplaintsPanel from './pages/ComplaintsPanel';
import OrderTracker from './pages/OrderTracker';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 flex flex-col font-sans">
            {/* Header Sticky Navigation */}
            <Navbar />

            {/* Core Application Page Routes */}
            <main className="flex-grow">
              <Routes>
                {/* Public Gateways */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                {/* Role-Protected SaaS Dashboards */}
                <Route
                  path="/customer"
                  element={
                    <ProtectedRoute allowedRoles={['customer', 'agent', 'admin']}>
                      <CustomerPortal />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/chat"
                  element={
                    <ProtectedRoute allowedRoles={['customer', 'agent', 'admin']}>
                      <AIChat />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/customer/complaints"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <ComplaintsPanel />
                    </ProtectedRoute>
                  }
                />
                <Route path="/tracking" element={<OrderTracker />} />
                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute allowedRoles={['agent', 'admin']}>
                      <AgentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-All redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
