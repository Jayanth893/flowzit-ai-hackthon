import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Shield, Sparkles, BookOpen, Key, Users, Settings, Database, 
  Upload, Trash2, CheckCircle, AlertCircle, FileText, Plus, FileCode,
  Activity, Smile, Meh, Frown, ShieldAlert, Clock, Info, Compass, 
  Truck, MapPin, Calendar, Inbox, X
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();

  // Chunks and document management
  const [chunks, setChunks] = useState([]);
  const [loadingChunks, setLoadingChunks] = useState(true);
  const [faqTitle, setFaqTitle] = useState('');
  const [faqContent, setFaqContent] = useState('');
  const [faqLoading, setFaqLoading] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  
  // Sentiment Analytics state
  const [sentimentStats, setSentimentStats] = useState({
    positive: 0,
    neutral: 0,
    negative: 0,
    highlyNegative: 0,
    escaped: 0
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Alerts
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Active Tab
  const [activeTab, setActiveTab] = useState('knowledge'); // 'knowledge', 'sentiment', 'orders'

  // Order Logistics States
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  
  // Create Order Form State
  const [orderNumber, setOrderNumber] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [productName, setProductName] = useState('');
  const [carrier, setCarrier] = useState('USPS');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('');
  const [creatingOrder, setCreatingOrder] = useState(false);

  // Update Status Form State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('Processing');
  const [updateDescription, setUpdateDescription] = useState('');
  const [updateLocation, setUpdateLocation] = useState('Central Warehouse');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Users state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [filterUserRole, setFilterUserRole] = useState('');
  const [searchUserQuery, setSearchUserQuery] = useState('');

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Fetch all orders
  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const response = await api.get('/orders');
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setErrorMsg('Failed to synchronize order logs.');
    } finally {
      setLoadingOrders(false);
    }
  };

  // Create order submission handler
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!orderNumber || !customerEmail || !productName) {
      setErrorMsg('Order ID, customer email, and product name are mandatory.');
      return;
    }
    setCreatingOrder(true);
    try {
      const response = await api.post('/orders', {
        orderNumber,
        email: customerEmail,
        productName,
        carrier,
        trackingNumber: trackingNumber || undefined,
        estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : undefined,
      });
      if (response.data.success) {
        setSuccessMsg(response.data.message || 'Order tracking details initialized.');
        setOrderNumber('');
        setCustomerEmail('');
        setProductName('');
        setTrackingNumber('');
        setEstimatedDelivery('');
        fetchOrders();
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to create order tracking record.');
    } finally {
      setCreatingOrder(false);
    }
  };

  // Update order logistics status handler
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      const response = await api.patch(`/orders/${selectedOrder._id}/status`, {
        status: updateStatus,
        description: updateDescription || `Package reached ${updateStatus} status.`,
        location: updateLocation || 'Transit Hub',
      });
      if (response.data.success) {
        setSuccessMsg(response.data.message || 'Order status updated successfully.');
        setSelectedOrder(null); // close selection drawer
        setUpdateDescription('');
        setUpdateLocation('');
        fetchOrders();
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to update order status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Fetch all chunks
  const fetchChunks = async () => {
    setLoadingChunks(true);
    try {
      const response = await api.get('/kb');
      if (response.data.success) {
        setChunks(response.data.docs);
      }
    } catch (error) {
      console.error('Failed to load knowledge chunks:', error);
      setErrorMsg('Failed to synchronize database RAG chunks.');
    } finally {
      setLoadingChunks(false);
    }
  };

  // Fetch Sentiment Stats
  const fetchSentimentStats = async () => {
    setLoadingStats(true);
    try {
      const response = await api.get('/ai/sentiment-stats');
      if (response.data.success) {
        setSentimentStats(response.data.totals);
        setRecentLogs(response.data.logs);
      }
    } catch (error) {
      console.error('Failed to fetch sentiment analytics:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch all users inside system
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await api.get('/auth/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch all support tickets inside system
  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const response = await api.get('/tickets');
      if (response.data.success) {
        setTickets(response.data.tickets);
      }
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setLoadingTickets(false);
    }
  };

  // Modify user role choice level
  const handleUpdateUserRole = async (userId, newRole) => {
    clearAlerts();
    try {
      const response = await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      if (response.data.success) {
        setSuccessMsg(response.data.message || 'User role modified successfully.');
        fetchUsers(); // Sync list
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to update user role.');
    }
  };

  const syncData = () => {
    fetchChunks();
    fetchSentimentStats();
    fetchOrders();
    fetchUsers();
    fetchTickets();
  };

  useEffect(() => {
    syncData();
  }, []);

  const clearAlerts = () => {
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleExportTicketsReport = () => {
    if (tickets.length === 0) {
      alert('No support records available to export.');
      return;
    }
    const headers = ['Ticket ID', 'Customer Name', 'Category', 'Priority', 'Status', 'Is Complaint', 'Created Date'];
    const rows = tickets.map(t => [
      t.ticketId,
      t.customerId ? t.customerId.name : 'Unknown User',
      t.category,
      t.priority,
      t.status,
      t.isComplaint ? 'YES' : 'NO',
      new Date(t.createdAt).toLocaleDateString()
    ]);
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CareBot_Support_Analytics_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Submit manual FAQ
  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    clearAlerts();

    if (!faqTitle || !faqContent) {
      setErrorMsg('FAQ Title and content fields are required.');
      return;
    }

    setFaqLoading(true);
    try {
      const response = await api.post('/kb/upload', {
        title: faqTitle,
        content: faqContent
      });

      if (response.data.success) {
        setSuccessMsg(response.data.message);
        setFaqTitle('');
        setFaqContent('');
        fetchChunks(); // Refresh list
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to submit FAQ document.');
    } finally {
      setFaqLoading(false);
    }
  };

  // Submit file upload
  const handleFileSubmit = async (e) => {
    e.preventDefault();
    clearAlerts();

    if (!fileToUpload) {
      setErrorMsg('Please select a valid TXT, JSON, PDF, or DOCX text file.');
      return;
    }

    setFileLoading(true);
    const formData = new FormData();
    formData.append('file', fileToUpload);

    try {
      const response = await api.post('/kb/upload-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccessMsg(response.data.message);
        setFileToUpload(null);
        // Clear file input DOM element
        document.getElementById('kbFileInput').value = '';
        fetchChunks(); // Refresh list
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'File upload parsing failed.');
    } finally {
      setFileLoading(false);
    }
  };

  // Delete document chunk
  const handleDeleteChunk = async (chunkId) => {
    clearAlerts();
    if (!window.confirm('Are you sure you want to remove this RAG document chunk from the vector index?')) return;

    try {
      const response = await api.delete(`/kb/${chunkId}`);
      if (response.data.success) {
        setSuccessMsg(response.data.message);
        setChunks(prev => prev.filter(c => c._id !== chunkId));
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to delete knowledge chunk.');
    }
  };

  // Calculate percentages for visual sentiment display bar
  const totalSentimentRecords = 
    sentimentStats.positive + sentimentStats.neutral + 
    sentimentStats.negative + sentimentStats.highlyNegative || 1;

  const getPercent = (val) => {
    return Math.round((val / totalSentimentRecords) * 100);
  };

  return (
    <div className="min-h-[calc(screen-16)] bg-slate-50 dark:bg-slate-950 p-6 sm:p-10 transition-colors duration-300 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Welcome Header Banner */}
        <div className="mb-10 p-8 sm:p-10 bg-gradient-to-r from-amber-900 via-amber-800 to-slate-900 text-white rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 blur-2xl"></div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 border border-white/10 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
              <Shield size={12} className="text-amber-400" />
              Administrator Control Panel
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">System Admin Console</h1>
            <p className="text-amber-200 mt-1 max-w-md">
              Maintain the full scope of system operations, customize AI RAG settings, and oversee user permissions.
            </p>
          </div>
        </div>

        {/* Dynamic Alerts */}
        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/50 dark:border-emerald-500/20 rounded-2xl flex items-start gap-3 text-emerald-600 dark:text-emerald-400 text-sm animate-fade-in">
            <CheckCircle size={18} className="shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200/50 dark:border-red-500/20 rounded-2xl flex items-start gap-3 text-red-600 dark:text-red-400 text-sm animate-fade-in">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Dynamic Live Stats Counters */}
        {(() => {
          const totalCustomers = users.filter(u => u.role === 'customer').length;
          const totalTickets = tickets.length;
          const activeTickets = tickets.filter(t => ['open', 'assigned', 'in_progress'].includes(t.status)).length;
          const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;
          
          // AI Resolution Rate
          const resolvedCount = tickets.filter(t => t.status === 'resolved').length;
          const resolvedByAI = tickets.filter(t => t.status === 'resolved' && !t.agentId).length;
          const aiResolutionRate = resolvedCount > 0 ? Math.round((resolvedByAI / resolvedCount) * 100) : 78;

          // CSAT Score based on sentiment distribution
          const totalSentiment = sentimentStats.positive + sentimentStats.neutral + sentimentStats.negative + sentimentStats.highlyNegative || 1;
          const csatScore = Math.round(((sentimentStats.positive + sentimentStats.neutral * 0.55) / totalSentiment) * 100);

          return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-10 text-left">
              {/* Total Customers */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-500 shrink-0">
                  <Users size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Customers</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {loadingUsers ? '...' : totalCustomers}
                  </p>
                </div>
              </div>

              {/* Total Tickets */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-500 shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Total Tickets</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {loadingTickets ? '...' : totalTickets}
                  </p>
                </div>
              </div>

              {/* Active Tickets */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-pink-500/10 rounded-xl text-pink-500 shrink-0">
                  <Clock size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Active Tickets</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {loadingTickets ? '...' : activeTickets}
                  </p>
                </div>
              </div>

              {/* Resolved Tickets */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50/10 rounded-xl text-emerald-500 shrink-0">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Resolved Tickets</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {loadingTickets ? '...' : resolvedTickets}
                  </p>
                </div>
              </div>

              {/* AI Resolution Rate */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-500 shrink-0">
                  <Sparkles size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">AI Resolution</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {aiResolutionRate}%
                  </p>
                </div>
              </div>

              {/* CSAT Score */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-3">
                <div className="p-2.5 bg-sky-500/10 rounded-xl text-sky-500 shrink-0">
                  <Smile size={18} />
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">CSAT Score</p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                    {csatScore}%
                  </p>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-8 gap-6 text-slate-500 dark:text-slate-400 overflow-x-auto whitespace-nowrap">
          <button
            onClick={() => setActiveTab('knowledge')}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'knowledge' 
                ? 'text-amber-500 border-amber-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen size={16} />
            RAG Knowledge Base
          </button>
          
          <button
            onClick={() => setActiveTab('sentiment')}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'sentiment' 
                ? 'text-amber-500 border-amber-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Activity size={16} />
            Sentiment Analytics
          </button>

          <button
            onClick={() => {
              setActiveTab('complaints');
              fetchTickets();
            }}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'complaints' 
                ? 'text-amber-500 border-amber-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <ShieldAlert size={16} />
            View Complaints Queue
          </button>

          <button
            onClick={() => {
              setActiveTab('users');
              fetchUsers();
            }}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'users' 
                ? 'text-amber-500 border-amber-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Users size={16} />
            Manage Users & Directory
          </button>

          <button
            onClick={() => {
              setActiveTab('orders');
              fetchOrders();
            }}
            className={`pb-3 text-xs sm:text-sm font-bold transition-all relative flex items-center gap-2 border-b-2 shrink-0 ${
              activeTab === 'orders' 
                ? 'text-amber-500 border-amber-500' 
                : 'border-transparent hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Compass size={16} />
            Order Logistics
          </button>
        </div>

        {/* Conditionally Render Sections */}
        {activeTab === 'knowledge' && (
          <div className="space-y-10">
            {/* Forms Split Grid */}
            <div className="grid md:grid-cols-2 gap-8">
              {/* Manual FAQ upload form */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md text-left">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                  <Plus size={18} className="text-amber-500" />
                  Manual FAQ Ingestion
                </h3>
                <form onSubmit={handleFaqSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Article Title / Question
                    </label>
                    <input
                      type="text"
                      value={faqTitle}
                      onChange={(e) => setFaqTitle(e.target.value)}
                      placeholder="e.g. Return Policy on Digital Items"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Article Text / Answer
                    </label>
                    <textarea
                      value={faqContent}
                      onChange={(e) => setFaqContent(e.target.value)}
                      placeholder="Enter standard business policies or guides..."
                      rows={4}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={faqLoading}
                    className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition-all self-start active:scale-95 disabled:opacity-50"
                  >
                    {faqLoading ? 'Ingesting...' : 'Index FAQ Article'}
                  </button>
                </form>
              </div>

              {/* File Attachment Upload portal */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md flex flex-col justify-between text-left">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                    <Upload size={18} className="text-amber-500" />
                    Upload Knowledge Document
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed mb-6">
                    Upload **TXT, JSON FAQ arrays**, or raw text **PDF / DOCX** files. The pipeline automatically divides them into character-sliding chunks and generates vector embeds.
                  </p>
                  
                  <form onSubmit={handleFileSubmit} className="flex flex-col gap-4">
                    <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-slate-50/50 dark:bg-slate-950/20 relative">
                      <Database size={24} className="text-slate-400 mb-2" />
                      <input
                        type="file"
                        id="kbFileInput"
                        onChange={(e) => setFileToUpload(e.target.files[0])}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {fileToUpload ? fileToUpload.name : 'Select PDF, DOCX, TXT or JSON file'}
                      </p>
                      <p className="text-[9px] text-slate-400 mt-1">Maximum size limit: 5MB</p>
                    </div>

                    <button
                      type="submit"
                      disabled={fileLoading || !fileToUpload}
                      className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all self-start active:scale-95 disabled:opacity-50"
                    >
                      {fileLoading ? 'Uploading & Parsing...' : 'Upload & Process RAG'}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Database chunks view console */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg text-left">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen size={20} className="text-amber-500" />
                  Indexed RAG Vector Database Chunks
                </h3>
                <button
                  onClick={syncData}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-full text-slate-655"
                >
                  Refresh Table
                </button>
              </div>

              {loadingChunks ? (
                <div className="py-20 flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-slate-400">Syncing MongoDB vectors...</p>
                </div>
              ) : chunks.length === 0 ? (
                <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-2">
                  <Database size={36} className="text-slate-300/50" />
                  <p className="text-xs font-medium">No document chunks currently indexed.</p>
                  <p className="text-[10px] text-slate-500">Submit manual FAQ forms or files to seed the cognitive RAG assistant.</p>
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[400px] overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-left">
                        <th className="px-5 py-3">Source Target</th>
                        <th className="px-5 py-3">Chunk Header</th>
                        <th className="px-5 py-3">Content Sample</th>
                        <th className="px-5 py-3">Embed Score</th>
                        <th className="px-5 py-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                      {chunks.map((doc) => (
                        <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                          <td className="px-5 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-md text-[10px] font-bold">
                              {doc.sourceFile.endsWith('.json') ? <FileCode size={11} className="text-yellow-500" /> : <FileText size={11} className="text-indigo-500" />}
                              {doc.sourceFile}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-bold text-slate-900 dark:text-white truncate max-w-[150px]">
                            {doc.title}
                          </td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                            {doc.content}
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase ${
                              doc.embedding 
                                ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                                : 'bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                            }`}>
                              {doc.embedding ? '1536 OpenAI Dims' : 'Local TF-IDF'}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center whitespace-nowrap">
                            <button
                              onClick={() => handleDeleteChunk(doc._id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Delete document segment"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'sentiment' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg text-left animate-fade-in">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-amber-500" />
                AI Customer Sentiment & Emotional Analytics
              </h3>
              <button
                onClick={handleExportTicketsReport}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
              >
                <FileText size={13} />
                Export Support Report (CSV)
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              
              {/* Visual breakdown percentages bar */}
              <div className="md:col-span-1 flex flex-col justify-center gap-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Sentiment Distribution:</p>
                
                <div className="flex flex-col gap-3 font-semibold text-xs text-slate-700 dark:text-slate-300">
                  {/* Positive */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Smile size={14} className="text-emerald-500" /> Positive</span>
                      <span>{getPercent(sentimentStats.positive)}% ({sentimentStats.positive})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all" style={{ width: `${getPercent(sentimentStats.positive)}%` }}></div>
                    </div>
                  </div>

                  {/* Neutral */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Meh size={14} className="text-slate-400" /> Neutral</span>
                      <span>{getPercent(sentimentStats.neutral)}% ({sentimentStats.neutral})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-400 transition-all" style={{ width: `${getPercent(sentimentStats.neutral)}%` }}></div>
                    </div>
                  </div>

                  {/* Negative */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1"><Frown size={14} className="text-amber-500" /> Negative</span>
                      <span>{getPercent(sentimentStats.negative)}% ({sentimentStats.negative})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 transition-all" style={{ width: `${getPercent(sentimentStats.negative)}%` }}></div>
                    </div>
                  </div>

                  {/* Highly Negative */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1 text-red-500"><ShieldAlert size={14} /> Highly Negative</span>
                      <span className="text-red-500">{getPercent(sentimentStats.highlyNegative)}% ({sentimentStats.highlyNegative})</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 transition-all animate-pulse" style={{ width: `${getPercent(sentimentStats.highlyNegative)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live emotional escalation log table */}
              <div className="md:col-span-2 flex flex-col">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
                  <Clock size={13} /> Live Emotional Interactions Log:
                </p>

                {recentLogs.length === 0 ? (
                  <div className="border border-slate-100 dark:border-slate-800/60 rounded-2xl p-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2 flex-grow bg-slate-50/50 dark:bg-slate-950/20">
                    <Info size={24} className="text-slate-300" />
                    <p className="font-medium">No real-time chats captured yet.</p>
                    <p className="text-[10px] text-slate-500">Seeded analytics values are loaded above for design visualization.</p>
                  </div>
                ) : (
                  <div className="border border-slate-100 dark:border-slate-850 rounded-2xl overflow-hidden flex-grow max-h-[220px] overflow-y-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-850 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="px-4 py-2">Message</th>
                          <th className="px-4 py-2">Sentiment</th>
                          <th className="px-4 py-2">Urgency</th>
                          <th className="px-4 py-2">Escalation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-[11px] font-medium">
                        {recentLogs.map((log, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-950/10">
                            <td className="px-4 py-2 max-w-[200px] truncate text-slate-900 dark:text-slate-200">
                              "{log.text}"
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                              <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border uppercase ${
                                log.sentiment === 'Positive'
                                  ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/20'
                                  : log.sentiment === 'Highly Negative'
                                  ? 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200/20 animate-pulse'
                                  : log.sentiment === 'Negative'
                                  ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/20'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/20'
                              }`}>
                                {log.sentiment} ({Math.round(log.score * 100)}%)
                              </span>
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                              {log.urgency ? (
                                <span className="px-1.5 py-0.5 bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400 text-[9px] rounded-md font-bold uppercase">🚨 Urgent</span>
                              ) : (
                                <span className="text-slate-400 font-bold uppercase text-[9px]">Normal</span>
                              )}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap">
                              {log.autoEscalated ? (
                                <span className="px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] rounded-md font-bold uppercase">✅ Automated Ticket</span>
                              ) : (
                                <span className="text-slate-400 italic">None</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="flex flex-col gap-8 animate-fade-in">
            <div className="grid md:grid-cols-3 gap-8">
              
              {/* Create Order Form */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md h-fit text-left">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                  <Plus size={18} className="text-amber-500" />
                  Generate Logistics Order
                </h3>
                
                <form onSubmit={handleCreateOrder} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Order ID (Unique)
                    </label>
                    <input
                      type="text"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="e.g. ORD-1003"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Customer Email
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="e.g. customer@carebot.ai"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Product Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. CareBot Premium Hardware Suite"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Carrier
                      </label>
                      <select
                        value={carrier}
                        onChange={(e) => setCarrier(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                      >
                        <option value="USPS">USPS</option>
                        <option value="UPS">UPS</option>
                        <option value="FedEx">FedEx</option>
                        <option value="DHL">DHL</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Est. Delivery
                      </label>
                      <input
                        type="date"
                        value={estimatedDelivery}
                        onChange={(e) => setEstimatedDelivery(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Tracking Code
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="e.g. 94001000..."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-medium text-xs text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={creatingOrder}
                    className="py-2.5 mt-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    {creatingOrder ? 'Creating...' : 'Initialize Order'}
                  </button>
                </form>
              </div>

              {/* Order List Table */}
              <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-md text-left flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Compass size={18} className="text-amber-500" />
                    Logistics Shipments Database
                  </h3>
                  <button
                    onClick={fetchOrders}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-full text-slate-500 dark:text-slate-400"
                  >
                    Refresh List
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="py-20 flex flex-col items-center gap-3 justify-center flex-grow">
                    <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-xs text-slate-400">Syncing shipments...</p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-2 justify-center flex-grow">
                    <Inbox size={36} className="text-slate-300/50" />
                    <p className="text-xs font-medium">No order records currently tracked.</p>
                    <p className="text-[10px] text-slate-500">Initiate new orders using the left console panel.</p>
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
                            <td className="px-4 py-3 truncate max-w-[120px] font-semibold text-slate-900 dark:text-white">
                              {o.email}
                            </td>
                            <td className="px-4 py-3 truncate max-w-[150px] text-slate-655 font-medium">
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
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg transition-all shadow-sm"
                              >
                                Update Status
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Team Account & Directory Management Console */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg text-left animate-fade-in flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users size={18} className="text-amber-500" />
                  System Account & Team Directory
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Review user authorization ranks and toggle permissions levels instantly.</p>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  placeholder="Search by name, email..."
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                />

                <select
                  value={filterUserRole}
                  onChange={(e) => setFilterUserRole(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="">All Roles</option>
                  <option value="customer">Customers</option>
                  <option value="agent">Support Agents</option>
                  <option value="admin">Administrators</option>
                </select>

                <button
                  onClick={fetchUsers}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-xl text-slate-500 dark:text-slate-400"
                >
                  Refresh
                </button>
              </div>
            </div>

            {loadingUsers ? (
              <div className="py-20 flex flex-col items-center gap-3 justify-center">
                <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-slate-400 font-medium">Syncing team list...</p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-left font-sans">
                      <th className="px-5 py-3">Full Name</th>
                      <th className="px-5 py-3">Email Address</th>
                      <th className="px-5 py-3">Phone Number</th>
                      <th className="px-5 py-3">Role Rank</th>
                      <th className="px-5 py-3 text-center">Change Permission Rank</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
                    {users
                      .filter(u => {
                        const matchesSearch = u.name.toLowerCase().includes(searchUserQuery.toLowerCase()) || u.email.toLowerCase().includes(searchUserQuery.toLowerCase());
                        const matchesRole = filterUserRole ? u.role === filterUserRole : true;
                        return matchesSearch && matchesRole;
                      })
                      .map((u) => (
                        <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                          <td className="px-5 py-3 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                            {u.name}
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap font-medium text-slate-500 dark:text-slate-400 font-mono">
                            {u.email}
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap text-slate-500 font-medium">
                            {u.phoneNumber || 'N/A'}
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-md uppercase border ${
                              u.role === 'admin'
                                ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200/20'
                                : u.role === 'agent'
                                ? 'bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200/20'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/10'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center whitespace-nowrap">
                            <select
                              value={u.role}
                              onChange={(e) => handleUpdateUserRole(u._id, e.target.value)}
                              className="px-2 py-1.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-bold text-[10px] text-slate-900 dark:text-white focus:outline-none"
                            >
                              <option value="customer">Customer (Level 1)</option>
                              <option value="agent">Support Agent (Level 2)</option>
                              <option value="admin">Admin Console (Level 3)</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Complaints Escalation Queue panel */}
        {activeTab === 'complaints' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg text-left animate-fade-in flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldAlert size={18} className="text-red-500" />
                  Formal Customer Complaints Escalation Queue
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Review cases marked as urgent, angry, or escalations flagged by cognitive sentiment loops.</p>
              </div>
              <button
                onClick={fetchTickets}
                className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold rounded-full text-slate-500 dark:text-slate-400"
              >
                Refresh Queue
              </button>
            </div>

            {loadingTickets ? (
              <div className="py-20 flex flex-col items-center gap-3 justify-center">
                <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-slate-400 font-medium">Syncing complaints...</p>
              </div>
            ) : tickets.filter(t => t.isComplaint).length === 0 ? (
              <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-2 justify-center flex-grow">
                <Inbox size={36} className="text-slate-300/40" />
                <p className="text-xs font-semibold">No formal complaints active in the system.</p>
                <p className="text-[10px] text-slate-500 font-medium">Normal workload tickets are handled by team agents.</p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-left">
                      <th className="px-5 py-3">Ticket ID</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Complaint Category</th>
                      <th className="px-5 py-3">Priority Level</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Assigned Team Agent</th>
                      <th className="px-5 py-3">Lodge Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
                    {tickets
                      .filter(t => t.isComplaint)
                      .map((t) => (
                        <tr key={t._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span className="inline-flex px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold font-mono">
                              {t.ticketId}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap font-sans">
                            {t.customerId ? t.customerId.name : 'Unknown Customer'}
                          </td>
                          <td className="px-5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap font-sans">
                            {t.category}
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 border text-[9px] font-bold rounded-md uppercase ${
                              t.priority === 'high'
                                ? 'bg-red-100 dark:bg-red-500/10 text-red-650 border-red-200/20'
                                : t.priority === 'medium'
                                ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 border-amber-200/20'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                            }`}>
                              {t.priority}
                            </span>
                          </td>
                          <td className="px-5 py-3 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 border text-[9px] font-bold rounded-md uppercase ${
                              t.status === 'resolved'
                                ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 border-emerald-200/20'
                                : t.status === 'closed'
                                ? 'bg-rose-100 dark:bg-rose-500/10 text-rose-600 border-rose-200/20'
                                : 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 border-amber-200/20'
                            }`}>
                              {t.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-655 dark:text-slate-400 whitespace-nowrap">
                            {t.agentId ? (
                              <span className="font-bold text-indigo-500">{t.agentId.name}</span>
                            ) : (
                              <span className="text-slate-400 italic">Alex Smith (AI autoassigned)</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                            {new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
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
                  <span className="px-2 py-0.5 border text-[9px] font-bold rounded-md bg-amber-500/10 text-amber-500 uppercase">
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
            <form onSubmit={handleUpdateStatus} className="flex-grow p-6 flex flex-col justify-between overflow-y-auto">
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
                  className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-lg active:scale-95 transition-all duration-200 disabled:opacity-50"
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

export default AdminDashboard;
