import { act, render, screen, within } from '@testing-library/react';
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

describe('Angebote', () => {
  it('leerer Zustand ohne Beispiele, führt zu den Firmenpreisen', async () => {
    render(<App />);
    await go('#/offers/mine');
    expect(screen.getByRole('heading', { name: 'Noch nichts ausgewählt' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Firmenpreise ansehen' })).toHaveAttribute(
      'href',
      '#/offers',
    );
    expect(screen.getByRole('link', { name: 'Angebot hinzufügen' })).toHaveAttribute(
      'href',
      '#/offers/new',
    );
    expect(screen.queryByText(/Beispiel/)).not.toBeInTheDocument();
  });

  it('erstes Angebot: Assistent mit Pflichtfeldern, Speichern führt zu den Kennzahlen', async () => {
    const user = userEvent.setup();
    render(<App />);
    await go('#/offers/new');
    expect(screen.getByText('Schritt 1 von 5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByText('Bitte gib den Anbieter ein.')).toBeInTheDocument();

    await user.type(screen.getByRole('combobox', { name: 'Anbieter' }), 'Testsolar');
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.type(screen.getByRole('textbox', { name: 'Preis laut Angebot' }), '14800');
    await user.click(screen.getByRole('radio', { name: 'Kommt dazu' }));
    expect(screen.getByText(/18\.204\s€/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Weiter' }));

    await user.type(screen.getByRole('textbox', { name: 'Leistung pro Modul' }), '450');
    await user.type(screen.getByRole('textbox', { name: 'Anzahl der Module' }), '12');
    expect(screen.getByText('5,40')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByRole('heading', { name: 'Alles richtig?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Angebot speichern' }));

    const [saved] = useData.getState().offers;
    expect(saved).toMatchObject({ installer: 'Testsolar', price: 14800, vatMode: 'excluded' });
    expect(saved?.modules).toMatchObject({ powerW: 450, count: 12 });
    expect(window.location.hash).toBe(`#/offers/${saved?.id}`);
    expect(await screen.findByRole('heading', { level: 1, name: 'Testsolar' })).toBeInTheDocument();
    expect(screen.getByText('Endpreis')).toBeInTheDocument();
  });

  it('weitere Angebote: Formular mit Details, Bearbeiten speichert Änderungen', async () => {
    const user = userEvent.setup();
    useData.getState().loadDemoOffers();
    useData.getState().duplicateOffer('demo-c');
    const own = useData.getState().offers.find((o) => !o.isDemo);
    render(<App />);
    await go(`#/offers/${own?.id}/edit`);
    expect(screen.getByRole('heading', { name: 'Angebot bearbeiten' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Leistungsumfang/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Reinigung und Wartung' }));
    await user.click(screen.getByRole('button', { name: 'Angebot speichern' }));
    expect(useData.getState().offers.find((o) => o.id === own?.id)?.scope.cleaning).toBe(true);
  });

  it('neues Angebot ohne Pflichtfelder wird nicht gespeichert', async () => {
    const user = userEvent.setup();
    useData.getState().loadDemoOffers();
    useData.getState().duplicateOffer('demo-a');
    render(<App />);
    await go('#/offers/new');
    expect(screen.getByRole('heading', { name: 'Neues Angebot' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Angebot speichern' }));
    expect(screen.getByText('Bitte gib den Preis ein.')).toBeInTheDocument();
    expect(useData.getState().offers).toHaveLength(4);
  });

  it('Löschen fragt nach', async () => {
    const user = userEvent.setup();
    useData.getState().loadDemoOffers();
    render(<App />);
    await go('#/offers/demo-c');
    await user.click(screen.getByRole('button', { name: 'Löschen' }));
    await user.click(
      within(screen.getByRole('group', { name: 'Angebot wirklich löschen?' })).getByRole('button', {
        name: 'Löschen',
      }),
    );
    expect(useData.getState().offers.map((o) => o.id)).toEqual(['demo-a', 'demo-b']);
  });
});
