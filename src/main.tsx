import { StrictMode } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { preloadPages } from './app/pages';
import { isReducedMotionAtBoot, resolveLanguage } from './app/usePreferences';
import { startIntro } from './features/intro/intro';
import { initI18n } from './i18n';
import './index.css';
import { hideNativeSplash, isNativeApp } from './lib/native';
import { useSettings } from './store/settings';

// Sprache vor dem ersten Rendern setzen, damit keine Schlüssel aufblitzen.
initI18n(resolveLanguage(useSettings.getState().language));

// Intro sofort starten – die App rendert parallel darunter und wird nicht verzögert.
startIntro({ reduced: isReducedMotionAtBoot() });

// iOS Safari zeigt :active (Press-Effekt) nur, wenn ein Touch-Listener existiert.
document.addEventListener('touchstart', () => undefined, { passive: true });

// Neue Version automatisch übernehmen: beim Start, beim Zurückholen der App und stündlich prüfen.
// Ohne das zeigt die installierte App auf dem iPad oft noch tagelang die alte Version.
// In der Android-App nicht nötig: Die Dateien liegen in der App, Updates kommen über den Store.
if (!isNativeApp()) {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => void registration.update().catch(() => undefined);
      setInterval(check, 60 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
    },
  });
}

// Den Browser bitten, die gespeicherten Angebote nicht von selbst zu löschen, wenn der Speicher
// knapp wird oder die Seite länger nicht besucht wurde (Safari räumt sonst auf).
void navigator.storage
  ?.persisted?.()
  .then((granted) => granted || navigator.storage.persist())
  .catch(() => undefined);

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Native App: Startbild erst ausblenden, wenn das erste Bild steht – kein Blitzen.
requestAnimationFrame(() => requestAnimationFrame(hideNativeSplash));

// Übrige Seiten in einer ruhigen Sekunde vorladen – Seitenwechsel gehen dann sofort.
const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
idle(() => void preloadPages().catch(() => undefined));
