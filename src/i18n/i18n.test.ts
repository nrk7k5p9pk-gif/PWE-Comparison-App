import { describe, expect, it } from 'vitest';
import de from './de.json';
import en from './en.json';
import { detectLanguage } from './languages';
import pt from './pt.json';

function flatKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flatKeys(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

function placeholders(obj: object): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  const walk = (o: object, prefix: string) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'object' && v !== null) walk(v as object, `${prefix}${k}.`);
      else
        result[`${prefix}${k}`] = [...String(v).matchAll(/{{(\w+)}}/g)]
          .map((m) => m[1] ?? '')
          .sort();
    }
  };
  walk(obj, '');
  return result;
}

describe('Übersetzungen', () => {
  const enKeys = flatKeys(en).sort();

  it.each([
    ['de', de],
    ['pt', pt],
  ])('%s hat genau dieselben Schlüssel wie en', (_name, dict) => {
    expect(flatKeys(dict).sort()).toEqual(enKeys);
  });

  it.each([
    ['de', de],
    ['pt', pt],
  ])('%s verwendet dieselben Platzhalter wie en', (_name, dict) => {
    expect(placeholders(dict)).toEqual(placeholders(en));
  });

  it('kein Text ist leer', () => {
    for (const dict of [en, de, pt]) {
      const values = Object.keys(placeholders(dict)).map((key) =>
        key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], dict),
      );
      for (const value of values) expect(String(value).trim()).not.toBe('');
    }
  });
});

describe('Spracherkennung', () => {
  it('wählt die erste unterstützte Gerätesprache', () => {
    expect(detectLanguage(['de-DE', 'en'])).toBe('de');
    expect(detectLanguage(['pt-BR'])).toBe('pt');
    expect(detectLanguage(['fr-FR', 'pt-PT'])).toBe('pt');
  });

  it('fällt auf Englisch zurück', () => {
    expect(detectLanguage(['fr-FR'])).toBe('en');
    expect(detectLanguage([])).toBe('en');
  });
});

describe('Mehrzahl', () => {
  it('„1 Jahr“, aber „5 Jahre“ (de/en/pt)', async () => {
    const { i18n, initI18n } = await import('./index');
    initI18n('de');
    expect(i18n.t('units.yearCount', { count: 1, value: '1' })).toBe('1 Jahr');
    expect(i18n.t('units.yearCount', { count: 5, value: '5' })).toBe('5 Jahre');
    await i18n.changeLanguage('en');
    expect(i18n.t('units.yearCount', { count: 1, value: '1' })).toBe('1 year');
    await i18n.changeLanguage('pt');
    expect(i18n.t('units.yearCount', { count: 5, value: '5' })).toBe('5 anos');
    await i18n.changeLanguage('de');
  });
});
