import { describe, expect, it } from 'vitest';
import { hasRelationship, missingOperatorFields, OPERATOR_DATA, parseOperator } from './operator';

const complete = {
  stand: '2026-12-01',
  name: 'Sol Lda.',
  nif: '123456789',
  adresse: 'Rua do Sol 1, 8600-000 Lagos',
  email: 'info@sol.pt',
  verkauftSelbstSolaranlagen: false,
  erhaeltProvisionen: false,
  verbindungZuAnbietern: { de: '', en: '', pt: '' },
  hosting: { name: 'Host', datenschutz: 'https://host.example/privacy' },
};

describe('Betreiberdaten (betreiber.json)', () => {
  it('enthält keine Fehler', () => {
    expect(OPERATOR_DATA.errors).toEqual([]);
  });

  it('meldet fehlende Pflichtangaben verständlich', () => {
    const { operator } = parseOperator({ stand: '2026-12-01' });
    expect(missingOperatorFields(operator)).toEqual(
      expect.arrayContaining(['name', 'nif', 'adresse', 'email', 'verkauftSelbstSolaranlagen']),
    );
    expect(missingOperatorFields(parseOperator(complete).operator)).toEqual([]);
  });

  it('verlangt eine Beschreibung, wenn es eine Verbindung zu Anbietern gibt', () => {
    const { operator } = parseOperator({ ...complete, erhaeltProvisionen: true });
    expect(hasRelationship(operator)).toBe(true);
    expect(missingOperatorFields(operator)).toEqual([
      'verbindungZuAnbietern.de',
      'verbindungZuAnbietern.en',
      'verbindungZuAnbietern.pt',
    ]);
  });

  it('findet typische Tippfehler', () => {
    const { errors } = parseOperator({
      ...complete,
      email: 'info at sol.pt',
      nif: '12345',
      website: 'www.sol.pt',
      erhaeltProvisionen: 'nein',
    });
    expect(errors).toHaveLength(4);
    expect(errors.join(' ')).toMatch(/E-Mail/);
    expect(errors.join(' ')).toMatch(/9 Ziffern/);
    expect(errors.join(' ')).toMatch(/https/);
    expect(errors.join(' ')).toMatch(/true, false oder null/);
  });
});

/**
 * Vor der Veröffentlichung unter eigener Domain (RELEASE=1, siehe pages.yml):
 * Alle Pflichtangaben müssen da sein, sonst wird nicht veröffentlicht.
 */
describe.runIf(process.env.RELEASE === '1')('Veröffentlichung', () => {
  it('alle Pflichtangaben zum Betreiber sind ausgefüllt', () => {
    expect(missingOperatorFields(OPERATOR_DATA.operator)).toEqual([]);
  });
});
