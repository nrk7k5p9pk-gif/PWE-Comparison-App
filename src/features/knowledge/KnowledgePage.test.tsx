import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOPICS } from '../../data/knowledge';
import { initI18n } from '../../i18n';
import { useSettings } from '../../store/settings';
import { KnowledgePage } from './KnowledgePage';

beforeEach(() => {
  useSettings.setState({ language: 'de', reduceMotion: true });
  initI18n('de');
});

describe('Wissen & Hilfe', () => {
  it('Übersicht listet alle Themen und die Hilfen', () => {
    render(<KnowledgePage params={[]} />);
    expect(screen.getAllByRole('link')).toHaveLength(TOPICS.length + 3); // Themen, zwei Hilfen, „Mehr“;
    expect(screen.getByRole('link', { name: /IVA – die Mehrwertsteuer/ })).toHaveAttribute(
      'href',
      '#/knowledge/vat',
    );
    expect(screen.getByText(/Stand: 28. November 2026/)).toBeInTheDocument();
  });

  it('Artikel mit Zwischenüberschriften, Quellen, Stand und Hinweis zur Beratung', () => {
    render(<KnowledgePage params={['vat']} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'IVA – die Mehrwertsteuer' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Netto oder brutto?' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/18\.204 €/)).toBeInTheDocument();
    const sources = screen.getByRole('region', { name: 'Quellen' });
    expect(within(sources).getAllByRole('link')).toHaveLength(3);
    expect(within(sources).getAllByRole('link')[0]).toHaveAttribute('target', '_blank');
    expect(
      screen.getByText(/Bitte beim Anbieter bzw. Steuerberater bestätigen/),
    ).toBeInTheDocument();
  });

  it('jedes Thema hat Inhalt und mindestens eine Quelle', () => {
    for (const topic of TOPICS) {
      const { unmount } = render(<KnowledgePage params={[topic.id]} />);
      expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(
        topic.sections,
      );
      expect(topic.sources.length).toBeGreaterThan(0);
      unmount();
    }
  });

  it('Fragenliste: zwölf Fragen, kopierbar', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<KnowledgePage params={['questions']} />);
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(12);
    await user.click(screen.getByRole('button', { name: 'Kopieren' }));
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('1. Ist der Preis inklusive 23 % IVA?'),
    );
    expect(screen.getByRole('button', { name: 'Kopiert' })).toBeInTheDocument();
  });

  it('Anbieterliste mit Hinweis „Orientierung, keine Empfehlung“', () => {
    render(<KnowledgePage params={['installers']} />);
    expect(screen.getByText(/Orientierung, keine Empfehlung\. Die Liste/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'tecnisul.pt' })).toHaveAttribute(
      'href',
      'https://tecnisul.pt',
    );
    expect(
      screen.getByText(/EDP, Galp, Goldenergy, Iberdrola, Endesa und Repsol/),
    ).toBeInTheDocument();
  });
});
