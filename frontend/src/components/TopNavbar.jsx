import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * TopNavbar — NovaCloud top navigation bar.
 *
 * Fixed at the top of the viewport (h-[56px], z-50).
 * Contains: logo area, search bar, notification bell, region, and account info.
 *
 * Props:
 *   onToggleSidebar: () => void — callback to toggle mobile sidebar
 */
export default function TopNavbar({ onToggleSidebar }) {
  const [searchValue, setSearchValue] = useState('');
  const { user, logout } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  // Close account dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 h-[56px] bg-gradient-to-r from-nova-bg via-nova-bg-light to-nova-bg z-50 flex items-center px-5 border-b border-nova-border shadow-lg shadow-black/20">
      {/* ---- Left: Hamburger + Logo ---- */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger menu */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-nova-text-secondary hover:text-nova-purple transition-colors p-1 cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* NovaCloud logo */}
        <div className="flex items-center gap-2.5 cursor-pointer select-none">
          {/* Rocket/Server icon */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nova-purple to-nova-cyan flex items-center justify-center shadow-md shadow-nova-purple/30">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-nova-text text-nova-sm font-bold tracking-wide">NovaCloud</span>
            <span className="text-nova-text-muted text-[10px] tracking-wider">VM MANAGER</span>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-7 bg-nova-border mx-2" />

        {/* Services label */}
        <span className="hidden sm:inline text-nova-text-secondary text-nova-sm hover:text-nova-purple cursor-pointer transition-colors">
          Resources
        </span>
      </div>

      {/* ---- Center: Search bar ---- */}
      <div className="flex-1 max-w-xl mx-4 hidden md:block">
        <div className="relative">
          {/* Search icon */}
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nova-text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search resources..."
            className="w-full pl-10 pr-4 py-2 bg-nova-surface/60 text-nova-text placeholder-nova-text-muted text-nova-sm rounded-lg border border-nova-border focus:outline-none focus:ring-2 focus:ring-nova-purple/40 focus:border-nova-purple/40 focus:bg-nova-surface transition-all"
          />
          {/* Keyboard shortcut badge */}
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-nova-text-muted text-[10px] border border-nova-border rounded-md px-1.5 py-0.5 hidden lg:inline">
            ⌘K
          </span>
        </div>
      </div>

      {/* ---- Right: Notifications, Region, Account ---- */}
      <div className="flex items-center gap-1">
        {/* Notification bell */}
        <button className="relative text-nova-text-secondary hover:text-nova-purple p-2 transition-colors cursor-pointer rounded-lg hover:bg-nova-purple-light" aria-label="Notifications">
          <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        </button>

        {/* Divider */}
        <div className="w-px h-7 bg-nova-border mx-1" />

        {/* Region indicator */}
        <button className="flex items-center gap-1.5 text-nova-text-secondary hover:text-nova-cyan px-2 py-1.5 rounded-lg transition-colors text-nova-sm cursor-pointer hover:bg-nova-cyan-light">
          {/* Globe icon */}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="hidden sm:inline">Local Cloud</span>
        </button>

        {/* Divider */}
        <div className="w-px h-7 bg-nova-border mx-1" />

        {/* Account menu with dropdown */}
        <div className="relative" ref={accountRef}>
          <button
            onClick={() => setAccountOpen(!accountOpen)}
            className="flex items-center gap-1.5 text-nova-text-secondary hover:text-nova-text px-2 py-1.5 rounded-lg transition-colors text-nova-sm cursor-pointer hover:bg-nova-surface-light"
          >
            {/* User avatar */}
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-nova-purple to-nova-cyan flex items-center justify-center text-white text-[10px] font-bold">
              {(user?.username || 'U')[0].toUpperCase()}
            </div>
            <span className="hidden sm:inline">{user?.username || 'Account'}</span>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {/* Account dropdown */}
          {accountOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 glass-panel rounded-xl shadow-2xl shadow-black/30 z-20 overflow-hidden">
              {user && (
                <div className="px-4 py-3 border-b border-nova-border">
                  <p className="text-nova-sm font-semibold text-nova-text">{user.username}</p>
                  <p className="text-[11px] text-nova-text-muted">{user.email}</p>
                </div>
              )}
              <button
                onClick={() => { setAccountOpen(false); logout(); }}
                className="w-full text-left px-4 py-3 text-nova-sm text-nova-red hover:bg-nova-red/10 transition-colors cursor-pointer flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
