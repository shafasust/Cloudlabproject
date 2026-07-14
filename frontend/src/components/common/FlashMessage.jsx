import { useFlash } from '../../context/FlashMessageContext';

/**
 * FlashMessage — Floating toast notification with glassmorphic styling.
 *
 * Reads from the FlashMessageContext. Renders nothing when no flash is active.
 * Types: success (green), error (red), info (cyan), warning (yellow).
 * Includes an icon, message text, and a dismiss (×) button.
 * Auto-dismisses after 5 seconds (handled by context provider).
 */
export default function FlashMessage() {
  const { flash, dismissFlash } = useFlash();

  if (!flash) return null;

  /** Style + icon config for each alert type */
  const config = {
    success: {
      bg: 'bg-nova-green/10 border-nova-green/30',
      text: 'text-nova-green',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    error: {
      bg: 'bg-nova-red/10 border-nova-red/30',
      text: 'text-nova-red',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    info: {
      bg: 'bg-nova-cyan/10 border-nova-cyan/30',
      text: 'text-nova-cyan',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    warning: {
      bg: 'bg-nova-yellow/10 border-nova-yellow/30',
      text: 'text-nova-yellow',
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
  };

  const { bg, text, icon } = config[flash.type] || config.info;

  return (
    <div
      className={`fixed top-[60px] left-1/2 -translate-x-1/2 z-[100] animate-[toastIn_0.35s_ease-out] w-full max-w-lg`}
    >
      <div
        className={`${bg} backdrop-blur-xl border rounded-xl px-4 py-3 mx-4 shadow-2xl flex items-center gap-3`}
      >
        {/* Alert icon */}
        <span className={text}>{icon}</span>

        {/* Message text */}
        <p className={`flex-1 text-nova-sm ${text} font-medium`}>{flash.message}</p>

        {/* Dismiss button */}
        <button
          onClick={dismissFlash}
          className={`${text} hover:opacity-70 transition-opacity p-1 cursor-pointer`}
          aria-label="Dismiss"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {/* Toast animation keyframes */}
      <style>{`
        @keyframes toastIn {
          from { transform: translateX(-50%) translateY(-120%); opacity: 0; }
          to   { transform: translateX(-50%) translateY(0);     opacity: 1; }
        }
      `}</style>
    </div>
  );
}
