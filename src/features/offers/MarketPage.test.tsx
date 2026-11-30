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
    const user = userEvent.setup();
    render(<App />);
    // Firmenpreise sind die Startansicht unter „Angebote“
    await go('#/offers');
    expect(screen.getByRole('heading', { level: 1, name: 'Firmenpreise' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Was dein Haus braucht' })).toBeInTheDocument();
    // 7.000 kWh / 1.600 kWh/kWp ≈ 4,4 kWp
    expect(screen.getByText('4,4')).toBeInTheDocument();
    expect(screen.getByText('Am besten für deinen Haushalt')).toBeInTheDocument();
    // Übersichtlich: erst drei Pakete, der Rest auf Wunsch
    expect(screen.getAllByRole('button', { name: /zum Vergleich hinzufügen$/ })).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Alle 11 Pakete zeigen' }));
    expect(screen.getAllByText('Kit 6 painéis').length).toBeGreaterThan(0);
    expect(screen.getByText(/3\.969\s€/)).toBeInTheDocument();
    expect(screen.getAllByText('IVA nicht angegeben')).toHaveLength(3);
    expect(
      screen.getByText(/Niemand kann für eine bessere Platzierung bezahlen/),
    ).toBeInTheDocument();
    // Firmen ohne Preise sind zugeklappt
    expect(screen.queryByText('Tecnisul')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Firmen anzeigen/ }));
    expect(screen.getByText('Tecnisul')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Für landwirtschaftliche Betriebe' }),
    ).toBeInTheDocument();
  });

  it('nimmt Pakete per Tipp in den Vergleich auf und wieder heraus', async () => {
    const user = userEvent.setup();
    render(<App />);
    await go('#/offers/market');
    await user.click(screen.getByRole('button', { name: 'Alle 11 Pakete zeigen' }));
    const buttons = screen.getAllByRole('button', { name: /zum Vergleich hinzufügen$/ });
    // Nur Pakete mit genauer Größe (6 × Goldenergy, 2 × EDP)
    expect(buttons).toHaveLength(8);

    await user.click(
      screen.getByRole('button', { name: 'Goldenergy Kit 6 painéis zum Vergleich hinzufügen' }),
    );
    expect(useData.getState().offers.map((o) => o.id)).toEqual(['market-goldenergy-kit-6-paineis']);
    expect(useData.getState().offers[0]?.notes).toMatch(/^Richtpreis von /);
    expect(screen.getByText('1 Angebot im Vergleich')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Vergleich ansehen' })).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'EDP Kit Energia Solar EDP – 6 painéis zum Vergleich hinzufügen',
      }),
    );
    expect(screen.getByText('2 Angebote im Vergleich')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Vergleich ansehen' })).toHaveAttribute(
      'href',
      '#/compare',
    );

    // Zweiter Tipp nimmt das Paket wieder heraus
    const chosen = screen.getByRole('button', {
      name: 'Goldenergy Kit 6 painéis aus dem Vergleich nehmen',
    });
    expect(chosen).toHaveAttribute('aria-pressed', 'true');
    await user.click(chosen);
    expect(useData.getState().offers).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Auswahl leeren' }));
    expect(useData.getState().offers).toHaveLength(0);
  });

  it('Umschalter zwischen Firmenpreisen und eigenen Angeboten', async () => {
    render(<App />);
    await go('#/offers/mine');
    expect(screen.getByRole('link', { name: 'Firmenpreise' })).toHaveAttribute('href', '#/offers');
    expect(screen.getByRole('link', { name: 'Meine Angebote' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
