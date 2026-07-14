import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Sidebar — NovaCloud left navigation panel.
 *
 * Fixed left sidebar (w-[260px]) with grouped navigation sections:
 * Virtual Machines, Images, Network & Security.
 *
 * Props:
 *   isOpen: boolean — whether sidebar is visible (mobile)
 *   onClose: () => void — close sidebar on mobile
 */

/** Navigation structure for the VM management sidebar */
const NAV_SECTIONS = [
  {
    label: 'VIRTUAL MACHINES',
    items: [
      { label: 'Instances', path: '/' },
      { label: 'Instance Types', path: '/instance-types' },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  /**
   * Handle navigation item click.
   * Navigate to the path and close sidebar on mobile.
   */
  const handleNavClick = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {/* ---- Mobile overlay backdrop ---- */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* ---- Sidebar panel ---- */}
      <aside
        className={`
          fixed top-[56px] left-0 bottom-0 w-[260px] bg-nova-bg-light/80 backdrop-blur-xl border-r border-nova-border
          z-40 overflow-y-auto nova-scrollbar transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        {/* Dashboard heading */}
        <div
          className="px-5 py-4 border-b border-nova-border cursor-pointer hover:bg-nova-purple-light transition-colors"
          onClick={() => handleNavClick('/')}
        >
          <h2 className="text-nova-lg font-bold text-nova-text flex items-center gap-2">
            <svg className="w-5 h-5 text-nova-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            VM Dashboard
          </h2>
        </div>

        {/* Navigation sections */}
        <nav className="py-3">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-2">
              {/* Section category header */}
              <div className="px-5 py-2 text-[10px] font-bold text-nova-text-muted tracking-[0.15em] uppercase">
                {section.label}
              </div>

              {/* Section items */}
              {section.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavClick(item.path)}
                    className={`
                      w-full text-left px-5 py-2.5 text-nova-sm transition-all duration-200 cursor-pointer flex items-center gap-2
                      ${
                        isActive
                          ? 'text-nova-purple font-semibold bg-nova-purple-light border-l-[3px] border-nova-purple pl-[17px]'
                          : 'text-nova-text-secondary hover:text-nova-text hover:bg-white/[0.03] border-l-[3px] border-transparent pl-[17px]'
                      }
                    `}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom info box */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-nova-border p-4 bg-nova-bg/60 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-nova-purple/30 to-nova-cyan/30 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-nova-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] text-nova-text-secondary font-medium">NovaCloud Platform</p>
              <p className="text-[10px] text-nova-text-muted">Cloud Computing Lab</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
