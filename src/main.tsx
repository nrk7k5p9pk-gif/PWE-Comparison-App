import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { resolveLanguage } from './app/usePreferences';
import { initI18n } from './i18n';
import './index.css';
import { useSettings } from './store/settings';

// Sprache vor dem ersten Rendern setzen, damit keine Schlüssel aufblitzen.
initI18n(resolveLanguage(useSettings.getState().language));

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
