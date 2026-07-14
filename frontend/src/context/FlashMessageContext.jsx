import { createContext, useContext, useState, useCallback, useRef } from 'react';

/**
 * FlashMessageContext provides a global flash message system
 * for showing success/error/info/warning alerts across the app.
 */
const FlashMessageContext = createContext();

/**
 * Custom hook to access the flash message context.
 * Returns { flash, showFlash, dismissFlash }
 */
export function useFlash() {
  const context = useContext(FlashMessageContext);
  if (!context) {
    throw new Error('useFlash must be used within a FlashMessageProvider');
  }
  return context;
}

/**
 * Provider component that wraps the app and manages flash message state.
 * Supports auto-dismiss after 5 seconds.
 */
export function FlashMessageProvider({ children }) {
  // flash: { type: 'success'|'error'|'info'|'warning', message: string } | null
  const [flash, setFlash] = useState(null);
  const timerRef = useRef(null);

  const dismissFlash = useCallback(() => {
    setFlash(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showFlash = useCallback((type, message) => {
    // Clear any existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setFlash({ type, message });
    // Auto-dismiss after 5 seconds
    timerRef.current = setTimeout(() => {
      setFlash(null);
      timerRef.current = null;
    }, 5000);
  }, []);

  return (
    <FlashMessageContext.Provider value={{ flash, showFlash, dismissFlash }}>
      {children}
    </FlashMessageContext.Provider>
  );
}
