/**
 * Sonnenstand für einen Ort (vereinfachtes Verfahren nach dem Astronomical Almanac, Genauigkeit
 * ca. 0,5° – mehr als genug für die Himmelsgrafik auf der Startseite). Reine Funktionen ohne DOM.
 */

/** Lagos (Algarve). */
export const LAGOS = { lat: 37.1028, lon: -8.6742, timeZone: 'Europe/Lisbon' } as const;

/** Sonnenauf-/-untergang: Mittelpunkt 0,833° unter dem Horizont (Refraktion + Sonnenradius). */
export const HORIZON_ELEVATION_DEG = -0.833;

const RAD = Math.PI / 180;

/** Höhe der Sonne über dem Horizont in Grad. */
export function sunElevation(date: Date, lat: number, lon: number): number {
  const d = date.getTime() / 86_400_000 + 2_440_587.5 - 2_451_545.0; // Tage seit J2000
  const g = (357.529 + 0.98560028 * d) * RAD; // mittlere Anomalie
  const q = 280.459 + 0.98564736 * d; // mittlere Länge
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD; // ekliptikale Länge
  const e = (23.439 - 0.00000036 * d) * RAD; // Schiefe der Ekliptik
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmstHours = (18.697374558 + 24.06570982441908 * d) % 24;
  const hourAngle = (gmstHours * 15 + lon) * RAD - ra;
  const phi = lat * RAD;
  const sinEl = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hourAngle);
  return Math.asin(Math.max(-1, Math.min(1, sinEl))) / RAD;
}

/** Abweichung der Zeitzone von UTC in Minuten zu einem Zeitpunkt (z. B. +60 im Sommer in Lissabon). */
export function timeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((asUtc - Math.floor(date.getTime() / 60_000) * 60_000) / 60_000);
}

/** Mitternacht (Ortszeit) des Tages, in den `date` fällt. */
export function startOfLocalDay(date: Date, timeZone: string): Date {
  const offset = timeZoneOffsetMinutes(date, timeZone);
  const local = new Date(date.getTime() + offset * 60_000);
  const midnightAsUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  // Offset am Tagesanfang verwenden (Zeitumstellung findet nachts statt).
  const guess = new Date(midnightAsUtc - offset * 60_000);
  return new Date(midnightAsUtc - timeZoneOffsetMinutes(guess, timeZone) * 60_000);
}

export interface SunDay {
  /** Jetzt. */
  now: Date;
  elevationNow: number;
  sunrise: Date | null;
  sunset: Date | null;
  /** Höchster Sonnenstand des Tages in Grad. */
  maxElevation: number;
  /** Verlauf über den Tag (alle 10 Minuten). */
  samples: { time: Date; elevation: number }[];
  /** Anteil des Tagbogens, der schon zurückgelegt ist (0 = Aufgang, 1 = Untergang). */
  dayProgress: number;
}

const STEP_MIN = 10;

function crossing(
  a: { time: Date; elevation: number },
  b: { time: Date; elevation: number },
): Date {
  const f = (HORIZON_ELEVATION_DEG - a.elevation) / (b.elevation - a.elevation);
  return new Date(a.time.getTime() + f * (b.time.getTime() - a.time.getTime()));
}

/** Sonnenverlauf für den heutigen Tag an einem Ort. */
export function sunDay(now: Date, place: { lat: number; lon: number; timeZone: string }): SunDay {
  const start = startOfLocalDay(now, place.timeZone).getTime();
  const samples: SunDay['samples'] = [];
  for (let m = 0; m <= 24 * 60; m += STEP_MIN) {
    const time = new Date(start + m * 60_000);
    samples.push({ time, elevation: sunElevation(time, place.lat, place.lon) });
  }
  let sunrise: Date | null = null;
  let sunset: Date | null = null;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    if (!a || !b) continue;
    if (!sunrise && a.elevation < HORIZON_ELEVATION_DEG && b.elevation >= HORIZON_ELEVATION_DEG)
      sunrise = crossing(a, b);
    if (sunrise && a.elevation >= HORIZON_ELEVATION_DEG && b.elevation < HORIZON_ELEVATION_DEG)
      sunset = crossing(a, b);
  }
  const maxElevation = Math.max(...samples.map((s) => s.elevation));
  let dayProgress = 0;
  if (sunrise && sunset) {
    const span = sunset.getTime() - sunrise.getTime();
    dayProgress = Math.min(1, Math.max(0, (now.getTime() - sunrise.getTime()) / span));
  }
  return {
    now,
    elevationNow: sunElevation(now, place.lat, place.lon),
    sunrise,
    sunset,
    maxElevation,
    samples,
    dayProgress,
  };
}

export type SkyPhase = 'night' | 'twilight' | 'low' | 'day';

/** Himmelsstimmung nach Sonnenhöhe. */
export function skyPhase(elevation: number): SkyPhase {
  if (elevation < -6) return 'night';
  if (elevation < 3) return 'twilight';
  if (elevation < 18) return 'low';
  return 'day';
}
