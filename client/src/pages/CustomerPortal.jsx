import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HelpCircle, MessageSquare, PlusCircle, Sparkles, Compass, User, Activity, Shield } from 'lucide-react';

const CustomerPortal = () => {
  const { user } = useAuth();

  // Dynamic Banner Details based on Role
  const getBannerDetails = () => {
    switch (user.role) {
      case 'admin':
        return {
          subtitle: 'Executive Access Verified',
          desc: 'Welcome to the Executive Admin Control Center. Monitor live sentiment analytics, manage users/roles, or inspect vector stores.'
        };
      case 'agent':
        return {
          subtitle: 'Support Operations Verified',
          desc: 'Welcome to the Support operations portal. Use AI RAG query search, manage open tickets, or track customer orders.'
        };
      default:
        return {
          subtitle: 'Customer Access Verified',
          desc: 'Welcome to your personal support area. Chat with CareBot AI, query order statuses, or launch formal tickets.'
        };
    }
  };

  const banner = getBannerDetails();

  // Dynamic Dashboard Cards based on Role
  const getCards = () => {
    const baseChatCard = {
      id: 'chat',
      title: 'Instant AI Agent Chat',
      desc: 'Ask our neural search system for company instructions, policies, returns, or billing questions.',
      buttonText: 'Launch CareBot AI',
      to: '/customer/chat',
      iconColor: 'text-indigo-500',
      bgColor: 'bg-indigo-500/10',
      btnClass: 'py-2.5 px-5 bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-xl self-start text-center transition-all'
    };

    const trackingCard = {
      id: 'tracking',
      title: 'Track Active Orders',
      desc: 'Check delivery schedules, shipping carriers, and tracking coordinates immediately.',
      buttonText: 'Track Packages',
      to: '/tracking',
      iconColor: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      isHighlighted: true,
      btnClass: 'py-2.5 px-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold rounded-xl self-start text-center shadow-lg shadow-amber-500/10 hover:shadow-amber-500/25 hover:scale-105 active:scale-95 transition-all duration-200'
    };

    switch (user.role) {
      case 'admin':
        return [
          baseChatCard,
          {
            id: 'admin_control',
            title: 'Admin Control Center',
            desc: 'Manage global users, inspect cognitive sentiment records, adjust role access, and audit reports.',
            buttonText: 'Open Control Panel',
            to: '/admin',
            iconColor: 'text-purple-500',
            bgColor: 'bg-purple-500/10',
            btnClass: 'py-2.5 px-5 bg-purple-50 hover:bg-purple-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-purple-600 dark:text-purple-400 text-xs font-bold rounded-xl self-start text-center transition-all'
          },
          trackingCard
        ];
      case 'agent':
        return [
          baseChatCard,
          {
            id: 'agent_queue',
            title: 'Support Ticket Queue',
            desc: 'Review open customer issues, claim unassigned requests, update logistics, and post chat replies.',
            buttonText: 'Open Support Queue',
            to: '/agent',
            iconColor: 'text-pink-500',
            bgColor: 'bg-pink-500/10',
            btnClass: 'py-2.5 px-5 bg-pink-50 hover:bg-pink-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-pink-600 dark:text-pink-400 text-xs font-bold rounded-xl self-start text-center transition-all'
          },
          trackingCard
        ];
      default: // customer
        return [
          baseChatCard,
          {
            id: 'tickets',
            title: 'Create Support Ticket',
            desc: 'Need to escalate to a human agent? File a formal request or lodge a product complaint.',
            buttonText: 'New Ticket',
            to: '/customer/complaints',
            iconColor: 'text-pink-500',
            bgColor: 'bg-pink-500/10',
            btnClass: 'py-2.5 px-5 bg-pink-50 hover:bg-pink-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-pink-600 dark:text-pink-400 text-xs font-bold rounded-xl self-start text-center transition-all'
          },
          trackingCard
        ];
    }
  };

  // Helper to render lucide icons dynamically
  const renderIcon = (id) => {
    switch (id) {
      case 'chat':
        return <MessageSquare size={24} />;
      case 'admin_control':
        return <Shield size={24} />;
      case 'agent_queue':
        return <Activity size={24} />;
      case 'tickets':
        return <PlusCircle size={24} />;
      default:
        return <Compass size={24} />;
    }
  };

  return (
    <div className="min-h-[calc(screen-16)] bg-slate-50 dark:bg-slate-950 p-6 sm:p-10 transition-colors duration-300 relative overflow-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Welcome Banner */}
        <div className="mb-10 p-8 sm:p-10 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 blur-2xl"></div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/10 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles size={12} className="text-amber-400 animate-pulse" />
              {banner.subtitle}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Hello, {user.name}!</h1>
            <p className="text-indigo-200 mt-1 max-w-xl text-sm leading-relaxed">
              {banner.desc}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-md">
            <User size={18} className="text-indigo-300" />
            <div className="text-left">
              <p className="text-xs text-indigo-300 font-semibold uppercase">Verification Status</p>
              <p className="text-xs font-bold capitalize text-white">{user.role} Account</p>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {getCards().map((card) => (
            <div
              key={card.id}
              className={`p-8 bg-white dark:bg-slate-900 border rounded-3xl shadow-lg flex flex-col justify-between h-64 hover:scale-[1.02] transition-all duration-300 ${
                card.isHighlighted
                  ? 'border-amber-400/30 dark:border-amber-500/20 ring-2 ring-amber-500/5 dark:ring-amber-400/5 hover:shadow-amber-500/5'
                  : 'border-slate-200/60 dark:border-slate-800/60 hover:shadow-indigo-500/5'
              }`}
            >
              <div>
                <div className={`w-12 h-12 ${card.bgColor} rounded-2xl flex items-center justify-center ${card.iconColor} mb-4 ${card.isHighlighted ? 'animate-pulse' : ''}`}>
                  {renderIcon(card.id)}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{card.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                  {card.desc}
                </p>
              </div>
              <Link to={card.to} className={card.btnClass}>
                {card.buttonText}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerPortal;
