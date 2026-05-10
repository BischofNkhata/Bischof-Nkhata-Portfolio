import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin, setToken, requestPasswordReset, confirmPasswordReset } from '../../utils/api';

type ViewState = 'login' | 'forgot' | 'reset';

const AdminLogin: React.FC = () => {
  const [view, setView] = useState<ViewState>('login');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [email, setEmail] = useState('');
  const [resetData, setResetData] = useState({ token: '', newPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const { access_token, refresh_token } = await loginAdmin(credentials.username, credentials.password);
      setToken(access_token, refresh_token);
      navigate('/admin');
    } catch {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await requestPasswordReset(email);
      setSuccess(res.message);
      if (res.dev_token) {
        setDevToken(res.dev_token);
      }
      setView('reset');
      if (res.dev_token) {
        setResetData({ ...resetData, token: res.dev_token });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await confirmPasswordReset(resetData.token, resetData.newPassword);
      setSuccess('Password reset successfully. You can now login.');
      setView('login');
      setCredentials({ ...credentials, password: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (view === 'login') void handleLogin();
      else if (view === 'forgot') void handleForgotPassword();
      else if (view === 'reset') void handleResetPassword();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute -top-20 left-[10%] w-56 h-56 rounded-full bg-[var(--color-accent)]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 right-[12%] w-60 h-60 rounded-full bg-emerald-300/10 blur-3xl pointer-events-none" />
      <div className="relative w-full max-w-sm glass-surface border border-[var(--color-border)] rounded-3xl p-8 shadow-[var(--shadow-elevated)]">
        <div className="text-center mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)] mb-2">Admin Area</p>
          <p className="font-syne font-extrabold text-xl text-[var(--color-text-primary)]">Bischof Nkhata</p>
          <h1 className="font-syne font-bold text-2xl text-[var(--color-text-primary)] mt-1">
            {view === 'login' ? 'Sign In' : view === 'forgot' ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-2">
            {view === 'login' ? 'Access content management tools.' : view === 'forgot' ? 'Enter your email to receive a reset token.' : 'Enter the token and your new password.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-sm px-4 py-3 rounded-lg mb-4">
            {success}
          </div>
        )}

        <div className="space-y-4">
          {view === 'login' && (
            <>
              <input
                type="text"
                placeholder="Username"
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                onKeyDown={handleKeyDown}
                className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm"
              />
              <input
                type="password"
                placeholder="Password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                onKeyDown={handleKeyDown}
                className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm"
              />
              <div className="flex justify-end">
                <button
                  onClick={() => setView('forgot')}
                  className="text-xs text-[var(--color-accent)] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <button
                onClick={() => void handleLogin()}
                disabled={loading}
                className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-60 text-white py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
              >
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </>
          )}

          {view === 'forgot' && (
            <>
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm"
              />
              <button
                onClick={() => void handleForgotPassword()}
                disabled={loading}
                className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-60 text-white py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
              >
                {loading ? 'Sending...' : 'Request Reset'}
              </button>
              <button
                onClick={() => setView('login')}
                className="w-full text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition"
              >
                Back to Login
              </button>
            </>
          )}

          {view === 'reset' && (
            <>
              {devToken && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-[10px] p-2 rounded mb-2 break-all">
                  Dev Token (Auto-filled): {devToken}
                </div>
              )}
              <input
                type="text"
                placeholder="Reset Token"
                value={resetData.token}
                onChange={(e) => setResetData({ ...resetData, token: e.target.value })}
                onKeyDown={handleKeyDown}
                className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm"
              />
              <input
                type="password"
                placeholder="New Password"
                value={resetData.newPassword}
                onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                onKeyDown={handleKeyDown}
                className="w-full border border-[var(--color-border)] rounded-lg px-4 py-2.5 bg-[var(--color-bg)] text-[var(--color-text-body)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] transition text-sm"
              />
              <button
                onClick={() => void handleResetPassword()}
                disabled={loading}
                className="w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-60 text-white py-3 rounded-lg font-medium transition-colors text-sm min-h-[44px]"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
              <button
                onClick={() => setView('login')}
                className="w-full text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
