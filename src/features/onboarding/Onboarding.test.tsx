import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { initI18n } from '../../i18n';
import { useSettings } from '../../store/settings';

beforeEach(() => {
  useSettings.setState({ language: 'de', reduceMotion: true, onboardingSeen: false });
  initI18n('de');
});

describe('Kurze Einführung', () => {
  it('erscheint beim ersten Start, drei Schritte, führt zum Haushalt', async () => {
    const user = userEvent.setup();
    render(<App />);
    const dialog = screen.getByRole('dialog', { name: 'Erzähl kurz von deinem Haus' });
    expect(dialog).toHaveTextContent('Kurze Einführung, 1 von 3');
    expect(screen.getByRole('button', { name: 'Weiter' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByRole('dialog', { name: 'Wähle Angebote aus' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByRole('dialog', { name: 'Sieh, was sich lohnt' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Haushalt beschreiben' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(useSettings.getState().onboardingSeen).toBe(true);
    expect(window.location.hash).toBe('#/profile');
  });

  it('lässt sich überspringen (auch mit Escape) und erscheint dann nicht wieder', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Überspringen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    first.unmount();

    render(<App />);
    expect(screen.queryByRole('dialog')).toBeNull();

    // Über „Mehr“ wieder aufrufbar
    await act(async () => {
      window.location.hash = '#/more';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await user.click(screen.getByRole('button', { name: /^Kurze Einführung/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
