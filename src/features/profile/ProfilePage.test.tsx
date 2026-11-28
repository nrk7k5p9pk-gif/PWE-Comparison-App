import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProfile } from '../../data/defaults';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';
import { ProfilePage } from './ProfilePage';

beforeEach(() => {
  useSettings.setState({ language: 'de' });
  initI18n('de');
  useData.setState({ profile: defaultProfile(), offers: [] });
});

describe('Haushaltsprofil', () => {
  it('zeigt die Standardwerte im deutschen Zahlenformat', () => {
    render(<ProfilePage />);
    expect(screen.getByLabelText('Jahresverbrauch')).toHaveValue('7.000');
    expect(screen.getByLabelText('Preis pro kWh')).toHaveValue('0,21');
    expect(screen.getByText(/typische Werte für die Algarve/)).toBeInTheDocument();
  });

  it('speichert Eingaben sofort (deutsches Komma)', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);
    const price = screen.getByLabelText('Preis pro kWh');
    await user.clear(price);
    await user.type(price, '0,245');
    await user.tab();
    expect(useData.getState().profile.electricityPriceEurPerKwh).toBe(0.245);
    expect(price).toHaveValue('0,245');
    expect(screen.getByText('Automatisch auf diesem Gerät gespeichert')).toBeInTheDocument();
  });

  it('schätzt den Verbrauch aus dem Monatsbetrag', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);
    await user.click(screen.getByRole('button', { name: /Aus dem Monatsbetrag schätzen/ }));
    await user.type(screen.getByLabelText('Monatlicher Rechnungsbetrag'), '122,50');
    await user.click(screen.getByRole('button', { name: /7\.000 kWh übernehmen/ }));
    expect(useData.getState().profile.annualConsumptionKwh).toBe(7000);
  });

  it('Voreinstellung „Homeoffice“ setzt 50 % Tagesverbrauch', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);
    await user.click(screen.getByRole('radio', { name: 'Homeoffice' }));
    expect(useData.getState().profile.daytimeShare).toBe(0.5);
  });

  it('Küstennähe und Pläne als Schalter', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);
    await user.click(screen.getByRole('switch', { name: 'Weniger als 1 km zum Meer' }));
    await user.click(screen.getByRole('switch', { name: 'E-Auto' }));
    const { profile } = useData.getState();
    expect(profile.nearCoast).toBe(true);
    expect(profile.plans.electricCar).toBe(true);
  });

  it('erklärt Fachbegriffe per ⓘ', async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);
    await user.click(screen.getByRole('button', { name: 'Erklärung: Preis für Überschuss' }));
    expect(screen.getByRole('note')).toHaveTextContent('kein Net-Metering');
  });
});
