import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createBackup } from '../../data/backup';
import { defaultProfile } from '../../data/defaults';
import { demoOffers } from '../../data/demoOffers';
import { EMPTY_OVERRIDES } from '../../data/evaluate';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';
import { DataSection } from './DataSection';

beforeEach(() => {
  useSettings.setState({ language: 'de' });
  initI18n('de');
  useData.setState({
    profile: defaultProfile(),
    offers: [],
    compareIds: null,
    calc: EMPTY_OVERRIDES,
    hydrated: true,
  });
});

const fileInput = () => document.querySelector<HTMLInputElement>('input[type="file"]');

describe('Daten sichern und übertragen', () => {
  it('Import fragt nach und ersetzt dann die Daten', async () => {
    const user = userEvent.setup();
    const backup = await createBackup(
      {
        profile: { ...defaultProfile(), annualConsumptionKwh: 5000 },
        offers: demoOffers(),
        compareIds: null,
        calc: EMPTY_OVERRIDES,
      },
      async () => undefined,
      '0.5.0',
    );
    render(<DataSection />);
    const input = fileInput();
    if (!input) throw new Error('kein Dateifeld');
    await user.upload(
      input,
      new File([JSON.stringify(backup)], 'b.json', { type: 'application/json' }),
    );
    expect(await screen.findByText(/Die Datei enthält 3 Angebote/)).toBeInTheDocument();
    expect(useData.getState().offers).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Daten ersetzen' }));
    expect(await screen.findByText('Import abgeschlossen: 3 Angebote.')).toBeInTheDocument();
    expect(useData.getState().offers).toHaveLength(3);
    expect(useData.getState().profile.annualConsumptionKwh).toBe(5000);
  });

  it('falsche Datei: erklärt, was zu tun ist, und ändert nichts', async () => {
    const user = userEvent.setup();
    render(<DataSection />);
    const input = fileInput();
    if (!input) throw new Error('kein Dateifeld');
    await user.upload(input, new File(['{"x":1}'], 'x.json', { type: 'application/json' }));
    expect(await screen.findByText(/keine SolarCheck-Sicherung/)).toBeInTheDocument();
    expect(useData.getState().offers).toHaveLength(0);
  });
});
