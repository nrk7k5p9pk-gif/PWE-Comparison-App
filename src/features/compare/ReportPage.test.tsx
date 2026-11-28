import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProfile } from '../../data/defaults';
import { EMPTY_OVERRIDES } from '../../data/evaluate';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';
import { ReportPage } from './ReportPage';

beforeEach(() => {
  useSettings.setState({ language: 'de', reduceMotion: true });
  initI18n('de');
  useData.setState({
    profile: defaultProfile(),
    offers: [],
    compareIds: null,
    calc: EMPTY_OVERRIDES,
    hydrated: true,
  });
});

describe('Bericht', () => {
  it('ohne Angebote: klarer Hinweis, Drucken nicht möglich', () => {
    render(<ReportPage />);
    expect(screen.getByText(/mindestens ein Angebot/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drucken oder als PDF sichern' })).toBeDisabled();
  });

  it('mit Beispielen: Fazit, Tabelle, Hinweise je Angebot und Grundlagen', () => {
    useData.getState().loadDemoOffers();
    render(<ReportPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Vergleich deiner Solarangebote' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Exemplo Solar A/ })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText(/Ertragsangabe zu hoch:/)).toBeInTheDocument();
    expect(screen.getAllByText('Keine Auffälligkeiten.')).toHaveLength(2);
    expect(screen.getByText(/Ertrag 1\.600 kWh pro kWp/)).toBeInTheDocument();
  });
});
