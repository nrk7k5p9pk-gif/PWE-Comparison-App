import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { defaultProfile, emptyOffer } from '../../data/defaults';
import { initI18n } from '../../i18n';
import { useData } from '../../store/data';
import { useSettings } from '../../store/settings';
import { clearDraft, editDraftFor, loadDraft, saveDraft } from './draft';

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}

beforeEach(() => {
  localStorage.clear();
  useSettings.setState({ language: 'de', reduceMotion: true });
  initI18n('de');
  useData.setState({ profile: defaultProfile(), offers: [], compareIds: null, hydrated: true });
});

describe('Entwürfe', () => {
  it('speichert, lädt und löscht einen Entwurf', () => {
    const offer = { ...emptyOffer(), installer: 'Halb fertig' };
    expect(loadDraft('new')).toBeNull();
    saveDraft('new', { offer, step: 2, baseUpdatedAt: null });
    expect(loadDraft('new')).toMatchObject({ step: 2, offer: { installer: 'Halb fertig' } });
    clearDraft('new');
    expect(loadDraft('new')).toBeNull();
  });

  it('ignoriert kaputte Einträge', () => {
    localStorage.setItem('solarcheck-draft:new', '{kaputt');
    expect(loadDraft('new')).toBeNull();
  });

  it('verwirft einen Bearbeitungs-Entwurf, wenn das Angebot inzwischen anders gespeichert wurde', () => {
    const offer = { ...emptyOffer(), installer: 'A', updatedAt: '2026-11-01T10:00:00.000Z' };
    saveDraft(offer.id, { offer, step: 0, baseUpdatedAt: offer.updatedAt });
    expect(editDraftFor(offer)).not.toBeNull();
    expect(editDraftFor({ ...offer, updatedAt: '2026-11-02T10:00:00.000Z' })).toBeNull();
    expect(loadDraft(offer.id)).toBeNull();
  });

  it('Assistent: nach dem Neuladen ist das Eingetippte samt Schritt wieder da', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await go('#/offers/new');
    await user.type(screen.getByRole('combobox', { name: 'Anbieter' }), 'Sol Algarve');
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByText('Schritt 2 von 5')).toBeInTheDocument();
    first.unmount();

    // „Neuladen“: App frisch aufbauen
    await go('#/');
    render(<App />);
    await go('#/offers/new');
    expect(screen.getByText('Dein angefangener Entwurf ist wieder da.')).toBeInTheDocument();
    expect(screen.getByText('Schritt 2 von 5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Neu beginnen' }));
    expect(screen.getByText('Schritt 1 von 5')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Anbieter' })).toHaveValue('');
    expect(loadDraft('new')).toBeNull();
  });

  it('nach dem Speichern bleibt kein Entwurf zurück', async () => {
    const user = userEvent.setup();
    const base = emptyOffer();
    const offer = {
      ...base,
      installer: 'Alt',
      price: 9000,
      modules: { ...base.modules, powerW: 450, count: 10 },
    };
    useData.setState({ offers: [offer] });
    render(<App />);
    await go(`#/offers/${offer.id}/edit`);
    const name = screen.getByRole('combobox', { name: 'Anbieter' });
    await user.clear(name);
    await user.type(name, 'Neu');
    expect(loadDraft(offer.id)?.offer.installer).toBe('Neu');
    await user.click(screen.getByRole('button', { name: 'Angebot speichern' }));
    expect(useData.getState().offers[0]?.installer).toBe('Neu');
    expect(loadDraft(offer.id)).toBeNull();
  });
});
