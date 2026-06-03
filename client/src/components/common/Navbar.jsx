import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { LogOut, User, MessageSquare, Shield, HelpCircle, Activity, ShieldAlert, Compass } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-950/75 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-all">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 dark:from-white dark:to-slate-300">
                CareBot <span className="text-indigo-500 font-extrabold">AI</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/tracking"
              className="px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 dark:bg-amber-500/5 dark:border-amber-400/20 rounded-full hover:bg-amber-500 hover:text-white dark:hover:bg-amber-400 dark:hover:text-slate-950 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm shadow-amber-500/10 hover:shadow-amber-500/20"
            >
              <Compass size={14} className="text-amber-500 dark:text-amber-400 shrink-0" />
              Order Tracking
            </Link>

            {isAuthenticated && (
              <>
                <Link
                  to="/customer"
                  className="text-sm font-medium text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5"
                >
                  <HelpCircle size={16} />
                  {user.role === 'customer' ? 'Customer Portal' : user.role === 'agent' ? 'Agent Workspace' : 'Admin Portal'}
                </Link>

                {user.role === 'customer' && (
                  <>
                    <Link
                      to="/customer/complaints"
                      className="text-sm font-medium text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5"
                    >
                      <ShieldAlert size={16} className="text-pink-500 shrink-0" />
                      Complaints & Tickets
                    </Link>
                  </>
                )}

                {(user.role === 'agent' || user.role === 'admin') && (
                  <Link
                    to="/agent"
                    className="text-sm font-medium text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5"
                  >
                    <Activity size={16} />
                    Agent Queue
                  </Link>
                )}

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-slate-600 hover:text-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5"
                  >
                    <Shield size={16} />
                    Admin Control
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Control items */}
          <div className="flex items-center gap-4">
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* User avatar/pill */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800 rounded-full shadow-inner">
                  <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-semibold capitalize shadow-md">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[80px] leading-tight">
                      {user.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium capitalize leading-none">
                      {user.role}
                    </span>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 text-sm bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-medium rounded-xl shadow-md shadow-red-500/10 hover:shadow-red-500/20 active:scale-95 transition-all duration-200"
                >
                  <LogOut size={15} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-indigo-500 dark:hover:text-indigo-400 font-medium transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4.5 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all active:scale-95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
