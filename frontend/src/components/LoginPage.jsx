import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * LoginPage — NovaCloud sign-in page with gradient background.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-nova-bg flex flex-col relative overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-nova-purple/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-nova-cyan/10 rounded-full blur-3xl" />
      </div>

      {/* Top bar */}
      <div className="relative z-10 h-[56px] flex items-center px-6 border-b border-nova-border bg-nova-bg/80 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nova-purple to-nova-cyan flex items-center justify-center shadow-md shadow-nova-purple/30">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          </div>
          <span className="text-nova-text text-nova-lg font-bold tracking-wide">NovaCloud</span>
        </div>
      </div>

      {/* Login form */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="glass-panel rounded-2xl shadow-2xl shadow-black/20 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-6 border-b border-nova-border text-center">
              <h1 className="text-nova-2xl font-bold text-nova-text">Welcome back</h1>
              <p className="text-nova-sm text-nova-text-muted mt-1">
                Sign in to NovaCloud VM Manager
              </p>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              {error && (
                <div className="bg-nova-red/10 border border-nova-red/20 rounded-lg px-3 py-2.5 flex items-start gap-2">
                  <svg className="w-4 h-4 text-nova-red flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-nova-sm text-nova-red font-medium">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-nova-sm font-semibold text-nova-text-secondary mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  className="w-full px-3.5 py-2.5 bg-nova-surface border border-nova-border rounded-lg text-nova-base text-nova-text placeholder-nova-text-muted focus:outline-none focus:ring-2 focus:ring-nova-purple/40 focus:border-nova-purple/40 transition-all"
                />
              </div>

              <div>
                <label className="block text-nova-sm font-semibold text-nova-text-secondary mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 bg-nova-surface border border-nova-border rounded-lg text-nova-base text-nova-text placeholder-nova-text-muted focus:outline-none focus:ring-2 focus:ring-nova-purple/40 focus:border-nova-purple/40 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-nova-purple to-purple-500 text-white font-semibold text-nova-sm rounded-lg hover:from-nova-purple-hover hover:to-purple-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-nova-purple/25"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-nova-border text-center bg-nova-bg/30">
              <p className="text-nova-sm text-nova-text-muted">
                New to NovaCloud?{' '}
                <Link to="/register" className="text-nova-purple hover:text-nova-cyan font-medium transition-colors">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
