import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { defaultProfile } from '../../data/defaults';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

beforeEach(() => {
  useSettings.setState({ language: 'de', reduceMotion: true });
  initI18n('de');
  useData.setState({ profile: defaultProfile(), offers: [], compareIds: null, hydrated: true });
});

describe('Marktpreise', () => {
  it('zeigt Bedarf, Pakete mit Preis, Anbieter auf Anfrage und Hinweis für Landwirte', async () => {
    render(<App />);
    await go('#/offers/market');
    expect(screen.getByRole('heading', { level: 1, name: 'Marktpreise' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Was dein Haus braucht' })).toBeInTheDocument();
    // 7.000 kWh / 1.600 kWh/kWp ≈ 4,4 kWp
    expect(screen.getByText('4,4')).toBeInTheDocument();
    expect(screen.getByText('Am besten für deinen Haushalt')).toBeInTheDocument();
    expect(screen.getAllByText('Kit 6 painéis').length).toBeGreaterThan(0);
    expect(screen.getByText(/3\.969\s€/)).toBeInTheDocument();
    expect(screen.getAllByText('IVA nicht angegeben')).toHaveLength(3);
    expect(screen.getByText('Tecnisul')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Für landwirtschaftliche Betriebe' }),
    ).toBeInTheDocument();
  });

  it('übernimmt ein Paket in die eigenen Angebote und öffnet die Kennzahlen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await go('#/offers/market');
    const buttons = screen.getAllByRole('button', { name: 'Zu meinen Angeboten' });
    // Nur Pakete mit genauer Größe (6 × Goldenergy, 2 × EDP)
    expect(buttons).toHaveLength(8);
    const first = buttons[0];
    if (!first) throw new Error('kein Button');
    await user.click(first);
    const offers = useData.getState().offers;
    expect(offers).toHaveLength(1);
    expect(offers[0]?.notes).toMatch(/^Richtpreis von /);
    expect(window.location.hash).toBe(`#/offers/${offers[0]?.id}`);
  });

  it('Umschalter zwischen eigenen Angeboten und Marktpreisen', async () => {
    render(<App />);
    await go('#/offers');
    const market = screen.getByRole('link', { name: 'Marktpreise' });
    expect(market).toHaveAttribute('href', '#/offers/market');
    expect(screen.getByRole('link', { name: 'Meine Angebote' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
