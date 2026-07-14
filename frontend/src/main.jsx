import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { FlashMessageProvider } from './context/FlashMessageContext';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './index.css';

/**
 * Application entry point.
 * Wraps App in BrowserRouter, AuthProvider, and FlashMessageProvider.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FlashMessageProvider>
          <App />
        </FlashMessageProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
