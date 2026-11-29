import { beforeEach, describe, expect, it } from 'vitest';
import { defaultProfile, emptyOffer } from '../data/defaults';
import { DEMO_IDS } from '../data/demoOffers';
import { MAX_COMPARE, selectCompareOffers, useData } from './data';

beforeEach(() => {
  useData.setState({ profile: defaultProfile(), offers: [], compareIds: null });
});

describe('Datenspeicher', () => {
  it('speichert und aktualisiert Angebote', () => {
    const offer = { ...emptyOffer(), installer: 'Test' };
    useData.getState().saveOffer(offer);
    expect(useData.getState().offers).toHaveLength(1);
    useData.getState().saveOffer({ ...offer, installer: 'Neu' });
    expect(useData.getState().offers).toHaveLength(1);
    expect(useData.getState().offers[0]?.installer).toBe('Neu');
  });

  it('löscht Angebote und entfernt sie aus dem Vergleich', () => {
    const offer = emptyOffer();
    useData.getState().saveOffer(offer);
    useData.getState().setCompareIds([offer.id]);
    useData.getState().deleteOffer(offer.id);
    expect(useData.getState().offers).toHaveLength(0);
    expect(useData.getState().compareIds).toEqual([]);
  });

  it('lädt Beispiele nur einmal und entfernt sie wieder', () => {
    useData.getState().loadDemoOffers();
    useData.getState().loadDemoOffers();
    expect(useData.getState().offers.map((o) => o.id)).toEqual([...DEMO_IDS]);
    useData.getState().saveOffer(emptyOffer());
    useData.getState().removeDemoOffers();
    expect(useData.getState().offers).toHaveLength(1);
    expect(useData.getState().offers[0]?.isDemo).toBe(false);
  });

  it('merkt sich, wann der Haushalt geändert wurde', () => {
    useData.getState().updateProfile({ annualConsumptionKwh: 9000 });
    expect(useData.getState().profile.annualConsumptionKwh).toBe(9000);
    expect(useData.getState().profile.updatedAt).not.toBeNull();
  });
});

describe('Auswahl für den Vergleich', () => {
  const offers = Array.from({ length: 7 }, () => emptyOffer());

  it('nimmt automatisch höchstens fünf', () => {
    expect(selectCompareOffers(offers, null)).toHaveLength(MAX_COMPARE);
  });

  it('folgt der Auswahl in Listenreihenfolge', () => {
    const ids = [offers[3]?.id ?? '', offers[1]?.id ?? ''];
    expect(selectCompareOffers(offers, ids).map((o) => o.id)).toEqual([ids[1], ids[0]]);
  });
});

describe('Kopieren und Normalisieren', () => {
  it('kopiert ein Beispiel als eigenes Angebot', () => {
    useData.getState().loadDemoOffers();
    const id = useData.getState().duplicateOffer('demo-a');
    const copy = useData.getState().offers.find((o) => o.id === id);
    expect(copy?.isDemo).toBe(false);
    expect(copy?.installer).toBe('Exemplo Solar A');
    expect(useData.getState().duplicateOffer('gibt-es-nicht')).toBeNull();
  });

  it('entfernt beim Laden gespeicherte Beispiel-Angebote älterer Versionen', () => {
    const own = { ...emptyOffer(), installer: 'Echt' };
    useData.getState().loadDemoOffers();
    const demos = useData.getState().offers;
    const merge = useData.persist.getOptions().merge;
    if (!merge) throw new Error('merge fehlt');
    const merged = merge(
      { offers: [...demos, own], compareIds: [DEMO_IDS[0], own.id] },
      useData.getState(),
    );
    expect(merged.offers.map((o) => o.installer)).toEqual(['Echt']);
    expect(merged.compareIds).toEqual([own.id]);
  });

  it('wird nach dem Laden als geladen markiert', async () => {
    await Promise.resolve();
    expect(useData.getState().hydrated).toBe(true);
  });
});

describe('Experten-Werte im Speicher', () => {
  it('setzt und entfernt eigene Werte', () => {
    useData.getState().setCalc('assumptions', 'specificYieldKwhPerKwp', 1500);
    expect(useData.getState().calc.assumptions.specificYieldKwhPerKwp).toBe(1500);
    useData.getState().setCalc('assumptions', 'specificYieldKwhPerKwp', undefined);
    expect(useData.getState().calc.assumptions.specificYieldKwhPerKwp).toBeUndefined();
    useData.getState().setCalc('weights', 'price', 50);
    useData.getState().resetCalc();
    expect(useData.getState().calc.weights).toEqual({});
  });
});
