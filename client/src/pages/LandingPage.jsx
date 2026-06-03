import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Bot, Shield, BadgeAlert, ArrowRight, CheckCircle } from 'lucide-react';

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/10 w-[500px] h-[500px] rounded-full bg-pink-500/10 dark:bg-pink-500/5 blur-3xl"></div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/50 rounded-full text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-fade-in shadow-sm">
          <Bot size={14} className="animate-bounce" />
          Next-Generation Support Automation
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.1] mb-6">
          Automate Support with{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-indigo-600 to-pink-500">
            Intelligent AI
          </span>
        </h1>
        
        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
          CareBot AI empowers teams to automate answers, resolve tickets instantly, track deliveries, and maintain robust audit trails—wrapped in an intuitive premium dashboard.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          {isAuthenticated ? (
            <Link
              to={user.role === 'customer' ? '/customer' : user.role === 'agent' ? '/agent' : '/admin'}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-semibold rounded-2xl shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
            >
              Go to {user.role.toUpperCase()} Portal
              <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-semibold rounded-2xl shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
              >
                Get Started for Free
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-8 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold rounded-2xl transition-all shadow-md active:scale-95"
              >
                Live Demo Accounts
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Feature Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-8 bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl backdrop-blur-md shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500 mb-6">
              <Bot size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Cognitive AI RAG Chat</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Instantly resolve customer questions using semantic searches over files and custom rules, avoiding wait times entirely.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl backdrop-blur-md shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-12 h-12 bg-pink-500/10 rounded-2xl flex items-center justify-center text-pink-500 mb-6">
              <MessageSquare size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Flexible Ticketing</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Let users submit formal tickets, complaints, or feedback with instant status updates and conversational agent responses.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 bg-white/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl backdrop-blur-md shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mb-6">
              <Shield size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Role-Based Gateways</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Granular access security dividing interfaces into customer portals, support desks, and administrator commands.
            </p>
          </div>
        </div>
      </div>

      {/* Sandbox Access Details for Hackathon */}
      <div className="max-w-4xl mx-auto px-4 py-8 mb-16 relative z-10 bg-white/40 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 rounded-3xl backdrop-blur-sm">
        <div className="flex flex-col items-center">
          <h4 className="text-md font-bold text-indigo-500 flex items-center gap-1.5 mb-4">
            <CheckCircle size={16} /> Ready-to-Test Developer Sandbox Accounts
          </h4>
          <div className="grid sm:grid-cols-3 gap-4 w-full">
            <div className="p-4 bg-slate-100/50 dark:bg-slate-950/45 rounded-2xl border border-slate-200/30 dark:border-slate-800/30 text-center">
              <p className="text-xs font-bold text-indigo-500 uppercase">Customer Portal</p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">customer@carebot.ai</p>
              <p className="text-[10px] text-slate-400">password: password123</p>
            </div>
            <div className="p-4 bg-slate-100/50 dark:bg-slate-950/45 rounded-2xl border border-slate-200/30 dark:border-slate-800/30 text-center">
              <p className="text-xs font-bold text-pink-500 uppercase">Support Agent</p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">agent@carebot.ai</p>
              <p className="text-[10px] text-slate-400">password: password123</p>
            </div>
            <div className="p-4 bg-slate-100/50 dark:bg-slate-950/45 rounded-2xl border border-slate-200/30 dark:border-slate-800/30 text-center">
              <p className="text-xs font-bold text-amber-500 uppercase">Admin Dashboard</p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">admin@carebot.ai</p>
              <p className="text-[10px] text-slate-400">password: password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
