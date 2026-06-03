import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Compass, Search, Package, MapPin, Truck, Calendar, CheckCircle2, 
  AlertCircle, ArrowRight, CornerDownRight, Inbox, HelpCircle 
} from 'lucide-react';

const OrderTracker = () => {
  const { user, isAuthenticated } = useAuth();

  // Search fields
  const [orderNumberInput, setOrderNumberInput] = useState('');
  const [emailInput, setEmailInput] = useState(user?.email || '');

  // Active tracked order
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // User orders list (if logged in)
  const [userOrders, setUserOrders] = useState([]);
  const [loadingUserOrders, setLoadingUserOrders] = useState(false);

  // Fetch logged in customer's orders on mount
  const fetchUserOrders = async () => {
    if (!isAuthenticated) return;
    setLoadingUserOrders(true);
    try {
      const response = await api.get('/orders');
      if (response.data.success) {
        setUserOrders(response.data.orders);
        // Auto track first order if exists
        if (response.data.orders.length > 0 && !trackedOrder) {
          setTrackedOrder(response.data.orders[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load user orders:', err);
    } finally {
      setLoadingUserOrders(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, [isAuthenticated]);

  // Handle Search Submission
  const handleTrackSubmit = async (e, directNum, directEmail) => {
    if (e) e.preventDefault();
    setError('');
    setTrackedOrder(null);

    const targetNum = directNum || orderNumberInput;
    const targetEmail = directEmail || emailInput;

    if (!targetNum || !targetEmail) {
      setError('Please provide both the Order ID and verified Email address.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.get('/orders/track', {
        params: {
          orderNumber: targetNum,
          email: targetEmail
        }
      });

      if (response.data.success) {
        setTrackedOrder(response.data.order);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'No tracking information found.');
    } finally {
      setLoading(false);
    }
  };

  // Status mapping
  const statuses = ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];
  const getStatusStep = (currentStatus) => {
    return statuses.indexOf(currentStatus);
  };

  const getStatusColorClass = (status) => {
    if (status === 'Delivered') return 'bg-emerald-500 text-white';
    if (status === 'Out For Delivery') return 'bg-amber-500 text-white';
    if (status === 'Shipped') return 'bg-blue-500 text-white';
    if (status === 'Packed') return 'bg-pink-500 text-white';
    return 'bg-purple-500 text-white';
  };

  return (
    <div className="min-h-[calc(screen-16)] bg-slate-50 dark:bg-slate-950 p-6 sm:p-10 transition-colors duration-300 relative overflow-hidden flex flex-col md:flex-row gap-8">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl"></div>

      {/* Left side - Track Form / My Shipments */}
      <div className="w-full md:w-4/12 flex flex-col gap-6 shrink-0 text-left">
        
        {/* Search Console */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
              <Compass size={20} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Track Order</h2>
              <p className="text-xs text-slate-400">Search packages using credentials</p>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200/50 dark:border-red-500/20 rounded-2xl flex items-start gap-3 text-red-600 dark:text-red-400 text-xs animate-fade-in">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={(e) => handleTrackSubmit(e)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Order ID
              </label>
              <input
                type="text"
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value)}
                placeholder="e.g. ORD-1001"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Address
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="e.g. customer@carebot.ai"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Compass size={16} />
                  Track Shipment
                </>
              )}
            </button>
          </form>
        </div>

        {/* Logged in User Orders list */}
        {isAuthenticated && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <Package size={18} className="text-amber-500" />
              My Orders & Shipments
            </h3>

            {loadingUserOrders ? (
              <div className="py-8 flex justify-center">
                <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : userOrders.length === 0 ? (
              <p className="text-xs text-slate-455 text-center py-4">No active orders linked to your profile.</p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto">
                {userOrders.map((o) => (
                  <div
                    key={o._id}
                    onClick={() => {
                      setTrackedOrder(o);
                      setOrderNumberInput(o.orderNumber);
                    }}
                    className={`p-3 border rounded-xl cursor-pointer transition-all flex justify-between items-center ${
                      trackedOrder?.orderNumber === o.orderNumber
                        ? 'border-amber-500/30 bg-amber-500/5'
                        : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950/20'
                    }`}
                  >
                    <div className="text-left">
                      <span className="text-[10px] font-bold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-mono">
                        {o.orderNumber}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5 truncate max-w-[150px]">{o.productName}</h4>
                    </div>
                    <span className={`px-2 py-0.5 text-[8px] font-bold rounded-md uppercase border border-transparent ${
                      o.status === 'Delivered' ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600' : 'bg-amber-100 dark:bg-amber-500/10 text-amber-600'
                    }`}>
                      {o.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right side - Progress & Timeline Display */}
      <div className="flex-grow flex flex-col gap-6 text-left">
        {trackedOrder ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg flex-grow flex flex-col gap-8 animate-scale-up">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-950 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md font-mono">
                  {trackedOrder.orderNumber}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2 leading-none">
                  {trackedOrder.productName}
                </h3>
              </div>
              
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 px-4 py-2 rounded-2xl shadow-inner text-left shrink-0">
                <Calendar size={18} className="text-amber-500" />
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Estimated Delivery</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">
                    {trackedOrder.estimatedDelivery 
                      ? new Date(trackedOrder.estimatedDelivery).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                      : 'Pending Dispatch'}
                  </p>
                </div>
              </div>
            </div>

            {/* Premium Horizontal Progress Pipeline Bar */}
            <div className="py-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-6">Delivery Progress:</p>
              
              <div className="relative flex justify-between w-full max-w-2xl mx-auto px-4">
                {/* Horizontal Progress Track line */}
                <div className="absolute top-1/2 left-4 right-4 h-1 -translate-y-1/2 bg-slate-200 dark:bg-slate-800 rounded-full -z-0">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                    style={{ width: `${(getStatusStep(trackedOrder.status) / 4) * 100}%` }}
                  ></div>
                </div>

                {/* Status circles */}
                {statuses.map((step, idx) => {
                  const isCurrent = trackedOrder.status === step;
                  const isCompleted = getStatusStep(trackedOrder.status) >= idx;
                  
                  return (
                    <div key={idx} className="flex flex-col items-center gap-2 relative z-10 shrink-0 select-none">
                      <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-300 font-bold text-xs ${
                        isCurrent
                          ? 'bg-amber-500 border-amber-300 text-white shadow-lg shadow-amber-500/20 scale-110'
                          : isCompleted
                          ? 'bg-orange-500 border-orange-200 text-white'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}>
                        {isCompleted && !isCurrent ? <CheckCircle2 size={13} /> : idx + 1}
                      </div>
                      <span className={`text-[9px] font-bold uppercase leading-none ${
                        isCurrent ? 'text-amber-500 font-extrabold' : isCompleted ? 'text-slate-700 dark:text-slate-350' : 'text-slate-400'
                      }`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Carrier information */}
            <div className="grid sm:grid-cols-2 gap-4 p-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl">
              <div className="flex items-center gap-3 text-left">
                <Truck size={18} className="text-slate-400" />
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Logistics Carrier</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 capitalize">{trackedOrder.carrier}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-left">
                <Package size={18} className="text-slate-400" />
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Tracking Coordinates</p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                    {trackedOrder.trackingNumber || 'Pending Assignment'}
                  </p>
                </div>
              </div>
            </div>

            {/* Vertical Shipment Timeline */}
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-5 flex items-center gap-1.5">
                <MapPin size={13} /> Detailed Shipment History Timeline:
              </p>

              <div className="flex flex-col max-w-xl mx-auto text-left relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 gap-6">
                {trackedOrder.timeline && trackedOrder.timeline.map((event, idx) => {
                  const isLatest = idx === trackedOrder.timeline.length - 1;
                  
                  return (
                    <div key={idx} className="relative flex flex-col gap-1.5 group">
                      {/* Timeline dot */}
                      <div className={`absolute top-1.5 -left-[31px] w-4 h-4 rounded-full border-4 transition-colors ${
                        isLatest
                          ? 'bg-amber-500 border-amber-200 animate-ping shadow'
                          : 'bg-slate-300 dark:bg-slate-700 border-slate-100 dark:border-slate-950'
                      }`}></div>
                      <div className={`absolute top-1.5 -left-[31px] w-4 h-4 rounded-full border-4 transition-colors ${
                        isLatest
                          ? 'bg-amber-500 border-amber-200'
                          : 'bg-slate-300 dark:bg-slate-700 border-slate-100 dark:border-slate-950'
                      }`}></div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${getStatusColorClass(event.status)}`}>
                            {event.status}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                            <MapPin size={10} />
                            {event.location}
                          </span>
                          <span className="text-[9px] text-slate-400 font-medium">
                            {new Date(event.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5">{event.description}</h4>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-10 shadow-md flex-grow flex flex-col items-center justify-center gap-3 text-slate-400 text-center py-24">
            <Inbox size={48} className="text-slate-300/40 animate-pulse" />
            <p className="text-sm font-semibold">No package currently tracked.</p>
            <p className="text-[11px] text-slate-500 max-w-sm leading-normal">
              Enter your Order ID (e.g. \`ORD-1001\`) and verified email address inside the search console to locate your package.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracker;
