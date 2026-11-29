import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { i18n, initI18n } from './i18n';
import { useSettings } from './store/settings';

const n = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

beforeEach(() => {
  useSettings.setState({
    language: 'en',
    theme: 'system',
    sidebarCollapsed: false,
    reduceMotion: false,
  });
  initI18n('en');
});

async function navigate(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

describe('App-Hülle', () => {
  it('zeigt die Übersicht mit dem IVA-Beispiel', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'See which solar offer is really worth it.' }),
    ).toBeVisible();
    expect(n(screen.getByTestId('vat-example').textContent)).toContain('€14,800 plus 23% VAT');
    expect(n(screen.getByTestId('vat-example').textContent)).toContain('€18,204');
  });

  it('hat Navigation für Seitenleiste und Tab-Leiste mit allen Hauptbereichen', () => {
    render(<App />);
    const navs = screen.getAllByRole('navigation', { name: 'Main navigation' });
    expect(navs).toHaveLength(2);
    for (const nav of navs) {
      for (const name of ['Overview', 'Household', 'Offers', 'Compare', 'Knowledge']) {
        expect(within(nav).getByRole('link', { name })).toBeInTheDocument();
      }
    }
  });

  it('wechselt die Seite über den Hash und markiert den aktiven Eintrag', async () => {
    render(<App />);
    await navigate('#/offers');
    expect(screen.getByRole('heading', { level: 1, name: 'Installer prices' })).toBeVisible();
    for (const link of screen.getAllByRole('link', { name: 'Offers' })) {
      expect(link).toHaveAttribute('aria-current', 'page');
    }
  });

  it('wechselt die Sprache in den Einstellungen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await navigate('#/settings');
    await user.click(screen.getByRole('radio', { name: 'Deutsch' }));
    expect(useSettings.getState().language).toBe('de');
    expect(i18n.language).toBe('de');
    expect(await screen.findByRole('heading', { level: 1, name: 'Einstellungen' })).toBeVisible();
    expect(document.documentElement.lang).toBe('de');
  });

  it('schaltet den Dunkelmodus ein', async () => {
    const user = userEvent.setup();
    render(<App />);
    await navigate('#/settings');
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    await user.click(screen.getByRole('radio', { name: 'Light' }));
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('Schalter „Animationen reduzieren“', async () => {
    const user = userEvent.setup();
    render(<App />);
    await navigate('#/settings');
    const toggle = screen.getByRole('switch', { name: 'Reduce animations' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(useSettings.getState().reduceMotion).toBe(true);
    expect(document.documentElement).toHaveAttribute('data-reduce-motion');
    await user.click(toggle);
    expect(document.documentElement).not.toHaveAttribute('data-reduce-motion');
  });

  it('markiert in der Navigation genau einen Eintrag als aktiv', () => {
    render(<App />);
    for (const nav of screen.getAllByRole('navigation', { name: 'Main navigation' })) {
      expect(within(nav).getAllByRole('link', { current: 'page' })).toHaveLength(1);
    }
  });

  it('zeigt auf der Wissensseite das Stand-Datum', async () => {
    render(<App />);
    await navigate('#/knowledge');
    expect(screen.getByText(/As of: 28 November 2026/)).toBeInTheDocument();
  });
});
