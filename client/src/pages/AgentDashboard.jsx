import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  ShieldCheck, MessageSquare, Clipboard, Users, CheckCircle, 
  Clock, Search, Filter, Check, X, ShieldAlert, Paperclip, Send,
  Compass, Truck, MapPin, Calendar, Inbox, BarChart3, PieChart, TrendingUp
} from 'lucide-react';

const AgentDashboard = () => {
  const { user } = useAuth();

  // Core ticketing state
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  // Conversation overlay state
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  // Active Tab Swapper
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets', 'orders'

  // Order Logistics States
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Update Status Form State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('Processing');
  const [updateDescription, setUpdateDescription] = useState('');
  const [updateLocation, setUpdateLocation] = useState('Central Warehouse');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch all orders from backend
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await api.get('/orders');
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Agent order logistics timeline checkpoint update handler
  const handleUpdateOrderCheckpoint = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      const response = await api.patch(`/orders/${selectedOrder._id}/status`, {
        status: updateStatus,
        description: updateDescription || `Package reached ${updateStatus} status.`,
        location: updateLocation || 'Transit Center',
      });
      if (response.data.success) {
        alert(response.data.message || 'Logistics status updated successfully.');
        setSelectedOrder(null); // Close selection drawer
        setUpdateDescription('');
        setUpdateLocation('');
        fetchOrders(); // Refresh table list
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert(error.response?.data?.message || 'Failed to update order status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Fetch tickets with query parameters
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      if (filterCategory) params.category = filterCategory;

      const response = await api.get('/tickets', { params });
      if (response.data.success) {
        setTickets(response.data.tickets);
      }
    } catch (error) {
      console.error('Failed to query support ticket logs:', error);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters change
  useEffect(() => {
    fetchTickets();
  }, [filterStatus, filterPriority, filterCategory]);

  // Handle manual search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTickets();
  };

  // Claim unassigned ticket
  const handleClaimTicket = async (ticketId) => {
    try {
      const response = await api.patch(`/tickets/${ticketId}/status`, {
        claim: true
      });
      if (response.data.success) {
        fetchTickets(); // Sync list
        alert(`Successfully claimed ticket ${response.data.ticket.ticketId}.`);
      }
    } catch (error) {
      console.error('Failed to claim ticket:', error);
      alert('Failed to claim support ticket.');
    }
  };

  // Update status (e.g. resolve or close)
  const handleUpdateStatus = async (ticketId, nextStatus) => {
    try {
      const response = await api.patch(`/tickets/${ticketId}/status`, {
        status: nextStatus
      });
      if (response.data.success) {
        fetchTickets(); // Sync list
        if (activeTicket && activeTicket._id === ticketId) {
          // Sync drawer
          setActiveTicket(response.data.ticket);
        }
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to modify ticket status.');
    }
  };

  // Submit conversation message
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText || replyText.trim() === '') return;

    setReplyLoading(true);
    try {
      const response = await api.post(`/tickets/${activeTicket._id}/messages`, {
        message: replyText
      });

      if (response.data.success) {
        // Fetch fresh copy to ensure correct properties inside drawer
        const syncResp = await api.get(`/tickets/${activeTicket._id}`);
        if (syncResp.data.success) {
          setActiveTicket(syncResp.data.ticket);
        }
        setReplyText('');
        fetchTickets(); // Sync database table queue in background
      }
    } catch (err) {
      console.error('Failed to post reply:', err);
      alert('Failed to send reply.');
    } finally {
      setReplyLoading(false);
    }
  };

  const getPriorityBadgeClass = (prio) => {
    if (prio === 'high') return 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200/50';
    if (prio === 'medium') return 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/50';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200/50';
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'resolved') return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/25';
    if (status === 'closed') return 'bg-rose-500/15 text-rose-500 border-rose-500/25';
    if (status === 'in_progress') return 'bg-blue-500/15 text-blue-500 border-blue-500/25';
    if (status === 'assigned') return 'bg-indigo-500/15 text-indigo-500 border-indigo-500/25';
    return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
  };

  return (
    <div className="min-h-[calc(screen-16)] bg-slate-50 dark:bg-slate-950 p-6 sm:p-10 transition-colors duration-300 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-pink-500/5 blur-3xl"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Welcome Header Banner */}
        <div className="mb-10 p-8 sm:p-10 bg-gradient-to-r from-pink-900 via-rose-800 to-slate-900 text-white rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 blur-2xl"></div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/10 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
              <ShieldCheck size={12} className="text-pink-400" />
              Agent Access Verified
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Agent Console: {user.name}</h1>
            <p className="text-rose-200 mt-1 max-w-md">
              Manage your support ticket pipeline, view live customer messages, and resolve issues.
            </p>
          </div>
        </div>

        {/* Live queue status metrics cards */}
        {(() => {
          // Calculations
          const myAssigned = tickets.filter(t => t.agentId && (t.agentId._id === user.id || t.agentId === user.id));
          const totalAssignedCount = myAssigned.length;
          const pendingCount = myAssigned.filter(t => ['open', 'assigned', 'in_progress'].includes(t.status)).length;
          const myResolvedCount = myAssigned.filter(t => t.status === 'resolved').length;
          
          let avgResolutionTimeStr = '1.8 hrs';
          const resolvedList = myAssigned.filter(t => t.status === 'resolved' || t.status === 'closed');
          if (resolvedList.length > 0) {
            let sumMs = 0;
            resolvedList.forEach(t => {
              const created = new Date(t.createdAt);
              const updated = new Date(t.updatedAt || t.createdAt);
              sumMs += Math.max(0, updated - created);
            });
            const avgMinutes = Math.round(sumMs / resolvedList.length / (60 * 1000));
            if (avgMinutes === 0) {
              avgResolutionTimeStr = '< 1 min';
            } else if (avgMinutes < 60) {
              avgResolutionTimeStr = `${avgMinutes} mins`;
            } else {
              avgResolutionTimeStr = `${(avgMinutes / 60).toFixed(1)} hrs`;
            }
          }

          // Category analysis counts
          const categoryCounts = {
            'Delivery Issue': 0,
            'Refund Issue': 0,
            'Product Defect': 0,
            'Payment Issue': 0,
            'Technical Issue': 0,
            'Other': 0,
          };
          tickets.forEach(t => {
            if (categoryCounts[t.category] !== undefined) {
              categoryCounts[t.category]++;
            } else {
              categoryCounts['Other']++;
            }
          });
          const totalTicketsCount = tickets.length || 1;

          // Status counts for mini donut
          const totalOpen = tickets.filter(t => t.status === 'open').length;
          const totalAssigned = tickets.filter(t => t.status === 'assigned').length;
          const totalInProgress = tickets.filter(t => t.status === 'in_progress').length;
          const totalResolved = tickets.filter(t => t.status === 'resolved').length;
          const totalClosed = tickets.filter(t => t.status === 'closed').length;

          return (
            <>
              {/* Dashboard Cards Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10 text-left">
                {/* Total Assigned */}
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-indigo-500/5 blur-xl"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Assigned Tickets</p>
                    <p className="text-3xl font-extrabold text-indigo-650 dark:text-indigo-400 mt-1.5">{totalAssignedCount}</p>
                    <p className="text-[9px] text-slate-400 mt-1.5 font-semibold">Allocated to my workload</p>
                  </div>
                  <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-500 shrink-0 relative z-10">
                    <Clipboard size={20} />
                  </div>
                </div>

                {/* Pending Tickets */}
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-amber-500/5 blur-xl"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Tickets</p>
                    <p className="text-3xl font-extrabold text-amber-500 mt-1.5">{pendingCount}</p>
                    <p className="text-[9px] text-slate-400 mt-1.5 font-semibold">Active & In Progress</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500 shrink-0 relative z-10">
                    <Clock size={20} />
                  </div>
                </div>

                {/* Resolved Tickets */}
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-emerald-500/5 blur-xl"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Resolved Tickets</p>
                    <p className="text-3xl font-extrabold text-emerald-500 mt-1.5">{myResolvedCount}</p>
                    <p className="text-[9px] text-emerald-555 font-semibold mt-1.5 flex items-center gap-1">
                      <TrendingUp size={10} />
                      Performance count
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500 shrink-0 relative z-10">
                    <CheckCircle size={20} />
                  </div>
                </div>

                {/* Avg Resolution Time */}
                <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex justify-between items-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-pink-500/5 blur-xl"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Avg Resolution Time</p>
                    <p className="text-3xl font-extrabold text-pink-500 mt-1.5">{avgResolutionTimeStr}</p>
                    <p className="text-[9px] text-slate-400 mt-1.5 font-semibold">Speed to resolution metric</p>
                  </div>
                  <div className="p-3 bg-pink-500/10 rounded-xl text-pink-500 shrink-0 relative z-10">
                    <TrendingUp size={20} />
                  </div>
                </div>
              </div>

              {/* STUNNING ANALYTICS VISUALIZATIONS SECTION */}
              <div className="grid lg:grid-cols-5 gap-6 mb-10 text-left">
                {/* Left Panel: Category Breakdown Volume (Bar Chart) */}
                <div className="lg:col-span-3 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                      <BarChart3 size={18} className="text-pink-500" />
                      Queue Volume Category Breakdown
                    </h3>
                    <p className="text-[10px] text-slate-400 mb-6">
                      Relative distribution of customer issues currently queued across the entire system.
                    </p>
                  </div>

                  <div className="flex flex-col gap-4 font-semibold text-xs text-slate-700 dark:text-slate-300">
                    {Object.entries(categoryCounts).map(([catName, val]) => {
                      const pct = Math.round((val / totalTicketsCount) * 100);
                      const getGradient = (name) => {
                        if (name === 'Delivery Issue') return 'bg-amber-500';
                        if (name === 'Refund Issue') return 'bg-emerald-500';
                        if (name === 'Product Defect') return 'bg-red-500';
                        if (name === 'Payment Issue') return 'bg-indigo-500';
                        if (name === 'Technical Issue') return 'bg-pink-500';
                        return 'bg-slate-400';
                      };

                      return (
                        <div key={catName} className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{catName}</span>
                            <span className="font-bold text-slate-500 dark:text-slate-400">{pct}% ({val})</span>
                          </div>
                          <div className="w-full h-2 bg-slate-50 dark:bg-slate-950 border border-slate-200/20 dark:border-slate-800/30 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${getGradient(catName)} rounded-full transition-all duration-500`} 
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Panel: Ticket Status Distribution (Donut Chart) */}
                <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-sm flex flex-col justify-between items-center text-center">
                  <div className="w-full">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2 mb-2">
                      <PieChart size={18} className="text-pink-500" />
                      Live Queue Status Split
                    </h3>
                    <p className="text-[10px] text-slate-400 mb-6">
                      Overview of current ticket completion progress.
                    </p>
                  </div>

                  {/* Stunning Donut */}
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
                      <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--color-slate-105, #e2e8f0)" className="stroke-slate-100 dark:stroke-slate-950" strokeWidth="4"></circle>
                      {(() => {
                        const total = totalOpen + totalAssigned + totalInProgress + totalResolved + totalClosed || 1;
                        const openPct = (totalOpen / total) * 100;
                        const assignedPct = (totalAssigned / total) * 100;
                        const progressPct = (totalInProgress / total) * 100;
                        const resolvedPct = (totalResolved / total) * 100;
                        const closedPct = (totalClosed / total) * 100;

                        let offset = 0;
                        
                        return (
                          <>
                            {totalOpen > 0 && (
                              <circle
                                cx="21" cy="21" r="15.915" fill="transparent"
                                stroke="#a855f7" strokeWidth="4.2"
                                strokeDasharray={`${openPct} ${100 - openPct}`}
                                strokeDashoffset={100 - offset}
                              />
                            )}
                            {(() => { offset += openPct; return null; })()}

                            {totalAssigned > 0 && (
                              <circle
                                cx="21" cy="21" r="15.915" fill="transparent"
                                stroke="#6366f1" strokeWidth="4.2"
                                strokeDasharray={`${assignedPct} ${100 - assignedPct}`}
                                strokeDashoffset={100 - offset}
                              />
                            )}
                            {(() => { offset += assignedPct; return null; })()}

                            {totalInProgress > 0 && (
                              <circle
                                cx="21" cy="21" r="15.915" fill="transparent"
                                stroke="#3b82f6" strokeWidth="4.2"
                                strokeDasharray={`${progressPct} ${100 - progressPct}`}
                                strokeDashoffset={100 - offset}
                              />
                            )}
                            {(() => { offset += progressPct; return null; })()}

                            {totalResolved > 0 && (
                              <circle
                                cx="21" cy="21" r="15.915" fill="transparent"
                                stroke="#10b981" strokeWidth="4.2"
                                strokeDasharray={`${resolvedPct} ${100 - resolvedPct}`}
                                strokeDashoffset={100 - offset}
                              />
                            )}
                            {(() => { offset += resolvedPct; return null; })()}

                            {totalClosed > 0 && (
                              <circle
                                cx="21" cy="21" r="15.915" fill="transparent"
                                stroke="#f43f5e" strokeWidth="4.2"
                                strokeDasharray={`${closedPct} ${100 - closedPct}`}
                                strokeDashoffset={100 - offset}
                              />
                            )}
                          </>
                        );
                      })()}
                    </svg>

                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
                        {tickets.length}
                      </span>
                      <span className="text-[8px] text-slate-400 font-bold uppercase mt-1">Total Issues</span>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-4 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500 inline-block"></span> Open ({totalOpen})</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"></span> Assigned ({totalAssigned})</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> Active ({totalInProgress})</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> Resolved ({totalResolved})</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block"></span> Closed ({totalClosed})</span>
                  </div>
                </div>
              </div>
            </>
          );
        })()}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-8 gap-6 text-slate-500 dark:text-slate-400 text-left">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 ${
              activeTab === 'tickets' 
                ? 'text-pink-500 border-pink-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Clipboard size={16} />
            Support Tickets Queue
          </button>
          <button
            onClick={() => {
              setActiveTab('orders');
              fetchOrders();
            }}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 ${
              activeTab === 'orders' 
                ? 'text-pink-500 border-pink-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Compass size={16} />
            Order Logistics Desk
          </button>
        </div>

        {/* Dynamic Tab Render */}
        {activeTab === 'tickets' && (
          <div className="space-y-8 animate-fade-in">
            {/* Searching & Query Filters row */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 sm:p-6 mb-8 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 text-left">
          
          {/* Text search form */}
          <form onSubmit={handleSearchSubmit} className="w-full md:w-5/12 flex gap-2">
            <div className="relative flex-grow">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, Title, Description..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95"
            >
              Search
            </button>
          </form>

          {/* Selector dropdown filters */}
          <div className="w-full md:w-fit flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <Filter size={13} className="text-slate-400" />
              <span className="text-[10px] font-bold uppercase text-slate-400">Filters:</span>
            </div>

            {/* Status Selector */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-[11px] text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>

            {/* Priority Selector */}
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-[11px] text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            {/* Category Selector */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-[11px] text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="Delivery Issue">Delivery Issue</option>
              <option value="Refund Issue">Refund Issue</option>
              <option value="Product Defect">Product Defect</option>
              <option value="Payment Issue">Payment Issue</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Dashboard table queue desk */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg text-left">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clipboard size={20} className="text-pink-500" />
              Active Customer Support Queue
            </h3>
            <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-full text-slate-500 dark:text-slate-400">
              Interactive Console Table
            </span>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400">Loading live support records...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-2">
              <ShieldAlert size={36} className="text-slate-300/40" />
              <p className="text-xs font-medium">No support tickets match the filters.</p>
              <p className="text-[10px] text-slate-500">Wait for customer dispatches or adjust search parameters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 text-left">ID</th>
                    <th className="px-5 py-3 text-left">Customer</th>
                    <th className="px-5 py-3 text-left">Category</th>
                    <th className="px-5 py-3 text-left">Priority</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-left">Assigned Agent</th>
                    <th className="px-5 py-3 text-left">Created Date</th>
                    <th className="px-5 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {tickets.map((t) => {
                    const isClaimedByMe = t.agentId && t.agentId._id === user.id;
                    const isUnassigned = !t.agentId;
                    
                    return (
                      <tr key={t._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                        {/* Ticket ID */}
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-md text-[10px] font-bold font-mono">
                            {t.ticketId}
                          </span>
                        </td>
                        {/* Customer */}
                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {t.customerId ? t.customerId.name : 'Unknown User'}
                        </td>
                        {/* Category */}
                        <td className="px-5 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {t.category}
                        </td>
                        {/* Priority */}
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 border text-[9px] font-bold rounded-md uppercase ${getPriorityBadgeClass(t.priority)}`}>
                            {t.priority}
                          </span>
                        </td>
                        {/* Status */}
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 border text-[9px] font-bold rounded-md uppercase ${getStatusBadgeClass(t.status)}`}>
                            {t.status.replace('_', ' ')}
                          </span>
                        </td>
                        {/* Assigned Agent */}
                        <td className="px-5 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap font-medium">
                          {t.agentId ? (
                            isClaimedByMe ? (
                              <span className="text-indigo-500 font-bold">Me</span>
                            ) : (
                              t.agentId.name
                            )
                          ) : (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                        {/* Created Date */}
                        <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                          {new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        {/* Actions */}
                        <td className="px-5 py-3 text-center whitespace-nowrap">
                          <div className="flex justify-center gap-2">
                            {isUnassigned ? (
                              <button
                                onClick={() => handleClaimTicket(t._id)}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg shadow-sm transition-all"
                              >
                                Claim
                              </button>
                            ) : isClaimedByMe ? (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(t._id, 'resolved')}
                                  disabled={t.status === 'resolved'}
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border border-transparent rounded-lg transition-colors"
                                  title="Mark as Resolved"
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(t._id, 'closed')}
                                  disabled={t.status === 'closed'}
                                  className="p-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent rounded-lg transition-colors"
                                  title="Close Ticket"
                                >
                                  <X size={14} />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">Locked</span>
                            )}
                            
                            <button
                              onClick={() => setActiveTicket(t)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-lg transition-all"
                            >
                              View Chat
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md text-left flex flex-col animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass size={18} className="text-pink-500" />
              Order Logistics Database Desk
            </h3>
            <button
              onClick={fetchOrders}
              className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-full text-slate-500 dark:text-slate-400"
            >
              Refresh List
            </button>
          </div>

          {loadingOrders ? (
            <div className="py-20 flex flex-col items-center gap-3 justify-center">
              <div className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400">Syncing shipments...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-2 justify-center">
              <Inbox size={36} className="text-slate-300/50" />
              <p className="text-xs font-medium">No order records currently tracked.</p>
              <p className="text-[10px] text-slate-500">Wait for systems order dispatches in MongoDB database.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-left">
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Product Name</th>
                    <th className="px-4 py-3">Carrier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                  {orders.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold font-mono">
                          {o.orderNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 truncate max-w-[125px] font-semibold text-slate-900 dark:text-white">
                        {o.email}
                      </td>
                      <td className="px-4 py-3 truncate max-w-[160px] text-slate-500">
                        {o.productName}
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-medium whitespace-nowrap">
                        {o.carrier}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-md uppercase border ${
                          o.status === 'Delivered'
                            ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/20'
                            : o.status === 'Out For Delivery'
                            ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-405 border-amber-200/20'
                            : o.status === 'Shipped'
                            ? 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200/20'
                            : 'bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200/20'
                        }`}>
                          {o.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedOrder(o);
                            setUpdateStatus(o.status);
                          }}
                          className="px-3 py-1 bg-indigo-650 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-all shadow-sm"
                        >
                          Update Checkpoint
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      </div>

      {/* Message timeline overlay log drawer */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-end animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-scale-up text-left">
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-950 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md font-mono">
                    {activeTicket.ticketId}
                  </span>
                  <span className={`px-2 py-0.5 border text-[9px] font-bold rounded-md uppercase ${getStatusBadgeClass(activeTicket.status)}`}>
                    {activeTicket.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-3 leading-snug">
                  {activeTicket.title}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Customer: {activeTicket.customerId ? activeTicket.customerId.name : 'Unknown User'}</p>
              </div>
              
              <button
                onClick={() => setActiveTicket(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-755 rounded-xl transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Conversation Stream */}
            <div className="flex-grow overflow-y-auto p-5 flex flex-col gap-5 bg-slate-50/50 dark:bg-slate-950/20">
              
              {/* Original customer description */}
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-xs flex flex-col gap-2 shadow-inner">
                <span className="text-[9px] font-bold text-pink-500 uppercase">Customer Lodge Issue:</span>
                <p className="text-slate-700 dark:text-slate-300 leading-normal whitespace-pre-wrap">{activeTicket.description}</p>
                
                {/* File attachments */}
                {activeTicket.attachments && activeTicket.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeTicket.attachments.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-slate-600 dark:text-slate-400 text-[10px] font-bold rounded-lg border border-slate-200/50 dark:border-slate-700/50 shadow-inner"
                      >
                        <Paperclip size={10} className="text-slate-400" />
                        Screenshot {idx + 1}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Message log items */}
              {activeTicket.messages && activeTicket.messages.map((m, idx) => {
                const isAgentReply = m.senderId !== activeTicket.customerId?._id;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col max-w-[85%] gap-1 ${
                      isAgentReply ? 'self-end items-end' : 'self-start items-start'
                    }`}
                  >
                    <div className={`p-3.5 text-xs rounded-2xl border ${
                      isAgentReply
                        ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white border-pink-500/10'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 border-slate-200/40 dark:border-slate-850'
                    }`}>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold px-1 flex items-center gap-1">
                      <Clock size={8} />
                      {m.senderName} • {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Conversation reply Form input */}
            {activeTicket.status !== 'closed' && activeTicket.status !== 'resolved' ? (
              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5 shrink-0"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type a support response message..."
                  className="flex-grow pl-4 pr-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={replyLoading || !replyText.trim()}
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md flex items-center justify-center shrink-0 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Send size={15} />
                </button>
              </form>
            ) : (
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-center text-xs font-bold text-slate-400 tracking-wide uppercase py-4">
                This ticket has been marked as {activeTicket.status.toUpperCase()}. Replies are deactivated.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selected Order Status Timeline Updater Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-end animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-scale-up text-left">
            
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-950 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md font-mono">
                    {selectedOrder.orderNumber}
                  </span>
                  <span className="px-2 py-0.5 border text-[9px] font-bold rounded-md bg-pink-500/10 text-pink-500 uppercase">
                    {selectedOrder.status}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-3 leading-snug">
                  Update Logistics Pipeline
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Product: {selectedOrder.productName}</p>
              </div>
              
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-755 rounded-xl transition-all"
              >
                <X size={16} />
              </button>
            </div>

            {/* Drawer Form Content */}
            <form onSubmit={handleUpdateOrderCheckpoint} className="flex-grow p-6 flex flex-col justify-between overflow-y-auto">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Logistics Tracking Status
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-semibold text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out For Delivery">Out For Delivery</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Current Location Checkpoint
                  </label>
                  <input
                    type="text"
                    value={updateLocation}
                    onChange={(e) => setUpdateLocation(e.target.value)}
                    placeholder="e.g. Sorting Facility, Houston TX"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Checkpoint Description Log
                  </label>
                  <textarea
                    value={updateDescription}
                    onChange={(e) => setUpdateDescription(e.target.value)}
                    placeholder="Provide logistics progress details..."
                    rows={4}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 mt-8">
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="w-full py-3.5 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-xl shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50"
                >
                  {updatingStatus ? 'Updating Logistics...' : 'Append Logistics Timeline Checkpoint'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350 font-bold rounded-xl text-xs transition-all text-center"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
