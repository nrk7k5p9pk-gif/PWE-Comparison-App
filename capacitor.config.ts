import type { CapacitorConfig } from '@capacitor/cli';

// Native Hülle (Android, später iOS) um dieselbe Web-App.
// Die App-ID wird mit der ersten Veröffentlichung im Play Store endgültig – vorher den
// App-Namen klären (siehe docs/ANDROID-VEROEFFENTLICHEN.md, Abschnitt „Name und App-ID“).
const config: CapacitorConfig = {
  appId: 'pt.solarcheck.algarve',
  appName: 'SolarCheck',
  webDir: 'dist',
  android: {
    // Nur nötig, wenn Inhalte über http geladen würden – tun wir nicht.
    allowMixedContent: false,
  },
  plugins: {
    // Android 15+: App reicht bis unter Statusleiste und Navigationsleiste. Die Web-App
    // berücksichtigt das bereits über viewport-fit=cover und env(safe-area-inset-*).
    SystemBars: {
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
    SplashScreen: {
      // Erst nach dem ersten Bild der App ausblenden (src/native.ts), damit nichts blitzt.
      launchAutoHide: false,
      backgroundColor: '#06142a',
      showSpinner: false,
    },
  },
};

export default config;
