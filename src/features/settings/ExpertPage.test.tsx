import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { defaultProfile } from '../../data/defaults';
import { EMPTY_OVERRIDES } from '../../data/evaluate';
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
  useSettings.setState({ language: 'de', reduceMotion: true, expertMode: false });
  initI18n('de');
  useData.setState({
    profile: defaultProfile(),
    offers: [],
    compareIds: null,
    calc: EMPTY_OVERRIDES,
    hydrated: true,
  });
});

describe('Experten-Modus', () => {
  it('Schalter in den Einstellungen zeigt den Zugang zu Annahmen und Formeln', async () => {
    const user = userEvent.setup();
    render(<App />);
    await go('#/settings');
    expect(screen.queryByRole('link', { name: /Annahmen und Formeln/ })).toBeNull();
    await user.click(screen.getByRole('switch', { name: 'Experten-Modus' }));
    expect(useSettings.getState().expertMode).toBe(true);
    expect(screen.getByRole('link', { name: /Annahmen und Formeln/ })).toBeInTheDocument();
  });

  it('Werte ändern und zurücksetzen; Formeln sind sichtbar', async () => {
    const user = userEvent.setup();
    useSettings.setState({ expertMode: true });
    render(<App />);
    await go('#/settings/expert');
    const field = screen.getByRole('textbox', { name: 'Ertrag bei Südausrichtung' });
    expect(field).toHaveValue('1.600');
    await user.clear(field);
    await user.type(field, '1500');
    await user.tab();
    expect(useData.getState().calc.assumptions.specificYieldKwhPerKwp).toBe(1500);
    expect(screen.getAllByText('1 eigener Wert').length).toBeGreaterThan(0);

    const increase = screen.getByRole('textbox', { name: 'Strompreissteigerung' });
    expect(increase).toHaveValue('2');

    await user.click(screen.getByRole('button', { name: 'Alle auf Standard zurücksetzen' }));
    expect(useData.getState().calc.assumptions).toEqual({});
    expect(screen.getByText('Gesamtbewertung', { selector: 'dt' })).toBeInTheDocument();
  });

  it('Gewichte zeigen ihren Anteil', async () => {
    const user = userEvent.setup();
    render(<App />);
    await go('#/settings/expert');
    const price = screen.getByRole('textbox', { name: /Preis\/Leistung/ });
    await user.clear(price);
    await user.type(price, '0');
    await user.tab();
    expect(useData.getState().calc.weights.price).toBe(0);
    expect(screen.getAllByText(/Anteil: 0\s%/).length).toBe(1);
  });
});
