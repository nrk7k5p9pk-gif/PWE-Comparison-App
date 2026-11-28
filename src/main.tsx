import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { isReducedMotionAtBoot, resolveLanguage } from './app/usePreferences';
import { startIntro } from './features/intro/intro';
import { initI18n } from './i18n';
import './index.css';
import { useSettings } from './store/settings';

// Sprache vor dem ersten Rendern setzen, damit keine Schlüssel aufblitzen.
initI18n(resolveLanguage(useSettings.getState().language));

// Intro sofort starten – die App rendert parallel darunter und wird nicht verzögert.
startIntro({ reduced: isReducedMotionAtBoot() });

// iOS Safari zeigt :active (Press-Effekt) nur, wenn ein Touch-Listener existiert.
document.addEventListener('touchstart', () => undefined, { passive: true });

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
