/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };
import { introCss, introMarkup } from './src/brand/intro.ts';
import { startupImageLinks } from './src/brand/startupImages.ts';

// GitHub Pages liefert die App unter https://<user>.github.io/PWE-Comparison-App/ aus.
const base = '/PWE-Comparison-App/';

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    {
      // Intro (erste Szene) und Startbilder direkt ins HTML – sichtbar, bevor JavaScript lädt.
      name: 'solarcheck-splash',
      transformIndexHtml(html) {
        return html
          .replace(
            '</head>',
            `<style>${introCss()}</style>\n    ${startupImageLinks(base)}\n  </head>`,
          )
          .replace('<body>', `<body>\n    ${introMarkup()}`);
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'SolarCheck Algarve',
        short_name: 'SolarCheck',
        description: 'Compare solar PV offers in the Algarve fairly and transparently.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'any',
        background_color: '#06142a',
        theme_color: '#0a1f38',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2}'],
        // Startbilder nicht vorab laden – jedes Gerät braucht nur sein eigenes.
        globIgnores: ['**/splash/**'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
