import { describe, expect, it } from 'vitest';
import {
  CLAIMED_YIELD_RED_FLAG_KWH_PER_KWP,
  DEFAULT_ANNUAL_CONSUMPTION_KWH,
  DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH,
  DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH,
  MARKET_PRICE_CORRIDOR_EUR_PER_KWP,
} from '../engine';
import {
  analyzeStoredOffer,
  isAnalyzable,
  offerGrossPrice,
  offerPricePerKwp,
  offerSizeKwp,
} from './analysis';
import { defaultProfile, emptyOffer } from './defaults';
import { DEMO_IDS, demoOffers } from './demoOffers';

describe('Standard-Haushalt', () => {
  it('nutzt die Werte aus dem Fachwissen', () => {
    const p = defaultProfile();
    expect(p.annualConsumptionKwh).toBe(DEFAULT_ANNUAL_CONSUMPTION_KWH);
    expect(p.electricityPriceEurPerKwh).toBe(DEFAULT_ELECTRICITY_PRICE_EUR_PER_KWH);
    expect(p.feedInTariffEurPerKwh).toBe(DEFAULT_FEED_IN_TARIFF_EUR_PER_KWH);
    expect(p.updatedAt).toBeNull();
  });
});

describe('Leeres Angebot', () => {
  it('ist noch nicht auswertbar', () => {
    const o = emptyOffer();
    expect(isAnalyzable(o)).toBe(false);
    expect(offerSizeKwp(o)).toBeNull();
    expect(offerGrossPrice(o)).toBeNull();
    expect(analyzeStoredOffer(o, defaultProfile())).toBeNull();
  });

  it('bekommt eindeutige IDs', () => {
    expect(emptyOffer().id).not.toBe(emptyOffer().id);
  });
});

describe('Demo-Angebote', () => {
  const [a, b, c] = demoOffers(new Date('2026-11-28T10:00:00Z'));

  it('sind drei, alle als Beispiel markiert und auswertbar', () => {
    const all = demoOffers();
    expect(all.map((o) => o.id)).toEqual([...DEMO_IDS]);
    for (const o of all) {
      expect(o.isDemo).toBe(true);
      expect(isAnalyzable(o)).toBe(true);
    }
  });

  it('B ist netto angegeben: 14.800 € zzgl. 23 % = 18.204 € und damit teurer als A', () => {
    expect(b?.vatMode).toBe('excluded');
    expect(b && offerGrossPrice(b)).toBe(18204);
    expect(a && offerGrossPrice(a)).toBe(17000);
  });

  it('C liegt ohne Speicher im Marktkorridor', () => {
    expect(c?.battery.usableKwh).toBe(0);
    const perKwp = c ? offerPricePerKwp(c) : null;
    expect(perKwp).toBeGreaterThanOrEqual(MARKET_PRICE_CORRIDOR_EUR_PER_KWP.min);
    expect(perKwp).toBeLessThanOrEqual(MARKET_PRICE_CORRIDOR_EUR_PER_KWP.max);
  });

  it('B gibt einen unrealistisch hohen Ertrag an (für spätere Warnsignale)', () => {
    const analysis = b ? analyzeStoredOffer(b, defaultProfile()) : null;
    expect(analysis?.claimedSpecificYieldKwhPerKwp).toBeGreaterThan(
      CLAIMED_YIELD_RED_FLAG_KWH_PER_KWP,
    );
  });

  it('Gültigkeit relativ zum Ladezeitpunkt', () => {
    expect(a?.validUntil).toBe('2026-12-28');
  });
});

describe('Normalisieren', () => {
  it('ergänzt fehlende Felder älterer Angebote', async () => {
    const { normalizeOffer } = await import('./defaults');
    const old = { id: 'x', installer: 'Alt', modules: { powerW: 400 } } as never;
    const o = normalizeOffer(old);
    expect(o.installer).toBe('Alt');
    expect(o.modules.powerW).toBe(400);
    expect(o.modules.count).toBeNull();
    expect(o.attachments).toEqual([]);
    expect(o.scope.dgegRegistration).toBe(false);
  });
});
