import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  AlertCircle, CheckCircle2, ChevronRight, MessageSquare, 
  Paperclip, Plus, Send, ShieldAlert, Sparkles, X, Clock,
  UploadCloud, Trash2, FileText, AlertTriangle, ShieldCheck
} from 'lucide-react';

const ComplaintsPanel = () => {
  const { user } = useAuth();

  // Core state management
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState(null);
  
  // Form fields state
  const [form, setForm] = useState({
    title: '',
    category: 'Delivery Issue',
    description: '',
    priority: 'medium',
    isComplaint: true // Default to true since this is the dedicated Complaints Panel!
  });
  
  const [screenshots, setScreenshots] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  // Notifications state
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Fetch customer tickets
  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tickets');
      if (response.data.success) {
        setTickets(response.data.tickets);
      }
    } catch (err) {
      console.error('Failed to load tickets:', err);
      setError('Could not sync support logs with server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file limit
    if (screenshots.length + files.length > 3) {
      setError('You can upload a maximum of 3 screenshot files per ticket.');
      return;
    }

    // Validate mime-type
    const invalidFile = files.find(f => !f.type.startsWith('image/'));
    if (invalidFile) {
      setError('Only image files (JPEG, PNG, WEBP) are supported as screenshots.');
      return;
    }

    setError('');
    setScreenshots(prev => [...prev, ...files]);
  };

  const handleRemoveScreenshot = (index) => {
    setScreenshots(prev => prev.filter((_, i) => i !== index));
  };

  // Submit new ticket
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!form.title || !form.description) {
      setError('Please provide a title and detailed description.');
      return;
    }

    setSubmitLoading(true);

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('category', form.category);
    formData.append('description', form.description);
    formData.append('priority', form.priority);
    formData.append('isComplaint', form.isComplaint);
    
    // Append screenshots
    screenshots.forEach(file => {
      formData.append('screenshots', file);
    });

    try {
      const response = await api.post('/tickets', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccess(response.data.message);
        // Reset form
        setForm({
          title: '',
          category: 'Delivery Issue',
          description: '',
          priority: 'medium',
          isComplaint: true
        });
        setScreenshots([]);
        
        // Clear file input
        const fileInput = document.getElementById('screenshotFileInput');
        if (fileInput) fileInput.value = '';
        
        fetchTickets(); // Refresh list
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Submit reply message
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText || replyText.trim() === '') return;

    setReplyLoading(true);
    try {
      const response = await api.post(`/tickets/${activeTicket._id}/messages`, {
        message: replyText
      });

      if (response.data.success) {
        // Sync active ticket locally
        setActiveTicket(prev => ({
          ...prev,
          messages: response.data.messages
        }));
        setReplyText('');
        fetchTickets(); // Sync list in background
      }
    } catch (err) {
      console.error('Failed to post message:', err);
      alert('Failed to send reply message.');
    } finally {
      setReplyLoading(false);
    }
  };

  const getPriorityBadgeClass = (prio) => {
    if (prio === 'high') return 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20';
    if (prio === 'medium') return 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/20';
    return 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20';
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'resolved') return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    if (status === 'in_progress') return 'bg-sky-500/10 text-sky-500 border-sky-500/20';
    if (status === 'closed') return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950 p-4 sm:p-10 transition-colors duration-300 relative overflow-hidden flex flex-col lg:flex-row gap-8">
      {/* Decorative Gradient Glows */}
      <div className="absolute top-1/4 right-0 w-96 h-96 rounded-full bg-pink-500/5 blur-3xl select-none pointer-events-none"></div>
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-indigo-500/5 blur-3xl select-none pointer-events-none"></div>

      {/* Left side - Submit Form */}
      <div className="w-full lg:w-5/12 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg shrink-0 h-fit text-left relative z-10">
        
        {/* Module Header Banner */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-tr from-pink-500 to-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-pink-500/10">
            <ShieldAlert size={22} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">Lodge Support Ticket</h2>
            <p className="text-[11px] font-bold text-slate-400 mt-0.5 uppercase tracking-wide">Formal Complaints Portal</p>
          </div>
        </div>

        {/* Dynamic Status Notifications */}
        {success && (
          <div className="mb-5 p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/30 dark:border-emerald-500/20 rounded-2xl flex items-start gap-3 text-emerald-600 dark:text-emerald-400 text-xs animate-fade-in font-semibold">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/30 dark:border-rose-500/20 rounded-2xl flex items-start gap-3 text-rose-600 dark:text-rose-400 text-xs animate-fade-in font-semibold">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Complaint Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ticket Summary / Title
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleInputChange}
              placeholder="e.g. Smart camera package arrived with a cracked lens"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-semibold text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500 transition-all shadow-inner"
            />
          </div>

          {/* Category & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Category Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Complaint Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleInputChange}
                className="w-full px-3 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-semibold text-xs text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500 transition-all cursor-pointer"
              >
                <option value="Delivery Issue">🚚 Delivery Issue</option>
                <option value="Refund Issue">💳 Refund Issue</option>
                <option value="Product Defect">🛠️ Product Defect</option>
                <option value="Payment Issue">💵 Payment Issue</option>
                <option value="Technical Issue">💻 Technical Issue</option>
                <option value="Other">❓ Other</option>
              </select>
            </div>

            {/* Priority Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Priority Tier
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleInputChange}
                className="w-full px-3 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-semibold text-xs text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500 transition-all cursor-pointer"
              >
                <option value="low">🟢 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🚨 High Priority Escalation</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Detailed Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleInputChange}
              placeholder="Provide order numbers, date coordinates, and explain the exact issue..."
              rows={4}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl font-semibold text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/25 focus:border-pink-500 transition-all resize-none shadow-inner"
            />
          </div>

          {/* Screenshot uploader container */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Screenshot Attachments (Max 3)
            </label>
            
            <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-850 hover:border-pink-500/50 dark:hover:border-pink-500/40 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-950/20 flex flex-col items-center justify-center text-center cursor-pointer transition-all">
              <UploadCloud size={20} className="text-slate-400 mb-1 group-hover:text-pink-500" />
              <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-350">
                Drag screenshots or click to browse
              </span>
              <span className="text-[9px] text-slate-450 mt-0.5">JPEG, PNG, WEBP files up to 4MB</span>
              
              <input
                type="file"
                id="screenshotFileInput"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {/* Premium visual image preview thumbnails grid */}
            {screenshots.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-2 select-none">
                {screenshots.map((file, idx) => {
                  const objectUrl = URL.createObjectURL(file);
                  return (
                    <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-inner group animate-scale-up">
                      <img src={objectUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveScreenshot(idx)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 hover:bg-rose-500 text-white rounded-lg transition-colors cursor-pointer"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Formal Complaint Checkbox Option */}
          <div className="flex items-center gap-2.5 mt-2 py-2 select-none border border-slate-200/50 dark:border-slate-800/60 bg-pink-500/5 p-3.5 rounded-2xl">
            <input
              type="checkbox"
              name="isComplaint"
              id="isComplaint"
              checked={form.isComplaint}
              onChange={handleInputChange}
              className="w-4 h-4 text-pink-600 border-slate-350 rounded focus:ring-pink-500 focus:outline-none cursor-pointer"
            />
            <div>
              <label htmlFor="isComplaint" className="text-xs font-black text-pink-600 dark:text-pink-400 leading-none cursor-pointer flex items-center gap-1">
                <AlertTriangle size={12} className="shrink-0" />
                Lodge Formal Complaint
              </label>
              <p className="text-[9px] text-slate-450 mt-1 leading-normal font-semibold">
                Checking this box labels your ticket as a formal complaint, routing it with urgent priority directly to our senior manager queue.
              </p>
            </div>
          </div>

          {/* Form Submit Button */}
          <button
            type="submit"
            disabled={submitLoading}
            className="w-full py-3.5 mt-2 bg-gradient-to-tr from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-extrabold text-xs uppercase tracking-wide rounded-xl shadow-lg shadow-pink-500/10 hover:shadow-pink-500/20 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
          >
            <ShieldCheck size={14} />
            {submitLoading ? 'Filing support case...' : 'Dispatch Support Ticket'}
          </button>
        </form>
      </div>

      {/* Right side - Active Logs */}
      <div className="flex-grow flex flex-col gap-6 text-left relative z-10">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-lg flex-grow flex flex-col">
          
          <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5 mb-6">
            <MessageSquare size={16} className="text-pink-500" />
            Support History & Archives
          </h3>

          {loading ? (
            <div className="py-20 flex-grow flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-3 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-450 font-bold uppercase tracking-wide">Syncing records...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="py-20 flex-grow flex flex-col items-center justify-center gap-2 text-slate-400">
              <ShieldAlert size={36} className="text-slate-350 opacity-40 mb-2" />
              <p className="text-xs font-bold text-slate-500">No active complaints or ticket logs</p>
              <p className="text-[10px] text-slate-400 max-w-xs text-center font-semibold leading-normal">
                If you have faced billing errors, shipping delays, or system discrepancies, fill out the lodging form to claim support.
              </p>
            </div>
          ) : (
            <div className="flex-grow overflow-y-auto max-h-[520px] flex flex-col gap-3 pr-1.5">
              {tickets.map((t) => (
                <div
                  key={t._id}
                  onClick={() => setActiveTicket(t)}
                  className={`p-4 rounded-2xl flex justify-between items-center gap-4 cursor-pointer transition-all border border-slate-100 dark:border-slate-850 hover:-translate-y-0.5 hover:shadow-md ${
                    activeTicket?._id === t._id
                      ? 'border-pink-500/30 bg-pink-500/5'
                      : 'bg-slate-50/50 dark:bg-slate-900/30 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="truncate text-left">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-mono">
                        {t.ticketId}
                      </span>
                      {t.isComplaint && (
                        <span className="px-2 py-0.5 bg-pink-500/10 text-pink-600 dark:text-pink-400 text-[9px] font-black rounded-md uppercase tracking-wider border border-pink-500/20 leading-none">
                          Formal Complaint
                        </span>
                      )}
                      <span className={`px-2 py-0.5 border text-[9px] font-extrabold rounded-md uppercase tracking-wide leading-none ${getPriorityBadgeClass(t.priority)}`}>
                        {t.priority}
                      </span>
                      <span className={`px-2 py-0.5 border text-[9px] font-extrabold rounded-md uppercase tracking-wide leading-none ${getStatusBadgeClass(t.status)}`}>
                        {t.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-white mt-3 truncate max-w-xs sm:max-w-md">
                      {t.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-1 capitalize font-semibold">Category: {t.category}</p>
                  </div>
                  <ChevronRight size={15} className="text-slate-400 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Conversational overlays logs drawer */}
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
                  <span className={`px-2 py-0.5 border text-[9px] font-bold rounded-md uppercase leading-none ${getStatusBadgeClass(activeTicket.status)}`}>
                    {activeTicket.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mt-3 leading-snug">
                  {activeTicket.title}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1 capitalize font-bold">Category: {activeTicket.category}</p>
              </div>
              
              <button
                onClick={() => setActiveTicket(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-750 dark:hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Conversation Timeline Stream */}
            <div className="flex-grow overflow-y-auto p-5 flex flex-col gap-5 bg-slate-50/50 dark:bg-slate-950/20">
              
              {/* Original description box */}
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/80 rounded-2xl text-xs flex flex-col gap-2 shadow-inner">
                <span className="text-[9px] font-black text-pink-500 uppercase tracking-wide">Original Description:</span>
                <p className="text-slate-700 dark:text-slate-350 leading-relaxed font-semibold whitespace-pre-wrap">{activeTicket.description}</p>
                
                {/* Image Attachments */}
                {activeTicket.attachments && activeTicket.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeTicket.attachments.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 hover:bg-pink-500/5 hover:border-pink-500/20 dark:hover:bg-pink-500/5 text-slate-600 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 text-[10px] font-extrabold rounded-lg shadow-inner transition-colors"
                      >
                        <Paperclip size={10} className="text-slate-400 shrink-0" />
                        Screenshot {idx + 1}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Message log entries */}
              {activeTicket.messages && activeTicket.messages.map((m, idx) => {
                const isUserReply = m.senderId === user.id;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col max-w-[85%] gap-1 ${
                      isUserReply ? 'self-end items-end' : 'self-start items-start'
                    }`}
                  >
                    <div className={`p-3.5 text-xs rounded-2xl border font-semibold ${
                      isUserReply
                        ? 'bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white border-indigo-500/10'
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-300 border-slate-250 dark:border-slate-800/80 shadow-inner'
                    }`}>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold px-1.5 flex items-center gap-1 select-none">
                      <Clock size={8} />
                      {m.senderName} • {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Reply Input Form */}
            {activeTicket.status !== 'resolved' && activeTicket.status !== 'closed' ? (
              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type reply message..."
                  className="flex-grow pl-4 pr-4 py-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded-xl font-semibold text-xs text-slate-900 dark:text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={replyLoading || !replyText.trim()}
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md flex items-center justify-center shrink-0 transition-all active:scale-95 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send size={14} />
                </button>
              </form>
            ) : (
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-center text-[10px] font-black text-emerald-500 tracking-wider uppercase py-4 select-none">
                This support ticket is resolved and closed.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintsPanel;
