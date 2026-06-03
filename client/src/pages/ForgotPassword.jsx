import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HelpCircle, Mail, ArrowLeft, CheckCircle, ExternalLink, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [simulatedUrl, setSimulatedUrl] = useState('');

  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email) {
      setError('Please provide your email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await forgotPassword(email);
      setSuccess(true);
      if (data.resetUrl) {
        setSimulatedUrl(data.resetUrl);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(screen-16)] flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl"></div>

      <div className="w-full max-w-md p-8 sm:p-10 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl shadow-2xl relative z-10 backdrop-blur-xl transition-all">
        <div className="flex flex-col items-center gap-2 mb-8 text-center">
          <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500 mb-2">
            <HelpCircle size={26} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Recover Password</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your email and we will simulate a password recovery dispatch
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-500/10 border border-red-200/50 dark:border-red-500/20 rounded-2xl flex items-start gap-3 text-red-600 dark:text-red-400 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="flex flex-col gap-6 text-center">
            <div className="p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/50 dark:border-emerald-500/25 rounded-2xl flex flex-col items-center gap-3">
              <CheckCircle size={40} className="text-emerald-500" />
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                Password recovery dispatched successfully!
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We've simulated a dispatch event. In a production build, an email containing standard secure tokens will arrive in your inbox.
              </p>
            </div>

            {simulatedUrl && (
              <div className="p-4.5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl text-left flex flex-col gap-2">
                <p className="text-xs font-bold text-indigo-500 uppercase tracking-wide">Developer Sandbox Bypass:</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-normal">
                  You can click the button below to bypass email checking and test the reset form directly:
                </p>
                <Link
                  to={simulatedUrl.replace('http://localhost:5173', '')}
                  className="mt-2 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all self-start"
                >
                  Reset Password Form
                  <ExternalLink size={13} />
                </Link>
              </div>
            )}

            <Link
              to="/login"
              className="mt-2 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-all duration-200 text-sm flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-950 dark:hover:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Request Reset Link'
              )}
            </button>

            <Link
              to="/login"
              className="py-3 text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 font-medium transition-all text-center flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
