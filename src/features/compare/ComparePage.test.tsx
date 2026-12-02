import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProfile } from '../../data/defaults';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';
import { ComparePage } from './ComparePage';

/** Breite simulieren: matchMedia trifft für min-width-Abfragen bis `width` zu. */
function setWidth(width: number) {
  window.matchMedia = (query: string) =>
    ({
      matches: /min-width:\s*(\d+)px/.test(query) && width >= Number(/(\d+)px/.exec(query)?.[1]),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

beforeEach(() => {
  useSettings.setState({ language: 'de', reduceMotion: true });
  initI18n('de');
  useData.setState({ profile: defaultProfile(), offers: [], compareIds: null, hydrated: true });
});

describe('Vergleich', () => {
  it('ohne zwei Angebote: leerer Zustand führt zu den Firmenpreisen', () => {
    render(<ComparePage params={[]} />);
    expect(screen.getByRole('heading', { name: /zwei Angebote/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Firmenpreise ansehen' })).toHaveAttribute(
      'href',
      '#/offers',
    );
    expect(screen.queryByRole('button', { name: /Beispiele/ })).not.toBeInTheDocument();
  });

  it('iPad: Tabelle mit hervorgehobenem Bestwert und Gewinner', async () => {
    const user = userEvent.setup();
    setWidth(1180);
    useData.getState().loadDemoOffers();
    render(<ComparePage params={[]} />);
    const table = screen.getByRole('table', { name: 'Nebeneinander' });
    const priceRow = within(table).getByRole('row', { name: /^Endpreis/ });
    const cells = within(priceRow).getAllByRole('cell');
    expect(cells.map((c) => c.textContent?.replace(/\s/g, ' '))).toEqual([
      '17.000 €',
      '18.204 €',
      '9.900 € (bester Wert)',
    ]);
    const stage = screen.getByRole('region', { name: 'Exemplo Solar A' });
    expect(within(stage).getByText('Vorne im Vergleich')).toBeInTheDocument();
    // Kurz: drei Zahlen sichtbar, Begründung und Hinweise erst auf Wunsch
    expect(within(stage).getByText('Gewinn nach 25 Jahren')).toBeInTheDocument();
    expect(within(stage).queryByText(/Achtung bei Exemplo Solar B:/)).not.toBeInTheDocument();
    await user.click(within(stage).getByRole('button', { name: /^Begründung und \d Hinweis/ }));
    expect(within(stage).getByText(/Rein rechnerisch bringt Exemplo Solar B/)).toBeInTheDocument();
    expect(within(stage).getByText(/Achtung bei Exemplo Solar B:/)).toBeInTheDocument();

    // Erst die wichtigsten Zeilen, der Rest auf Wunsch
    expect(within(table).queryByRole('row', { name: /Montage durch den Anbieter/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Alle Kennzahlen/ }));
    expect(
      within(screen.getByRole('table', { name: 'Nebeneinander' })).getByRole('row', {
        name: /Montage durch den Anbieter/,
      }),
    ).toHaveTextContent('1 Jahr');

    // Diagramme sind zugeklappt
    expect(screen.getByRole('button', { name: 'Diagramme zeigen' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('Handy: wischbare Karten statt Tabelle', () => {
    setWidth(393);
    useData.getState().loadDemoOffers();
    render(<ComparePage params={[]} />);
    expect(screen.queryByRole('table')).toBeNull();
    const cards = screen.getByRole('list', { name: /seitlich wischen/ });
    expect(within(cards).getAllByRole('listitem')).toHaveLength(3);
    // Reiter mit Firmennamen statt Punkten
    const tabs = screen.getByRole('group', { name: 'Angebot wählen' });
    const names = within(tabs)
      .getAllByRole('button')
      .map((b) => b.textContent);
    expect(names).toHaveLength(3);
    expect(names.every((n) => n?.includes('Exemplo Solar'))).toBe(true);
    expect(within(tabs).getAllByRole('button')[0]).toHaveAttribute('aria-current', 'true');
  });

  it('Auswahl: mindestens zwei Angebote bleiben im Vergleich', async () => {
    const user = userEvent.setup();
    setWidth(1180);
    useData.getState().loadDemoOffers();
    render(<ComparePage params={[]} />);
    await user.click(screen.getByRole('button', { name: 'Exemplo Solar C', pressed: true }));
    expect(useData.getState().compareIds).toEqual(['demo-a', 'demo-b']);
    expect(screen.getByRole('button', { name: 'Exemplo Solar A', pressed: true })).toBeDisabled();
  });
});
