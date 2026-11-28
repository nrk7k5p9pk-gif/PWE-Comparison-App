import { describe, expect, it } from 'vitest';
import {
  LAGOS,
  skyPhase,
  startOfLocalDay,
  sunDay,
  sunElevation,
  timeZoneOffsetMinutes,
} from './sun';

const lisbonTime = (d: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Lisbon',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(d);

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

describe('Sonnenstand Lagos', () => {
  it('Mittagshöhe im Winter ca. 31°, im Sommer ca. 76°', () => {
    const winter = sunDay(new Date('2026-12-21T12:00:00Z'), LAGOS);
    const summer = sunDay(new Date('2026-06-21T12:00:00Z'), LAGOS);
    expect(winter.maxElevation).toBeGreaterThan(28.5);
    expect(winter.maxElevation).toBeLessThan(30.5);
    expect(summer.maxElevation).toBeGreaterThan(75.5);
    expect(summer.maxElevation).toBeLessThan(77.5);
  });

  it('Auf- und Untergang Ende November plausibel (Ortszeit)', () => {
    const day = sunDay(new Date('2026-11-28T13:00:00Z'), LAGOS);
    expect(day.sunrise && day.sunset).toBeTruthy();
    const rise = minutes(lisbonTime(day.sunrise as Date));
    const set = minutes(lisbonTime(day.sunset as Date));
    expect(rise).toBeGreaterThan(minutes('07:15'));
    expect(rise).toBeLessThan(minutes('07:45'));
    expect(set).toBeGreaterThan(minutes('17:05'));
    expect(set).toBeLessThan(minutes('17:30'));
  });

  it('nachts unter dem Horizont', () => {
    expect(sunElevation(new Date('2026-11-28T00:00:00Z'), LAGOS.lat, LAGOS.lon)).toBeLessThan(-30);
  });

  it('Fortschritt des Tagbogens', () => {
    const day = sunDay(new Date('2026-11-28T12:23:00Z'), LAGOS);
    expect(day.dayProgress).toBeGreaterThan(0.4);
    expect(day.dayProgress).toBeLessThan(0.6);
  });
});

describe('Zeitzone Lissabon', () => {
  it('Winterzeit UTC+0, Sommerzeit UTC+1', () => {
    expect(timeZoneOffsetMinutes(new Date('2026-01-15T12:00:00Z'), 'Europe/Lisbon')).toBe(0);
    expect(timeZoneOffsetMinutes(new Date('2026-07-15T12:00:00Z'), 'Europe/Lisbon')).toBe(60);
  });

  it('Tagesanfang im Sommer ist 23:00 UTC am Vortag', () => {
    expect(startOfLocalDay(new Date('2026-07-15T10:00:00Z'), 'Europe/Lisbon').toISOString()).toBe(
      '2026-07-14T23:00:00.000Z',
    );
  });
});

describe('Himmelsstimmung', () => {
  it('ordnet Sonnenhöhen zu', () => {
    expect(skyPhase(-20)).toBe('night');
    expect(skyPhase(0)).toBe('twilight');
    expect(skyPhase(10)).toBe('low');
    expect(skyPhase(40)).toBe('day');
  });
});
