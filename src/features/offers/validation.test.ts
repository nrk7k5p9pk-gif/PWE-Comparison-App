import { describe, expect, it } from 'vitest';
import { emptyOffer } from '../../data/defaults';
import { demoOffers } from '../../data/demoOffers';
import { isValid, validateQuick } from './validation';

describe('Schnell-Erfassung: Pflichtfelder', () => {
  it('leeres Angebot: Anbieter, Preis und Module fehlen', () => {
    expect(validateQuick(emptyOffer())).toEqual({
      installer: true,
      price: true,
      modulePower: true,
      moduleCount: true,
    });
  });

  it('Beispiele sind vollständig', () => {
    for (const o of demoOffers()) expect(isValid(validateQuick(o))).toBe(true);
  });

  it('Anbieter nur aus Leerzeichen zählt nicht', () => {
    const [first] = demoOffers();
    if (!first) throw new Error('Beispiel fehlt');
    const o = { ...first, installer: '   ' };
    expect(validateQuick(o).installer).toBe(true);
  });
});
